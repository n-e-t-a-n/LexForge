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

  // ------------------------------------------------------------ batch 2: diagrams drawn from lists
  // Everything here comes from an uploaded JSON: entries that are not objects are skipped, ids are cleaned
  // before they become point names, numbers are clamped, and text goes through txt() (escaped).
  const poly = CC.svg.poly, esc = CC.svg.esc, pill = CC.svg.pill;
  const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
  const rows = (list) => (Array.isArray(list) ? list.filter(isObj) : []);
  const keyOf = (v) => String(v ?? "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 24);
  const str = (v, n = 60) => (v === undefined || v === null ? "" : String(v).slice(0, n));
  const lvl = (v, max) => Math.max(0, Math.min(max, Math.round(CC.num(v, 0))));

  // nodes in rows by level (0 at the top), each row centred, in the order listed; first entry wins an id
  function layered(nodes, { boxW, gap, rowH, top }) {
    const byRow = [], pos = new Map();
    nodes.forEach((n, i) => {
      const id = keyOf(n.id) || `n${i + 1}`;
      if (pos.has(id)) return;
      const lv = lvl(n.level ?? n.gen, 5);
      (byRow[lv] = byRow[lv] || []).push({ id, n });
      pos.set(id, null);
    });
    const widest = Math.max(1, ...Array.from(byRow, (r) => (r ? r.length : 0)));  // rows may be empty
    const W = widest * (boxW + gap) - gap + 16;
    byRow.forEach((r, lv) => {
      if (!r) return;
      const x0 = (W - (r.length * (boxW + gap) - gap)) / 2;
      r.forEach(({ id, n }, i) => pos.set(id, { x: x0 + i * (boxW + gap), y: top + lv * rowH, n }));
    });
    return { pos, W, rows: Math.max(1, byRow.length) };
  }

  // small icons that say what a box stands for
  function icon(kind, x, y) {
    const s = { sw: 1.4 };
    switch (kind) {
      case "person": return circle(x, y - 5, 4, "#eabf96", s) + path(`M${x - 6},${y + 7} Q${x},${y - 3} ${x + 6},${y + 7}`, { sw: 1.6, fill: "#3e8ed0" });
      case "people": return circle(x - 4, y - 4, 3.4, "#eabf96", s) + circle(x + 4, y - 4, 3.4, "#d9a273", s) +
        path(`M${x - 9},${y + 7} Q${x - 4},${y - 1} ${x + 1},${y + 7} M${x - 1},${y + 7} Q${x + 4},${y - 1} ${x + 9},${y + 7}`, { sw: 1.4, fill: "#5fb3a8" });
      case "government": case "bank": return poly([[x - 8, y - 3], [x, y - 9], [x + 8, y - 3]], kind === "bank" ? "#d4a017" : "#c9ccd2", s) +
        path(`M${x - 6},${y - 2} V${y + 6} M${x - 2},${y - 2} V${y + 6} M${x + 2},${y - 2} V${y + 6} M${x + 6},${y - 2} V${y + 6} M${x - 8},${y + 7} H${x + 8}`, { sw: 1.4 });
      default: return rect(x - 6, y - 8, 12, 16, "#9fb4cc", { rx: 1, sw: 1.4 }) + path(`M${x - 3},${y - 4} h2 M${x + 1},${y - 4} h2 M${x - 3},${y} h2 M${x + 1},${y} h2`, { sw: 1.2 });
    }
  }

  // a box with a name and an optional note; `ic` puts an icon on the left
  function nodeBox(x, y, w, h, name, note, { fill, dash = "", sw = 2.2, ic = "" }) {
    const shift = ic ? 9 : 0, room = w - 12 - (ic ? 18 : 0);
    let g = rect(x, y, w, h, fill, { rx: 6, sw, dash }) + (ic ? icon(ic, x + 13, y + h / 2) : "");
    g += txt(x + w / 2 + shift, y + (note ? 19 : 28), name, { size: 14, maxw: room });
    if (note) g += txt(x + w / 2 + shift, y + 36, note, { size: 12, weight: 400, fill: "#3d3d4a", maxw: room });
    return g;
  }

  // ---- family tree
  const FT = { boxW: 112, gap: 26, rowH: 96, boxH: 46 };
  function familyLayout(o) {
    const top = o.title ? 34 : 8;
    const L = layered(rows(o.people).map((p) => Object.assign({}, p, { level: p.gen })), { boxW: FT.boxW, gap: FT.gap, rowH: FT.rowH, top });
    return Object.assign(L, { H: top + (L.rows - 1) * FT.rowH + FT.boxH + 8 });
  }
  const pairKey = (a, b) => [a, b].sort().join("|");
  CC.register("family-tree", {
    category: "charts", label: "Family tree (generations, marriages, children, shares)", size: [400, 254], anchor: [0, 0],
    sizeFor: (o) => { const L = familyLayout(o); return [L.W, L.H]; }, anchorFor: () => [0, 0],
    pointsFor: (o) => {
      const L = familyLayout(o), pts = { top: [CC.r2(L.W / 2), 0] };
      for (const [id, p] of L.pos) pts[id] = [CC.r2(p.x + FT.boxW / 2), CC.r2(p.y)];
      return pts;
    },
    options: { people: "list", title: "text" },
    defaults: { title: "", people: [
      { id: "father", name: "Father", gen: 0, dead: true, spouse: "mother", note: "died 2001" },
      { id: "mother", name: "Mother", gen: 0, note: "1/2" },
      { id: "child1", name: "Child 1", gen: 1, parents: ["father", "mother"], note: "1/4", highlight: true },
      { id: "child2", name: "Child 2", gen: 1, parents: ["father", "mother"], note: "1/4" },
    ] },
    colors: { box: "#ffffff", highlight: "#ffe9a8", dead: "#e4e4e8", line: INK },
    notes: "people: [{id, name, gen, spouse, spouse_kind, parents, note, dead, highlight}]. gen is the generation (0 at the top, down to 5). spouse (another person's id, same gen) draws a double marriage line; spouse_kind 'separated', 'annulled', 'void' or 'cohabiting' makes it dashed. parents: [id] or [id, id]; a child of a married couple hangs from the middle of their line. note goes under the name (a share such as 1/4, 'legitimate', 'died 2001'). dead: true greys the box; highlight: true marks the decedent or the claimant. List spouses next to each other; a person married twice goes between both spouses (first spouse, the person, second spouse), so each child's line comes from the right couple. Points: each person's id is the top of their box, for arrows and speech tails.",
    draw(o, c) {
      const L = familyLayout(o), { boxW, boxH } = FT;
      const find = (v) => { const k = keyOf(v); const p = k ? L.pos.get(k) : undefined; return p ? { id: k, p } : null; };
      let lines = "", boxes = o.title ? txt(L.W / 2, 20, str(o.title, 80), { size: 15 }) : "";
      const marriages = new Map();
      for (const [id, p] of L.pos) {
        const s = p.n.spouse !== undefined ? find(p.n.spouse) : null;
        if (!s || s.id === id || s.p.y !== p.y || marriages.has(pairKey(id, s.id))) continue;
        const [a, b] = p.x < s.p.x ? [p, s.p] : [s.p, p], y = a.y + boxH / 2, x1 = a.x + boxW, x2 = b.x;
        const broken = /separat|annul|void|divorc|cohabit|live/i.test(str(p.n.spouse_kind || s.p.n.spouse_kind, 20));
        lines += `<g data-link="marriage">` + (broken ? path(`M${x1},${y} H${x2}`, { stroke: c.line, sw: 2.2, dash: "6 4" })
          : path(`M${x1},${y - 3} H${x2} M${x1},${y + 3} H${x2}`, { stroke: c.line, sw: 2 })) + "</g>";
        marriages.set(pairKey(id, s.id), [(x1 + x2) / 2, y]);
      }
      for (const [id, p] of L.pos) {
        const list = Array.isArray(p.n.parents) ? p.n.parents : p.n.parents !== undefined ? [p.n.parents] : [];
        const par = list.slice(0, 2).map(find).filter((q) => q && q.id !== id && q.p.y < p.y);
        if (!par.length) continue;
        const m = par.length === 2 ? marriages.get(pairKey(par[0].id, par[1].id)) : null;
        const [ox, oy] = m || [par[0].p.x + boxW / 2, par[0].p.y + boxH];
        const cx = p.x + boxW / 2, my = p.y - 22;
        lines += `<g data-link="child">${path(`M${CC.r2(ox)},${CC.r2(oy)} V${my} H${CC.r2(cx)} V${p.y}`, { stroke: c.line, sw: 2 })}</g>`;
      }
      for (const [id, p] of L.pos) {
        const dead = p.n.dead === true, hi = p.n.highlight === true;
        boxes += `<g data-person="${esc(id)}"${dead ? ` data-dead="${esc(id)}"` : ""}${hi ? ` data-highlight="${esc(id)}"` : ""}>` +
          nodeBox(p.x, p.y, boxW, boxH, str(p.n.name, 40), str(p.n.note, 40),
            { fill: dead ? c.dead : hi ? c.highlight : c.box, dash: dead ? "5 3" : "", sw: hi ? 3.2 : 2.2 }) + "</g>";
      }
      return lines + boxes;
    },
  });

  // ---- corporate structure / org chart
  const OC = { boxW: 128, gap: 30, rowH: 112, boxH: 46 };
  function orgLayout(o) {
    const top = o.title ? 34 : 8;
    const L = layered(rows(o.nodes), { boxW: OC.boxW, gap: OC.gap, rowH: OC.rowH, top });
    return Object.assign(L, { H: top + (L.rows - 1) * OC.rowH + OC.boxH + 8 });
  }
  const KIND_FILL = { company: "#e6eef8", person: "#fff4e0", people: "#e8f5ef", government: "#eeeef2", bank: "#fbf3d5" };
  CC.register("org-chart", {
    category: "charts", label: "Corporate structure (owners, companies, percentages)", size: [400, 174], anchor: [0, 0],
    sizeFor: (o) => { const L = orgLayout(o); return [L.W, L.H]; }, anchorFor: () => [0, 0],
    pointsFor: (o) => {
      const L = orgLayout(o), pts = { top: [CC.r2(L.W / 2), 0] };
      for (const [id, p] of L.pos) pts[id] = [CC.r2(p.x + OC.boxW / 2), CC.r2(p.y)];
      return pts;
    },
    options: { nodes: "list", links: "list", title: "text" },
    defaults: { title: "", nodes: [
      { id: "parent", name: "Parent Corp.", level: 0 },
      { id: "public", name: "Public", level: 0, kind: "people" },
      { id: "sub", name: "Subsidiary", level: 1, highlight: true },
    ], links: [{ from: "parent", to: "sub", label: "60%" }, { from: "public", to: "sub", label: "40%" }] },
    colors: { line: INK, label: "#22395c", highlight: "#ffe9a8" },
    notes: "nodes: [{id, name, level, kind, note, highlight}]; level 0 is the top row (owners), down to 5. kind: company (default), person, people (a group or the public), government or bank, each with its own icon. links: [{from, to, label, dashed}] draw an arrow from one node to another with the label (a percentage, 'owns', 'controls', 'agent of') on it; dashed for control without ownership, nominees, or a relation in dispute. Use it for parent and subsidiary, nationality splits, interlocking directors, a principal and agent, partners and the partnership. Points: each node's id is the top of its box.",
    draw(o, c) {
      const L = orgLayout(o), { boxW, boxH } = OC;
      const find = (v) => { const k = keyOf(v); const p = k ? L.pos.get(k) : undefined; return p ? { id: k, p } : null; };
      let lines = "", labels = "", boxes = o.title ? txt(L.W / 2, 20, str(o.title, 80), { size: 15 }) : "";
      for (const ln of rows(o.links)) {
        const f = find(ln.from), t = find(ln.to);
        if (!f || !t || f.id === t.id) continue;
        const st = { stroke: c.line, sw: 2.2, dash: ln.dashed === true ? "6 4" : "" }, label = str(ln.label, 24);
        let d, head, lx, ly;
        if (t.p.y === f.p.y) {
          const right = t.p.x > f.p.x, y = f.p.y + boxH / 2, x1 = right ? f.p.x + boxW : f.p.x, x2 = right ? t.p.x : t.p.x + boxW;
          d = `M${x1},${y} H${x2}`; head = right ? [[x2, y], [x2 - 9, y - 5], [x2 - 9, y + 5]] : [[x2, y], [x2 + 9, y - 5], [x2 + 9, y + 5]];
          [lx, ly] = [(x1 + x2) / 2, y - 13];
        } else {
          const down = t.p.y > f.p.y, fx = f.p.x + boxW / 2, tx = t.p.x + boxW / 2;
          const fy = down ? f.p.y + boxH : f.p.y, ty = down ? t.p.y : t.p.y + boxH, my = down ? ty - 32 : ty + 32;
          d = `M${fx},${fy} V${my} H${tx} V${ty}`;
          head = down ? [[tx, ty], [tx - 5, ty - 9], [tx + 5, ty - 9]] : [[tx, ty], [tx - 5, ty + 9], [tx + 5, ty + 9]];
          [lx, ly] = [(fx + tx) / 2, my];
        }
        lines += `<g data-link="${esc(f.id)}-${esc(t.id)}">${path(d, st)}${poly(head, c.line, { sw: 1.2 })}</g>`;
        if (label) labels += pill(CC.r2(lx), CC.r2(ly), label, { fill: c.label, size: 12 });
      }
      for (const [id, p] of L.pos) {
        const kind = ["person", "people", "government", "bank"].includes(p.n.kind) ? p.n.kind : "company", hi = p.n.highlight === true;
        boxes += `<g data-node="${esc(id)}">` + nodeBox(p.x, p.y, boxW, boxH, str(p.n.name, 40), str(p.n.note, 40),
          { fill: hi ? c.highlight : KIND_FILL[kind], sw: hi ? 3.2 : 2.2, ic: kind }) + "</g>";
      }
      return lines + boxes + labels;
    },
  });

  // ---- pie
  function pieLayout(o) {
    const slices = rows(o.slices).map((s, i) => ({ v: Math.max(0, CC.num(s.value, 0)), label: str(s.label, 40),
      color: CC.safeColor(s.color, PALETTE[i % PALETTE.length]) }));
    const d = Math.max(60, Math.min(400, CC.num(o.diameter, 150))), top = o.title ? 30 : 6;
    const legend = slices.filter((s) => s.label && s.v > 0);
    const W = Math.max(d + 12, ...legend.map((s) => tw(s.label, 13) + 40));
    return { slices, d, top, legend, W, H: top + d + 12 + legend.length * 22 };
  }
  CC.register("pie", {
    category: "charts", label: "Pie chart (shares of a whole)", size: [162, 212], anchor: [0, 0],
    sizeFor: (o) => { const L = pieLayout(o); return [L.W, L.H]; }, anchorFor: () => [0, 0],
    pointsFor: (o) => { const L = pieLayout(o); return { center: [CC.r2(L.W / 2), CC.r2(L.top + L.d / 2)], top: [CC.r2(L.W / 2), L.top] }; },
    options: { slices: "list", title: "text", diameter: "number" },
    defaults: { title: "", diameter: 150, slices: [{ value: 60, label: "60% Filipino" }, { value: 40, label: "40% foreign" }] },
    colors: {},
    notes: "slices: [{value, label, color}]; each slice is its value's share of the total (percentages or plain counts both work). Every labelled slice gets a legend row under the circle; a big enough slice also shows its label inside. diameter 60 to 400 (default 150). For nationality splits, shareholdings, partners' shares, heirs' shares.",
    draw(o) {
      const L = pieLayout(o), cx = L.W / 2, cy = L.top + L.d / 2, r = L.d / 2;
      const total = L.slices.reduce((s, x) => s + x.v, 0);
      let g = o.title ? txt(cx, 18, str(o.title, 80), { size: 15 }) : "";
      if (total <= 0) g += circle(cx, cy, r, "#efe8d6", { sw: 2.2 });
      let a = -Math.PI / 2, inside = "";
      L.slices.forEach((s, i) => {
        if (s.v <= 0 || total <= 0) return;
        const deg = (s.v / total) * 360, a2 = a + (deg * Math.PI) / 180;
        const tag = `data-slice="${i + 1}" data-deg="${CC.r2(deg)}"`;
        if (deg >= 359.99) g += `<g ${tag}>${circle(cx, cy, r, s.color, { sw: 2.2 })}</g>`;
        else {
          const p = (t) => `${CC.r2(cx + r * Math.cos(t))},${CC.r2(cy + r * Math.sin(t))}`;
          g += `<g ${tag}><path d="M${CC.r2(cx)},${CC.r2(cy)} L${p(a)} A${r},${r} 0 ${deg > 180 ? 1 : 0} 1 ${p(a2)} Z" fill="${s.color}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/></g>`;
        }
        const mid = (a + a2) / 2;
        if (s.label && deg >= 60 && tw(s.label, 12) < r * 0.7)
          inside += txt(CC.r2(cx + r * 0.52 * Math.cos(mid)), CC.r2(cy + r * 0.52 * Math.sin(mid) + 4), s.label, { size: 12, fill: lum(s.color) < 0.45 ? "#fff" : INK });
        a = a2;
      });
      L.legend.forEach((s, i) => {
        const y = L.top + L.d + 12 + i * 22;
        g += rect(4, y, 16, 16, s.color, { rx: 3, sw: 1.5 }) + txt(28, y + 13, s.label, { size: 13, anchor: "start", weight: 400 });
      });
      return g + inside;
    },
  });

  // ---- flow of money, goods or papers between parties
  const FL = { boxW: 112, boxH: 44, step: 34 };
  const MOVE_COLOR = { money: "#2f8f5b", goods: "#8b5a2b", paper: "#2e6db4", service: "#7b52ab" };
  function flowLayout(o) {
    const parties = [], seen = new Set();
    rows(o.parties).slice(0, 8).forEach((p, i) => { const id = keyOf(p.id) || `p${i + 1}`; if (!seen.has(id)) { seen.add(id); parties.push({ id, p }); } });
    const W = Math.max(Math.max(200, Math.min(1600, CC.num(o.width, 640))), parties.length * (FL.boxW + 24));
    const n = Math.max(1, parties.length), xs = new Map(parties.map((q, i) => [q.id, ((i + 0.5) / n) * W]));
    const moves = [];
    rows(o.moves).slice(0, 12).forEach((m) => {
      const f = keyOf(m.from), t = keyOf(m.to);
      if (!xs.has(f) || !xs.has(t) || f === t) return;
      const fx = xs.get(f), tx = xs.get(t), label = str(m.label, 28), lw = label ? tw(label, 12) + 18 : 0;
      moves.push({ f, t, m, up: tx > fx, lo: Math.min(fx, tx), hi: Math.max(fx, tx), lab: [(fx + tx) / 2 - lw / 2 - 12, (fx + tx) / 2 + lw / 2 + 12] });
    });
    const placed = [];
    for (const mv of [...moves].sort((a, b) => (a.hi - a.lo) - (b.hi - b.lo))) {
      const same = placed.filter((q) => q.up === mv.up);
      let k = 1 + Math.max(0, ...same.filter((q) => q.lo < mv.hi - 1 && mv.lo < q.hi - 1).map((q) => q.k));
      while (same.some((q) => q.k === k && q.lab[0] < mv.lab[1] && mv.lab[0] < q.lab[1])) k++;
      mv.k = k;
      placed.push(mv);
    }
    const above = Math.max(0, ...moves.filter((q) => q.up).map((q) => q.k)), below = Math.max(0, ...moves.filter((q) => !q.up).map((q) => q.k));
    const top = (o.title ? 30 : 6) + above * FL.step + (above ? 16 : 0);
    return { parties, xs, moves, top, W, H: top + FL.boxH + below * FL.step + (below ? 16 : 0) + 6 };
  }
  CC.register("flow", {
    category: "charts", label: "Flow of money, goods or papers between parties", size: [640, 174], anchor: [0, 0],
    sizeFor: (o) => { const L = flowLayout(o); return [L.W, L.H]; }, anchorFor: () => [0, 0],
    pointsFor: (o) => {
      const L = flowLayout(o), pts = {};
      for (const q of L.parties) pts[q.id] = [CC.r2(L.xs.get(q.id)), CC.r2(L.top)];
      return pts;
    },
    options: { parties: "list", moves: "list", title: "text", width: "number" },
    defaults: { title: "", width: 640, parties: [{ id: "buyer", name: "Buyer", kind: "person" }, { id: "seller", name: "Seller" }, { id: "bank", name: "Bank", kind: "bank" }],
      moves: [{ from: "buyer", to: "seller", label: "price", what: "money" }, { from: "seller", to: "buyer", label: "deed of sale", what: "paper" },
        { from: "bank", to: "buyer", label: "loan", what: "money" }] },
    colors: { box: "#ffffff" },
    notes: "parties: [{id, name, kind}] in a row, left to right (up to 8; kind as in org-chart). moves: [{from, to, label, what}] in the order they happened (up to 12); each is a numbered arrow, curving above when it goes right and below when it goes left. what: money (green), goods (brown), paper (blue) or service (purple). For sales, loans, assignments, kickbacks, layered transactions, a chain of title. Points: each party's id is the top of its box.",
    draw(o, c) {
      const L = flowLayout(o);
      let arcs = "", labels = "", boxes = o.title ? txt(L.W / 2, 18, str(o.title, 80), { size: 15 }) : "";
      L.moves.forEach(({ f, t, up, k, m }, i) => {
        const fx = L.xs.get(f), tx = L.xs.get(t), y = up ? L.top : L.top + FL.boxH, col = MOVE_COLOR[m.what] || INK;
        const off = Math.sign(tx - fx) * 14;
        arcs += `<g data-move="${i + 1}">${CC.svg.arrow(fx + off, y, tx - off, y, { color: col, width: 3, bend: -2 * k * FL.step, head: 11 })}</g>`;
        const label = str(m.label, 28), ly = up ? L.top - k * FL.step : L.top + FL.boxH + k * FL.step, lx = (fx + tx) / 2;
        const lw = label ? tw(label, 12) + 18 : 0;
        if (label) labels += pill(CC.r2(lx + 10), CC.r2(ly), label, { fill: col, size: 12 });
        labels += circle(CC.r2(lx + 10 - lw / 2 - 10), CC.r2(ly), 9, "#ffffff", { sw: 2, stroke: col }) +
          txt(CC.r2(lx + 10 - lw / 2 - 10), CC.r2(ly + 4.5), String(i + 1), { size: 12, fill: col });
      });
      for (const q of L.parties) {
        const kind = ["person", "people", "government", "bank"].includes(q.p.kind) ? q.p.kind : "company";
        boxes += `<g data-party="${esc(q.id)}">` + nodeBox(L.xs.get(q.id) - FL.boxW / 2, L.top, FL.boxW, FL.boxH, str(q.p.name, 40), str(q.p.note, 40),
          { fill: c.box, ic: kind }) + "</g>";
      }
      return arcs + boxes + labels;
    },
  });

  // ---- bars (vote counts, amounts, holdings compared)
  function barsLayout(o) {
    const bars = rows(o.bars).slice(0, 20).map((b, i) => ({ label: str(b.label, 40), v: Math.max(0, CC.num(b.value, 0)), note: str(b.note, 30),
      color: CC.safeColor(b.color, PALETTE[i % PALETTE.length]) }));
    const W = Math.max(200, Math.min(1200, CC.num(o.width, 380))), thr = Math.max(0, CC.num(o.threshold, 0));
    const top = (o.title ? 30 : 6) + (o.threshold_label ? 20 : 4);
    const labelW = Math.min(W * 0.4, Math.max(40, ...bars.map((b) => tw(b.label, 13) + 12)));
    const max = Math.max(CC.num(o.max, 0), thr, ...bars.map((b) => b.v), 1e-9);
    return { bars, W, thr, top, labelW, max, areaW: W - labelW - 60, H: top + bars.length * 32 + 8 };
  }
  CC.register("bars", {
    category: "charts", label: "Bar chart (votes, amounts or holdings compared)", size: [380, 98], anchor: [0, 0],
    sizeFor: (o) => { const L = barsLayout(o); return [L.W, L.H]; }, anchorFor: () => [0, 0],
    pointsFor: (o) => { const L = barsLayout(o); return { top: [CC.r2(L.W / 2), 0], bars_left: [CC.r2(L.labelW), CC.r2(L.top)] }; },
    options: { bars: "list", max: "number", threshold: "number", threshold_label: "text", title: "text", width: "number" },
    defaults: { title: "", width: 380, max: 100, threshold: 66.67, threshold_label: "2/3 vote needed",
      bars: [{ label: "For", value: 72, note: "72%" }, { label: "Against", value: 28, note: "28%" }] },
    colors: { threshold: "#c62828" },
    notes: "bars: [{label, value, note, color}] drawn left to right from the same start (up to 20). The scale runs to max (default: the biggest value). note is printed after the bar (else the value). threshold draws a dashed line at that value with threshold_label above it (a quorum, a 2/3 vote, a legal cap). For votes, quorum counts, amounts claimed versus awarded, holdings compared.",
    draw(o, c) {
      const L = barsLayout(o);
      let g = o.title ? txt(L.W / 2, 18, str(o.title, 80), { size: 15 }) : "";
      L.bars.forEach((b, i) => {
        const y = L.top + i * 32, w = (b.v / L.max) * L.areaW;
        g += txt(L.labelW - 6, y + 19, b.label, { size: 13, anchor: "end" }) +
          `<g data-bar="${i + 1}" data-w="${CC.r2(w)}">${rect(L.labelW, y + 2, Math.max(w, 1), 24, b.color, { rx: 4, sw: 2 })}</g>` +
          txt(L.labelW + w + 6, y + 19, b.note || String(CC.r2(b.v)), { size: 12, anchor: "start", weight: 400 });
      });
      if (L.thr > 0) {
        const x = CC.r2(L.labelW + (L.thr / L.max) * L.areaW);
        g += `<g data-threshold="1">${path(`M${x},${L.top - 4} V${L.H - 4}`, { stroke: c.threshold, sw: 2.5, dash: "6 4" })}` +
          (o.threshold_label ? txt(x, L.top - 8, str(o.threshold_label, 40), { size: 12, fill: c.threshold }) : "") + "</g>";
      }
      return g;
    },
  });
})(CC);

if (typeof module !== "undefined") module.exports = CC;
