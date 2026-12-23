import {
  annualCarbonBalance,
  breakevenRidershipLakh,
  evaluateClaimMetric,
  evaluateScenario,
  runBrowserMonteCarlo,
} from "./physics.js";
import {
  renderCarbonCurves,
  renderEmbodiedBars,
  renderHistogram,
  renderPovMatrix,
  renderSandboxBars,
  renderSaplingPayback,
  renderTornado,
  renderWaterfall,
} from "./charts.js";

const SLIDERS = [
  { key: "r", label: "Real Discount Rate (r)", min: 0.025, max: 0.12, step: 0.005, fmt: (v) => `${(v * 100).toFixed(1)}%` },
  { key: "aarey_esv", label: "Aarey Marginal ESV (₹ cr/ha/yr)", min: 0.4, max: 10.0, step: 0.1, fmt: (v) => `₹${v.toFixed(1)}` },
  { key: "kanjur_esv", label: "Kanjurmarg Wetland ESV (₹ cr/ha/yr)", min: 0.2, max: 8.0, step: 0.1, fmt: (v) => `₹${v.toFixed(1)}` },
  { key: "land", label: "Kanjurmarg Land Payout (₹ cr)", min: 0, max: 8000, step: 100, fmt: (v) => `₹${Math.round(v).toLocaleString("en-IN")}` },
  { key: "credit", label: "Shared-Depot Credit (₹ cr)", min: 800, max: 3500, step: 100, fmt: (v) => `₹${Math.round(v).toLocaleString("en-IN")}` },
  { key: "delay_2015", label: "2015 Ex-Ante Delay (years)", min: 0, max: 3.5, step: 0.1, fmt: (v) => `${v.toFixed(1)} yr` },
  { key: "delay_2020", label: "2020 Ex-Post Delay (years)", min: 2.0, max: 6.0, step: 0.1, fmt: (v) => `${v.toFixed(1)} yr` },
  { key: "delay_rate", label: "Delay Cost Rate (₹ cr/day)", min: 1.8, max: 6.5, step: 0.05, fmt: (v) => `₹${v.toFixed(2)}` },
  { key: "overrun", label: "Actual Protest Overrun (₹ cr)", min: 1000, max: 5000, step: 100, fmt: (v) => `₹${Math.round(v).toLocaleString("en-IN")}` },
  { key: "enc", label: "812-Ac Encroachment Saved (%)", min: 0.05, max: 0.50, step: 0.01, fmt: (v) => `${Math.round(v * 100)}%` },
  { key: "scc", label: "Social Cost of Carbon (₹/tCO₂)", min: 2000, max: 20000, step: 200, fmt: (v) => `₹${Math.round(v).toLocaleString("en-IN")}` },
  { key: "ridership", label: "Line 3 Ridership (Lakh/day)", min: 1.0, max: 17.5, step: 0.1, fmt: (v) => `${v.toFixed(1)} L` },
  { key: "grid_ef", label: "Grid Emission Factor (kg/kWh)", min: 0.20, max: 0.90, step: 0.01, fmt: (v) => `${v.toFixed(2)}` },
];

const fmtCrS = (v) => `${v >= 0 ? "+" : "−"}₹${Math.abs(Math.round(v)).toLocaleString("en-IN")} cr`;
const clsVal = (v) => (v >= 0 ? "val-pos" : "val-neg");

let MODEL = null;
let state = {
  tab: "overview",
  pov: "neutral",
  camp: "all",
  selectedClaim: null,
  params: null,
};

function readUrlState() {
  const hash = (window.location.hash || "").replace(/^#/, "");
  const [tabPart, qPart] = hash.split("?");
  const validTabs = ["overview", "pov", "claims", "carbon", "montecarlo", "methods"];
  if (validTabs.includes(tabPart)) state.tab = tabPart;
  const sp = new URLSearchParams(qPart || window.location.search);
  const pov = sp.get("pov");
  if (pov && MODEL.pov_presets.some((p) => p.id === pov)) state.pov = pov;
  const preset = MODEL.pov_presets.find((p) => p.id === state.pov);
  state.params = { ...preset.params };
  SLIDERS.forEach((s) => {
    if (sp.has(s.key)) {
      const val = Number(sp.get(s.key));
      if (Number.isFinite(val)) state.params[s.key] = Math.min(s.max, Math.max(s.min, val));
    }
  });
}

function buildShareUrl() {
  const sp = new URLSearchParams();
  sp.set("pov", state.pov);
  SLIDERS.forEach((s) => sp.set(s.key, String(state.params[s.key])));
  return `${window.location.origin}${window.location.pathname}#${state.tab}?${sp.toString()}`;
}

function switchTab(tab) {
  state.tab = tab;
  document.querySelectorAll(".tab-btn").forEach((b) => {
    const active = b.dataset.tab === tab;
    b.classList.toggle("active", active);
    b.setAttribute("aria-selected", active ? "true" : "false");
  });
  document.querySelectorAll(".tab-panel").forEach((p) => {
    p.classList.toggle("active", p.id === `panel-${tab}`);
  });
  history.replaceState(null, "", `#${tab}`);
  if (tab === "pov") renderPovTab();
  if (tab === "claims") updateSandboxViews();
  if (tab === "carbon") renderCarbonTab();
  if (tab === "montecarlo") renderMonteCarloTab();
}

function renderOverview() {
  const vd = MODEL.mc.verdicts;
  const m1 = MODEL.module1_cost_attribution;
  const da = m1.daily_delay_audit;

  const kpis = [
    { cls: "terra", label: "2015 Kanjurmarg Rev-Ext", val: `${vd.v2b_kanjur_exante_2015_revext.prob_positive_pct.toFixed(1)}% P(>0)`, note: `Med ${fmtCrS(vd.v2b_kanjur_exante_2015_revext.median)} (free land: ${vd.v2b_conditional_free_land.prob_positive_pct.toFixed(1)}%)` },
    { cls: "terra", label: "2020 Ex-Post Relocation", val: `${vd.v3_kanjur_expost_2020_revext.prob_positive_pct.toFixed(1)}% P(>0)`, note: `Med ${fmtCrS(vd.v3_kanjur_expost_2020_revext.median)} (+4.2 yr delay)` },
    { cls: "sage", label: "Actual Outcome (812-Ac RF)", val: `${vd.v4b_actual_protest_full_overrun.prob_positive_pct.toFixed(1)}% P(>0)`, note: `vs daily delay: ${vd.v4a_actual_protest_daily_delay.prob_positive_pct.toFixed(1)}% · BCR 1.07× at r=3.5%` },
    { cls: "indigo", label: "Net Protest Overrun Share", val: `${m1.drivers[3].share_pct}%`, note: `₹2,800 cr of +₹14,140 cr total (+61.1%)` },
  ];
  document.getElementById("overview-kpis").innerHTML = kpis.map((k) => `
    <div class="kpi-card ${k.cls}">
      <div class="kpi-label">${k.label}</div>
      <div class="kpi-val">${k.val}</div>
      <div class="kpi-note">${k.note}</div>
    </div>
  `).join("");

  renderWaterfall("#chart-waterfall", m1);

  document.getElementById("table-daily-audit").innerHTML = `
    <table>
      <thead><tr><th>Component</th><th class="num">₹ cr/day</th><th class="num">Basis</th></tr></thead>
      <tbody>
        <tr><td>JICA ODA interest (~1.5% p.a.)</td><td class="num">₹${da.jica_idc_cr_per_day.toFixed(2)}</td><td class="num">~₹19,900 cr loan</td></tr>
        <tr><td>Contractor idling &amp; escalation</td><td class="num">₹${da.contractor_idle_central_cr_per_day.toFixed(2)}</td><td class="num">₹1.5–₹2.5/day</td></tr>
        <tr><td>DPR-implied commuter welfare</td><td class="num">₹${da.implied_dpr_welfare_cr_per_day.toFixed(2)}</td><td class="num">13.9L/day DPR</td></tr>
        <tr><td><strong>MMRCL headline total</strong></td><td class="num"><strong>₹${da.mmrcl_claimed_cr_per_day.toFixed(2)}</strong></td><td class="num">457d = ₹${Math.round(da.net_mmrcl_incremental_cr).toLocaleString("en-IN")} cr</td></tr>
        <tr><td>Actual-ridership welfare</td><td class="num">₹${da.actual_ridership_scaled_welfare_cr_per_day.toFixed(2)}</td><td class="num">2.0L/day obs.</td></tr>
        <tr><td><strong>Realistic composite rate</strong></td><td class="num"><strong>₹${da.realistic_composite_cr_per_day.toFixed(2)}</strong></td><td class="num">457d = ₹${Math.round(da.net_realistic_composite_cr).toLocaleString("en-IN")} cr</td></tr>
        <tr><td>Naive full 31-mo (no COVID adj.)</td><td class="num">₹5.87</td><td class="num">944d = ₹${Math.round(da.naive_mmrcl_full_stay_cr).toLocaleString("en-IN")} cr</td></tr>
      </tbody>
    </table>
  `;

  const dt = MODEL.module2_lifecycle.discount_tables;
  document.getElementById("table-discount-rates").innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Discount Rate r</th><th class="num">AF(40)</th><th class="num">Opt 1 Abs.</th>
          <th class="num">Opt 2 DD (2015)</th><th class="num">Opt 3b (₹0 land)</th>
          <th class="num">Opt 3b (Exp. land)</th><th class="num">Opt 3a (Dead-Run)</th>
          <th class="num">Opt 3b (2020)</th><th class="num">812-Ac BCR</th>
        </tr>
      </thead>
      <tbody>
        ${Object.entries(dt).map(([k, row]) => `
          <tr>
            <td><strong>${k}</strong></td>
            <td class="num">${row.af_40.toFixed(2)}</td>
            <td class="num">₹${Math.round(row.opt1_abs_social_cr).toLocaleString("en-IN")}</td>
            <td class="num">+₹${Math.round(row.opt2_2015_inc_cr).toLocaleString("en-IN")}</td>
            <td class="num">+₹${Math.round(row.opt3b_2015_free_inc_cr).toLocaleString("en-IN")}</td>
            <td class="num">+₹${Math.round(row.opt3b_2015_exp_inc_cr).toLocaleString("en-IN")}</td>
            <td class="num">+₹${Math.round(row.opt3a_2015_exp_inc_cr).toLocaleString("en-IN")}</td>
            <td class="num">+₹${Math.round(row.opt3b_2020_exp_inc_cr).toLocaleString("en-IN")}</td>
            <td class="num ${row.actual_2014_26_bcr_full >= 1 ? "val-pos" : "val-neg"}">${row.actual_2014_26_bcr_full.toFixed(2)}×</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
    <div class="callout mt-sm"><strong>Kanjurmarg Corner Check (r = 8.0%):</strong> Even with <code>₹0</code> sovereign land, <code>0 yr</code> delay, and <code>₹3,000 cr</code> shared-depot credit, central ESV yields <strong>${fmtCrS(MODEL.module2_lifecycle.kanjur_corner_checks_8pct.free_land_0delay_3000credit_central_nsv_cr)}</strong>. It turns strongly positive (<strong>${fmtCrS(MODEL.module2_lifecycle.kanjur_corner_checks_8pct.extreme_best_case_nsv_cr)}</strong>) only if every single parameter hits its extreme pro-Kanjurmarg bound simultaneously.</div>
  `;

  document.getElementById("table-screening").innerHTML = `
    <table>
      <thead><tr><th>Candidate Site</th><th class="num">Footprint (ha)</th><th>Status</th><th>Decisive Constraint</th></tr></thead>
      <tbody>
        ${MODEL.module2_lifecycle.screening_matrix.map((r) => `
          <tr>
            <td><strong>${r.site}</strong></td>
            <td class="num">${r.area_ha}</td>
            <td><span class="badge ${r.status === "Built" ? "teal" : r.status === "Rejected" ? "terra" : "amber"}">${r.status}</span></td>
            <td>${r.constraint}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

function renderPovTab() {
  const wrap = document.getElementById("pov-cards");
  wrap.innerHTML = MODEL.pov_presets.map((p) => `
    <button type="button" class="pov-btn ${p.id === state.pov ? "active" : ""}" data-pov="${p.id}">
      <div class="pov-head">
        <span class="pov-title">${p.name}</span>
        <span class="badge ${p.badge === "Anti-Aarey" ? "sage" : p.badge === "Pro-Aarey" ? "indigo" : p.badge === "Fiscal Risk" ? "terra" : "teal"}">${p.badge}</span>
      </div>
      <p class="pov-desc">${p.tagline}</p>
      <div class="pov-flip"><strong>Flip factor:</strong> ${p.flip_factor}</div>
    </button>
  `).join("");

  wrap.querySelectorAll(".pov-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.pov = btn.dataset.pov;
      const preset = MODEL.pov_presets.find((x) => x.id === state.pov);
      state.params = { ...preset.params };
      syncSliderInputs();
      renderPovTab();
    });
  });

  renderPovMatrix("#chart-pov-matrix", "#legend-pov-matrix", MODEL.pov_presets, state.pov);

  const cur = MODEL.pov_presets.find((p) => p.id === state.pov);
  const c = cur.computed;
  document.getElementById("pov-detail-title").textContent = cur.name;
  document.getElementById("pov-detail-sub").textContent = `r = ${(cur.params.r * 100).toFixed(1)}% · Aarey ESV ₹${cur.params.aarey_esv}/ha/yr · Kanjurmarg ESV ₹${cur.params.kanjur_esv}/ha/yr · Land ₹${Math.round(cur.params.land).toLocaleString("en-IN")} cr · Ridership ${cur.params.ridership}L/day`;

  document.getElementById("pov-detail-table").innerHTML = `
    <table>
      <thead><tr><th>Decision Frame</th><th class="num">NSV (2025 ₹ cr)</th><th>Signal</th></tr></thead>
      <tbody>
        <tr><td>2015 Aarey Double-Decker</td><td class="num ${clsVal(c.opt2_2015.nsv)}">${fmtCrS(c.opt2_2015.nsv)}</td><td>${c.opt2_2015.nsv >= 0 ? "Beats Single" : "Worse"}</td></tr>
        <tr><td>2015 Kanjurmarg Dead-Run (3a)</td><td class="num ${clsVal(c.opt3a_2015.nsv)}">${fmtCrS(c.opt3a_2015.nsv)}</td><td>${c.opt3a_2015.nsv >= 0 ? "Beats Aarey" : "Worse"}</td></tr>
        <tr><td>2015 Kanjurmarg Rev-Ext (3b)</td><td class="num ${clsVal(c.opt3b_2015.nsv)}">${fmtCrS(c.opt3b_2015.nsv)}</td><td>${c.opt3b_2015.nsv >= 0 ? "Beats Aarey" : "Worse"}</td></tr>
        <tr><td>2020 Ex-Post Kanjurmarg (3b)</td><td class="num ${clsVal(c.opt3b_2020.nsv)}">${fmtCrS(c.opt3b_2020.nsv)}</td><td>${c.opt3b_2020.nsv >= 0 ? "Beats Aarey" : "Worse"}</td></tr>
        <tr><td>Actual 2014–26 (vs Full Overrun)</td><td class="num ${clsVal(c.actual_2014_26.nsv_full)}">${fmtCrS(c.actual_2014_26.nsv_full)}</td><td>BCR ${c.actual_2014_26.bcr_full.toFixed(2)}×</td></tr>
        <tr><td>Year-1 Operational CO₂</td><td class="num ${clsVal(c.carbon.yr1_net_co2_t)}">${c.carbon.yr1_net_co2_t >= 0 ? "+" : ""}${c.carbon.yr1_net_co2_t.toLocaleString("en-IN")} t</td><td>BE: ${c.carbon.breakeven_ridership_lakh.toFixed(2)}L</td></tr>
      </tbody>
    </table>
  `;

  const maxEsv = Math.max(c.esv_symmetry.aarey_30ha_yr_cr, c.esv_symmetry.kanjur_41ha_yr_cr, 10);
  const aPct = Math.round((c.esv_symmetry.aarey_30ha_yr_cr / maxEsv) * 100);
  const kPct = Math.round((c.esv_symmetry.kanjur_41ha_yr_cr / maxEsv) * 100);
  const esvEl = document.getElementById("pov-esv-compare");
  esvEl.innerHTML = `
    <div class="esv-bar-wrap">
      <div class="esv-bar-label"><span><strong>Aarey (30 ha, Mithi headwaters)</strong></span><span class="badge teal">₹${c.esv_symmetry.aarey_30ha_yr_cr.toFixed(1)} cr/yr</span></div>
      <div class="esv-bar-track"><div class="esv-bar-fill" id="bar-aarey-esv"></div></div>
    </div>
    <div class="esv-bar-wrap">
      <div class="esv-bar-label"><span><strong>Kanjurmarg (41 ha, CRZ-1B salt pans)</strong></span><span class="badge amber">₹${c.esv_symmetry.kanjur_41ha_yr_cr.toFixed(1)} cr/yr</span></div>
      <div class="esv-bar-track"><div class="esv-bar-fill amber" id="bar-kanjur-esv"></div></div>
    </div>
    <p class="card-sub">Net annual gap (Aarey − Kanjurmarg): <strong>${c.esv_symmetry.diff_yr_cr >= 0 ? "+" : ""}₹${c.esv_symmetry.diff_yr_cr.toFixed(1)} cr/yr</strong></p>
  `;
  // Set widths via CSSOM (strict CSP friendly)
  document.getElementById("bar-aarey-esv").style.width = `${aPct}%`;
  document.getElementById("bar-kanjur-esv").style.width = `${kPct}%`;
}

function buildSandboxUI() {
  const presetsEl = document.getElementById("sandbox-presets");
  presetsEl.innerHTML = MODEL.pov_presets.map((p) =>
    `<button type="button" class="chip-btn" data-sb-pov="${p.id}">${p.short}</button>`
  ).join("");
  presetsEl.querySelectorAll("[data-sb-pov]").forEach((b) => {
    b.addEventListener("click", () => {
      state.pov = b.dataset.sbPov;
      const preset = MODEL.pov_presets.find((x) => x.id === state.pov);
      state.params = { ...preset.params };
      syncSliderInputs();
      updateSandboxViews();
    });
  });

  const slidersEl = document.getElementById("sandbox-sliders");
  slidersEl.innerHTML = SLIDERS.map((s) => `
    <div class="slider-row">
      <div class="slider-meta">
        <label for="sl-${s.key}">${s.label}</label>
        <span class="slider-val" id="sv-${s.key}">${s.fmt(state.params[s.key])}</span>
      </div>
      <input type="range" id="sl-${s.key}" min="${s.min}" max="${s.max}" step="${s.step}" value="${state.params[s.key]}" />
    </div>
  `).join("");

  SLIDERS.forEach((s) => {
    const inp = document.getElementById(`sl-${s.key}`);
    inp.addEventListener("input", () => {
      state.params[s.key] = Number(inp.value);
      document.getElementById(`sv-${s.key}`).textContent = s.fmt(state.params[s.key]);
      updateSandboxViews();
    });
  });
}

function syncSliderInputs() {
  SLIDERS.forEach((s) => {
    const inp = document.getElementById(`sl-${s.key}`);
    const out = document.getElementById(`sv-${s.key}`);
    if (inp) inp.value = String(state.params[s.key]);
    if (out) out.textContent = s.fmt(state.params[s.key]);
  });
}

function updateSandboxViews() {
  const ev = evaluateScenario(state.params);
  renderSandboxBars("#chart-sandbox-bars", ev);
  document.getElementById("sandbox-readout").innerHTML = `
    <table>
      <tbody>
        <tr><td>2015 Kanjur Rev-Ext NSV</td><td class="num ${clsVal(ev.opt3b_2015.nsv)}">${fmtCrS(ev.opt3b_2015.nsv)}</td></tr>
        <tr><td>2020 Ex-Post Kanjur NSV</td><td class="num ${clsVal(ev.opt3b_2020.nsv)}">${fmtCrS(ev.opt3b_2020.nsv)}</td></tr>
        <tr><td>812-Ac Net (vs Full Overrun)</td><td class="num ${clsVal(ev.actual_2014_26.nsv_full)}">${fmtCrS(ev.actual_2014_26.nsv_full)} (${ev.actual_2014_26.bcr_full.toFixed(2)}×)</td></tr>
        <tr><td>Yr-1 Operational CO₂</td><td class="num ${clsVal(ev.carbon.yr1_net_co2_t)}">${ev.carbon.yr1_net_co2_t >= 0 ? "+" : ""}${ev.carbon.yr1_net_co2_t.toLocaleString("en-IN")} t</td></tr>
      </tbody>
    </table>
  `;

  // Render claims with live verdicts
  const listEl = document.getElementById("claims-list");
  const filtered = MODEL.claims.filter((c) => state.camp === "all" || c.camp === state.camp);
  listEl.innerHTML = filtered.map((cl) => {
    const live = evaluateClaimMetric(cl.id, state.params, ev);
    return `
      <article class="claim-card ${cl.camp === "anti-aarey" ? "anti" : ""} ${state.selectedClaim === cl.id ? "selected" : ""}">
        <div class="claim-top">
          <span class="claim-speaker">${cl.speaker}</span>
          <span class="badge ${cl.verdict_type === "supported" ? "sage" : cl.verdict_type === "refuted" ? "terra" : "amber"}">Audit: ${cl.verdict_badge}</span>
        </div>
        <h3 class="claim-quote">${cl.claim_text}</h3>
        <div class="claim-split">
          <div><strong>What Holds</strong>${cl.what_holds}</div>
          <div><strong>What Fails / Omitted</strong>${cl.what_fails}</div>
        </div>
        <div class="claim-footer">
          <div class="live-pill"><span class="badge ${live.tone}">${live.status}</span> ${live.label}</div>
          <button type="button" class="btn-secondary" data-load-claim="${cl.id}">Load Claim Setup</button>
        </div>
      </article>
    `;
  }).join("");

  listEl.querySelectorAll("[data-load-claim]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cl = MODEL.claims.find((x) => x.id === btn.dataset.loadClaim);
      state.selectedClaim = cl.id;
      Object.assign(state.params, cl.test_preset);
      syncSliderInputs();
      updateSandboxViews();
    });
  });
}

function renderCarbonTab() {
  const slider = document.getElementById("carbon-grid-slider");
  const ef = Number(slider.value);
  document.getElementById("carbon-grid-val").textContent = `${ef.toFixed(2)} kg/kWh`;
  renderCarbonCurves("#chart-carbon-curves", MODEL, ef, annualCarbonBalance, breakevenRidershipLakh);

  const be = breakevenRidershipLakh(ef);
  const obs = annualCarbonBalance(2.0, ef).net_saved_t;
  const dpr = annualCarbonBalance(13.9, ef).net_saved_t;
  document.getElementById("carbon-live-summary").innerHTML =
    `At <strong>${ef.toFixed(2)} kg CO₂/kWh</strong>: Breakeven = <strong>${be.toFixed(2)} lakh/day</strong> · At observed 2.0L/day: <strong class="${clsVal(obs)}">${obs >= 0 ? "+" : ""}${Math.round(obs).toLocaleString("en-IN")} t/yr</strong> · At DPR 13.9L/day: <strong class="${clsVal(dpr)}">${dpr >= 0 ? "+" : ""}${Math.round(dpr).toLocaleString("en-IN")} t/yr</strong>.`;

  renderEmbodiedBars("#chart-embodied-bars", MODEL.module3_carbon.embodied_bars);
  renderSaplingPayback("#chart-sapling-payback", MODEL.module3_carbon.sapling_curve, MODEL.module3_carbon.tree_carbon.payback_year);

  document.getElementById("table-modal-shift").innerHTML = `
    <table>
      <thead><tr><th>Prior Mode Displaced</th><th class="num">Share</th><th class="num">EF (g/pkm)</th><th class="num">Weighted</th></tr></thead>
      <tbody>
        ${MODEL.module3_carbon.modal_shift.map((m) => `
          <tr>
            <td>${m.label}</td>
            <td class="num">${(m.share * 100).toFixed(0)}%</td>
            <td class="num">${m.ef_g_pkm.toFixed(0)}</td>
            <td class="num">${(m.share * m.ef_g_pkm).toFixed(2)}</td>
          </tr>
        `).join("")}
        <tr><td><strong>Weighted Displaced EF</strong></td><td class="num"><strong>100%</strong></td><td class="num">—</td><td class="num"><strong>${MODEL.constants.weighted_displaced_g_pkm} g/pkm</strong></td></tr>
      </tbody>
    </table>
  `;
}

function renderMonteCarloTab() {
  const mc = MODEL.mc;
  renderHistogram("#mc-hist-v1", mc.histograms.v1_dd_exante_2015, mc.verdicts.v1_dd_exante_2015, "V1 Double-Decker");
  renderHistogram("#mc-hist-v2b", mc.histograms.v2b_kanjur_exante_2015_revext, mc.verdicts.v2b_kanjur_exante_2015_revext, "V2b Kanjurmarg 2015");
  renderHistogram("#mc-hist-v3", mc.histograms.v3_kanjur_expost_2020_revext, mc.verdicts.v3_kanjur_expost_2020_revext, "V3 Kanjurmarg 2020");
  renderHistogram("#mc-hist-v4b", mc.histograms.v4b_actual_protest_full_overrun, mc.verdicts.v4b_actual_protest_full_overrun, "V4b Actual 812-Ac");

  renderTornado("#chart-tornado-v2b", mc.tornado.v2b_base_cr, mc.tornado.v2b_swings);
  renderTornado("#chart-tornado-v4b", mc.tornado.v4b_base_cr, mc.tornado.v4b_swings);

  document.getElementById("table-rf-matrix").innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Avoided Encroachment</th><th class="num">r</th>
          <th class="num">Conservative (₹0.6/ha/yr)</th>
          <th class="num">Central (₹2.5/ha/yr)</th>
          <th class="num">High Flood-Tail (₹8.0/ha/yr)</th>
        </tr>
      </thead>
      <tbody>
        ${MODEL.module5_reserve_forest.map((row) => `
          <tr>
            <td><strong>${row.enc_pct}% (${row.ha_saved} ha)</strong></td>
            <td class="num">${row.r_pct.toFixed(1)}%</td>
            <td class="num ${clsVal(row.cons.net)}">${fmtCrS(row.cons.net)} (${row.cons.bcr.toFixed(2)}×)</td>
            <td class="num ${clsVal(row.cent.net)}">${fmtCrS(row.cent.net)} (${row.cent.bcr.toFixed(2)}×)</td>
            <td class="num ${clsVal(row.high.net)}">${fmtCrS(row.high.net)} (${row.high.bcr.toFixed(2)}×)</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

function runCustomMcUI() {
  const res = runBrowserMonteCarlo(state.params, 2000, 42);
  renderHistogram("#mc-custom-v2b", res.v2b_hist, res.v2b_stats, "Custom 2015 Kanjur 3b");
  renderHistogram("#mc-custom-v4b", res.v4b_hist, res.v4b_stats, "Custom Actual 812-Ac");
  document.getElementById("mc-custom-status").innerHTML =
    `<strong>Custom 2,000-Draw Result (POV: ${state.pov}):</strong> 2015 Kanjurmarg Rev-Ext <code>P(&gt;0) = ${res.v2b_stats.prob_positive_pct.toFixed(1)}%</code> (Med <strong>${fmtCrS(res.v2b_stats.median)}</strong>) · Actual 812-Ac Forest Outcome <code>P(&gt;0) = ${res.v4b_stats.prob_positive_pct.toFixed(1)}%</code> (Med <strong>${fmtCrS(res.v4b_stats.median)}</strong>).`;
}

function renderMethods() {
  const sa = MODEL.module4_ecosystem.sgnp_audit;
  document.getElementById("table-sgnp-audit").innerHTML = `
    <table>
      <thead><tr><th>SGNP Item (10,300 ha, Gundimeda 2022)</th><th class="num">Annual / Asset</th><th>Transferable to 30 ha Aarey Fringe?</th></tr></thead>
      <tbody>
        <tr><td>Total Asset Value (avg ₹146 cr/ha)</td><td class="num">₹15,00,000 cr</td><td>No — naive linear scaling (₹4,380 cr) overstates marginal plot value</td></tr>
        <tr><td>Recreation &amp; Tourism</td><td class="num">₹${Math.round(sa.recreation_yr_cr).toLocaleString("en-IN")} cr/yr</td><td>No — park-wide trails/tourism, non-marginal</td></tr>
        <tr><td>Tulsi &amp; Vihar Drinking Water</td><td class="num">₹${sa.water_treatment_yr_cr} cr/yr</td><td>No — reservoir-specific</td></tr>
        <tr><td>Air Quality &amp; Health Savings</td><td class="num">₹${sa.air_health_yr_cr} cr/yr</td><td>Yes — ₹${sa.air_linear_per_ha_yr_cr.toFixed(3)} cr/ha/yr linear (urban-edge weighted ₹0.08–₹0.25)</td></tr>
        <tr><td>Swiss Re 2005 Flood Baseline</td><td class="num">₹2,250 cr → ₹20,000 cr</td><td>Benchmark for marginal Mithi &amp; Thane Creek tail-risk modeling</td></tr>
      </tbody>
    </table>
  `;
  document.getElementById("sources-grid").innerHTML = MODEL.sources.map((s) =>
    `<div class="source-item"><strong>${s.title}</strong>${s.detail}</div>`
  ).join("");
}

async function init() {
  const resp = await fetch("data/model_data.json");
  if (!resp.ok) throw new Error(`HTTP ${resp.status} loading model_data.json`);
  MODEL = await resp.json();
  readUrlState();

  document.querySelectorAll(".tab-btn").forEach((b) => {
    b.addEventListener("click", () => switchTab(b.dataset.tab));
  });

  document.getElementById("btn-copy-link").addEventListener("click", async (e) => {
    const url = buildShareUrl();
    try { await navigator.clipboard.writeText(url); e.target.textContent = "Copied Link ✓"; }
    catch { e.target.textContent = "Link Ready in URL"; history.replaceState(null, "", `#${state.tab}?${url.split("?")[1]}`); }
    setTimeout(() => { e.target.textContent = "Copy State Link"; }, 1800);
  });

  document.getElementById("btn-send-pov-sandbox").addEventListener("click", () => {
    const preset = MODEL.pov_presets.find((p) => p.id === state.pov);
    state.params = { ...preset.params };
    syncSliderInputs();
    switchTab("claims");
  });

  document.querySelectorAll("#claim-filters .chip-btn").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll("#claim-filters .chip-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      state.camp = b.dataset.camp;
      updateSandboxViews();
    });
  });

  document.getElementById("btn-reset-neutral").addEventListener("click", () => {
    state.pov = "neutral";
    state.selectedClaim = null;
    state.params = { ...MODEL.pov_presets[0].params };
    syncSliderInputs();
    updateSandboxViews();
  });

  document.getElementById("carbon-grid-slider").addEventListener("input", renderCarbonTab);
  document.getElementById("btn-run-custom-mc").addEventListener("click", runCustomMcUI);

  renderOverview();
  buildSandboxUI();
  renderMethods();
  switchTab(state.tab);
  runCustomMcUI();
}

init().catch((err) => {
  console.error("AareyLifecycleAudit init error:", err);
  document.querySelector("main").innerHTML = `<div class="card"><h3>Failed to load model data</h3><p>${err.message}</p></div>`;
});
