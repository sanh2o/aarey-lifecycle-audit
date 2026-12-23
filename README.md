# AareyLifecycleAudit — Multi-POV Lifecycle Cost-Benefit Observatory

**Live Interactive Observatory (GitHub Pages):** https://sanh2o.github.io/aarey-lifecycle-audit/  
**Full Analytical Report:** [`docs/FULL_REPORT.md`](docs/FULL_REPORT.md)

A strictly neutral, reproducible **40-year lifecycle cost-benefit assessment (2025–2065, constant 2025 ₹ crore)** examining whether protests around the **Mumbai Metro Line 3 (Aqua Line) Aarey car shed** had economic, engineering, and environmental logic — integrating official DPR/committee figures, Supreme Court records, embodied and operational carbon physics, **dual-floodplain symmetry** (Aarey Mithi headwaters vs. Kanjurmarg CRZ-1B coastal salt pans), and realized **2024–2026** operational and judicial outcomes.

## Core Verdicts (Pure-Python, `seed=42`, 10,000 Joint Monte Carlo Runs)

| Decision Frame | Median NSV (2025 ₹ cr) | P10–P90 Range | `P(NSV > 0)` |
|---|---:|---:|---:|
| **2015 Ex-Ante: Aarey Double-Decker vs. Single-Decker** | −₹1,402.7 cr | −₹1,826 to −₹793 cr | **1.7%** |
| **2015 Ex-Ante: Kanjurmarg Rev-Ext vs. Aarey Single-Decker** | −₹5,402.5 cr *(free land: −₹3,060.3)* | −₹9,129 to −₹2,170 cr | **1.1%** *(free land: 2.8%)* |
| **2020 Ex-Post: Relocate to Kanjurmarg vs. Finish Aarey** | −₹10,019.1 cr | −₹13,986 to −₹6,564 cr | **0.0%** |
| **Actual 2014–2026 Outcome (812-Ac Reserve Forest vs. daily delay)** | −₹361.1 cr | −₹1,559 to +₹2,866 cr | **40.6%** |
| **Actual 2014–2026 Outcome (812-Ac Reserve Forest vs. full ₹2,800 cr overrun)** | −₹1,340.1 cr *(BCR 1.07× at r=3.5%)* | −₹2,636 to +₹1,849 cr | **24.3%** |

## Key Features in the Interactive Web App

1. **Overview & Verdict** — Forensic cost-overrun waterfall (`₹23,136 → ₹37,276 cr`, net Aarey stay ≈ `19.8%`), MMRCL `₹5.87 cr/day` audit, discount-rate sensitivity (`3.5%–10%`), and alternative-site screening matrix.
2. **6 Stakeholder POV Lenses** — Switch between *Neutral Empirical Central*, *MMRCL / Transit Urgency Engineer*, *Save Aarey / Urban Forest Ecologist*, *Integrated Network Planner (Sanjay Kumar)*, *Mumbai Dual-Floodplain Hydrologist*, and *State Finance Auditor (Manoj Saunik)* to see exact NSV flips on one shared model.
3. **Test 8 Claims & 13-Parameter Sandbox** — 4 Pro-Aarey/MMRCL claims and 4 Anti-Aarey/Activist claims with live pass/fail stress testing and URL-bookmarkable state.
4. **Carbon & Energy Physics** — Live coal-grid breakeven curve (`10.75 L/day` in 2025 → `4.25 L/day` in 2065), embodied concrete/steel paradox (`19.9×` Double-Decker, `31.1×` Kanjurmarg connector/fill), and 40-yr sapling payback (`Year 25` at 50% SC-audited survival).
5. **Monte Carlo & Sensitivity** — Baseline 10,000-run distributions, tornado diagrams, and a **live 2,000-draw browser Monte Carlo** centered on your sandbox sliders.
6. **Methods & Sources** — Full equations, Gundimeda (IIT Bombay 2022) SGNP average-vs-marginal audit, and primary source trail.

## Static Analysis Figures

![Cost Overrun & 40-Year Lifecycle Comparison](docs/figures/fig1_cost_and_lifecycle_npv.png)
![Full Lifecycle Carbon Audit](docs/figures/fig2_carbon_lifecycle_audit.png)

*(See [`docs/figures/`](docs/figures/) for Monte Carlo and sensitivity tornado figures.)*

## Reproduce Locally (Zero Third-Party Dependencies)

```bash
python3 engine/aarey_model.py        # regenerates web/data/model_data.json
python3 engine/test_model.py         # 5 unit tests (reconciliation, carbon, POVs, MC)
node --test tests/test_web_parity.mjs # 3 Python <-> JS parity tests
python3 -m http.server 8080 -d web   # launch local interactive observatory
```

## Sources & Attributions

All analytical inputs trace to public official documents and peer-reviewed benchmarks listed in `web/data/model_data.json` and `docs/FULL_REPORT.md` (MMRCL DPR/revisions, U.P.S. Madan 2015, Manoj Saunik 2020, Sanjay Kumar 2021, Supreme Court records, 2024–2026 MMRCL/MMRDA actuals, IIT Bombay SGNP 2022 & modal-shift studies, underground metro LCA literature, and Swiss Re Mumbai flood risk baselines).

## License

Code is released under the [MIT License](LICENSE).
