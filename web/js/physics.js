// Pure ES module mirroring main/engine/aarey_model.py 1:1.
// Zero dependencies, strictly deterministic when seeded.

export const CONSTANTS = {
  HORIZON_YEARS: 40,
  RAMP_YEARS: 20,
  OPT1_CAPEX_CR: 700.0,
  AAREY_AREA_HA: 30.0,
  DD_AREA_HA: 20.82,
  DD_SAVED_HA: 9.18,
  KANJUR_AREA_HA: 41.0,
  RF_AREA_HA: 328.0,
  COMM_SAVED_HA: 3.0,
  TREES_FELLED_TOTAL: 2318,
  TREES_DD: 446,
  TREES_SAVED_DD: 1872,
  GROSS_40YR_TREE_DEBT_T: 2318 * 0.70 + 60.0 * 40.0, // 4022.6
  TREE_SAVED_DD_T: (2318 * 0.70 + 60.0 * 40.0) * (1872 / 2318),
  DD_CAPEX_INC_CR: 1000.0,
  DD_OM_YR_CR: 10.0,
  DD_DELAY_2015_YR: 0.30,
  DD_DELAY_2020_YR: 1.50,
  DD_EMBODIED_T: 80000.0,
  KANJUR_DEPOT_CAPEX_CR: 1350.0,
  KANJUR_CONNECTOR_CAPEX_CR: 2200.0,
  KANJUR_EXTRA_RAKES_CR: 250.0,
  KANJUR_DEAD_RUN_YR_CR: 32.5,
  KANJUR_REV_EXT_STATIONS_CR: 350.0,
  KANJUR_EMBODIED_T: 125000.0,
  AAREY_SUNK_EXPOST_CR: 400.0,
  WEIGHTED_DISPLACED_G_PKM: 0.26 * 12 + 0.26 * 35 + 0.20 * 42 + 0.20 * 85 + 0.08 * 145, // 49.22
  AVG_TRIP_KM: 12.0,
  EQUIV_DAYS_YR: 330.0,
  BASE_TOTAL_GWH_YR: 220.0,
  MARGINAL_TRACTION_KWH_PKM: 0.010,
  EXTRA_FREQ_GWH_PER_LAKH: 6.0,
};

const round1 = (x) => Math.round(x * 10) / 10;
const round2 = (x) => Math.round(x * 100) / 100;

export function annuityFactor(r, years = CONSTANTS.HORIZON_YEARS) {
  if (Math.abs(r) < 1e-9) return years;
  return (1.0 - Math.pow(1.0 + r, -years)) / r;
}

export function gradualEncroachmentPvFactor(
  r,
  rampYears = CONSTANTS.RAMP_YEARS,
  totalYears = CONSTANTS.HORIZON_YEARS
) {
  let pv = 0.0;
  for (let t = 1; t <= totalYears; t += 1) {
    const frac = Math.min(t / rampYears, 1.0);
    pv += frac / Math.pow(1.0 + r, t);
  }
  return pv;
}

export function annualCarbonBalance(dailyRidershipLakh, gridEf) {
  const paxYr = dailyRidershipLakh * 1e5 * CONSTANTS.EQUIV_DAYS_YR;
  const pkmYr = paxYr * CONSTANTS.AVG_TRIP_KM;
  const displacedT = (pkmYr * CONSTANTS.WEIGHTED_DISPLACED_G_PKM) / 1e6;
  const extraFreqGwh = Math.max(0.0, (dailyRidershipLakh - 6.0) * CONSTANTS.EXTRA_FREQ_GWH_PER_LAKH);
  const energyKwh = (CONSTANTS.BASE_TOTAL_GWH_YR + extraFreqGwh) * 1e6 + pkmYr * CONSTANTS.MARGINAL_TRACTION_KWH_PKM;
  const emittedT = (energyKwh * gridEf) / 1e3;
  return {
    displaced_t: displacedT,
    emitted_t: emittedT,
    net_saved_t: displacedT - emittedT,
    total_gwh_yr: energyKwh / 1e6,
  };
}

export function breakevenRidershipLakh(gridEf) {
  const slopeNetPerLakh =
    1e5 * CONSTANTS.EQUIV_DAYS_YR * CONSTANTS.AVG_TRIP_KM *
    (CONSTANTS.WEIGHTED_DISPLACED_G_PKM / 1e6 - (CONSTANTS.MARGINAL_TRACTION_KWH_PKM * gridEf) / 1e3);
  const fixedEmitT = CONSTANTS.BASE_TOTAL_GWH_YR * 1e3 * gridEf;
  const rLin = fixedEmitT / slopeNetPerLakh;
  if (rLin <= 6.0) return rLin;
  const extraEmitPerLakh = CONSTANTS.EXTRA_FREQ_GWH_PER_LAKH * 1e3 * gridEf;
  return (fixedEmitT - 6.0 * extraEmitPerLakh) / (slopeNetPerLakh - extraEmitPerLakh);
}

export function evaluateScenario(params) {
  const r = Number(params.r);
  const af = annuityFactor(r, CONSTANTS.HORIZON_YEARS);
  const gpv = gradualEncroachmentPvFactor(r, CONSTANTS.RAMP_YEARS, CONSTANTS.HORIZON_YEARS);

  const aareyEsv = Number(params.aarey_esv);
  const kanjurEsv = Number(params.kanjur_esv);
  const land = Number(params.land);
  const credit = Number(params.credit);
  const revExtBen = Number(params.rev_ext_ben ?? 45.0);
  const delay2015 = Number(params.delay_2015);
  const delay2020 = Number(params.delay_2020);
  const delayRate = Number(params.delay_rate);
  const delayYrCost = delayRate * 365.0;
  const overrun = Number(params.overrun);
  const enc = Number(params.enc);
  const scc = Number(params.scc);
  const ridership = Number(params.ridership ?? 2.0);
  const gridEf = Number(params.grid_ef ?? 0.72);

  const opt1Abs =
    CONSTANTS.OPT1_CAPEX_CR +
    aareyEsv * CONSTANTS.AAREY_AREA_HA * af +
    (CONSTANTS.GROSS_40YR_TREE_DEBT_T * scc) / 1e7;

  const ddFin =
    CONSTANTS.DD_CAPEX_INC_CR +
    CONSTANTS.DD_OM_YR_CR * af +
    CONSTANTS.DD_DELAY_2015_YR * delayYrCost;
  const ddEsv = -aareyEsv * CONSTANTS.DD_SAVED_HA * af;
  const ddCo2 = ((CONSTANTS.DD_EMBODIED_T - CONSTANTS.TREE_SAVED_DD_T) * scc) / 1e7;
  const ddTotalInc = ddFin + ddEsv + ddCo2;

  function kanjur(isRevExt, delayYr, sunk) {
    let capNet =
      CONSTANTS.KANJUR_DEPOT_CAPEX_CR +
      CONSTANTS.KANJUR_CONNECTOR_CAPEX_CR -
      credit + land + sunk;
    let opexPv;
    if (!isRevExt) {
      capNet += CONSTANTS.KANJUR_EXTRA_RAKES_CR;
      opexPv = CONSTANTS.KANJUR_DEAD_RUN_YR_CR * af;
    } else {
      capNet += CONSTANTS.KANJUR_REV_EXT_STATIONS_CR;
      opexPv = -revExtBen * af;
    }
    const dCost = delayYr * delayYrCost;
    const finInc = capNet + opexPv + dCost;
    const esvDelta = (kanjurEsv * CONSTANTS.KANJUR_AREA_HA - aareyEsv * CONSTANTS.AAREY_AREA_HA) * af;
    const co2Delta = ((CONSTANTS.KANJUR_EMBODIED_T - CONSTANTS.GROSS_40YR_TREE_DEBT_T) * scc) / 1e7;
    const totalInc = finInc + esvDelta + co2Delta;
    return {
      cap_net: round1(capNet),
      opex_pv: round1(opexPv),
      delay_cost: round1(dCost),
      fin_inc: round1(finInc),
      esv_delta: round1(esvDelta),
      co2_delta: round1(co2Delta),
      total_inc: round1(totalInc),
      nsv: round1(-totalInc),
    };
  }

  const k3a2015 = kanjur(false, delay2015, 0.0);
  const k3b2015 = kanjur(true, delay2015, 0.0);
  const k3b2020 = kanjur(true, delay2020, CONSTANTS.AAREY_SUNK_EXPOST_CR);

  const rfPv = CONSTANTS.RF_AREA_HA * enc * aareyEsv * gpv;
  const commPv = CONSTANTS.COMM_SAVED_HA * aareyEsv * af;
  const grossRfComm = rfPv + commPv;
  const dailyDelay15mo = 15.0 * 30.4375 * delayRate;

  const carb = annualCarbonBalance(ridership, gridEf);

  return {
    af_40: round2(af),
    gpv_20: round2(gpv),
    opt1_abs_social_cr: round1(opt1Abs),
    opt2_2015: {
      fin_inc: round1(ddFin),
      esv_delta: round1(ddEsv),
      co2_delta: round1(ddCo2),
      total_inc: round1(ddTotalInc),
      nsv: round1(-ddTotalInc),
    },
    opt3a_2015: k3a2015,
    opt3b_2015: k3b2015,
    opt3b_2020: k3b2020,
    actual_2014_26: {
      rf_pv: round1(rfPv),
      comm_pv: round1(commPv),
      gross_benefit: round1(grossRfComm),
      daily_delay_15mo: round1(dailyDelay15mo),
      nsv_daily: round1(grossRfComm - dailyDelay15mo),
      overrun_full: round1(overrun),
      nsv_full: round1(grossRfComm - overrun),
      bcr_full: round2(grossRfComm / Math.max(overrun, 1.0)),
    },
    carbon: {
      yr1_displaced_t: Math.round(carb.displaced_t),
      yr1_emitted_t: Math.round(carb.emitted_t),
      yr1_net_co2_t: Math.round(carb.net_saved_t),
      breakeven_ridership_lakh: round2(breakevenRidershipLakh(gridEf)),
    },
    esv_symmetry: {
      aarey_30ha_yr_cr: round1(aareyEsv * CONSTANTS.AAREY_AREA_HA),
      kanjur_41ha_yr_cr: round1(kanjurEsv * CONSTANTS.KANJUR_AREA_HA),
      diff_yr_cr: round1(aareyEsv * CONSTANTS.AAREY_AREA_HA - kanjurEsv * CONSTANTS.KANJUR_AREA_HA),
    },
  };
}

export function evaluateClaimMetric(claimId, params, ev) {
  const af = annuityFactor(Number(params.r), CONSTANTS.HORIZON_YEARS);
  switch (claimId) {
    case "c1_overrun": {
      const share = (Number(params.overrun) / 14140.0) * 100.0;
      const holds = share >= 60;
      return {
        label: `Share of ₹14,140 cr overrun: ${share.toFixed(1)}% (₹${Number(params.overrun).toLocaleString("en-IN")} cr)`,
        status: holds ? "PASSES" : share >= 30 ? "PARTIAL" : "FAILS",
        tone: holds ? "sage" : share >= 30 ? "amber" : "terra",
      };
    }
    case "c2_daily_cost": {
      const scaledWelfare = 3.05 * (Number(params.ridership) / 13.9);
      const implied = 0.82 + 2.0 + scaledWelfare;
      const diff = Number(params.delay_rate) - implied;
      const ok = Number(params.ridership) >= 11.0 && Number(params.delay_rate) >= 5.0;
      return {
        label: `Implied fiscal+welfare: ₹${implied.toFixed(2)} cr/day (slider ₹${Number(params.delay_rate).toFixed(2)}/day, Δ ${diff >= 0 ? "+" : ""}${diff.toFixed(2)})`,
        status: ok ? "PASSES AT DPR" : "UPPER BOUND",
        tone: ok ? "sage" : "amber",
      };
    }
    case "c3_co2_offset": {
      const net = ev.carbon.yr1_net_co2_t;
      const pass = net >= 200000;
      const positive = net > 0;
      return {
        label: `Yr-1 Net CO₂: ${net >= 0 ? "+" : ""}${net.toLocaleString("en-IN")} t/yr (BE: ${ev.carbon.breakeven_ridership_lakh.toFixed(2)} L/day)`,
        status: pass ? "PASSES" : positive ? "PARTIAL SAVER" : "NET EMITTER",
        tone: pass ? "sage" : positive ? "amber" : "terra",
      };
    }
    case "c4_kanjur_risk": {
      const nsv = ev.opt3b_2020.nsv;
      const bad = nsv < -3000;
      return {
        label: `2020 Ex-Post Relocation NSV: ₹${nsv >= 0 ? "+" : ""}${nsv.toLocaleString("en-IN")} cr`,
        status: bad ? "SUPPORTED" : nsv < 0 ? "MODERATE RISK" : "REFUTED",
        tone: bad ? "sage" : nsv < 0 ? "amber" : "terra",
      };
    }
    case "c5_sgnp_146cr": {
      const pv = Number(params.aarey_esv) * 30.0 * af;
      const pass = pv >= 3500;
      return {
        label: `30 ha Marginal PV: ₹${Math.round(pv).toLocaleString("en-IN")} cr (vs ₹4,380 cr naive SGNP)`,
        status: pass ? "NEAR CLAIM" : pv >= 1200 ? "MODERATE" : "BELOW CLAIM",
        tone: pass ? "sage" : pv >= 1200 ? "amber" : "terra",
      };
    }
    case "c6_kanjur_green": {
      const diff = ev.esv_symmetry.diff_yr_cr;
      const co2 = Math.round(((125000 - CONSTANTS.GROSS_40YR_TREE_DEBT_T) * Number(params.scc)) / 1e7);
      const win = diff > 30;
      return {
        label: `ESV Δ (Aarey − Kanjur): ${diff >= 0 ? "+" : ""}₹${diff.toFixed(1)} cr/yr · Embodied CO₂ cost: ₹${co2} cr`,
        status: win ? "GREEN WIN" : diff > -10 ? "NEAR DEAD HEAT" : "WORSE SITE",
        tone: win ? "sage" : diff > -10 ? "amber" : "terra",
      };
    }
    case "c7_integrated_hub": {
      const nsv = ev.opt3b_2015.nsv;
      return {
        label: `2015 Ex-Ante Kanjurmarg Rev-Ext NSV: ₹${nsv >= 0 ? "+" : ""}${nsv.toLocaleString("en-IN")} cr`,
        status: nsv > 0 ? "BEATS AAREY" : nsv > -1500 ? "NEAR BREAKEVEN" : "NET LOSS",
        tone: nsv > 0 ? "sage" : nsv > -1500 ? "amber" : "terra",
      };
    }
    case "c8_812_acres": {
      const nsv = ev.actual_2014_26.nsv_full;
      const bcr = ev.actual_2014_26.bcr_full;
      return {
        label: `812-Ac Net Payoff: ₹${nsv >= 0 ? "+" : ""}${nsv.toLocaleString("en-IN")} cr (BCR ${bcr.toFixed(2)}×)`,
        status: nsv > 0 ? "PAID OFF" : bcr >= 0.7 ? "NEAR BREAKEVEN" : "NET COST",
        tone: nsv > 0 ? "sage" : bcr >= 0.7 ? "amber" : "terra",
      };
    }
    default:
      return { label: "—", status: "—", tone: "indigo" };
  }
}

// Fast deterministic Mulberry32 PRNG for interactive browser Monte Carlo
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleTriangular(rng, low, high, mode) {
  const u = rng();
  const c = (mode - low) / (high - low);
  if (u < c) return low + Math.sqrt(u * (high - low) * (mode - low));
  return high - Math.sqrt((1 - u) * (high - low) * (high - mode));
}

function sampleNormal(rng) {
  const u1 = Math.max(rng(), 1e-12);
  const u2 = rng();
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

function makeHist(arr, xmin, xmax, bins = 40) {
  const bw = (xmax - xmin) / bins;
  const counts = new Array(bins).fill(0);
  for (const v of arr) {
    const cv = Math.min(Math.max(v, xmin), xmax - 1e-9);
    const idx = Math.min(bins - 1, Math.floor((cv - xmin) / bw));
    counts[idx] += 1;
  }
  const edges = [];
  for (let i = 0; i <= bins; i += 1) edges.push(round1(xmin + i * bw));
  return { xmin, xmax, bins, edges, counts };
}

function statsOf(arr) {
  const s = [...arr].sort((a, b) => a - b);
  const n = s.length;
  const q = (p) => {
    const pos = (n - 1) * p;
    const lo = Math.floor(pos);
    const hi = Math.min(lo + 1, n - 1);
    return s[lo] * (1 - (pos - lo)) + s[hi] * (pos - lo);
  };
  const pPos = (s.filter((x) => x > 0).length / n) * 100.0;
  return {
    median: round1(q(0.5)),
    p10: round1(q(0.1)),
    p90: round1(q(0.9)),
    prob_positive_pct: round1(pPos),
  };
}

// Re-centers uncertainty distributions around the user's sandbox sliders
export function runBrowserMonteCarlo(centerParams, nRuns = 2000, seed = 42) {
  const rng = mulberry32(seed);
  const rMode = Number(centerParams.r);
  const aMode = Number(centerParams.aarey_esv);
  const kMode = Number(centerParams.kanjur_esv);
  const landCenter = Number(centerParams.land);
  const creditMode = Number(centerParams.credit);
  const d15Mode = Number(centerParams.delay_2015);
  const overrunMode = Number(centerParams.overrun);
  const encMode = Number(centerParams.enc);
  const sccMode = Number(centerParams.scc);
  const dRateMode = Number(centerParams.delay_rate);
  const revBenMode = Number(centerParams.rev_ext_ben ?? 45.0);

  const v2b = [];
  const v4b = [];
  const rho = 0.55;
  const sRho = Math.sqrt(1 - rho * rho);

  for (let i = 0; i < nRuns; i += 1) {
    const r = Math.min(0.12, Math.max(0.02, sampleTriangular(rng, Math.max(0.02, rMode - 0.02), Math.min(0.12, rMode + 0.02), rMode)));
    const af = annuityFactor(r);
    const gpv = gradualEncroachmentPvFactor(r);
    const z1 = sampleNormal(rng);
    const z2 = rho * z1 + sRho * sampleNormal(rng);
    const aEsv = Math.min(15.0, Math.max(0.3, aMode * Math.exp(0.45 * z1)));
    const kEsv = Math.min(10.5, Math.max(0.2, kMode * Math.exp(0.45 * z2)));
    const land = Math.max(0, sampleTriangular(rng, Math.max(0, landCenter - 1200), landCenter + 1600, landCenter));
    const credit = sampleTriangular(rng, Math.max(800, creditMode - 500), creditMode + 600, creditMode);
    const d15 = sampleTriangular(rng, Math.max(0, d15Mode - 0.5), d15Mode + 0.9, d15Mode);
    const dRate = sampleTriangular(rng, Math.max(1.5, dRateMode - 0.8), dRateMode + 1.2, dRateMode);
    const overrun = sampleTriangular(rng, Math.max(800, overrunMode - 700), overrunMode + 900, overrunMode);
    const enc = Math.min(0.6, Math.max(0.05, sampleTriangular(rng, Math.max(0.05, encMode - 0.10), Math.min(0.60, encMode + 0.12), encMode)));
    const scc = sampleTriangular(rng, Math.max(2000, sccMode * 0.6), sccMode * 1.5, sccMode);
    const revBen = sampleTriangular(rng, Math.max(10, revBenMode - 15), revBenMode + 20, revBenMode);

    const kConn = sampleTriangular(rng, 1800, 2800, 2200);
    const kDep = sampleTriangular(rng, 1100, 1700, 1350);
    const kEmb = sampleTriangular(rng, 100000, 160000, 125000);

    const esvDelta = (kEsv * CONSTANTS.KANJUR_AREA_HA - aEsv * CONSTANTS.AAREY_AREA_HA) * af;
    const co2Delta = ((kEmb - CONSTANTS.GROSS_40YR_TREE_DEBT_T) * scc) / 1e7;
    const valV2b = -(kDep + kConn - credit + land + 350 - revBen * af + d15 * dRate * 365 + esvDelta + co2Delta);
    const valV4b = CONSTANTS.RF_AREA_HA * enc * aEsv * gpv + CONSTANTS.COMM_SAVED_HA * aEsv * af - overrun;

    v2b.push(valV2b);
    v4b.push(valV4b);
  }

  return {
    v2b_stats: statsOf(v2b),
    v4b_stats: statsOf(v4b),
    v2b_hist: makeHist(v2b, -12000, 6000, 42),
    v4b_hist: makeHist(v4b, -6000, 16000, 42),
  };
}
