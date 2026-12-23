#!/usr/bin/env python3
"""
AareyLifecycleAudit — Pure-Python 40-Year Lifecycle & Monte Carlo Engine
Zero third-party dependencies (stdlib only: json, math, pathlib, random).

Deterministic seed=42, N=10,000 joint Monte Carlo runs.
Exports: web/data/model_data.json
"""
from __future__ import annotations

import json
import math
import random
from pathlib import Path

ENGINE_DIR = Path(__file__).resolve().parent
MAIN_DIR = ENGINE_DIR.parent
OUT_JSON = MAIN_DIR / "web" / "data" / "model_data.json"

# ---------------------------------------------------------------------------
# Shared Model Constants (2025 constant ₹ crore unless noted)
# ---------------------------------------------------------------------------
HORIZON_YEARS = 40
RAMP_YEARS = 20

OPT1_CAPEX_CR = 700.0
AAREY_AREA_HA = 30.0
DD_AREA_HA = 20.82
DD_SAVED_HA = round(AAREY_AREA_HA - DD_AREA_HA, 4)  # 9.18 ha
KANJUR_AREA_HA = 41.0
RF_AREA_HA = 328.0       # ~812 acres
COMM_SAVED_HA = 3.0

TREES_FELLED_TOTAL = 2318
TREES_DD = 446
TREES_SAVED_DD = TREES_FELLED_TOTAL - TREES_DD  # 1,872
STANDING_TCO2_PER_TREE = 0.70
ANNUAL_SEQ_TCO2_PER_TREE = 60.0 / 2318.0
BIOMASS_LOSS_T = TREES_FELLED_TOTAL * STANDING_TCO2_PER_TREE      # 1,622.6
FOREGONE_40YR_SEQ_T = TREES_FELLED_TOTAL * ANNUAL_SEQ_TCO2_PER_TREE * 40.0  # 2,400.0
GROSS_40YR_TREE_DEBT_T = BIOMASS_LOSS_T + FOREGONE_40YR_SEQ_T     # 4,022.6
TREE_SAVED_DD_T = GROSS_40YR_TREE_DEBT_T * (TREES_SAVED_DD / TREES_FELLED_TOTAL)

DD_CAPEX_INC_CR = 1000.0
DD_OM_YR_CR = 10.0
DD_DELAY_2015_YR = 0.30
DD_DELAY_2020_YR = 1.50
DD_EMBODIED_T = 80000.0

KANJUR_DEPOT_CAPEX_CR = 1350.0
KANJUR_CONNECTOR_CAPEX_CR = 2200.0
KANJUR_EXTRA_RAKES_CR = 250.0
KANJUR_DEAD_RUN_YR_CR = 32.5
KANJUR_REV_EXT_STATIONS_CR = 350.0
KANJUR_EMBODIED_T = 125000.0
AAREY_SUNK_EXPOST_CR = 400.0

MODAL_SHIFT = {
    "suburban_rail": {"label": "Suburban Rail (EMU)", "share": 0.26, "ef_g_pkm": 12.0},
    "best_bus":      {"label": "BEST Bus (CNG/EV)",   "share": 0.26, "ef_g_pkm": 35.0},
    "two_wheeler":   {"label": "Two-Wheelers",        "share": 0.20, "ef_g_pkm": 42.0},
    "auto_taxi":     {"label": "Auto / Taxi",         "share": 0.20, "ef_g_pkm": 85.0},
    "private_car":   {"label": "Private Cars",        "share": 0.08, "ef_g_pkm": 145.0},
}
WEIGHTED_DISPLACED_G_PKM = sum(m["share"] * m["ef_g_pkm"] for m in MODAL_SHIFT.values())  # 49.22
AVG_TRIP_KM = 12.0
EQUIV_DAYS_YR = 330.0
STATION_AUX_GWH_YR = 125.0
BASE_TRACTION_GWH_YR = 95.0
BASE_TOTAL_GWH_YR = STATION_AUX_GWH_YR + BASE_TRACTION_GWH_YR  # 220.0
MARGINAL_TRACTION_KWH_PKM = 0.010
EXTRA_FREQ_GWH_PER_LAKH = 6.0


# ---------------------------------------------------------------------------
# Pure Mathematical Helpers (mirrored 1:1 in web/js/physics.js)
# ---------------------------------------------------------------------------
def annuity_factor(r: float, years: int = HORIZON_YEARS) -> float:
    if abs(r) < 1e-9:
        return float(years)
    return (1.0 - (1.0 + r) ** (-years)) / r


def gradual_encroachment_pv_factor(r: float, ramp_years: int = RAMP_YEARS, total_years: int = HORIZON_YEARS) -> float:
    pv = 0.0
    for t in range(1, total_years + 1):
        frac_lost = min(t / ramp_years, 1.0)
        pv += frac_lost / ((1.0 + r) ** t)
    return pv


def annual_carbon_balance(daily_ridership_lakh: float, grid_ef: float) -> dict:
    pax_yr = daily_ridership_lakh * 1e5 * EQUIV_DAYS_YR
    pkm_yr = pax_yr * AVG_TRIP_KM
    displaced_t = pkm_yr * WEIGHTED_DISPLACED_G_PKM / 1e6
    extra_freq_gwh = max(0.0, (daily_ridership_lakh - 6.0) * EXTRA_FREQ_GWH_PER_LAKH)
    energy_kwh = (BASE_TOTAL_GWH_YR + extra_freq_gwh) * 1e6 + pkm_yr * MARGINAL_TRACTION_KWH_PKM
    emitted_t = energy_kwh * grid_ef / 1e3
    return {
        "displaced_t": displaced_t,
        "emitted_t": emitted_t,
        "net_saved_t": displaced_t - emitted_t,
        "total_gwh_yr": energy_kwh / 1e6,
    }


def breakeven_ridership_lakh(grid_ef: float) -> float:
    slope_net_per_lakh = 1e5 * EQUIV_DAYS_YR * AVG_TRIP_KM * (
        WEIGHTED_DISPLACED_G_PKM / 1e6 - MARGINAL_TRACTION_KWH_PKM * grid_ef / 1e3
    )
    fixed_emit_t = BASE_TOTAL_GWH_YR * 1e3 * grid_ef
    r_lin = fixed_emit_t / slope_net_per_lakh
    if r_lin <= 6.0:
        return r_lin
    extra_emit_per_lakh = EXTRA_FREQ_GWH_PER_LAKH * 1e3 * grid_ef
    return (fixed_emit_t - 6.0 * extra_emit_per_lakh) / (slope_net_per_lakh - extra_emit_per_lakh)


def evaluate_scenario(params: dict) -> dict:
    """
    Evaluate all depot options and realized protest payoff for a single parameter vector.
    Returns Net Social Value (NSV > 0 means alternative / protest beats Aarey Single-Decker).
    """
    r = float(params["r"])
    af = annuity_factor(r, HORIZON_YEARS)
    gpv = gradual_encroachment_pv_factor(r, RAMP_YEARS, HORIZON_YEARS)

    aarey_esv = float(params["aarey_esv"])
    kanjur_esv = float(params["kanjur_esv"])
    land = float(params["land"])
    credit = float(params["credit"])
    rev_ext_ben = float(params.get("rev_ext_ben", 45.0))
    delay_2015 = float(params["delay_2015"])
    delay_2020 = float(params["delay_2020"])
    delay_rate = float(params["delay_rate"])  # ₹ cr/day
    delay_yr_cost = delay_rate * 365.0
    overrun = float(params["overrun"])
    enc = float(params["enc"])                # fraction 0..1
    scc = float(params["scc"])
    ridership = float(params.get("ridership", 2.0))
    grid_ef = float(params.get("grid_ef", 0.72))

    # Option 1 absolute social cost
    opt1_abs = OPT1_CAPEX_CR + aarey_esv * AAREY_AREA_HA * af + (GROSS_40YR_TREE_DEBT_T * scc / 1e7)

    # Option 2: Double-Decker (2015 Ex-Ante)
    dd_fin = DD_CAPEX_INC_CR + DD_OM_YR_CR * af + DD_DELAY_2015_YR * delay_yr_cost
    dd_esv = -aarey_esv * DD_SAVED_HA * af
    dd_co2 = (DD_EMBODIED_T - TREE_SAVED_DD_T) * scc / 1e7
    dd_total_inc = dd_fin + dd_esv + dd_co2

    # Helper for Kanjurmarg
    def kanjur(is_rev_ext: bool, delay_yr: float, sunk: float) -> dict:
        cap_net = KANJUR_DEPOT_CAPEX_CR + KANJUR_CONNECTOR_CAPEX_CR - credit + land + sunk
        if not is_rev_ext:
            cap_net += KANJUR_EXTRA_RAKES_CR
            opex_pv = KANJUR_DEAD_RUN_YR_CR * af
        else:
            cap_net += KANJUR_REV_EXT_STATIONS_CR
            opex_pv = -rev_ext_ben * af
        d_cost = delay_yr * delay_yr_cost
        fin_inc = cap_net + opex_pv + d_cost
        esv_delta = (kanjur_esv * KANJUR_AREA_HA - aarey_esv * AAREY_AREA_HA) * af
        co2_delta = (KANJUR_EMBODIED_T - GROSS_40YR_TREE_DEBT_T) * scc / 1e7
        total_inc = fin_inc + esv_delta + co2_delta
        return {
            "cap_net": round(cap_net, 1),
            "opex_pv": round(opex_pv, 1),
            "delay_cost": round(d_cost, 1),
            "fin_inc": round(fin_inc, 1),
            "esv_delta": round(esv_delta, 1),
            "co2_delta": round(co2_delta, 1),
            "total_inc": round(total_inc, 1),
            "nsv": round(-total_inc, 1),
        }

    k3a_2015 = kanjur(False, delay_2015, 0.0)
    k3b_2015 = kanjur(True, delay_2015, 0.0)
    k3b_2020 = kanjur(True, delay_2020, AAREY_SUNK_EXPOST_CR)

    # Actual 2014–2026 outcome (328 ha Reserve Forest + 3 ha commercial saved)
    rf_pv = RF_AREA_HA * enc * aarey_esv * gpv
    comm_pv = COMM_SAVED_HA * aarey_esv * af
    gross_rf_comm = rf_pv + comm_pv
    daily_delay_15mo = 15.0 * 30.4375 * delay_rate

    carb = annual_carbon_balance(ridership, grid_ef)

    return {
        "af_40": round(af, 2),
        "gpv_20": round(gpv, 2),
        "opt1_abs_social_cr": round(opt1_abs, 1),
        "opt2_2015": {
            "fin_inc": round(dd_fin, 1),
            "esv_delta": round(dd_esv, 1),
            "co2_delta": round(dd_co2, 1),
            "total_inc": round(dd_total_inc, 1),
            "nsv": round(-dd_total_inc, 1),
        },
        "opt3a_2015": k3a_2015,
        "opt3b_2015": k3b_2015,
        "opt3b_2020": k3b_2020,
        "actual_2014_26": {
            "rf_pv": round(rf_pv, 1),
            "comm_pv": round(comm_pv, 1),
            "gross_benefit": round(gross_rf_comm, 1),
            "daily_delay_15mo": round(daily_delay_15mo, 1),
            "nsv_daily": round(gross_rf_comm - daily_delay_15mo, 1),
            "overrun_full": round(overrun, 1),
            "nsv_full": round(gross_rf_comm - overrun, 1),
            "bcr_full": round(gross_rf_comm / max(overrun, 1.0), 2),
        },
        "carbon": {
            "yr1_displaced_t": round(carb["displaced_t"], 0),
            "yr1_emitted_t": round(carb["emitted_t"], 0),
            "yr1_net_co2_t": round(carb["net_saved_t"], 0),
            "breakeven_ridership_lakh": round(breakeven_ridership_lakh(grid_ef), 2),
        },
        "esv_symmetry": {
            "aarey_30ha_yr_cr": round(aarey_esv * AAREY_AREA_HA, 1),
            "kanjur_41ha_yr_cr": round(kanjur_esv * KANJUR_AREA_HA, 1),
            "diff_yr_cr": round(aarey_esv * AAREY_AREA_HA - kanjur_esv * KANJUR_AREA_HA, 1),
        },
    }


def quantile(sorted_vals: list[float], q: float) -> float:
    n = len(sorted_vals)
    pos = (n - 1) * q
    lo = int(math.floor(pos))
    hi = min(lo + 1, n - 1)
    frac = pos - lo
    return sorted_vals[lo] * (1.0 - frac) + sorted_vals[hi] * frac


def summarize(vals: list[float]) -> dict:
    sv = sorted(vals)
    n = len(sv)
    mean = sum(sv) / n
    var = sum((x - mean) ** 2 for x in sv) / n
    p_pos = sum(1 for x in sv if x > 0.0) / n * 100.0
    return {
        "mean": round(mean, 1),
        "std": round(math.sqrt(var), 1),
        "p05": round(quantile(sv, 0.05), 1),
        "p10": round(quantile(sv, 0.10), 1),
        "p25": round(quantile(sv, 0.25), 1),
        "median": round(quantile(sv, 0.50), 1),
        "p75": round(quantile(sv, 0.75), 1),
        "p90": round(quantile(sv, 0.90), 1),
        "p95": round(quantile(sv, 0.95), 1),
        "prob_positive_pct": round(p_pos, 1),
    }


def make_histogram(vals: list[float], xmin: float, xmax: float, bins: int = 50) -> dict:
    bw = (xmax - xmin) / bins
    counts = [0] * bins
    for v in vals:
        cv = min(max(v, xmin), xmax - 1e-9)
        idx = int((cv - xmin) / bw)
        if idx >= bins:
            idx = bins - 1
        counts[idx] += 1
    edges = [round(xmin + i * bw, 1) for i in range(bins + 1)]
    return {"xmin": xmin, "xmax": xmax, "bins": bins, "edges": edges, "counts": counts}


def spearman_rank_corr(xs: list[float], ys: list[float]) -> float:
    n = len(xs)
    rx = [0.0] * n
    ry = [0.0] * n
    for rank, idx in enumerate(sorted(range(n), key=lambda i: xs[i])):
        rx[idx] = float(rank)
    for rank, idx in enumerate(sorted(range(n), key=lambda i: ys[i])):
        ry[idx] = float(rank)
    mx = (n - 1) / 2.0
    num = sum((rx[i] - mx) * (ry[i] - mx) for i in range(n))
    den_x = sum((rx[i] - mx) ** 2 for i in range(n))
    den_y = sum((ry[i] - mx) ** 2 for i in range(n))
    return num / math.sqrt(den_x * den_y) if den_x > 0 and den_y > 0 else 0.0


def build_all() -> dict:
    # ------------------------------------------------------------------
    # Module 1: Forensic Cost Overrun Attribution
    # ------------------------------------------------------------------
    dpr_2013 = 23136.0
    revised_2022 = 33405.82
    final_2025 = 37276.0
    total_overrun = final_2025 - dpr_2013

    drivers = [
        {"id": "geology_tbm_scope", "label": "Hard basalt TBM, 8-coach stations & civil (Pkgs 1–7)", "short_label": "Geology & Scope", "central_cr": 5100.0, "low_cr": 4200.0, "high_cr": 5500.0, "share_pct": 36.1},
        {"id": "covid_pandemic", "label": "COVID-19 lockdowns, labor migration & supply shock", "short_label": "COVID-19 Shock", "central_cr": 3400.0, "low_cr": 2800.0, "high_cr": 3800.0, "share_pct": 24.0},
        {"id": "macro_gst_fx", "label": "Macro inflation, GST, land/R&R & JPY/INR FX", "short_label": "Macro / GST / FX", "central_cr": 2840.0, "low_cr": 2200.0, "high_cr": 3200.0, "share_pct": 20.1},
        {"id": "aarey_stay_delay", "label": "Net incremental Aarey stay (~15 mo non-COVID overlap)", "short_label": "Aarey Stay Delay", "central_cr": 2800.0, "low_cr": 1500.0, "high_cr": 4200.0, "share_pct": 19.8},
    ]
    assert abs(sum(d["central_cr"] for d in drivers) - total_overrun) < 1e-6

    jica_idc_day = round(19900.0 * 0.015 / 365.0, 2)  # 0.82
    daily_audit = {
        "mmrcl_claimed_cr_per_day": 5.87,
        "jica_idc_cr_per_day": jica_idc_day,
        "contractor_idle_central_cr_per_day": 2.00,
        "implied_dpr_welfare_cr_per_day": 3.05,
        "actual_ridership_scaled_welfare_cr_per_day": round(3.05 * (2.0 / 13.9), 2),
        "realistic_composite_cr_per_day": 3.42,
        "stay_months_total": 31,
        "covid_overlap_months": 16,
        "net_incremental_months": 15,
        "net_incremental_days": 457,
        "naive_full_stay_days": 944,
        "naive_mmrcl_full_stay_cr": round(5.87 * 944, 1),
        "net_mmrcl_incremental_cr": round(5.87 * 457, 1),
        "net_fiscal_only_cr": round((jica_idc_day + 2.00) * 457, 1),
        "net_realistic_composite_cr": round(3.42 * 457, 1),
    }

    # ------------------------------------------------------------------
    # Module 2: Discount-Rate Tables & Alternative Site Screening
    # ------------------------------------------------------------------
    central_params = {
        "r": 0.08,
        "aarey_esv": 2.50,
        "kanjur_esv": 1.80,
        "land": round(0.40 * 0.0 + 0.45 * 3100.0 + 0.15 * 6431.0, 1),  # 2,359.7
        "credit": 1800.0,
        "rev_ext_ben": 45.0,
        "delay_2015": 1.0,
        "delay_2020": 4.2,
        "delay_rate": 3.42,
        "overrun": 2800.0,
        "enc": 0.25,
        "scc": 8400.0,
        "ridership": 2.0,
        "grid_ef": 0.72,
    }
    discount_tables = {}
    for rv in [0.035, 0.06, 0.08, 0.10]:
        rk = f"{rv*100:.1f}%"
        p_exp = dict(central_params, r=rv)
        p_free = dict(central_params, r=rv, land=0.0)
        e_exp = evaluate_scenario(p_exp)
        e_free = evaluate_scenario(p_free)
        discount_tables[rk] = {
            "r": rv,
            "af_40": e_exp["af_40"],
            "opt1_abs_social_cr": e_exp["opt1_abs_social_cr"],
            "opt2_2015_inc_cr": e_exp["opt2_2015"]["total_inc"],
            "opt3b_2015_free_inc_cr": e_free["opt3b_2015"]["total_inc"],
            "opt3b_2015_exp_inc_cr": e_exp["opt3b_2015"]["total_inc"],
            "opt3a_2015_exp_inc_cr": e_exp["opt3a_2015"]["total_inc"],
            "opt3b_2020_exp_inc_cr": e_exp["opt3b_2020"]["total_inc"],
            "actual_2014_26_nsv_full_cr": e_exp["actual_2014_26"]["nsv_full"],
            "actual_2014_26_bcr_full": e_exp["actual_2014_26"]["bcr_full"],
        }

    # Exact Kanjurmarg corner checks
    af8 = annuity_factor(0.08, HORIZON_YEARS)
    kanjur_free_0delay_3000credit_central = -(
        1350.0 + 2200.0 - 3000.0 + 0.0 + 350.0 - 45.0 * af8
        + (1.80 * 41.0 - 2.50 * 30.0) * af8
        + (125000.0 - GROSS_40YR_TREE_DEBT_T) * 8400.0 / 1e7
    )
    kanjur_extreme_best = -(
        1100.0 + 1800.0 - 3000.0 + 0.0 + 280.0 - 75.0 * af8
        + (0.40 * 41.0 - 8.00 * 30.0) * af8
        + (100000.0 - GROSS_40YR_TREE_DEBT_T) * 8400.0 / 1e7
    )

    screening_matrix = [
        {"site": "BKC / Kalina (Mumbai Univ.)", "area_ha": "25–30", "status": "Rejected", "constraint": "Twin TBM tunnels already bored past site; dismantling would cost several thousand crores + severe disruption."},
        {"site": "Backbay Reclamation", "area_ha": "25–30", "status": "Rejected", "constraint": "CRZ/coastal reclamation pushback, extreme land value, poor southern-terminus geometry."},
        {"site": "Mumbai Port Trust (MbPT)", "area_ha": "25–30", "status": "Rejected", "constraint": "Eastern seaboard location too far from Line 3 alignment; extreme dead mileage & unviable connector."},
        {"site": "Pahadi Goregaon / SRPF", "area_ha": "25–30", "status": "Rejected", "constraint": "Fragmented/encroached parcels below minimum continuous depot footprint; separate legal encumbrances."},
        {"site": "Aarey Single-Decker", "area_ha": "30.0", "status": "Built", "constraint": "2,318 trees felled; Mithi headwaters; ₹700 cr all-in depot; fastest critical-path delivery."},
        {"site": "Aarey Double-Decker", "area_ha": "20.82", "status": "2015 Fallback", "constraint": "446 trees (−81%); +₹750 cr (2015) / ~₹1,000 cr (2025) capex; +80k tCO₂ embodied carbon."},
        {"site": "Kanjurmarg Integrated", "area_ha": "41.0 (102 ac)", "status": "2015 Primary / 2020 Attempt", "constraint": "Salt-pan litigation (SC cleared Line 6 only in early 2026); CRZ-1B wetland; +125k tCO₂ embodied; multi-line hub synergy."},
    ]

    # ------------------------------------------------------------------
    # Module 3: Carbon Audit & Curves
    # ------------------------------------------------------------------
    surviving_saplings = 10000
    sapling_curve = []
    cum = 0.0
    payback_year = None
    for yr in range(1, 41):
        rate = 0.002 if yr <= 5 else (0.008 if yr <= 10 else (0.016 if yr <= 20 else 0.022))
        cum += surviving_saplings * rate
        debt = BIOMASS_LOSS_T + TREES_FELLED_TOTAL * ANNUAL_SEQ_TCO2_PER_TREE * yr
        sapling_curve.append({"year": yr, "sapling_cum_t": round(cum, 1), "debt_cum_t": round(debt, 1)})
        if payback_year is None and cum >= debt:
            payback_year = yr

    dead_run_40yr_co2 = sum(
        3.25e5 * 25.5 * (0.72 + (i / 39.0) * (0.35 - 0.72)) / 1000.0 for i in range(40)
    )
    carbon_curves = {
        "r_grid": [round(0.5 + 0.5 * i, 2) for i in range(35)],  # 0.5 .. 17.5 lakh/day
        "series": {},
    }
    for key, ef in [("grid_2025", 0.72), ("grid_2045", 0.535), ("grid_2065", 0.35)]:
        carbon_curves["series"][key] = {
            "ef": ef,
            "breakeven_lakh": round(breakeven_ridership_lakh(ef), 2),
            "net_t_yr": [round(annual_carbon_balance(r_d, ef)["net_saved_t"], 0) for r_d in carbon_curves["r_grid"]],
        }

    # ------------------------------------------------------------------
    # Module 4: Ecosystem Services
    # ------------------------------------------------------------------
    ecosystem = {
        "sgnp_audit": {
            "area_ha": 10300.0,
            "total_asset_cr": 1500000.0,
            "asset_per_ha_cr": 146.0,
            "annual_flow_cr": 63417.0,
            "recreation_yr_cr": 15721.0,
            "air_health_yr_cr": 514.0,
            "air_linear_per_ha_yr_cr": round(514.0 / 10300.0, 3),
            "water_treatment_yr_cr": 12.0,
            "property_premium_yr_cr": 447.0,
            "naive_30ha_cr": 4380.0,
            "swiss_re_2005_cr": 2250.0,
            "swiss_re_modern_repeat_cr": 20000.0,
        },
        "aarey_tiers": [
            {"tier": "Conservative", "per_ha_yr": 0.60, "total_30ha_yr": 18.0, "pv_r8": round(18.0 * annuity_factor(0.08), 1), "pv_r35": round(18.0 * annuity_factor(0.035), 1)},
            {"tier": "Central",      "per_ha_yr": 2.50, "total_30ha_yr": 75.0, "pv_r8": round(75.0 * annuity_factor(0.08), 1), "pv_r35": round(75.0 * annuity_factor(0.035), 1)},
            {"tier": "High Flood",   "per_ha_yr": 8.00, "total_30ha_yr": 240.0, "pv_r8": round(240.0 * annuity_factor(0.08), 1), "pv_r35": round(240.0 * annuity_factor(0.035), 1)},
        ],
        "kanjur_tiers": [
            {"tier": "Conservative", "per_ha_yr": 0.40, "total_41ha_yr": 16.4, "pv_r8": round(16.4 * annuity_factor(0.08), 1), "pv_r35": round(16.4 * annuity_factor(0.035), 1)},
            {"tier": "Central",      "per_ha_yr": 1.80, "total_41ha_yr": 73.8, "pv_r8": round(73.8 * annuity_factor(0.08), 1), "pv_r35": round(73.8 * annuity_factor(0.035), 1)},
            {"tier": "High Flood",   "per_ha_yr": 5.50, "total_41ha_yr": 225.5, "pv_r8": round(225.5 * annuity_factor(0.08), 1), "pv_r35": round(225.5 * annuity_factor(0.035), 1)},
        ],
    }

    # ------------------------------------------------------------------
    # 6 Stakeholder POV Presets
    # ------------------------------------------------------------------
    pov_defs = [
        {
            "id": "neutral",
            "name": "Neutral Empirical Central",
            "short": "Neutral Central",
            "badge": "Baseline",
            "color": "#1A6B6D",
            "tagline": "Balanced midpoints anchored to 2024–2026 observed ridership, early-2026 court clearance, and dual-floodplain symmetry.",
            "flip_factor": "Kanjurmarg land payout & Aarey flood-tail severity (₹0.6 ↔ ₹8.0 cr/ha/yr).",
            "params": central_params,
        },
        {
            "id": "mmrcl",
            "name": "MMRCL / Transit Urgency Engineer",
            "short": "MMRCL / Transit",
            "badge": "Pro-Aarey",
            "color": "#445B7E",
            "tagline": "Prioritizes rapid commissioning, DPR 13.9L/day ridership welfare (₹5.87 cr/day delay), and high social discount rate (10%).",
            "flip_factor": "Observed 2.0L/day ridership lowers early welfare loss from ₹3.05 to ₹0.44 cr/day and flips Year-1 CO₂ negative.",
            "params": {
                "r": 0.10, "aarey_esv": 0.60, "kanjur_esv": 1.80, "land": 3100.0,
                "credit": 1200.0, "rev_ext_ben": 45.0, "delay_2015": 2.0, "delay_2020": 4.5,
                "delay_rate": 5.87, "overrun": 4200.0, "enc": 0.10, "scc": 4200.0,
                "ridership": 13.9, "grid_ef": 0.72,
            },
        },
        {
            "id": "ecologist",
            "name": "Save Aarey / Urban Forest Ecologist",
            "short": "Forest Ecologist",
            "badge": "Anti-Aarey",
            "color": "#4B7957",
            "tagline": "Applies Ramsey ecological discounting (3.5%), high Mithi flood & corridor value (₹8/ha/yr), ₹0 sovereign transfer, and 40% encroachment risk.",
            "flip_factor": "Kanjurmarg's 41 ha CRZ-1B coastal wetland externality & +125k tCO₂ embodied carbon narrow the site-swap advantage.",
            "params": {
                "r": 0.035, "aarey_esv": 8.00, "kanjur_esv": 0.50, "land": 0.0,
                "credit": 2500.0, "rev_ext_ben": 45.0, "delay_2015": 0.25, "delay_2020": 3.5,
                "delay_rate": 2.40, "overrun": 1500.0, "enc": 0.40, "scc": 16000.0,
                "ridership": 2.0, "grid_ef": 0.72,
            },
        },
        {
            "id": "planner",
            "name": "Integrated Network Planner (Sanjay Kumar)",
            "short": "Network Planner",
            "badge": "Multi-Line Hub",
            "color": "#B58129",
            "tagline": "Credits full multi-line depot consolidation (₹3,000 cr), ₹0 state land transfer, and Kanjurmarg passenger interchange benefits (₹75 cr/yr).",
            "flip_factor": "Even a modest 0.5 yr delay + ₹2,200 cr connector + ₹350 cr stations consume the ₹3,000 cr hub credit.",
            "params": {
                "r": 0.06, "aarey_esv": 3.00, "kanjur_esv": 0.80, "land": 0.0,
                "credit": 3000.0, "rev_ext_ben": 75.0, "delay_2015": 0.5, "delay_2020": 3.8,
                "delay_rate": 3.00, "overrun": 2000.0, "enc": 0.25, "scc": 8400.0,
                "ridership": 6.0, "grid_ef": 0.535,
            },
        },
        {
            "id": "hydrologist",
            "name": "Mumbai Dual-Floodplain Hydrologist",
            "short": "Flood Hydrologist",
            "badge": "Dual Risk",
            "color": "#0F766E",
            "tagline": "Weights BOTH Mithi headwaters (₹7.5/ha/yr) and Thane Creek intertidal salt pans (₹5.5/ha/yr) at low Ramsey discounting (3.5%).",
            "flip_factor": "Both floodplains carry comparable risk; winning 328 ha Reserve Forest status matters far more than swapping one sponge for another.",
            "params": {
                "r": 0.035, "aarey_esv": 7.50, "kanjur_esv": 5.50, "land": 2359.7,
                "credit": 1800.0, "rev_ext_ben": 45.0, "delay_2015": 1.0, "delay_2020": 4.2,
                "delay_rate": 3.42, "overrun": 2800.0, "enc": 0.30, "scc": 12000.0,
                "ridership": 2.0, "grid_ef": 0.72,
            },
        },
        {
            "id": "fiscal",
            "name": "State Finance Auditor (Manoj Saunik)",
            "short": "Finance Auditor",
            "badge": "Fiscal Risk",
            "color": "#C0553A",
            "tagline": "Prices worst-case private claimant salt-pan land risk (₹7,862 cr), 2-yr ex-ante / 4.5-yr ex-post legal delays, and conservative fiscal rates.",
            "flip_factor": "If sovereign transfer resolves title at ₹0 (as occurred for Line 6 in early 2026), Kanjurmarg's penalty shrinks by ₹7,862 cr.",
            "params": {
                "r": 0.08, "aarey_esv": 1.50, "kanjur_esv": 1.50, "land": 7862.0,
                "credit": 1400.0, "rev_ext_ben": 45.0, "delay_2015": 2.0, "delay_2020": 4.5,
                "delay_rate": 4.50, "overrun": 3500.0, "enc": 0.15, "scc": 6000.0,
                "ridership": 2.0, "grid_ef": 0.72,
            },
        },
    ]
    pov_presets = []
    for p in pov_defs:
        item = dict(p)
        item["computed"] = evaluate_scenario(p["params"])
        pov_presets.append(item)

    # ------------------------------------------------------------------
    # 8 Testable Claims (4 Pro-Aarey / MMRCL, 4 Anti-Aarey / Activist)
    # ------------------------------------------------------------------
    claims = [
        {
            "id": "c1_overrun",
            "camp": "pro-aarey",
            "speaker": "Pro-Aarey / Political Narrative",
            "claim_text": "“Aarey protests caused Line 3's entire ₹14,140 cr cost escalation (₹23,136 → ₹37,276 cr).”",
            "verdict_badge": "False (~20% share)",
            "verdict_type": "refuted",
            "what_holds": "The 31-month stay did create a real incremental cost of ₹1,500–₹4,200 cr (central ₹2,800 cr, 19.8% of total overrun).",
            "what_fails": "Hard basalt TBM & 8-coach station scope (36.1%), COVID-19 (24.0%), and macro/GST/FX (20.1%) caused 80.2% of the overrun.",
            "test_preset": {"overrun": 2800.0, "delay_rate": 3.42},
            "highlight_metric": "overrun_share",
            "stress_controls": ["overrun", "delay_rate"],
        },
        {
            "id": "c2_daily_cost",
            "camp": "pro-aarey",
            "speaker": "MMRCL Court Affidavits",
            "claim_text": "“Every day the Aarey depot is delayed costs the public ₹5.87 crore.”",
            "verdict_badge": "Upper Bound Only",
            "verdict_type": "mixed",
            "what_holds": "Fiscal idling + overheads (~₹2.0 cr/day) + JICA ODA interest (~₹0.82 cr/day) + DPR-projected welfare (~₹3.05 cr/day) sum to ₹5.87 cr/day.",
            "what_fails": "Actual observed ridership (~2.0L/day, ~14% of DPR) cuts early-year welfare to ~₹0.44 cr/day, making realistic total ~₹3.42 cr/day — and 16 mo overlapped COVID-19.",
            "test_preset": {"delay_rate": 3.42, "ridership": 2.0},
            "highlight_metric": "daily_delay",
            "stress_controls": ["delay_rate", "ridership"],
        },
        {
            "id": "c3_co2_offset",
            "camp": "pro-aarey",
            "speaker": "MMRCL Environmental Defense",
            "claim_text": "“Line 3 saves 2.61 lakh tonnes CO₂/yr — offsetting 2,700 felled trees within months.”",
            "verdict_badge": "Double Omission",
            "verdict_type": "mixed",
            "what_holds": "Direct tree carbon loss (~4,023 tCO₂ gross 40-yr debt) is genuinely small compared to concrete/steel and high-ridership transit savings.",
            "what_fails": "2.61L tCO₂/yr equals gross displaced road emissions (270.9k t at 13.9L/day) with zero deduction for 220 GWh/yr coal-grid HVAC/traction. At 2.0L/day, Line 3 emits +125.1k tCO₂/yr net.",
            "test_preset": {"ridership": 2.0, "grid_ef": 0.72},
            "highlight_metric": "yr1_net_co2",
            "stress_controls": ["ridership", "grid_ef"],
        },
        {
            "id": "c4_kanjur_risk",
            "camp": "pro-aarey",
            "speaker": "Manoj Saunik Committee (2020)",
            "claim_text": "“Kanjurmarg salt-pan land faces years of title litigation and costly marshy ground stabilization.”",
            "verdict_badge": "Vindicated (2026)",
            "verdict_type": "supported",
            "what_holds": "Bombay HC/SC only cleared Kanjurmarg salt-pan land (for Line 6) in early 2026, and the 2024 civil contract required ₹509–₹547 cr for just 15 ha incl. earthfill.",
            "what_fails": "Downplays the 2015 parallel-resolution option: clearing title during 2016–2020 tunneling could have avoided mid-project critical-path delay.",
            "test_preset": {"land": 3100.0, "delay_2020": 4.2},
            "highlight_metric": "opt3b_2020_nsv",
            "stress_controls": ["land", "delay_2020"],
        },
        {
            "id": "c5_sgnp_146cr",
            "camp": "anti-aarey",
            "speaker": "Save Aarey / Ecological Citations",
            "claim_text": "“Urban forest value is ₹146 cr/ha (per IIT Bombay SGNP study), making 30 ha worth ₹4,380 cr.”",
            "verdict_badge": "Average≠Marginal",
            "verdict_type": "mixed",
            "what_holds": "Aarey's Mithi headwater flood retention, UHI cooling, and corridor biodiversity are real and tail-heavy (modern-2005 flood repeat: ₹20,000 cr insured loss).",
            "what_fails": "Linearly applying ₹146 cr/ha misallocates park-wide tourism (₹15,721 cr/yr) and Tulsi/Vihar drinking-water reservoirs to a fringe plot. Marginal central PV is ₹894 cr (r=8%) to ₹1,602 cr (r=3.5%).",
            "test_preset": {"aarey_esv": 2.50, "r": 0.08},
            "highlight_metric": "aarey_esv_pv",
            "stress_controls": ["aarey_esv", "r"],
        },
        {
            "id": "c6_kanjur_green",
            "camp": "anti-aarey",
            "speaker": "Anti-Aarey / Relocation Advocates",
            "claim_text": "“Moving the depot to Kanjurmarg is an unambiguous environmental win.”",
            "verdict_badge": "False on Full LCA",
            "verdict_type": "refuted",
            "what_holds": "Preserves 30 ha of terrestrial forest fringe and wildlife corridor connectivity bordering SGNP.",
            "what_fails": "Destroys 41 ha of CRZ-1B intertidal coastal salt-pan flood sponge (₹73.8 vs ₹75.0 cr/yr — near dead heat!) AND adds +125,000 tCO₂ embodied carbon (31.1× tree debt).",
            "test_preset": {"aarey_esv": 2.50, "kanjur_esv": 1.80, "scc": 8400.0},
            "highlight_metric": "esv_sym_diff",
            "stress_controls": ["aarey_esv", "kanjur_esv", "scc"],
        },
        {
            "id": "c7_integrated_hub",
            "camp": "anti-aarey",
            "speaker": "Sanjay Kumar Panel (2021)",
            "claim_text": "“An integrated multi-line depot at Kanjurmarg saves ₹1,500–₹4,600 cr and optimizes the network.”",
            "verdict_badge": "Partial (Offset by Connector)",
            "verdict_type": "mixed",
            "what_holds": "Avoiding duplicate standalone depots (e.g., Line 6's ₹547 cr depot) and land footprints yields genuine capital credits of ₹1,200–₹3,000 cr.",
            "what_fails": "The ~5 km connector (₹2,200 cr), extra stabilization (₹1,350 cr), and stations (₹350 cr) exceed the central ₹1,800 cr credit even at ₹0 land and 0 yr delay (NSV: −₹451 cr).",
            "test_preset": {"land": 0.0, "delay_2015": 0.0, "credit": 3000.0, "rev_ext_ben": 75.0},
            "highlight_metric": "opt3b_2015_nsv",
            "stress_controls": ["land", "credit", "delay_2015", "rev_ext_ben"],
        },
        {
            "id": "c8_812_acres",
            "camp": "anti-aarey",
            "speaker": "Institutional / Option-Value Defense",
            "claim_text": "“Even losing the depot, protests paid off by winning 812 acres (328 ha) of Reserve Forest protection.”",
            "verdict_badge": "Conditional (r & Flood Tail)",
            "verdict_type": "mixed",
            "what_holds": "Protecting 328 ha + canceling 3 ha commercial land yields ₹2,989 cr PV at r=3.5% (25% encroachment, central ESV) — beating the ₹2,800 cr overrun (BCR 1.07×).",
            "what_fails": "At r=8.0% central assumptions, BCR drops to 0.48× (−₹1,470 cr net). Only breaks even via ecological discounting, ≥₹8 cr/ha/yr flood-tail risk, or >25% avoided encroachment.",
            "test_preset": {"r": 0.035, "enc": 0.25, "aarey_esv": 2.50, "overrun": 2800.0},
            "highlight_metric": "actual_nsv_full",
            "stress_controls": ["r", "enc", "aarey_esv", "overrun"],
        },
    ]

    # ------------------------------------------------------------------
    # Module 6: Pure-Python Seeded 10,000-Run Monte Carlo (seed=42)
    # ------------------------------------------------------------------
    rng = random.Random(42)
    n_runs = 10000
    rho = 0.55
    sqrt_1_m_rho2 = math.sqrt(1.0 - rho * rho)

    v1_arr, v2a_arr, v2b_arr, v3_arr, v4a_arr, v4b_arr = [], [], [], [], [], []
    v2b_free_arr, v2b_paid_arr = [], []

    # Track inputs for Spearman correlations
    in_land, in_aarey_esv, in_kanjur_esv, in_d15, in_credit, in_r = [], [], [], [], [], []
    in_enc, in_overrun = [], []

    for _ in range(n_runs):
        r = rng.triangular(0.035, 0.100, 0.080)
        af = annuity_factor(r, HORIZON_YEARS)
        gpv = gradual_encroachment_pv_factor(r, RAMP_YEARS, HORIZON_YEARS)
        scc = rng.triangular(4200.0, 16000.0, 8400.0)

        delay_mo = rng.triangular(10.0, 22.0, 15.0)
        d_rate = rng.triangular(2.20, 5.87, 3.42)
        d_yr = d_rate * 365.0
        cost_daily = (delay_mo * 30.4375) * d_rate
        cost_full = rng.triangular(1500.0, 4200.0, 2800.0)

        z1 = rng.gauss(0.0, 1.0)
        z2 = rho * z1 + sqrt_1_m_rho2 * rng.gauss(0.0, 1.0)
        a_esv = min(max(2.35 * math.exp(0.88 * z1), 0.4), 15.0)
        k_esv = min(max(1.70 * math.exp(0.87 * z2), 0.3), 10.5)

        k_dep = rng.triangular(1100.0, 1700.0, 1350.0)
        k_conn = rng.triangular(1800.0, 2800.0, 2200.0)
        k_cred = rng.triangular(1200.0, 3000.0, 1800.0)
        k_rakes = rng.triangular(200.0, 320.0, 250.0)
        k_dead_yr = rng.triangular(25.0, 40.0, 32.5)
        k_sta = rng.triangular(280.0, 450.0, 350.0)
        k_rev_ben = rng.triangular(25.0, 75.0, 45.0)

        u = rng.random()
        if u < 0.40:
            k_land = 0.0
        elif u < 0.85:
            k_land = rng.uniform(2800.0, 3356.0)
        else:
            k_land = rng.uniform(5000.0, 7862.0)

        d15 = rng.triangular(0.0, 2.5, 1.0)
        d20 = rng.triangular(3.5, 5.0, 4.2)
        sunk = rng.triangular(350.0, 450.0, 400.0)

        dd_cap = rng.triangular(750.0, 1250.0, 1000.0)
        dd_om = rng.triangular(7.0, 14.0, 10.0)
        dd_d15 = rng.triangular(0.10, 0.75, 0.30)
        dd_emb = rng.triangular(60000.0, 120000.0, 80000.0)
        k_emb = rng.triangular(100000.0, 160000.0, 125000.0)
        enc = rng.triangular(0.10, 0.40, 0.25)

        v1 = -(dd_cap + dd_om * af + dd_d15 * d_yr - a_esv * DD_SAVED_HA * af + (dd_emb - TREE_SAVED_DD_T) * scc / 1e7)
        esv_k_minus_a = (k_esv * KANJUR_AREA_HA - a_esv * AAREY_AREA_HA) * af
        co2_k = (k_emb - GROSS_40YR_TREE_DEBT_T) * scc / 1e7

        v2a = -(k_dep + k_conn - k_cred + k_land + k_rakes + k_dead_yr * af + d15 * d_yr + esv_k_minus_a + co2_k)
        v2b = -(k_dep + k_conn - k_cred + k_land + k_sta - k_rev_ben * af + d15 * d_yr + esv_k_minus_a + co2_k)
        v3 = -(k_dep + k_conn - k_cred + k_land + k_sta + sunk - k_rev_ben * af + d20 * d_yr + esv_k_minus_a + co2_k)

        rf_comm = RF_AREA_HA * enc * a_esv * gpv + COMM_SAVED_HA * a_esv * af
        v4a = rf_comm - cost_daily
        v4b = rf_comm - cost_full

        v1_arr.append(v1)
        v2a_arr.append(v2a)
        v2b_arr.append(v2b)
        v3_arr.append(v3)
        v4a_arr.append(v4a)
        v4b_arr.append(v4b)
        if k_land == 0.0:
            v2b_free_arr.append(v2b)
        else:
            v2b_paid_arr.append(v2b)

        in_land.append(k_land)
        in_aarey_esv.append(a_esv)
        in_kanjur_esv.append(k_esv)
        in_d15.append(d15)
        in_credit.append(k_cred)
        in_r.append(r)
        in_enc.append(enc)
        in_overrun.append(cost_full)

    # Tornado deterministic swings
    base_v2b = evaluate_scenario(central_params)["opt3b_2015"]["nsv"]
    v2b_tornado = []
    for label, key, lo, hi in [
        ("Kanjurmarg Land Payout (₹0 ↔ ₹7,862 cr)", "land", 0.0, 7862.0),
        ("Ex-Ante Delay (0.0 ↔ 2.5 yrs)", "delay_2015", 0.0, 2.5),
        ("Aarey Marginal ESV (₹0.6 ↔ ₹8.0 cr/ha/yr)", "aarey_esv", 0.6, 8.0),
        ("Kanjurmarg Wetland ESV (₹0.4 ↔ ₹5.5 cr/ha/yr)", "kanjur_esv", 0.4, 5.5),
        ("Shared-Depot Credit (₹1,200 ↔ ₹3,000 cr)", "credit", 1200.0, 3000.0),
        ("Delay Cost Rate (₹2.2 ↔ ₹5.87 cr/day)", "delay_rate", 2.2, 5.87),
        ("Rev-Ext Benefit (₹25 ↔ ₹75 cr/yr)", "rev_ext_ben", 25.0, 75.0),
        ("Social Discount Rate (3.5% ↔ 10.0%)", "r", 0.035, 0.10),
    ]:
        p_lo = dict(central_params, **{key: lo})
        p_hi = dict(central_params, **{key: hi})
        v_lo = evaluate_scenario(p_lo)["opt3b_2015"]["nsv"]
        v_hi = evaluate_scenario(p_hi)["opt3b_2015"]["nsv"]
        v2b_tornado.append({"label": label, "val_lo": v_lo, "val_hi": v_hi, "span": round(abs(v_hi - v_lo), 1)})
    v2b_tornado.sort(key=lambda d: d["span"], reverse=True)

    base_v4 = evaluate_scenario(central_params)["actual_2014_26"]["nsv_full"]
    v4_tornado = []
    for label, key, lo, hi in [
        ("Aarey Marginal ESV (₹0.6 ↔ ₹8.0 cr/ha/yr)", "aarey_esv", 0.6, 8.0),
        ("Full Protest Overrun (₹1,500 ↔ ₹4,200 cr)", "overrun", 1500.0, 4200.0),
        ("Social Discount Rate (3.5% ↔ 10.0%)", "r", 0.035, 0.10),
        ("Counterfactual Encroach. (10% ↔ 40%)", "enc", 0.10, 0.40),
    ]:
        p_lo = dict(central_params, **{key: lo})
        p_hi = dict(central_params, **{key: hi})
        v_lo = evaluate_scenario(p_lo)["actual_2014_26"]["nsv_full"]
        v_hi = evaluate_scenario(p_hi)["actual_2014_26"]["nsv_full"]
        v4_tornado.append({"label": label, "val_lo": v_lo, "val_hi": v_hi, "span": round(abs(v_hi - v_lo), 1)})
    v4_tornado.sort(key=lambda d: d["span"], reverse=True)

    # Reserve Forest deterministic payoff grid
    rf_grid = []
    for enc_f in [0.10, 0.25, 0.40]:
        for rv in [0.035, 0.08]:
            row = {"enc_pct": int(enc_f * 100), "ha_saved": round(RF_AREA_HA * enc_f, 1), "r_pct": round(rv * 100, 1)}
            for lbl, ev in [("cons", 0.6), ("cent", 2.5), ("high", 8.0)]:
                res = evaluate_scenario(dict(central_params, r=rv, enc=enc_f, aarey_esv=ev, overrun=2800.0))["actual_2014_26"]
                row[lbl] = {"gross": res["gross_benefit"], "net": res["nsv_full"], "bcr": res["bcr_full"]}
            rf_grid.append(row)

    output = {
        "meta": {
            "project": "AareyLifecycleAudit",
            "version": "1.0.0",
            "horizon_years": HORIZON_YEARS,
            "currency": "Constant 2025 INR crore",
            "seed": 42,
            "mc_runs": n_runs,
        },
        "constants": {
            "opt1_capex_cr": OPT1_CAPEX_CR,
            "aarey_area_ha": AAREY_AREA_HA,
            "dd_area_ha": DD_AREA_HA,
            "dd_saved_ha": DD_SAVED_HA,
            "kanjur_area_ha": KANJUR_AREA_HA,
            "rf_area_ha": RF_AREA_HA,
            "comm_saved_ha": COMM_SAVED_HA,
            "trees_felled_total": TREES_FELLED_TOTAL,
            "trees_dd": TREES_DD,
            "trees_saved_dd": TREES_SAVED_DD,
            "gross_40yr_tree_debt_t": round(GROSS_40YR_TREE_DEBT_T, 1),
            "tree_saved_dd_t": round(TREE_SAVED_DD_T, 1),
            "dd_embodied_t": DD_EMBODIED_T,
            "kanjur_embodied_t": KANJUR_EMBODIED_T,
            "weighted_displaced_g_pkm": round(WEIGHTED_DISPLACED_G_PKM, 2),
            "avg_trip_km": AVG_TRIP_KM,
            "equiv_days_yr": EQUIV_DAYS_YR,
            "base_total_gwh_yr": BASE_TOTAL_GWH_YR,
            "station_aux_gwh_yr": STATION_AUX_GWH_YR,
            "base_traction_gwh_yr": BASE_TRACTION_GWH_YR,
            "dead_run_40yr_co2_t": round(dead_run_40yr_co2, 0),
        },
        "module1_cost_attribution": {
            "dpr_2013_cr": dpr_2013,
            "revised_2022_cr": revised_2022,
            "final_2025_cr": final_2025,
            "total_overrun_cr": total_overrun,
            "total_overrun_pct": round(total_overrun / dpr_2013 * 100.0, 1),
            "drivers": drivers,
            "daily_delay_audit": daily_audit,
        },
        "module2_lifecycle": {
            "discount_tables": discount_tables,
            "screening_matrix": screening_matrix,
            "kanjur_corner_checks_8pct": {
                "free_land_0delay_3000credit_central_nsv_cr": round(kanjur_free_0delay_3000credit_central, 1),
                "extreme_best_case_nsv_cr": round(kanjur_extreme_best, 1),
            },
        },
        "module3_carbon": {
            "modal_shift": list(MODAL_SHIFT.values()),
            "tree_carbon": {
                "standing_biomass_t": round(BIOMASS_LOSS_T, 1),
                "foregone_40yr_seq_t": round(FOREGONE_40YR_SEQ_T, 1),
                "gross_40yr_debt_t": round(GROSS_40YR_TREE_DEBT_T, 1),
                "mmrcl_20yr_seq_only_t": 1280.0,
                "saplings_planted": 20000,
                "sc_survival_pct": 50.0,
                "surviving_saplings": surviving_saplings,
                "payback_year": payback_year,
                "sapling_40yr_cum_t": sapling_curve[-1]["sapling_cum_t"],
            },
            "sapling_curve": sapling_curve,
            "carbon_curves": carbon_curves,
            "embodied_bars": [
                {"label": "MMRCL 20-yr\nseq. only", "t_co2": 1280.0, "color": "#5EA3A5"},
                {"label": "2,318 trees\n(gross 40-yr)", "t_co2": round(GROSS_40YR_TREE_DEBT_T, 0), "color": "#1A6B6D"},
                {"label": "1-yr delay\n(@13.9L DPR)", "t_co2": round(annual_carbon_balance(13.9, 0.72)["net_saved_t"], 0), "color": "#445B7E"},
                {"label": "Double-Decker\nRCC slab", "t_co2": DD_EMBODIED_T, "color": "#C0553A"},
                {"label": "Kanjurmarg\nconn. + 41 ha", "t_co2": KANJUR_EMBODIED_T, "color": "#8C3220"},
                {"label": "Kanjur 40-yr\ndead-run (3a)", "t_co2": round(dead_run_40yr_co2, 0), "color": "#B58129"},
            ],
            "mmrcl_claimed_annual_t": 261000.0,
            "gross_displaced_at_dpr_13_9l_t": round(annual_carbon_balance(13.9, 0.72)["displaced_t"], 0),
        },
        "module4_ecosystem": ecosystem,
        "module5_reserve_forest": rf_grid,
        "pov_presets": pov_presets,
        "claims": claims,
        "mc": {
            "verdicts": {
                "v1_dd_exante_2015": summarize(v1_arr),
                "v2a_kanjur_exante_2015_deadrun": summarize(v2a_arr),
                "v2b_kanjur_exante_2015_revext": summarize(v2b_arr),
                "v2b_conditional_free_land": summarize(v2b_free_arr),
                "v2b_conditional_paid_land": summarize(v2b_paid_arr),
                "v3_kanjur_expost_2020_revext": summarize(v3_arr),
                "v4a_actual_protest_daily_delay": summarize(v4a_arr),
                "v4b_actual_protest_full_overrun": summarize(v4b_arr),
            },
            "histograms": {
                "v1_dd_exante_2015": make_histogram(v1_arr, -2200, 1600, 48),
                "v2b_kanjur_exante_2015_revext": make_histogram(v2b_arr, -12000, 4500, 48),
                "v3_kanjur_expost_2020_revext": make_histogram(v3_arr, -17000, 1200, 48),
                "v4b_actual_protest_full_overrun": make_histogram(v4b_arr, -6500, 11500, 48),
            },
            "tornado": {
                "v2b_base_cr": base_v2b,
                "v2b_swings": v2b_tornado,
                "v4b_base_cr": base_v4,
                "v4b_swings": v4_tornado,
            },
            "spearman": {
                "v2b": {
                    "land": round(spearman_rank_corr(in_land, v2b_arr), 3),
                    "delay_2015": round(spearman_rank_corr(in_d15, v2b_arr), 3),
                    "aarey_esv": round(spearman_rank_corr(in_aarey_esv, v2b_arr), 3),
                    "kanjur_esv": round(spearman_rank_corr(in_kanjur_esv, v2b_arr), 3),
                    "credit": round(spearman_rank_corr(in_credit, v2b_arr), 3),
                    "r": round(spearman_rank_corr(in_r, v2b_arr), 3),
                },
                "v4b": {
                    "aarey_esv": round(spearman_rank_corr(in_aarey_esv, v4b_arr), 3),
                    "overrun": round(spearman_rank_corr(in_overrun, v4b_arr), 3),
                    "enc": round(spearman_rank_corr(in_enc, v4b_arr), 3),
                    "r": round(spearman_rank_corr(in_r, v4b_arr), 3),
                },
            },
        },
        "sources": [
            {"title": "MMRCL DPR & Revised Estimates (2013/16, 2022, 2025)", "detail": "₹23,136 cr → ₹33,405.82 cr → ₹37,276 cr; JICA ODA ~57.09% (1.15–1.80% p.a.); DPR 13.9L/day (2025) → 17.0L/day (2031)."},
            {"title": "U.P.S. Madan Expert Committee (August 2015)", "detail": "Primary: Kanjurmarg integrated hub. Fallback: Aarey Double-Decker (20.82 ha, 446 trees vs 2,298, +₹750 cr in 2015 INR)."},
            {"title": "Manoj Saunik Committee (January 2020)", "detail": "Warned of 4–5 yr relocation delay, ₹400 cr sunk Aarey civil cost, marshy soil stabilization, and up to ₹7,862 cr private claimant risk."},
            {"title": "Sanjay Kumar Committee (2021)", "detail": "Evaluated multi-line Kanjurmarg integration (Lines 3, 6, 4) with ₹1,500–₹4,600 cr theoretical land/depot optimization."},
            {"title": "Supreme Court & Judicial Records (2019–2026)", "detail": "2,141 + 177 trees felled; ~50% survival audit on 20,000 saplings; Oct 2020 Sec 4 Reserve Forest (~812 acres); early 2026 Line 6 Kanjurmarg clearance."},
            {"title": "2024–2026 Actuals (MMRCL / MMRDA)", "detail": "Line 3 phased opening Oct 2024–Oct 2025; actual weekday ridership 1.41–2.24L/day; Line 6 Kanjurmarg depot award ₹509–₹547.45 cr (15 ha)."},
            {"title": "Prof. Haripriya Gundimeda (IIT Bombay, 2022)", "detail": "SGNP valuation: ₹15 lakh cr asset (₹146 cr/ha), ₹63,417 cr/yr; ₹514 cr/yr air/health; ₹15,721 cr/yr recreation; ₹12 cr/yr water."},
            {"title": "IIT Bombay Modal Shift & LCA Literature", "detail": "Modal shift shares (26% rail, 26% bus, 20% 2W, 20% auto/taxi, 8% car); UG metro embodied ~17,300 tCO₂/TKM vs elevated ~3,200 tCO₂/TKM."},
            {"title": "Swiss Re Mumbai Flood Risk Baseline", "detail": "2005 deluge ₹2,250 cr insured loss (~$500M in 2005); modern-density repeat estimate ~₹20,000 cr insured loss."},
        ],
    }

    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(output, indent=2), encoding="utf-8")
    raw_txt = OUT_JSON.read_text(encoding="utf-8")
    assert "NaN" not in raw_txt and "Infinity" not in raw_txt, "NaN/Infinity in JSON!"
    return output


def main() -> None:
    data = build_all()
    print(f"Wrote {OUT_JSON} ({OUT_JSON.stat().st_size / 1024:.1f} KB)")
    print("MC Verdicts (pure Python seed=42, N=10,000):")
    for k, st in data["mc"]["verdicts"].items():
        print(f"  {k:34s} | P(>0)={st['prob_positive_pct']:5.1f}% | Med=₹{st['median']:+8,.1f} | P10..P90=[{st['p10']:+,.0f}, {st['p90']:+,.0f}]")
    print(f"Carbon breakeven (2025/2045/2065): {data['module3_carbon']['carbon_curves']['series']['grid_2025']['breakeven_lakh']} / {data['module3_carbon']['carbon_curves']['series']['grid_2045']['breakeven_lakh']} / {data['module3_carbon']['carbon_curves']['series']['grid_2065']['breakeven_lakh']} L/day")
    print("POV Neutral vs Ecologist vs MMRCL (actual NSV full):")
    for p in data["pov_presets"]:
        print(f"  {p['id']:12s} | Opt3b_2015=₹{p['computed']['opt3b_2015']['nsv']:+8,.1f} | ActualFull=₹{p['computed']['actual_2014_26']['nsv_full']:+8,.1f} | Yr1CO2={p['computed']['carbon']['yr1_net_co2_t']:+9,.0f}")


if __name__ == "__main__":
    main()
