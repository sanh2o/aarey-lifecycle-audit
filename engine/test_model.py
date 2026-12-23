#!/usr/bin/env python3
"""Unit tests for AareyLifecycleAudit pure-Python engine."""
from __future__ import annotations

import json
import math
import unittest
from pathlib import Path

import aarey_model as m


class TestAareyModel(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.data = m.build_all()

    def test_overrun_reconciliation(self) -> None:
        m1 = self.data["module1_cost_attribution"]
        self.assertAlmostEqual(m1["dpr_2013_cr"] + m1["total_overrun_cr"], m1["final_2025_cr"], places=2)
        self.assertAlmostEqual(sum(d["central_cr"] for d in m1["drivers"]), 14140.0, places=2)
        self.assertAlmostEqual(m1["daily_delay_audit"]["jica_idc_cr_per_day"], 0.82, places=2)

    def test_carbon_breakevens_and_paradox(self) -> None:
        cs = self.data["module3_carbon"]["carbon_curves"]["series"]
        self.assertAlmostEqual(cs["grid_2025"]["breakeven_lakh"], 10.75, places=2)
        self.assertAlmostEqual(cs["grid_2045"]["breakeven_lakh"], 6.95, places=2)
        self.assertAlmostEqual(cs["grid_2065"]["breakeven_lakh"], 4.25, places=2)
        self.assertEqual(self.data["module3_carbon"]["tree_carbon"]["payback_year"], 25)
        # At observed 2.0L/day, 2025 grid is net emitter
        self.assertLess(m.annual_carbon_balance(2.0, 0.72)["net_saved_t"], -100000)

    def test_pov_presets_sign_flips(self) -> None:
        by_id = {p["id"]: p["computed"] for p in self.data["pov_presets"]}
        self.assertEqual(len(by_id), 6)
        # Ecologist strongly positive on realized 812-ac outcome
        self.assertGreater(by_id["ecologist"]["actual_2014_26"]["nsv_full"], 5000.0)
        # MMRCL & Fiscal strongly negative on Kanjurmarg
        self.assertLess(by_id["mmrcl"]["opt3b_2015"]["nsv"], -6000.0)
        self.assertLess(by_id["fiscal"]["opt3b_2015"]["nsv"], -10000.0)
        # Hydrologist sees near-symmetric floodplains while 812-ac forest win is strongly positive
        self.assertGreater(by_id["hydrologist"]["actual_2014_26"]["nsv_full"], 5000.0)
        self.assertAlmostEqual(by_id["neutral"]["esv_symmetry"]["diff_yr_cr"], 1.2, places=1)

    def test_no_nans_and_json_export(self) -> None:
        p = Path(m.OUT_JSON)
        self.assertTrue(p.is_file())
        txt = p.read_text(encoding="utf-8")
        self.assertNotIn("NaN", txt)
        self.assertNotIn("Infinity", txt)
        loaded = json.loads(txt)
        self.assertEqual(loaded["meta"]["mc_runs"], 10000)
        for v in loaded["mc"]["verdicts"].values():
            self.assertTrue(math.isfinite(v["median"]))

    def test_mc_verdict_stability(self) -> None:
        vd = self.data["mc"]["verdicts"]
        self.assertLess(vd["v1_dd_exante_2015"]["prob_positive_pct"], 5.0)
        self.assertLess(vd["v2b_kanjur_exante_2015_revext"]["prob_positive_pct"], 5.0)
        self.assertLess(vd["v3_kanjur_expost_2020_revext"]["prob_positive_pct"], 1.0)
        self.assertGreater(vd["v4a_actual_protest_daily_delay"]["prob_positive_pct"], 30.0)
        self.assertGreater(vd["v4b_actual_protest_full_overrun"]["prob_positive_pct"], 18.0)


if __name__ == "__main__":
    unittest.main(verbosity=2)
