# Lifecycle Cost-Benefit Assessment: Did the Aarey Car Shed Protests Have Economic & Environmental Logic?

**Scope:** Mumbai Metro Line 3 (Aqua Line, Colaba–Bandra–SEEPZ / Cuffe Parade–Aarey JVLR, 33.5 km underground, 27 stations, 31 × 8-car Alstom Metropolis trainsets) evaluated over a **40-year operational horizon (2025–2065)** in constant **2025 ₹ crore** (`1 crore = 10^7 INR`).  
**Model & Reproducibility:** Deterministic Python simulation (`seed=42`, `N = 10,000` joint Monte Carlo runs) in [aarey_lifecycle_model.py](../engine/aarey_model.py), full JSON outputs in [model_results.json](../web/data/model_data.json).

> [!IMPORTANT]
> **Neutrality Notice:** This assessment applies symmetric scrutiny to both the **Pro-Aarey / MMRCL** position and the **Anti-Aarey / Protest** position. Every claim—cost-escalation attribution, daily delay losses, carbon offsets, SGNP ecosystem valuations, and Kanjurmarg salt-pan risks—is audited against primary reports, Supreme Court records, and realized **2024–2026** operational and judicial outcomes.

---

## 1. Executive Summary & Decision-Matrix Verdict

**Did the protests around the Aarey car shed have logic on a full 40-year lifecycle basis?**  
**No, as a pure site-replacement demand; conditionally yes, as an institutional lever that forced forest protection and exposed governance flaws.**

Once all 40-year lifecycle costs—capital expenditure, shared-depot credits, land-title litigation, operational dead mileage, embodied concrete/steel carbon, coal-grid operational electricity, and **both** sites' floodplain ecosystem services—are placed on a single ledger, the answer splits sharply across four distinct decision frames:

| Decision Frame | Question Evaluated | Deterministic Central NSV (`r = 8.0%`) | 10,000-Run MC Median (₹ cr) | P10–P90 Range (₹ cr) | `P(NSV > 0)` (Beats Baseline) | Bottom-Line Verdict |
|---|---|---:|---:|---:|---:|---|
| **V1 — 2015 Ex-Ante** | Build **Aarey Double-Decker** (20.82 ha, 446 trees) vs Single-Decker (30 ha, 2,318 trees)? | ₹−1,284.5 cr | **₹−1,411.7 cr** | ₹−1,830.5 to ₹−794.4 | **1.7%** | **Weak on NPV.** Saves 9.18 ha and 1,872 trees, but adds ~₹1,000 cr capex (2025 INR) and +80k tCO₂ embodied carbon (~19.9× gross tree debt). |
| **V2a — 2015 Ex-Ante** | Build **Kanjurmarg Integrated Hub (Dead-Run Spur)** vs Aarey Single-Decker? | ₹−6,082.9 cr | **₹−6,346.0 cr** | ₹−10,202.4 to ₹−3,106.2 | **0.4%** | **Unfavorable.** Dead-run energy/rakes, connector capex, land payout, and CRZ-1B wetland loss dominate. |
| **V2b — 2015 Ex-Ante** | Build **Kanjurmarg Integrated Hub (Revenue Extension)** vs Aarey Single-Decker? | ₹−5,258.7 cr *(free land: ₹−2,899.0)* | **₹−5,378.3 cr** *(free land: ₹−3,052.9)* | ₹−9,222.5 to ₹−2,124.9 | **1.2%** *(free land: 2.9%)* | **Unfavorable unless extreme best-case aligns** (₹0 land + 0 yr delay + ₹3,000 cr credit + high Aarey / low Kanjurmarg flood value). |
| **V3 — 2019–2020 Ex-Post** | Relocate mid-build from Aarey (₹400 cr sunk, 2,141 trees cut) to **Kanjurmarg Rev-Ext**? | ₹−9,653.3 cr | **₹−10,012.2 cr** | ₹−14,050.4 to ₹−6,491.7 | **0.0%** | **Strongly Dominated.** Delay penalty (~4.2 yrs) + sunk cost + title litigation destroy nearly ₹10,000 cr in social value. |
| **V4a — Actual 2014–2026** | **Realized Protest Outcome** (812-acre / 328 ha Reserve Forest + 3 ha commercial saved) vs **daily-rate delay** (~₹1,563 cr central)? | ₹−232.8 cr *(₹1,330.1 − ₹1,562.9 at `r = 8%`, `enc = 25%`)* | **₹−362.0 cr** | ₹−1,574.8 to ₹+2,917.2 | **40.0%** | **Plausible Positive Tail.** Right-skewed Mumbai flood-mitigation tail lifts mean to **₹+277.4 cr**. |
| **V4b — Actual 2014–2026** | **Realized Protest Outcome** (812-acre / 328 ha Reserve Forest + 3 ha commercial saved) vs **full Module 1 overrun** (₹2,800 cr central)? | **₹−1,469.9 cr** *(at `r = 3.5%`: ₹+188.7 cr)* | **₹−1,355.3 cr** | ₹−2,637.8 to ₹+1,953.6 | **23.8%** | **Conditional on Discount Rate & Flood Tail.** Breaks even when valuing ecological protection at **Ramsey `r = 3.5%`** (BCR `1.07×`) or high Mithi flood risk (`₹8 cr/ha/yr`, BCR `1.52×` at `r = 8%`). |

*(Note: V4a's deterministic central at `r = 8.0%`, `enc = 25%`, and `₹3.42 cr/day × 457 days` is `₹−232.8 cr`; its 10,000-run MC mean turns positive at `₹+277.4 cr` because the lognormal flood-tail distribution is right-skewed.)*

### Four Structural Insights That Reframe the Entire Debate
1. **Both sides misstated the carbon math:** MMRCL's headline **2.61 lakh tCO₂/yr** saving matches *gross displaced road emissions only* (`270,927 tCO₂/yr` at DPR 13.9L/day) and omits the **~220 GWh/yr** of coal-grid electricity needed to run 26 underground HVAC-cooled stations and trains. Conversely, activists treated the **2,318 felled trees** (`4,022.6 tCO₂` gross 40-yr debt) as a climate catastrophe while ignoring that both engineering alternatives—Double-Decker concrete (`+80,000 tCO₂`, **19.9×**) and Kanjurmarg connector + 41 ha earthfill (`+125,000 tCO₂`, **31.1×**)—emit *orders of magnitude more* upfront embodied carbon.
2. **Ecological symmetry between Aarey and Kanjurmarg:** Kanjurmarg's 102-acre (41 ha) plot is **not** barren wasteland—it is **CRZ-1B coastal intertidal salt-pan wetland** bordering Thane Creek. Although Aarey's per-hectare marginal value is higher (`₹2.50` vs `₹1.80 cr/ha/yr` central), Kanjurmarg requires **41 ha vs 30 ha**, resulting in nearly identical central annual ecosystem losses (**₹75.0 cr/yr** at Aarey vs **₹73.8 cr/yr** at Kanjurmarg).
3. **2024–2026 reality vindicated one key argument from each camp:**
   - *Vindicated Pro-Aarey / Saunik:* The Bombay High Court and Supreme Court only cleared Kanjurmarg's salt-pan land (for Line 6) in **early 2026**—validating warnings that shifting Line 3 there in 2020 would have locked the corridor in ~4–5 years of litigation delay.
   - *Vindicated Skeptics of Official Claims:* Actual post-full-opening Line 3 ridership (**1.41–2.24 lakh/day** in late 2025–2026) is **~14% of the DPR 2025 projection** (13.9 lakh/day), sharply lowering both the true early-year welfare cost of delay (`₹0.44 cr/day` scaled vs `₹3.05 cr/day` implied) and the corridor's near-term net carbon reduction.
4. **The strongest economic logic for the protests was indirect:** Even though the protesters *lost* the 30 ha depot, sustained public pressure helped win the **cancellation of 3 ha of commercial exploitation** and the **October 2020 Section 4 Reserve Forest notification protecting 812 acres (328 ha)** of Aarey. If society discounts irreversible urban-forest and flood-attenuation losses at `r = 3.5%` rather than `8.0%`, saving 25% of those 328 ha from gradual encroachment generates **₹2,988.7 cr** in PV benefits—exceeding the **₹2,800 cr** central protest-attributable cost overrun (`BCR = 1.07×`).

---

## 2. Neutral Audit: Both Camps' Claims vs. Verified Data (2013–2026)

| Claim Source | Core Argument Made | What the Data Supports | What the Data Contradicts / Overstates |
|---|---|---|---|
| **MMRCL / Pro-Aarey** | *"Line 3 cost jumped from ₹23,136 cr to ₹37,276 cr (+₹14,140 cr) because of Aarey protests."* | Stay orders created a real **₹1,500–₹4,200 cr** incremental cost (central **₹2,800 cr**). | Overstates attribution by **~3–5×**. Geology/TBM/8-coach scope (₹5,100 cr), COVID-19 (₹3,400 cr), and macro/GST/FX (₹2,840 cr) drove **~80.2%** of the overrun. |
| **MMRCL / Pro-Aarey** | *"Every day of delay costs the exchequer ₹5.87 crore."* | True upper bound *only* if full DPR ridership welfare (`13.9L/day`) is combined with fiscal idling & interest. | Actual JICA ODA interest (~1.5% p.a. on ~₹19,900 cr) is only **₹0.82 cr/day**; realistic fiscal + early-ridership welfare is **~₹3.42 cr/day**. Multiplying ₹5.87/day × all 31 months ignores 16 months of COVID-19 overlap. |
| **MMRCL / Pro-Aarey** | *"2,700 trees only sequester ~64 tCO₂/yr (1,280 t over 20 yrs), offset in months by 2.61 lakh tCO₂/yr metro savings."* | Tree carbon stock truly is tiny relative to concrete/steel and full-ridership transit savings. | **Double omission:** (1) Excludes standing biomass loss (`1,622.6 tCO₂`) and SC-audited **50% sapling mortality** (`25-yr` payback); (2) 2.61L tCO₂/yr omits coal-grid station HVAC/traction electricity. At observed **2.0L/day**, Line 3 is currently a **net CO₂ emitter (−125,120 t/yr)**. |
| **MMRCL / Pro-Aarey** | *"Kanjurmarg salt-pan land is legally encumbered and marshy."* | **Strongly vindicated:** Line 6 Kanjurmarg land only cleared SC litigation in **early 2026**, and the 2024 civil contract confirmed heavy earthfill/stabilization needs (~₹547 cr for 15 ha). | Downplayed the valid **2015 UPS Madan primary recommendation** to resolve title *in parallel* during 2016–2020 tunneling and build a multi-line integrated hub. |
| **Activists / Anti-Aarey** | *"Aarey is Mumbai's vital urban forest & Mithi flood sponge (worth ₹146 cr/ha per SGNP study)."* | Floodplain regulation, wildlife corridor value, and Mithi headwater permeability are **genuinely material**, especially at extreme-monsoon tail risks (Swiss Re 2005 modern repeat: **₹20,000 cr** insured loss). | Applying SGNP's **₹146 cr/ha** *average* asset value linearly to 30 ha (**₹4,380 cr**) is an average-vs-marginal fallacy: it mistakenly allocates Tulsi/Vihar drinking-water reservoirs and ₹15,721 cr/yr park tourism to a small fringe plot. |
| **Activists / Anti-Aarey** | *"Shift to Kanjurmarg to save the environment and integrate Lines 3, 4, and 6."* | Multi-line depot integration genuinely yields **₹1,200–₹3,000 cr** in avoided duplicate depot/land costs and improves eastern connectivity if built as a passenger extension. | Treats **41 ha of CRZ-1B intertidal salt pans** as ecologically zero-cost and omits **+125,000 tCO₂** of embodied concrete/earthfill—which dwarfs Aarey's tree carbon loss by **31.1×**. Also underplays dead-run / transfer burdens for Line 4 (distant Mogharpada). |
| **Activists / Anti-Aarey** | *"Relocating from Aarey to Kanjurmarg in 2020 is economically superior."* | Correct that **2015** parallel evaluation had real option value before ₹400 cr was sunk and 2,141 trees were cut. | **False ex-post in 2020:** Mid-build relocation carried **4.2 yrs** of delay (confirmed by 2026 court timeline), ₹400 cr sunk write-off, and median **₹−10,012.2 cr** NSV (`0.0%` probability positive). |

---

## 3. Module 1: Forensic Cost-Escalation Attribution (₹23,136 cr → ₹37,276 cr)

Mumbai Metro Line 3's total estimated cost climbed from **₹23,136 cr** (original 2013/2016 DPR) to **₹33,405.82 cr** (2022 state cabinet revision) and finally **₹37,276 cr** upon completion in October 2025—a total overrun of **+₹14,140 cr (+61.1%)**.

| Overrun Driver | Central Estimate (₹ cr) | Uncertainty Range (₹ cr) | Share of Overrun | Evidence Basis |
|---|---:|---:|---:|---|
| **Hard basalt TBM, 8-coach station scope & civil delays (Pkgs 1–7)** | ₹5,100 | ₹4,200 – ₹5,500 | **36.1%** | Deep underground hard-rock tunneling, bottom-up construction, expanded 8-car station footprints across 26 UG stations. |
| **COVID-19 pandemic, labor migration & supply-chain shock** | ₹3,400 | ₹2,800 – ₹3,800 | **24.0%** | 2020–2021 lockdowns, migrant workforce exodus, restricted site windows overlapping ~16 months of the Aarey stay. |
| **Macro inflation, GST, land/rehab & JPY/INR FX movements** | ₹2,840 | ₹2,200 – ₹3,200 | **20.1%** | Multi-year execution drift, GST regime transition, utility shifting, R&R, and currency exposure on ~57% JICA ODA financing. |
| **Net incremental Aarey stay / protest delay (~15 mo net)** | ₹2,800 | ₹1,500 – ₹4,200 | **19.8%** | 31-month stay (Nov 2019–Jun 2022) minus ~16 months COVID overlap = **~15 months (457 days)** net critical-path delay + ramp/re-tendering/phased-opening drag. |
| **Total Verified Overrun** | **₹14,140** | — | **100.0%** | Exact reconciliation: ₹23,136 + ₹14,140 = **₹37,276 cr**. |

### Auditing MMRCL's "₹5.87 Crore Per Day" Claim
* **Actual JICA Interest During Construction (IDC):** ~₹19,900 cr loan at ~1.5% blended ODA rate (1.15–1.80% p.a., 30-yr tenor, 10-yr grace) = **₹0.82 cr/day** — *not* commercial Indian rupee borrowing rates (8–9%).
* **Contractor Idling, Site Overheads & Price Escalation:** ~₹1.50–₹2.50 cr/day (central **₹2.00 cr/day**).
* **Implied Foregone Socio-Economic Welfare:** **₹3.05 cr/day** reconciles `0.82 + 2.00 + 3.05 = ₹5.87 cr/day`, implicitly assuming DPR ridership (**13.9 lakh/day**). Scaled to actual observed early ridership (**~2.0 lakh/day**), foregone commuter welfare is **~₹0.44 cr/day** (composite realistic model input: **₹3.42 cr/day** = `₹1,248.3 cr/yr`).
* **Overlap Correction:** Naively multiplying `₹5.87 cr/day × 944 days` (all 31 months) yields **₹5,541.3 cr**. Removing the 16-month COVID-19 overlap (`457` net incremental days) yields:
  * Fiscal-only (`₹2.82 cr/day × 457`): **₹1,287.7 cr**
  * Realistic composite (`₹3.42 cr/day × 457`): **₹1,562.9 cr**
  * Upper MMRCL rate (`₹5.87 cr/day × 457`): **₹2,682.6 cr** (closely matching our central all-in overrun attribution of **₹2,800 cr** once ramp re-tendering and phased-opening losses are included).

![Cost Overrun Attribution and 40-Year Lifecycle Cost Comparison](figures/fig1_cost_and_lifecycle_npv.png)

---

## 4. Module 2: 40-Year Engineering & Financial Lifecycle Comparison

All options are benchmarked incrementally against **Option 1 (Aarey Single-Decker, Built)** whose absolute 40-year depot-attributable social cost at `r = 8.0%` is **₹1,597.7 cr** (`₹700 cr` all-in depot/systems capex + `₹894.3 cr` PV of 30 ha Aarey ESV + `₹3.4 cr` gross tree CO₂). Positive incremental social cost = **more expensive / worse** than Option 1.

### A. Component Breakdown at Base Real Discount Rate (`r = 8.0%`, `AF = 11.92`, 2025 ₹ cr)

| Option & Regime | Net Capex + Land + Sunk | Opex / (Rev-Ext) PV | Delay Cost | **Financial Subtotal** | Ecosystem Δ (Kanjur − Aarey) | Carbon Δ (Emb. − Tree) | **Total Inc. Social Cost** | **NSV vs Opt 1** |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **Opt 2: Double-Decker** *(2015 Ex-Ante, 0.3 yr delay)* | ₹1,000.0 | ₹119.2 | ₹374.5 | ₹1,493.7 | −₹273.7 *(saves 9.18 ha)* | +₹64.5 | **+₹1,284.5** | **−₹1,284.5** |
| **Opt 3b: Kanjur Rev-Ext** *(2015, ₹0 sovereign land, 1.0 yr)* | ₹2,100.0 | −₹536.6 | ₹1,248.3 | ₹2,811.7 | −₹14.3 | +₹101.6 | **+₹2,899.0** | **−₹2,899.0** |
| **Opt 3b: Kanjur Rev-Ext** *(2015, Exp. land ₹2,359.7 cr, 1.0 yr)* | ₹4,459.7 | −₹536.6 | ₹1,248.3 | ₹5,171.4 | −₹14.3 | +₹101.6 | **+₹5,258.7** | **−₹5,258.7** |
| **Opt 3b: Kanjur Rev-Ext** *(2015, ₹3,100 cr land, 1.0 yr)* | ₹5,200.0 | −₹536.6 | ₹1,248.3 | ₹5,911.7 | −₹14.3 | +₹101.6 | **+₹5,999.0** | **−₹5,999.0** |
| **Opt 3b: Kanjur Rev-Ext** *(2015, Saunik ₹7,862 cr land, 1.0 yr)* | ₹9,962.0 | −₹536.6 | ₹1,248.3 | ₹10,673.7 | −₹14.3 | +₹101.6 | **+₹10,761.0** | **−₹10,761.0** |
| **Opt 3b: Kanjur Litigation Tail** *(2015 hindsight, ₹3,100 cr, 3.0 yr)* | ₹5,200.0 | −₹536.6 | ₹3,744.9 | ₹8,408.3 | −₹14.3 | +₹101.6 | **+₹8,495.6** | **−₹8,495.6** |
| **Opt 3a: Kanjur Dead-Run** *(2015, Exp. land, 1.0 yr)* | ₹4,359.7 | +₹387.5 | ₹1,248.3 | ₹5,995.5 | −₹14.3 | +₹101.6 | **+₹6,082.9** | **−₹6,082.9** |
| **Opt 2: Double-Decker** *(2020 Ex-Post, 1.5 yr delay)* | ₹1,000.0 | ₹119.2 | ₹1,872.5 | ₹2,991.7 | −₹273.7 | +₹64.5 | **+₹2,782.5** | **−₹2,782.5** |
| **Opt 3b: Kanjur Rev-Ext** *(2020 Ex-Post, ₹0 land, ₹400 cr sunk, 4.2 yr)* | ₹2,500.0 | −₹536.6 | ₹5,242.9 | ₹7,206.3 | −₹14.3 | +₹101.6 | **+₹7,293.6** | **−₹7,293.6** |
| **Opt 3b: Kanjur Rev-Ext** *(2020 Ex-Post, Exp. land, ₹400 cr sunk, 4.2 yr)* | ₹4,859.7 | −₹536.6 | ₹5,242.9 | ₹9,566.0 | −₹14.3 | +₹101.6 | **+₹9,653.3** | **−₹9,653.3** |
| **Opt 3a: Kanjur Dead-Run** *(2020 Ex-Post, Exp. land, ₹400 cr sunk, 4.2 yr)* | ₹4,759.7 | +₹387.5 | ₹5,242.9 | ₹10,390.1 | −₹14.3 | +₹101.6 | **+₹10,477.4** | **−₹10,477.4** |

### B. Discount-Rate Sensitivity (`Total Incremental Social Cost vs Opt 1`, 2025 ₹ cr)

| Real Social Discount Rate (`r`) | `AF(40)` | Opt 1 Abs. Social Cost | Opt 2 DD (2015) | Opt 3b Kanjur (2015, Free Land) | Opt 3b Kanjur (2015, Exp. Land) | Opt 3a Kanjur (2015, Exp. Land) | Opt 3b Kanjur (2020, Exp. Land) |
|---:|---:|---:|---:|---:|---:|---:|---:|
| **3.5%** *(Ecological / Ramsey)* | 21.36 | ₹2,305.0 | +₹1,162.4 | +₹2,463.3 | +₹4,823.0 | +₹6,378.0 | +₹9,217.6 |
| **6.0%** *(Public Infra Low)* | 15.05 | ₹1,831.9 | +₹1,244.1 | +₹2,754.8 | +₹5,114.5 | +₹6,180.6 | +₹9,509.0 |
| **8.0%** *(Base Social Rate)* | 11.92 | ₹1,597.7 | +₹1,284.5 | +₹2,899.0 | +₹5,258.7 | +₹6,082.9 | +₹9,653.3 |
| **10.0%** *(Hurdle / High)* | 9.78 | ₹1,436.8 | +₹1,312.3 | +₹2,998.1 | +₹5,357.8 | +₹6,015.7 | +₹9,752.4 |

### C. Why the Corner Check Matters (When *Would* Kanjurmarg Beat Aarey?)
Under `r = 8.0%`, even granting Kanjurmarg Rev-Ext **₹0 land cost + 0 years delay + ₹3,000 cr shared-depot credit** at central ecosystem values still yields **NSV = −₹450.7 cr** (the ₹1,350 cr depot stabilization + ₹2,200 cr connector + ₹350 cr stations still exceed ₹3,000 cr credit + ₹536.6 cr PV extension benefit). Kanjurmarg turns strongly positive (**NSV = +₹3,300.1 cr**) *only* when all favorable assumptions occur simultaneously: ₹0 land, 0 yr delay, ₹1,100 cr depot / ₹1,800 cr connector capex, ₹3,000 cr credit, low Kanjurmarg wetland value (`₹0.4 cr/ha/yr`), and high Aarey flood value (`₹8.0 cr/ha/yr`).

### D. Screening Matrix for Other Proposed Sites (2015 Committee & Subsequent Reviews)

| Candidate Site | Footprint Needed | Screening Outcome | Decisive Engineering / Economic Constraint |
|---|---|---|---|
| **BKC / Kalina (Mumbai Univ.)** | 25–30 ha | Rejected | Twin TBM tunnels already bored/engineered past site; dismantling would cost several thousand crores plus massive disruption. |
| **Backbay Reclamation** | 25–30 ha | Rejected | Severe coastal/CRZ reclamation pushback, extreme land value, poor southern-terminus stabling geometry. |
| **Mumbai Port Trust (MbPT)** | 25–30 ha | Rejected | Eastern waterfront too distant from Line 3 alignment; unviable connector capex and extreme dead mileage. |
| **Pahadi Goregaon / SRPF** | 25–30 ha | Rejected | Fragmented/encroached parcels below minimum continuous depot footprint; separate legal encumbrances. |
| **Aarey Single-Decker** | 30.0 ha | **Built** | 2,318 trees felled; Mithi headwaters; ₹700 cr all-in depot; fastest critical-path delivery. |
| **Aarey Double-Decker** | 20.82 ha | 2015 Fallback | 446 trees (−81%); +₹750 cr (2015) / ~₹1,000 cr (2025) capex; +80k tCO₂ embodied carbon. |
| **Kanjurmarg Integrated** | 41.0 ha (102 ac) | 2015 Primary / 2020 Attempt | Salt-pan title dispute (SC cleared Line 6 only in early 2026); CRZ-1B coastal wetland; +125k tCO₂ embodied; multi-line synergy. |

---

## 5. Module 3: Full Lifecycle Carbon & Energy Accounting

### A. Direct Tree Carbon Debt & Compensatory Afforestation Lag
* **Trees felled:** `2,141` (Oct 2019) + `177` (subsequent shunting/ramp clearances) = **2,318 trees**.
* **MMRCL's 20-year sequestration-only estimate:** `1,280.0 tCO₂` (`~64 t/yr × 20 yrs`) — **omits** standing biomass oxidation and sapling mortality.
* **Corrected 40-year gross tree debt:** `1,622.6 tCO₂` standing biomass (`~0.70 t/tree`) + `2,400.0 tCO₂` foregone 40-yr sequestration = **4,022.6 tCO₂**.
* **Compensatory afforestation payback:** `20,000` saplings planted × **50% survival rate** (confirmed by Supreme Court compliance audit) = `10,000` surviving saplings accumulating `6,500.0 tCO₂` over 40 years. **Cumulative carbon payback occurs at Year 25**—and young saplings do not replicate mature canopy cooling, flood absorption, or wildlife habitat during the interim.

### B. The Embodied Carbon Paradox (Depot Alternatives vs. Trees)
* **Aarey Double-Decker (Opt 2):** Incremental RCC slab, piling, and structural columns add **+80,000 tCO₂-eq** — **19.9×** the 40-yr gross tree debt (4,022.6 t).
* **Kanjurmarg Integrated Connector & Fill (Opt 3a/3b):** 10 TKM elevated viaduct (`32,000 t`) + 1.8 TKM transition/underground tie-in (`31,140 t`) + 41 ha marine-clay earthfill/cement stabilization (`61,860 t`) = **+125,000 tCO₂-eq** — **31.1×** gross tree debt.
* **Kanjurmarg Dead-Run Operational CO₂ (Opt 3a only):** `3.25 lakh` empty train-km/yr × `25.5 kWh/train-km` (net of regen braking, consistent with Line 3's traction model) over a decarbonizing grid (`0.72 → 0.35 kg/kWh`) adds **177,352 tCO₂** over 40 years (**44.1×** gross tree debt).
* *Scale context:* Line 3's entire 67 TKM underground mainline carries **~1,159,100 tCO₂-eq** of embodied concrete/steel (`~17,300 t/TKM`).

### C. Operational Coal-Grid Physics & Exact Breakeven Ridership
Using **IIT Bombay empirical Mumbai Metro modal-shift shares** (`26%` suburban rail @ `12 g/pkm`, `26%` BEST bus @ `35 g/pkm`, `20%` two-wheelers @ `42 g/pkm`, `20%` auto/taxi @ `85 g/pkm`, `8%` private cars @ `145 g/pkm`), weighted displaced emissions equal **49.22 g CO₂/pkm** (avg trip `12.0 km`). Against fixed base electricity of **220 GWh/yr** (`125 GWh/yr` 26-station underground HVAC/lighting/ventilation/escalators + `95 GWh/yr` base traction net of ~80 GWh/yr regenerative braking):

| Grid Year & Intensity | Exact Breakeven Daily Ridership | Line 3 Net CO₂ at Observed **2.0L/day** | Line 3 Net CO₂ at **6.0L/day** | Line 3 Net CO₂ at DPR **13.9L/day** |
|---|---:|---:|---:|---:|
| **2025 Grid (`0.72 kg CO₂/kWh`)** | **10.75 lakh/day** | **−125,120 tCO₂/yr** *(net emitter)* | −58,560 tCO₂/yr *(net emitter)* | **+38,767 tCO₂/yr** *(vs MMRCL claim +261,000)* |
| **2045 Grid (`0.535 kg CO₂/kWh`)** | **6.95 lakh/day** | — | — | — |
| **2065 Grid (`0.35 kg CO₂/kWh`)** | **4.25 lakh/day** | — | — | — |

| 40-Year Ridership Path (2025–2065, grid `0.72 → 0.35`) | Cumulative Displaced (tCO₂) | Cumulative Emitted (tCO₂) | **Net 40-Yr CO₂ Balance (tCO₂)** |
|---|---:|---:|---:|
| **Observed-Anchored Slow Ramp (`2.0L → 5.5L/day`)** | 2,923,668 | 5,007,819 | **−2,084,151 tCO₂** *(net emitter)* |
| **Moderate Ramp (`2.0L → 9.0L/day`)** | 4,288,046 | 5,201,929 | **−913,883 tCO₂** *(net emitter)* |
| **DPR Target Path (`13.9L → 17.0L/day`)** | 12,045,512 | 7,190,642 | **+4,854,871 tCO₂** *(net saver)* |

> [!NOTE]
> **Reconciling MMRCL's 2.61 Lakh tCO₂/yr Claim:** At `13.9 lakh/day × 330 days × 12 km × 49.22 g/pkm`, *gross displaced emissions* equal **270,927 tCO₂/yr**—virtually matching MMRCL's headline `261,000 tCO₂/yr`. The gap stems from **omitting coal-grid electricity** and **first/last-mile ridership shortfall**. Decarbonizing the grid and closing last-mile gaps (not moving the depot) determine Line 3's climate payoff.

![Full Lifecycle Carbon Audit](figures/fig2_carbon_lifecycle_audit.png)

---

## 6. Module 4: Non-Carbon Ecosystem Services & Dual-Floodplain Symmetry

### A. Auditing the SGNP Valuation (Gundimeda, IIT Bombay, 2022)
The landmark study of Sanjay Gandhi National Park (`10,300 ha`) estimated **₹15 lakh cr** total asset value (**₹146 cr/ha**) and **₹63,417 cr/yr** in total ecosystem flows. **Applying ₹146 cr/ha linearly to Aarey's 30 ha depot plot (`₹4,380 cr`) is analytically invalid** because it conflates *average park-wide* services with *marginal fringe-plot* losses:
* **Non-transferable park-wide items excluded from Aarey marginal loss:** Recreation/tourism (`₹15,721 cr/yr`), Tulsi & Vihar drinking-water reservoirs (`₹12 cr/yr` treatment savings), park-view property premiums (`₹447 cr/yr`).
* **Transferable air-quality health benchmark:** `₹514 cr / 10,300 ha` = **₹0.050 cr/ha/yr** linear (weighted 1.6×–5× at dense urban edge = `₹0.08–₹0.25 cr/ha/yr`).
* **Dominant marginal driver — Flood-Attenuation Tail Risk:** Anchored to **Swiss Re's** baseline for the 2005 Mumbai floods (**₹2,250 cr** insured loss in 2005 prices; **₹20,000 cr** for a modern repeat event under denser paving), replacing permeable **Mithi River headwaters** (Aarey) OR **Thane Creek intertidal retention pans** (Kanjurmarg) creates asymmetric extreme-monsoon tail risk.

### B. Symmetric Marginal Ecosystem Valuation: Aarey (30 ha) vs. Kanjurmarg (41 ha)

| Scenario Tier | **Aarey 30 ha** (₹ cr/ha/yr: air / UHI / Mithi flood / bio.) | Total ₹ cr/yr | 40-Yr PV (`r=8%` / `3.5%`) | **Kanjurmarg 41 ha** (₹ cr/ha/yr: tidal flood / micro. / avian) | Total ₹ cr/yr | 40-Yr PV (`r=8%` / `3.5%`) | Annual Symmetry Δ (Aarey − Kanjur) |
|---|---:|---:|---:|---:|---:|---:|---:|
| **Conservative** | **₹0.60** *(0.08/0.12/0.30/0.10)* | ₹18.0 | ₹214.6 / ₹384.4 | **₹0.40** *(0.30/0.05/0.05)* | ₹16.4 | ₹195.6 / ₹350.2 | +₹1.6 cr/yr |
| **Central** | **₹2.50** *(0.15/0.35/1.40/0.60)* | **₹75.0** | **₹894.3 / ₹1,601.6** | **₹1.80** *(1.40/0.15/0.25)* | **₹73.8** | **₹880.0 / ₹1,576.0** | **+₹1.2 cr/yr** |
| **High Flood-Tail** | **₹8.00** *(0.25/0.75/5.50/1.50)* | ₹240.0 | ₹2,861.9 / ₹5,125.2 | **₹5.50** *(4.30/0.40/0.80)* | ₹225.5 | ₹2,689.0 / ₹4,815.6 | +₹14.5 cr/yr |

*Qualitative tie-breaker:* Even though monetary central totals are virtually identical (`₹75.0` vs `₹73.8 cr/yr`), the two sites carry **non-commensurable risks**—Aarey uniquely anchors a terrestrial wildlife corridor linking to SGNP (leopard habitat and indigenous tribal adjacency), whereas Kanjurmarg buffers coastal **intertidal surge + sea-level rise** across densely populated eastern suburbs (Vikhroli, Bhandup, Mulund).

---

## 7. Module 5: The Uncounted Payoff — 812-Acre (328 ha) Reserve Forest & Option Value

A strictly backward-looking site comparison misses the biggest **realized institutional outcome** of the 2014–2020 protest movement:
1. **What protesters lost:** The 30 ha car shed plot, 2,318 felled trees, and **₹2,800 cr** central net protest-attributable cost overrun (`₹1,500–₹4,200 cr` range).
2. **What protesters won:**
   - Immediate cancellation of the contested **3 ha commercial property component** inside Aarey;
   - **October 2020 Section 4 Indian Forest Act notification** initiating Reserve Forest status for **812 acres (~328 ha)** of Aarey (excluding the car shed plot).

Modeling counterfactual **linear encroachment over Years 1–20** (if sustained civic resistance had never occurred, leaving those 328 ha vulnerable to piecemeal conversion) plus immediate savings on 3 ha commercial land produces the payoff matrix below vs. the **₹2,800 cr** central overrun:

| Counterfactual Encroachment Share of 328 ha | Real Discount Rate `r` | Conservative ESV (`₹0.6/ha/yr`) — Gross / **Net** (BCR) | Central ESV (`₹2.5/ha/yr`) — Gross / **Net** (BCR) | High Flood-Tail ESV (`₹8.0/ha/yr`) — Gross / **Net** (BCR) |
|---|---:|---:|---:|---:|
| **10% (32.8 ha saved)** | 8.0% | ₹140.6 / **−₹2,659.4** (`0.05×`) | ₹585.7 / **−₹2,214.3** (`0.21×`) | ₹1,874.2 / **−₹925.8** (`0.67×`) |
| **10% (32.8 ha saved)** | 3.5% | ₹310.0 / **−₹2,490.0** (`0.11×`) | ₹1,291.6 / **−₹1,508.4** (`0.46×`) | ₹4,133.0 / **+₹1,333.0** (`1.48×`) |
| **25% (82.0 ha saved)** | 8.0% | ₹319.2 / **−₹2,480.8** (`0.11×`) | ₹1,330.1 / **−₹1,469.9** (`0.48×`) | **₹4,256.2 / +₹1,456.2 (`1.52×`)** |
| **25% (82.0 ha saved)** | 3.5% | ₹717.3 / **−₹2,082.7** (`0.26×`) | **₹2,988.7 / +₹188.7 (`1.07×`)** | **₹9,563.8 / +₹6,763.8 (`3.42×`)** |
| **40% (131.2 ha saved)** | 8.0% | ₹497.9 / **−₹2,302.1** (`0.18×`) | ₹2,074.4 / **−₹725.6** (`0.74×`) | **₹6,638.2 / +₹3,838.2 (`2.37×`)** |
| **40% (131.2 ha saved)** | 3.5% | ₹1,124.6 / **−₹1,675.4** (`0.40×`) | **₹4,685.8 / +₹1,885.8 (`1.67×`)** | **₹14,994.6 / +₹12,194.6 (`5.36×`)** |

*Caveat on causal attribution:* This payoff credits **all** marginal Reserve Forest protection to the protest movement. To the extent political actors would have notified part of Aarey anyway (counterfactual < 25%), the net protest-specific BCR moves toward the 10% rows (`0.21×–0.46×` at central ESV). Conversely, if the movement set a **deterrent governance precedent** preventing future encroachment beyond the 812 acres, the true option value could exceed the 40% row.

---

## 8. Module 6: 10,000-Run Monte Carlo & Sensitivity Analysis

To avoid false precision, `10,000` joint draws (`seed=42`) propagate uncertainty simultaneously across discount rate, SCC, delay duration, daily delay cost, Kanjurmarg land payout (40% ₹0 / 45% ₹2,800–3,356 cr / 15% ₹5,000–7,862 cr), shared-depot credit, capex, opex, embodied carbon, encroachment fraction, and **correlated flood-driven ecosystem values** (`ρ = 0.55` Gaussian copula capturing shared Mumbai extreme-monsoon risk).

![Monte Carlo Net Social Value Distributions](figures/fig3_monte_carlo_verdicts.png)

### Key Driver Rankings (One-Way Tornado & Spearman `ρ`)

![One-Way Sensitivity Tornado Diagrams](figures/fig4_sensitivity_tornado.png)

* **2015 Ex-Ante Kanjurmarg Rev-Ext (`V2b`) — Dominant Drivers:**
  1. **Kanjurmarg Land Payout** (`₹0 ↔ ₹7,862 cr`): **₹7,862 cr swing** (Spearman `ρ = −0.772`) — land ownership uncertainty alone dwarfs every other engineering or environmental input.
  2. **Ex-Ante Delay** (`0.0 ↔ 2.5 yrs`): **₹3,121 cr swing** (`ρ = −0.260`).
  3. **Aarey Marginal ESV** (`₹0.6 ↔ ₹8.0 cr/ha/yr`): **₹2,647 cr swing** (`ρ = +0.169`).
  4. **Kanjurmarg Wetland ESV** (`₹0.4 ↔ ₹5.5 cr/ha/yr`): **₹2,493 cr swing** (`ρ = −0.149`) — nearly canceling Aarey ESV dollar-for-dollar!
  5. **Shared-Depot Credit** (`₹1,200 ↔ ₹3,000 cr`): **₹1,800 cr swing** (`ρ = +0.122`).
* **Actual 2014–2026 Outcome (`V4b`) — Dominant Drivers:**
  1. **Aarey Marginal ESV** (`₹0.6 ↔ ₹8.0 cr/ha/yr`): **₹3,937 cr swing** (Spearman `ρ = +0.828`) — **single decisive variable** turning the realized protest payoff from strongly negative to strongly positive.
  2. **Full Protest Overrun** (`₹1,500 ↔ ₹4,200 cr`): **₹2,700 cr swing** (`ρ = −0.396`).
  3. **Social Discount Rate** (`3.5% ↔ 10.0%`): **₹2,001 cr swing** (`ρ = −0.213`).
  4. **Counterfactual Encroachment** (`10% ↔ 40%`): **₹1,489 cr swing** (`ρ = +0.224`).

*(Input sanity percentiles verified from MC arrays: Aarey ESV P10/P50/P90 = `₹0.75 / ₹2.33 / ₹7.21 cr/ha/yr`; Kanjurmarg ESV = `₹0.56 / ₹1.71 / ₹5.11 cr/ha/yr`; Daily delay cost = `₹1,269 / ₹1,778 / ₹2,476 cr`; Full overrun = `₹2,088 / ₹2,830 / ₹3,585 cr`; RF + 3 ha PV = `₹422 / ₹1,377 / ₹4,729 cr`.)*

---

## 9. Methodology, Key Equations & Primary Sources

### Core Formulas
* **40-Year Real Annuity Factor:** `AF(r, 40) = (1 − (1 + r)^(−40)) / r` (`AF(0.08) = 11.92`, `AF(0.06) = 15.05`, `AF(0.035) = 21.36`, `AF(0.10) = 9.78`).
* **Gradual Encroachment Protection Factor (20-yr linear conversion ramp):** `G(r) = Σ_{t=1..40} min(t / 20, 1) × (1 + r)^(−t)`.
* **Carbon Monetization:** `Cost_CO2 (₹ cr) = ΔtCO2 × SCC (₹/t) / 10^7`, with `SCC ~ Triangular(₹4,200, ₹8,400, ₹16,000)` (`~$50–$190/t` at `₹84/USD`).
* **Net Social Value (`NSV > 0` = alternative beats Aarey Single-Decker):**
  `NSV = −(ΔCapex_net + ΔLand + Sunk + ΔOpex_PV + ΔDelay + ΔESV_PV + ΔCO2_monetized)`.

### Primary Empirical Sources & Anchors
1. **MMRCL DPR & Revisions:** Original Line 3 cost `₹23,136 cr` (2013/16); Cabinet revision `₹33,405.82 cr` (2022); Final cost `₹37,276 cr` (2025); JICA ODA financing `~57.09%` (`1.15–1.80% p.a.`, 30-yr tenor); DPR ridership `13.9L/day` (2025) → `17.0L/day` (2031); claimed CO₂ offset `~2.61 lakh t/yr`.
2. **Government Expert Committees:**
   - **U.P.S. Madan Committee (Aug 2015):** Kanjurmarg integrated depot primary recommendation; Aarey Double-Decker fallback (`20.82 ha`, `446` trees vs `2,298`, `+₹750 cr` in 2015 INR).
   - **Manoj Saunik Committee (Jan 2020):** Warned of 4–5 yr relocation delay, `₹400 cr` sunk Aarey civil cost, marshy soil stabilization, and up to `₹7,862 cr` worst-case private claimant land risk.
   - **Sanjay Kumar Committee (2021):** Evaluated multi-line Kanjurmarg integration (Lines 3, 6, 4) and land/duplicate-depot optimization (`₹1,500–₹4,600 cr` theoretical range).
3. **Supreme Court & Judicial Records:** `2,141` trees felled (Oct 2019) + `177` subsequent clearances; compliance audit confirming **~50% survival rate** across `20,000+` compensatory saplings; Oct 2020 Section 4 Reserve Forest notification (~800–812 acres / 328 ha); **early 2026** Bombay HC / SC clearance for Line 6 Kanjurmarg salt-pan land.
4. **2024–2026 Operational & Contract Actuals:** Phase 1 (Oct 7, 2024), Phase 2 (May 2025), Full 33.5 km (Oct 8, 2025); observed weekday ridership `1.41–2.24 lakh/day` (`~337` daily trips; `7.2–8.0 cr` cumulative journeys by late 2026); 2024 MMRDA Line 6 Kanjurmarg depot award (**₹509–₹547.45 cr** for `15 ha` incl. earthfill/stabilization).
5. **Academic, Environmental & Insurance Benchmarks:**
   - **Prof. Haripriya Gundimeda (IIT Bombay, 2022):** SGNP economic valuation (`₹15 lakh cr` asset / `₹146 cr/ha`; `₹63,417 cr/yr`; `₹514 cr/yr` air/health; `₹15,721 cr/yr` recreation; `₹12 cr/yr` water; `₹447 cr/yr` property premium).
   - **IIT Bombay Mumbai Metro Modal-Shift & Carbon Studies:** Empirical passenger shift shares (`26%` rail, `26%` bus, `20%` 2W, `20%` auto/taxi, `8%` car) and grid-intensity breakeven warning (`~1.1–1.5M/day`).
   - **Underground Metro LCA Literature (India):** `~17,300 tCO₂-eq/TKM` underground vs `~3,200 tCO₂-eq/TKM` elevated; underground station auxiliary loads ~60% of operational energy.
   - **Swiss Re (Mumbai Flood Risk):** 2005 deluge `₹2,250 cr` insured losses (`~$500M` at 2005 prices); modern-density repeat estimate `~₹20,000 cr` insured losses.
