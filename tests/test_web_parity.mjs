import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  annuityFactor,
  breakevenRidershipLakh,
  evaluateScenario,
  runBrowserMonteCarlo,
} from "../web/js/physics.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const modelData = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../web/data/model_data.json"), "utf8")
);

test("Python <-> JS parity across all 6 POV presets", () => {
  for (const pov of modelData.pov_presets) {
    const js = evaluateScenario(pov.params);
    const py = pov.computed;
    assert.ok(Math.abs(js.opt2_2015.nsv - py.opt2_2015.nsv) <= 0.1, `${pov.id} opt2_2015`);
    assert.ok(Math.abs(js.opt3a_2015.nsv - py.opt3a_2015.nsv) <= 0.1, `${pov.id} opt3a_2015`);
    assert.ok(Math.abs(js.opt3b_2015.nsv - py.opt3b_2015.nsv) <= 0.1, `${pov.id} opt3b_2015`);
    assert.ok(Math.abs(js.opt3b_2020.nsv - py.opt3b_2020.nsv) <= 0.1, `${pov.id} opt3b_2020`);
    assert.ok(Math.abs(js.actual_2014_26.nsv_full - py.actual_2014_26.nsv_full) <= 0.1, `${pov.id} actual_full`);
    assert.ok(Math.abs(js.carbon.yr1_net_co2_t - py.carbon.yr1_net_co2_t) <= 1, `${pov.id} yr1_net_co2_t`);
  }
});

test("Python <-> JS parity for carbon breakeven & annuity factors", () => {
  const cs = modelData.module3_carbon.carbon_curves.series;
  assert.ok(Math.abs(breakevenRidershipLakh(0.72) - cs.grid_2025.breakeven_lakh) <= 0.01);
  assert.ok(Math.abs(breakevenRidershipLakh(0.535) - cs.grid_2045.breakeven_lakh) <= 0.01);
  assert.ok(Math.abs(breakevenRidershipLakh(0.35) - cs.grid_2065.breakeven_lakh) <= 0.01);
  assert.ok(Math.abs(annuityFactor(0.08, 40) - 11.9246) < 0.001);
});

test("Browser 2,000-draw Monte Carlo runs deterministically with zero NaNs", () => {
  const neutral = modelData.pov_presets[0].params;
  const r1 = runBrowserMonteCarlo(neutral, 2000, 42);
  const r2 = runBrowserMonteCarlo(neutral, 2000, 42);
  assert.equal(r1.v2b_stats.median, r2.v2b_stats.median);
  assert.equal(r1.v4b_stats.prob_positive_pct, r2.v4b_stats.prob_positive_pct);
  assert.ok(Number.isFinite(r1.v2b_stats.median));
  assert.ok(Number.isFinite(r1.v4b_stats.median));
  assert.ok(r1.v2b_stats.prob_positive_pct < 10);
});
