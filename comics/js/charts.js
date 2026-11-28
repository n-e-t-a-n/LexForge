/* Charts. Anchor = top-left corner. */
var CC = (typeof window !== "undefined" ? window : globalThis).CC ||
  ((typeof window !== "undefined" ? window : globalThis).CC = {});

(function (CC) {
  const { rect, txt, path, circle, tw } = CC.svg;
  const INK = CC.INK;
  const PALETTE = ["#b5560f", "#f2a65a", "#2e6db4", "#7b52ab", "#2f8f5b", "#9aa0a8"];
  const lum = (hex) => {
    const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex || "");
    if (!m) return 1;
    const [r, g, b] = m.slice(1).map((h) => parseInt(h, 16) / 255);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  const legendRows = (o) => o.segments.filter((s) => s.legend).length + (o.threshold_legend ? 1 : 0);
  const barTop = (o) => (o.title ? 48 : 20);
  const legendTop = (o) => barTop(o) + 36 + (o.total_label ? 60 : 28);
  // Where a segment's label goes (in percent): its centre, unless a threshold line runs through the label.
  function labelX(a, b, w, ts) {
    const c = (a + b) / 2, hits = ts.filter((t) => t > a && t < b).sort((x, y) => x - y);
    if (!hits.some((t) => Math.abs(t - c) < w / 2 + 1.5)) return c;
    const cuts = [a, ...hits, b];
    let best = [a, b], bw = -1;
    for (let i = 0; i < cuts.length - 1; i++) if (cuts[i + 1] - cuts[i] > bw) { bw = cuts[i + 1] - cuts[i]; best = [cuts[i], cuts[i + 1]]; }
    return (best[0] + best[1]) / 2;
  }

  CC.register("meter", {
    category: "charts", label: "Percentage bar (segments and threshold lines)", size: [320, 110], anchor: [0, 0],
    sizeFor: (o) => [o.width, legendTop(o) + legendRows(o) * 22 + 2],
    labelX,
    anchorFor: () => [0, 0],
    pointsFor: (o) => ({ bar_left: [0, barTop(o) + 18], bar_right: [o.width, barTop(o) + 18] }),
    options: { width: "number", title: "text", segments: "list", thresholds: "list", total_label: "text", threshold_legend: "text" },
    defaults: { width: 320, title: "", segments: [{ value: 17, label: "17%" }, { value: 36, label: "36%" }], thresholds: [{ value: 35, label: "35%" }], total_label: "", threshold_legend: "" },
    colors: { track: "#efe8d6", threshold: "#c62828" },
    notes: "segments: [{value, label, color, legend}] stacked left to right (values are percentages). thresholds: [{value, label}] drawn as dashed red lines. total_label is written under a bracket spanning all segments. A segment's legend and threshold_legend add legend rows under the chart.",
    draw(o, c) {
      const W = o.width, top = barTop(o), bh = 36, k = W / 100;
      const ts = o.thresholds.map((t) => t.value);
      let g = o.title ? txt(W / 2, 16, o.title, { size: 15 }) : "";
      g += rect(0, top, W, bh, c.track, { rx: 5, sw: 2 });
      let x = 0;
      o.segments.forEach((s, i) => {
        const w = CC.num(s.value, 0) * k, col = CC.safeColor(s.color, PALETTE[i % PALETTE.length]);
        g += `<g><title>${CC.svg.esc(s.label || s.value + "%")}</title>${rect(x + (i ? 2 : 0), top, w - (i ? 2 : 0), bh, col, { rx: 5, sw: 2 })}</g>`;
        if (s.label && tw(s.label, 13) < w - 6) {
          const lx = labelX(x / k, (x + w) / k, tw(s.label, 13) / k, ts) * k;
          g += txt(lx, top + bh / 2 + 5, s.label, { size: 13, fill: lum(col) < 0.45 ? "#fff" : INK });
        }
        x += w;
      });
      o.thresholds.forEach((t) => {
        const tx = CC.num(t.value, 0) * k;
        g += path(`M${tx},${top - 10} V${top + bh + 8}`, { stroke: c.threshold, sw: 2.5, dash: "6 4" });
        if (t.label) g += txt(tx, top - 12, t.label, { size: 12, fill: c.threshold });
      });
      g += txt(0, top + bh + 18, "0%", { size: 11, fill: "#666", anchor: "start" }) + txt(W, top + bh + 18, "100%", { size: 11, fill: "#666", anchor: "end" });
      if (o.total_label) {
        g += path(`M0,${top + bh + 24} V${top + bh + 30} H${x} V${top + bh + 24}`, { sw: 2.2 });
        g += txt(x / 2, top + bh + 46, o.total_label, { size: 14 });
      }
      let ly = legendTop(o);
      o.segments.forEach((s, i) => {
        if (!s.legend) return;
        g += rect(4, ly, 16, 16, CC.safeColor(s.color, PALETTE[i % PALETTE.length]), { rx: 3, sw: 1.5 }) + txt(28, ly + 13, s.legend, { size: 13, anchor: "start", weight: 400 });
        ly += 22;
      });
      if (o.threshold_legend) g += path(`M4,${ly + 8} H20`, { stroke: c.threshold, sw: 2.5, dash: "5 3" }) + txt(28, ly + 13, o.threshold_legend, { size: 13, anchor: "start", weight: 400 });
      return g;
    },
  });

  CC.register("timeline", {
    category: "charts", label: "Timeline strip (dated stops)", size: [640, 100], anchor: [0, 0],
    sizeFor: (o) => [o.width, o.stops.some((s) => s.label) ? 100 : 74], anchorFor: () => [0, 0],
    pointsFor: (o) => {
      const pts = {};
      const n = o.stops.length;
      o.stops.forEach((s, i) => { pts[`stop${i + 1}`] = [((i + 0.5) / n) * o.width, 34]; });
      return pts;
    },
    options: { width: "number", stops: "list" },
    defaults: { width: 640, stops: [{ date: "Aug 5", label: "" }, { date: "Aug 12", label: "" }, { date: "Aug 19", label: "" }] },
    colors: { line: INK, dot: "#c62828" },
    notes: "stops: [{date, label}]. Points stop1, stop2... sit on the dots, so drawings above can point at them. Labels go under the dates; keep them short.",
    draw(o, c) {
      const W = o.width, n = o.stops.length;
      let g = path(`M8,34 H${W - 8}`, { stroke: c.line, sw: 4 });
      o.stops.forEach((s, i) => {
        const x = ((i + 0.5) / n) * W;
        g += circle(x, 34, 8, c.dot, { sw: 2.5 }) + CC.svg.pill(x, 60, s.date, { fill: c.dot, size: 13 });
        if (s.label) g += txt(x, 88, s.label, { size: 12 });
      });
      return g;
    },
  });
})(CC);

if (typeof module !== "undefined") module.exports = CC;
