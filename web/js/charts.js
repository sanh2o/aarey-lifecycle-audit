// D3 v7 Interactive Charts (Mid-Tone Mineral Editorial)
// Strictly local vendored window.d3; zero external URLs.

const COLORS = {
  slate: "#2A343B",
  ink: "#1F272D",
  ink2: "#4C5760",
  muted: "#6C767E",
  grid: "#D8D3C7",
  teal: "#1A6B6D",
  tealSoft: "#7AB5B7",
  terra: "#C0553A",
  terraSoft: "#E09784",
  amber: "#B58129",
  sage: "#4B7957",
  sageSoft: "#8AB094",
  indigo: "#445B7E",
};

const fmtCr = (v) => `₹${v >= 0 ? "" : "−"}${Math.abs(Math.round(v)).toLocaleString("en-IN")}`;
const fmtCrS = (v) => `${v >= 0 ? "+" : "−"}₹${Math.abs(Math.round(v)).toLocaleString("en-IN")}`;

function getTooltip() {
  return window.d3.select("#tooltip");
}

function showTip(evt, head, bodyHtml) {
  const tt = getTooltip();
  tt.html(`<div class="tt-head">${head}</div><div>${bodyHtml}</div>`)
    .style("opacity", "1")
    .attr("aria-hidden", "false");
  const x = Math.min(window.innerWidth - 295, evt.clientX + 14);
  const y = Math.min(window.innerHeight - 130, Math.max(10, evt.clientY - 12));
  tt.style("left", `${x}px`).style("top", `${y}px`);
}

function hideTip() {
  getTooltip().style("opacity", "0").attr("aria-hidden", "true");
}

function makeSvg(containerSel, W, H) {
  const d3 = window.d3;
  const box = d3.select(containerSel);
  box.selectAll("*").remove();
  return box
    .append("svg")
    .attr("viewBox", `0 0 ${W} ${H}`)
    .attr("preserveAspectRatio", "xMidYMid meet");
}

// 1. Cost Overrun Waterfall (Overview)
export function renderWaterfall(sel, m1) {
  const d3 = window.d3;
  const W = 640, H = 315;
  const m = { t: 22, r: 16, b: 64, l: 64 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const svg = makeSvg(sel, W, H);
  const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);

  const items = [
    { label: "DPR 2013/16", start: 0, end: m1.dpr_2013_cr, val: m1.dpr_2013_cr, color: COLORS.slate, detail: "Original baseline approved cost." },
    { label: "Geology &\nScope", start: m1.dpr_2013_cr, end: 28236, val: 5100, color: COLORS.indigo, detail: "Hard basalt TBM, 8-coach bottom-up stations. Range: ₹4,200–₹5,500 cr (36.1%)." },
    { label: "COVID-19\nShock", start: 28236, end: 31636, val: 3400, color: COLORS.amber, detail: "Lockdowns, labor migration, supply shock. Range: ₹2,800–₹3,800 cr (24.0%)." },
    { label: "Macro / GST\n/ FX", start: 31636, end: 34476, val: 2840, color: COLORS.muted, detail: "Inflation, GST transition, R&R & JPY/INR. Range: ₹2,200–₹3,200 cr (20.1%)." },
    { label: "Net Aarey\nStay", start: 34476, end: m1.final_2025_cr, val: 2800, color: COLORS.terra, detail: "~15 mo net incremental delay after COVID overlap. Range: ₹1,500–₹4,200 cr (19.8%)." },
    { label: "Final 2025\nCost", start: 0, end: m1.final_2025_cr, val: m1.final_2025_cr, color: COLORS.slate, detail: "Full 33.5 km corridor opened Oct 8, 2025 (+61.1% vs DPR)." },
  ];

  const x = d3.scaleBand().domain(items.map((d) => d.label)).range([0, iw]).padding(0.24);
  const y = d3.scaleLinear().domain([0, 42500]).range([ih, 0]);

  g.append("g")
    .call(d3.axisLeft(y).ticks(5).tickSize(-iw).tickFormat((d) => `₹${d / 1000}k`))
    .call((gg) => gg.select(".domain").remove())
    .call((gg) => gg.selectAll(".tick line").attr("stroke", COLORS.grid).attr("stroke-dasharray", "3,3"))
    .call((gg) => gg.selectAll("text").attr("fill", COLORS.ink2).attr("font-family", "JetBrains Mono").attr("font-size", "10.5px"));

  // Connector lines
  for (let i = 0; i < items.length - 1; i += 1) {
    const cur = items[i], nxt = items[i + 1];
    g.append("line")
      .attr("x1", x(cur.label) + x.bandwidth())
      .attr("x2", x(nxt.label))
      .attr("y1", y(cur.end))
      .attr("y2", y(cur.end))
      .attr("stroke", "#9AA2A8")
      .attr("stroke-dasharray", "2,2");
  }

  g.selectAll("rect.bar")
    .data(items)
    .join("rect")
    .attr("x", (d) => x(d.label))
    .attr("y", (d) => y(d.end))
    .attr("width", x.bandwidth())
    .attr("height", (d) => Math.max(2, y(d.start) - y(d.end)))
    .attr("rx", 3)
    .attr("fill", (d) => d.color)
    .on("mousemove", (evt, d) => {
      const pct = d.start === 0 ? "" : ` (${((d.val / 14140) * 100).toFixed(1)}% of overrun)`;
      showTip(evt, d.label.replace("\n", " "), `<strong>${fmtCr(d.val)} cr${pct}</strong><br>${d.detail}`);
    })
    .on("mouseleave", hideTip);

  g.selectAll("text.val")
    .data(items)
    .join("text")
    .attr("x", (d) => x(d.label) + x.bandwidth() / 2)
    .attr("y", (d) => y(d.end) - 6)
    .attr("text-anchor", "middle")
    .attr("font-family", "JetBrains Mono")
    .attr("font-size", "10px")
    .attr("font-weight", "600")
    .attr("fill", (d) => (d.start === 0 ? COLORS.slate : d.color))
    .text((d) => (d.start === 0 ? `₹${Math.round(d.val).toLocaleString("en-IN")}` : `+${Math.round(d.val).toLocaleString("en-IN")}`));

  // X labels (multi-line)
  items.forEach((d) => {
    const lines = d.label.split("\n");
    const tx = g.append("text")
      .attr("x", x(d.label) + x.bandwidth() / 2)
      .attr("y", ih + 17)
      .attr("text-anchor", "middle")
      .attr("font-size", "10.5px")
      .attr("fill", COLORS.ink2);
    lines.forEach((ln, idx) => {
      tx.append("tspan").attr("x", x(d.label) + x.bandwidth() / 2).attr("dy", idx === 0 ? 0 : 12).text(ln);
    });
  });
}

// 2. Multi-POV Dot Matrix (POV Tab)
export function renderPovMatrix(sel, legendSel, presets, activePovId) {
  const d3 = window.d3;
  const W = 860, H = 310;
  const m = { t: 22, r: 28, b: 42, l: 190 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const svg = makeSvg(sel, W, H);
  const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);

  const frames = [
    { key: "opt2_2015", label: "2015 Double-Decker", get: (c) => c.opt2_2015.nsv },
    { key: "opt3a_2015", label: "2015 Kanjur Dead-Run", get: (c) => c.opt3a_2015.nsv },
    { key: "opt3b_2015", label: "2015 Kanjur Rev-Ext", get: (c) => c.opt3b_2015.nsv },
    { key: "opt3b_2020", label: "2020 Ex-Post Kanjur", get: (c) => c.opt3b_2020.nsv },
    { key: "actual_full", label: "Actual 2014–26 (812-Ac)", get: (c) => c.actual_2014_26.nsv_full },
  ];

  const allVals = [];
  presets.forEach((p) => frames.forEach((f) => allVals.push(f.get(p.computed))));
  const xMin = Math.min(-15000, d3.min(allVals) * 1.06);
  const xMax = Math.max(14500, d3.max(allVals) * 1.06);
  const x = d3.scaleLinear().domain([xMin, xMax]).range([0, iw]);
  const y = d3.scaleBand().domain(frames.map((f) => f.label)).range([0, ih]).padding(0.3);

  g.append("g")
    .attr("transform", `translate(0,${ih})`)
    .call(d3.axisBottom(x).ticks(7).tickSize(-ih).tickFormat((d) => `${d >= 0 ? "+" : "−"}₹${Math.abs(d / 1000)}k`))
    .call((gg) => gg.select(".domain").remove())
    .call((gg) => gg.selectAll(".tick line").attr("stroke", COLORS.grid).attr("stroke-dasharray", "3,3"))
    .call((gg) => gg.selectAll("text").attr("fill", COLORS.ink2).attr("font-family", "JetBrains Mono").attr("font-size", "10.5px"));

  // Zero line
  g.append("line")
    .attr("x1", x(0)).attr("x2", x(0)).attr("y1", 0).attr("y2", ih)
    .attr("stroke", COLORS.slate).attr("stroke-width", 1.8);

  // Range connectors per row
  frames.forEach((f) => {
    const vals = presets.map((p) => f.get(p.computed));
    const cy = y(f.label) + y.bandwidth() / 2;
    g.append("line")
      .attr("x1", x(d3.min(vals))).attr("x2", x(d3.max(vals)))
      .attr("y1", cy).attr("y2", cy)
      .attr("stroke", "#C8C2B5").attr("stroke-width", 3).attr("stroke-linecap", "round");

    g.append("text")
      .attr("x", -12).attr("y", cy + 4)
      .attr("text-anchor", "end")
      .attr("font-size", "12px").attr("font-weight", "600").attr("fill", COLORS.ink)
      .text(f.label);
  });

  // Dots for each POV
  presets.forEach((p, idx) => {
    const isActive = p.id === activePovId;
    const jitter = (idx - 2.5) * 3.0;
    frames.forEach((f) => {
      const v = f.get(p.computed);
      const cy = y(f.label) + y.bandwidth() / 2 + jitter;
      g.append("circle")
        .attr("cx", x(v)).attr("cy", cy)
        .attr("r", isActive ? 8.2 : 5.4)
        .attr("fill", p.color)
        .attr("stroke", isActive ? COLORS.slate : "#FFFFFF")
        .attr("stroke-width", isActive ? 2.2 : 1.1)
        .attr("opacity", isActive ? 1.0 : 0.72)
        .style("cursor", "pointer")
        .on("mousemove", (evt) => {
          showTip(evt, `${p.short} · ${f.label}`, `NSV: <strong>${fmtCrS(v)} cr</strong><br>${v >= 0 ? "Beats baseline / net positive" : "Worse than Aarey Single-Decker"}`);
        })
        .on("mouseleave", hideTip);
    });
  });

  // Legend
  const lg = d3.select(legendSel);
  lg.selectAll("*").remove();
  presets.forEach((p) => {
    const item = lg.append("span").attr("class", "legend-item");
    item.append("span").attr("class", "swatch dot").style("background-color", p.color);
    item.append("span").text(p.short);
  });
}

// 3. Sandbox Live Decomposition Bar Chart
export function renderSandboxBars(sel, ev) {
  const d3 = window.d3;
  const W = 420, H = 220;
  const m = { t: 14, r: 58, b: 30, l: 120 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const svg = makeSvg(sel, W, H);
  const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);

  const rows = [
    { label: "2015 Double-Deck", v: ev.opt2_2015.nsv },
    { label: "2015 Kanjur 3a", v: ev.opt3a_2015.nsv },
    { label: "2015 Kanjur 3b", v: ev.opt3b_2015.nsv },
    { label: "2020 Ex-Post 3b", v: ev.opt3b_2020.nsv },
    { label: "Actual (812-Ac)", v: ev.actual_2014_26.nsv_full },
  ];

  const lo = Math.min(-2500, d3.min(rows, (d) => d.v) * 1.12);
  const hi = Math.max(2500, d3.max(rows, (d) => d.v) * 1.12);
  const x = d3.scaleLinear().domain([lo, hi]).range([0, iw]);
  const y = d3.scaleBand().domain(rows.map((r) => r.label)).range([0, ih]).padding(0.28);

  g.append("g")
    .attr("transform", `translate(0,${ih})`)
    .call(d3.axisBottom(x).ticks(4).tickFormat((d) => `${d / 1000}k`))
    .call((gg) => gg.select(".domain").attr("stroke", COLORS.grid))
    .call((gg) => gg.selectAll("text").attr("font-family", "JetBrains Mono").attr("font-size", "9.5px").attr("fill", COLORS.ink2));

  g.append("line").attr("x1", x(0)).attr("x2", x(0)).attr("y1", 0).attr("y2", ih).attr("stroke", COLORS.slate).attr("stroke-width", 1.3);

  g.selectAll("rect")
    .data(rows).join("rect")
    .attr("x", (d) => Math.min(x(0), x(d.v)))
    .attr("y", (d) => y(d.label))
    .attr("width", (d) => Math.max(2, Math.abs(x(d.v) - x(0))))
    .attr("height", y.bandwidth())
    .attr("rx", 3)
    .attr("fill", (d) => (d.v >= 0 ? COLORS.sage : COLORS.terra))
    .on("mousemove", (evt, d) => showTip(evt, d.label, `NSV: <strong>${fmtCrS(d.v)} cr</strong>`))
    .on("mouseleave", hideTip);

  g.selectAll("text.lbl")
    .data(rows).join("text")
    .attr("x", -8).attr("y", (d) => y(d.label) + y.bandwidth() / 2 + 4)
    .attr("text-anchor", "end").attr("font-size", "11px").attr("fill", COLORS.ink)
    .text((d) => d.label);

  g.selectAll("text.val")
    .data(rows).join("text")
    .attr("x", (d) => (d.v >= 0 ? x(d.v) + 5 : x(d.v) - 5))
    .attr("y", (d) => y(d.label) + y.bandwidth() / 2 + 3.5)
    .attr("text-anchor", (d) => (d.v >= 0 ? "start" : "end"))
    .attr("font-family", "JetBrains Mono").attr("font-size", "9.5px").attr("font-weight", "600")
    .attr("fill", (d) => (d.v >= 0 ? COLORS.sage : COLORS.terra))
    .text((d) => `${d.v >= 0 ? "+" : "−"}${Math.abs(Math.round(d.v)).toLocaleString("en-IN")}`);
}

// 4. Interactive Carbon Curves (Carbon Tab)
export function renderCarbonCurves(sel, data, liveGridEf, annualBalanceFn, breakevenFn) {
  const d3 = window.d3;
  const W = 560, H = 300;
  const m = { t: 18, r: 20, b: 44, l: 58 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const svg = makeSvg(sel, W, H);
  const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);

  const x = d3.scaleLinear().domain([0.5, 17.5]).range([0, iw]);
  const y = d3.scaleLinear().domain([-175, 250]).range([ih, 0]);

  // Observed ridership band
  g.append("rect")
    .attr("x", x(1.41)).attr("width", x(2.24) - x(1.41))
    .attr("y", 0).attr("height", ih)
    .attr("fill", "#DCE2EC").attr("opacity", 0.75);

  g.append("g")
    .call(d3.axisLeft(y).ticks(6).tickSize(-iw))
    .call((gg) => gg.select(".domain").remove())
    .call((gg) => gg.selectAll(".tick line").attr("stroke", COLORS.grid).attr("stroke-dasharray", "3,3"))
    .call((gg) => gg.selectAll("text").attr("font-family", "JetBrains Mono").attr("font-size", "10px").attr("fill", COLORS.ink2));

  g.append("g")
    .attr("transform", `translate(0,${ih})`)
    .call(d3.axisBottom(x).ticks(8).tickFormat((d) => `${d}L`))
    .call((gg) => gg.select(".domain").attr("stroke", COLORS.grid))
    .call((gg) => gg.selectAll("text").attr("font-family", "JetBrains Mono").attr("font-size", "10px").attr("fill", COLORS.ink2));

  g.append("line").attr("x1", 0).attr("x2", iw).attr("y1", y(0)).attr("y2", y(0)).attr("stroke", COLORS.slate).attr("stroke-width", 1.3);
  g.append("line").attr("x1", x(13.9)).attr("x2", x(13.9)).attr("y1", 0).attr("y2", ih).attr("stroke", COLORS.indigo).attr("stroke-dasharray", "4,3").attr("stroke-width", 1.2);

  const rGrid = data.module3_carbon.carbon_curves.r_grid;
  const line = d3.line().x((d) => x(d.r)).y((d) => y(d.v));

  const refs = [
    { key: "grid_2025", color: "#B8AEA0", label: "2025 (0.72)", dash: "3,3" },
    { key: "grid_2065", color: "#9BBBA4", label: "2065 (0.35)", dash: "3,3" },
  ];
  refs.forEach((rf) => {
    const pts = rGrid.map((r, i) => ({ r, v: data.module3_carbon.carbon_curves.series[rf.key].net_t_yr[i] / 1000 }));
    g.append("path").datum(pts).attr("fill", "none").attr("stroke", rf.color).attr("stroke-width", 1.4).attr("stroke-dasharray", rf.dash).attr("d", line);
  });

  // Active live slider curve
  const livePts = rGrid.map((r) => ({ r, v: annualBalanceFn(r, liveGridEf).net_saved_t / 1000 }));
  g.append("path").datum(livePts).attr("fill", "none").attr("stroke", COLORS.teal).attr("stroke-width", 2.8).attr("d", line);

  const be = breakevenFn(liveGridEf);
  if (be >= 0.5 && be <= 17.5) {
    g.append("circle").attr("cx", x(be)).attr("cy", y(0)).attr("r", 6).attr("fill", COLORS.terra).attr("stroke", "#FFFFFF").attr("stroke-width", 1.5);
    g.append("text").attr("x", x(be)).attr("y", y(0) - 10).attr("text-anchor", "middle").attr("font-family", "JetBrains Mono").attr("font-size", "10.5px").attr("font-weight", "600").attr("fill", COLORS.terra).text(`BE: ${be.toFixed(1)}L`);
  }

  g.append("text").attr("x", x(2.4)).attr("y", 14).attr("font-size", "9.5px").attr("fill", COLORS.indigo).text("Observed 2025–26");
  g.append("text").attr("x", x(13.7)).attr("y", 14).attr("text-anchor", "end").attr("font-size", "9.5px").attr("fill", COLORS.indigo).text("DPR 13.9L");
  g.append("text").attr("x", iw / 2).attr("y", ih + 34).attr("text-anchor", "middle").attr("font-size", "10.5px").attr("fill", COLORS.ink2).text("Daily Ridership (Lakh Passengers / Day)");
  g.append("text").attr("transform", "rotate(-90)").attr("x", -ih / 2).attr("y", -44).attr("text-anchor", "middle").attr("font-size", "10.5px").attr("fill", COLORS.ink2).text("Net CO₂ Saved (k tCO₂/yr)");
}

// 5. Embodied Carbon Paradox Bar Chart
export function renderEmbodiedBars(sel, bars) {
  const d3 = window.d3;
  const W = 560, H = 300;
  const m = { t: 22, r: 16, b: 54, l: 54 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const svg = makeSvg(sel, W, H);
  const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);

  const x = d3.scaleBand().domain(bars.map((d) => d.label)).range([0, iw]).padding(0.24);
  const y = d3.scaleLinear().domain([0, 200]).range([ih, 0]);

  g.append("g")
    .call(d3.axisLeft(y).ticks(5).tickSize(-iw).tickFormat((d) => `${d}k`))
    .call((gg) => gg.select(".domain").remove())
    .call((gg) => gg.selectAll(".tick line").attr("stroke", COLORS.grid).attr("stroke-dasharray", "3,3"))
    .call((gg) => gg.selectAll("text").attr("font-family", "JetBrains Mono").attr("font-size", "10px").attr("fill", COLORS.ink2));

  g.selectAll("rect")
    .data(bars).join("rect")
    .attr("x", (d) => x(d.label)).attr("y", (d) => y(d.t_co2 / 1000))
    .attr("width", x.bandwidth()).attr("height", (d) => ih - y(d.t_co2 / 1000))
    .attr("rx", 3).attr("fill", (d) => d.color)
    .on("mousemove", (evt, d) => {
      const ratio = (d.t_co2 / 4022.6).toFixed(1);
      showTip(evt, d.label.replace("\n", " "), `<strong>${Math.round(d.t_co2).toLocaleString("en-IN")} tCO₂-eq</strong><br>${ratio}× gross 40-yr tree debt`);
    })
    .on("mouseleave", hideTip);

  g.selectAll("text.val")
    .data(bars).join("text")
    .attr("x", (d) => x(d.label) + x.bandwidth() / 2)
    .attr("y", (d) => y(d.t_co2 / 1000) - 5)
    .attr("text-anchor", "middle").attr("font-family", "JetBrains Mono").attr("font-size", "9.5px").attr("font-weight", "600").attr("fill", COLORS.ink)
    .text((d) => `${(d.t_co2 / 1000).toFixed(1)}k`);

  bars.forEach((d) => {
    const lines = d.label.split("\n");
    const tx = g.append("text").attr("x", x(d.label) + x.bandwidth() / 2).attr("y", ih + 16).attr("text-anchor", "middle").attr("font-size", "9.8px").attr("fill", COLORS.ink2);
    lines.forEach((ln, idx) => tx.append("tspan").attr("x", x(d.label) + x.bandwidth() / 2).attr("dy", idx === 0 ? 0 : 12).text(ln));
  });
}

// 6. Sapling 40-Year Payback Line
export function renderSaplingPayback(sel, curve, paybackYr) {
  const d3 = window.d3;
  const W = 540, H = 250;
  const m = { t: 16, r: 18, b: 38, l: 54 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const svg = makeSvg(sel, W, H);
  const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);

  const x = d3.scaleLinear().domain([1, 40]).range([0, iw]);
  const y = d3.scaleLinear().domain([0, 7000]).range([ih, 0]);

  g.append("g").call(d3.axisLeft(y).ticks(5).tickSize(-iw).tickFormat((d) => `${d / 1000}k`))
    .call((gg) => gg.select(".domain").remove())
    .call((gg) => gg.selectAll(".tick line").attr("stroke", COLORS.grid).attr("stroke-dasharray", "3,3"))
    .call((gg) => gg.selectAll("text").attr("font-family", "JetBrains Mono").attr("font-size", "10px").attr("fill", COLORS.ink2));

  g.append("g").attr("transform", `translate(0,${ih})`).call(d3.axisBottom(x).ticks(8).tickFormat((d) => `Yr ${d}`))
    .call((gg) => gg.select(".domain").attr("stroke", COLORS.grid))
    .call((gg) => gg.selectAll("text").attr("font-family", "JetBrains Mono").attr("font-size", "10px").attr("fill", COLORS.ink2));

  const lDebt = d3.line().x((d) => x(d.year)).y((d) => y(d.debt_cum_t));
  const lSap = d3.line().x((d) => x(d.year)).y((d) => y(d.sapling_cum_t));

  g.append("path").datum(curve).attr("fill", "none").attr("stroke", COLORS.terra).attr("stroke-width", 2.1).attr("d", lDebt);
  g.append("path").datum(curve).attr("fill", "none").attr("stroke", COLORS.sage).attr("stroke-width", 2.3).attr("d", lSap);

  const pt = curve.find((d) => d.year === paybackYr);
  if (pt) {
    g.append("circle").attr("cx", x(pt.year)).attr("cy", y(pt.sapling_cum_t)).attr("r", 5.5).attr("fill", COLORS.teal).attr("stroke", "#FFFFFF").attr("stroke-width", 1.5);
    g.append("text").attr("x", x(pt.year) + 7).attr("y", y(pt.sapling_cum_t) - 7).attr("font-family", "JetBrains Mono").attr("font-size", "10px").attr("font-weight", "600").attr("fill", COLORS.teal).text(`Payback: Yr ${paybackYr}`);
  }
  g.append("text").attr("x", x(39)).attr("y", y(6550)).attr("text-anchor", "end").attr("font-size", "10px").attr("fill", COLORS.sage).text("10k surviving saplings");
  g.append("text").attr("x", x(39)).attr("y", y(4200)).attr("text-anchor", "end").attr("font-size", "10px").attr("fill", COLORS.terra).text("2,318 felled-tree debt");
}

// 7. Monte Carlo Histogram (reused for 4 baseline + 2 custom)
export function renderHistogram(sel, hist, stats, titleNote = "") {
  const d3 = window.d3;
  const W = 560, H = 225;
  const m = { t: 28, r: 16, b: 36, l: 48 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const svg = makeSvg(sel, W, H);
  const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);

  const x = d3.scaleLinear().domain([hist.xmin, hist.xmax]).range([0, iw]);
  const maxC = d3.max(hist.counts) || 1;
  const y = d3.scaleLinear().domain([0, maxC * 1.24]).range([ih, 0]);

  g.append("g").call(d3.axisLeft(y).ticks(4).tickSize(-iw))
    .call((gg) => gg.select(".domain").remove())
    .call((gg) => gg.selectAll(".tick line").attr("stroke", COLORS.grid).attr("stroke-dasharray", "3,3"))
    .call((gg) => gg.selectAll("text").attr("font-family", "JetBrains Mono").attr("font-size", "9.5px").attr("fill", COLORS.ink2));

  g.append("g").attr("transform", `translate(0,${ih})`).call(d3.axisBottom(x).ticks(6).tickFormat((d) => `${d >= 0 ? "" : "−"}${Math.abs(d / 1000)}k`))
    .call((gg) => gg.select(".domain").attr("stroke", COLORS.grid))
    .call((gg) => gg.selectAll("text").attr("font-family", "JetBrains Mono").attr("font-size", "9.5px").attr("fill", COLORS.ink2));

  hist.counts.forEach((c, i) => {
    const lo = hist.edges[i], hi = hist.edges[i + 1];
    const mid = 0.5 * (lo + hi);
    g.append("rect")
      .attr("x", x(lo) + 0.5)
      .attr("y", y(c))
      .attr("width", Math.max(1, x(hi) - x(lo) - 1))
      .attr("height", ih - y(c))
      .attr("fill", mid >= 0 ? COLORS.tealSoft : COLORS.terraSoft)
      .on("mousemove", (evt) => showTip(evt, titleNote || "NSV Bin", `${fmtCrS(lo)} to ${fmtCrS(hi)} cr<br>Count: <strong>${c}</strong>`))
      .on("mouseleave", hideTip);
  });

  if (hist.xmin <= 0 && hist.xmax >= 0) {
    g.append("line").attr("x1", x(0)).attr("x2", x(0)).attr("y1", 0).attr("y2", ih).attr("stroke", COLORS.slate).attr("stroke-width", 1.5);
  }
  const medC = Math.min(Math.max(stats.median, hist.xmin), hist.xmax);
  g.append("line").attr("x1", x(medC)).attr("x2", x(medC)).attr("y1", 0).attr("y2", ih).attr("stroke", COLORS.indigo).attr("stroke-dasharray", "4,3").attr("stroke-width", 1.7);

  // Corner stat pill placed cleanly above plot frame so lines never slice behind it
  const label = `P(>0): ${stats.prob_positive_pct.toFixed(1)}%  ·  Med: ${fmtCrS(stats.median)} cr`;
  const bx = iw - 236;
  g.append("rect").attr("x", bx).attr("y", -24).attr("width", 236).attr("height", 19).attr("rx", 4)
    .attr("fill", stats.prob_positive_pct >= 50 ? "#DCE8DE" : "#F2DDD6")
    .attr("stroke", stats.prob_positive_pct >= 50 ? COLORS.sage : COLORS.terra);
  g.append("text").attr("x", bx + 118).attr("y", -11).attr("text-anchor", "middle")
    .attr("font-family", "JetBrains Mono").attr("font-size", "9.6px").attr("font-weight", "600").attr("fill", COLORS.ink)
    .text(label);
}

// 8. Tornado Diagram
export function renderTornado(sel, baseVal, swings) {
  const d3 = window.d3;
  const W = 560, H = Math.max(210, swings.length * 36 + 52);
  const m = { t: 16, r: 62, b: 34, l: 215 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const svg = makeSvg(sel, W, H);
  const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);

  const all = [0, baseVal];
  swings.forEach((s) => { all.push(s.val_lo, s.val_hi); });
  const x = d3.scaleLinear().domain([d3.min(all) * 1.06, d3.max(all) * 1.08 + 500]).range([0, iw]);
  const y = d3.scaleBand().domain(swings.map((s) => s.label)).range([0, ih]).padding(0.32);

  g.append("g").attr("transform", `translate(0,${ih})`).call(d3.axisBottom(x).ticks(5).tickFormat((d) => `${d / 1000}k`))
    .call((gg) => gg.select(".domain").attr("stroke", COLORS.grid))
    .call((gg) => gg.selectAll("text").attr("font-family", "JetBrains Mono").attr("font-size", "9.5px").attr("fill", COLORS.ink2));

  g.append("line").attr("x1", x(0)).attr("x2", x(0)).attr("y1", 0).attr("y2", ih).attr("stroke", COLORS.slate).attr("stroke-width", 1.3);
  g.append("line").attr("x1", x(baseVal)).attr("x2", x(baseVal)).attr("y1", 0).attr("y2", ih).attr("stroke", COLORS.indigo).attr("stroke-dasharray", "3,3").attr("stroke-width", 1.4);

  swings.forEach((s) => {
    const cy = y(s.label);
    const bh = y.bandwidth();
    [s.val_lo, s.val_hi].forEach((v) => {
      const left = Math.min(baseVal, v), right = Math.max(baseVal, v);
      g.append("rect")
        .attr("x", x(left)).attr("y", cy).attr("width", Math.max(1, x(right) - x(left))).attr("height", bh)
        .attr("fill", v >= baseVal ? COLORS.teal : COLORS.terra)
        .on("mousemove", (evt) => showTip(evt, s.label, `Low end: <strong>${fmtCrS(s.val_lo)}</strong><br>High end: <strong>${fmtCrS(s.val_hi)}</strong><br>Swing: <strong>₹${Math.round(s.span).toLocaleString("en-IN")} cr</strong>`))
        .on("mouseleave", hideTip);
    });
    g.append("text").attr("x", -8).attr("y", cy + bh / 2 + 3.5).attr("text-anchor", "end").attr("font-size", "10px").attr("fill", COLORS.ink).text(s.label.replace(/\s*\(.*\)/, ""));
    const rEdge = Math.max(baseVal, s.val_lo, s.val_hi);
    g.append("text").attr("x", x(rEdge) + 5).attr("y", cy + bh / 2 + 3.5).attr("font-family", "JetBrains Mono").attr("font-size", "9.5px").attr("font-weight", "600").attr("fill", COLORS.ink2).text(`₹${Math.round(s.span).toLocaleString("en-IN")}`);
  });
}
