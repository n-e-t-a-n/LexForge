/* Effects drawn as assets (bubbles, pills, stamps, bursts, arrows and text are item kinds). */
var CC = (typeof window !== "undefined" ? window : globalThis).CC ||
  ((typeof window !== "undefined" ? window : globalThis).CC = {});

(function (CC) {
  const { rect } = CC.svg;

  CC.register("bracket", {
    category: "effects", label: "Bracket with a label (groups things below it)", size: [180, 30], anchor: [0, 22],
    sizeFor: (o) => [o.width, 30], anchorFor: () => [0, 22],
    pointsFor: (o) => ({ left: [0, 8], right: [o.width, 8], label: [o.width / 2, -10] }),
    options: { width: "number", label: "text" }, defaults: { width: 180, label: "" },
    colors: { main: CC.INK },
    notes: "x, y = the left end of the bar; the legs hang 8 units down and the label sits above the bar.",
    draw: (o, c) => CC.svg.path(`M0,8 V0 H${o.width} V8`, { stroke: c.main, sw: 2.5 }) + (o.label ? CC.svg.txt(o.width / 2, -8, o.label, { size: 13, fill: c.main }) : ""),
  });

  // centre-anchored marks
  function mark(name, label, size, colors, draw, notes) {
    CC.register(name, { category: "effects", label, size, anchor: [size[0] / 2, size[1] / 2], points: { center: [0, 0] },
      options: {}, defaults: {}, colors, draw, notes: "Anchored at its centre. " + (notes || "") });
  }
  mark("question", "Question mark", [34, 52], { main: "#2e6db4" }, (o, c) =>
    CC.svg.txt(0, 19, "?", { size: 52, font: "head", fill: c.main }) + CC.svg.path("M-8,-14 Q-8,-24 2,-24", { stroke: "#ffffff88", sw: 2 }),
    "Put it over a confused person's head.");
  mark("motion-lines", "Motion lines (something moving left to right)", [44, 30], { main: CC.INK }, (o, c) =>
    CC.svg.path("M-20,-10 H14 M-14,0 H20 M-20,10 H10", { stroke: c.main, sw: 2.6 }), "Place behind whatever is moving; flip for leftward motion.");
  mark("sparkle", "Sparkle", [30, 30], { main: "#f5c518" }, (o, c) =>
    CC.svg.poly([[0, -15], [4, -4], [15, 0], [4, 4], [0, 15], [-4, 4], [-15, 0], [-4, -4]], c.main, { sw: 1.6 }), "For something new, shiny or important.");

  CC.register("divider", {
    category: "effects", label: "Panel divider (splits a panel in two)", size: [10, 300], anchor: [5, 0],
    sizeFor: (o) => [10, o.height], anchorFor: () => [5, 0], pointsFor: () => ({ top: [0, 0] }),
    options: { height: "number" }, defaults: { height: 300 },
    colors: { main: "#f5efe0" },
    notes: "A vertical gutter like the gap between two panels. Place x at the split, y=0, height = panel height.",
    draw: (o, c) => rect(-5, -4, 10, o.height + 8, c.main, { sw: 3 }),
  });

  CC.register("iron-curtain", {
    category: "effects", label: "Iron curtain (a metal wall between two sides)", size: [36, 300], anchor: [18, 0],
    sizeFor: (o) => [36, o.height], anchorFor: () => [18, 0], pointsFor: (o) => ({ top: [0, 0], center: [0, CC.r2(o.height / 2)] }),
    options: { height: "number" }, defaults: { height: 300 },
    colors: { main: "#8a8f98", rib: "#6b7280", rivet: "#d7dbe0" },
    notes: "A riveted metal wall from top to bottom of a panel: a bar the law puts between two groups of people (the iron curtain rule of Article 992 between legitimate and illegitimate relatives), a wall of separation, a rule that lets nothing pass. Place x at the split, y=0, height = the panel's drawing height, the way a divider is placed. Put a stamp or burst on it when the Court lifts or keeps the bar.",
    draw: (o, c) => {
      const h = o.height, n = Math.max(2, Math.floor(h / 30));
      let g = CC.svg.rect(-18, 0, 36, h, c.main, { sw: 2.6 }) + CC.svg.path(`M-6,0 V${h} M6,0 V${h}`, { stroke: c.rib, sw: 2 }) + '<g data-rivet="1">';
      for (let i = 0; i < n; i++) { const y = CC.r2(14 + (i * (h - 28)) / (n - 1)); g += CC.svg.circle(-12, y, 2.2, c.rivet, { sw: 1 }) + CC.svg.circle(12, y, 2.2, c.rivet, { sw: 1 }); }
      return g + "</g>";
    },
  });

  // batch 3
  mark("explosion", "Explosion (a blast with smoke)", [124, 114], { main: "#f28c28", core: "#ffd23f", smoke: "#9aa0a8" }, (o, c) => {
    const ring = (r1, r2, n, rot) => Array.from({ length: n * 2 }, (_, i) => { const a = (i * Math.PI) / n + rot, r = i % 2 ? r2 : r1; return [r * Math.cos(a), r * Math.sin(a)]; });
    return [[-34, -34, 14], [-6, -44, 16], [26, -36, 13]].map(([x, y, r]) => CC.svg.circle(x, y, r, c.smoke, { sw: 1.8 })).join("") +
      CC.svg.poly(ring(54, 34, 12, 0.1), c.main, { sw: 2.4 }) + CC.svg.poly(ring(30, 18, 9, 0.4), c.core, { sw: 1.8 });
  }, "Armed conflict, bombing, an attack, an accident or a fire. Keep it about events, not injuries.");

  // ------------------------------------------------------------ batch 4: accidents, disasters, pollution
  const S = CC.svg, INK4 = CC.INK;
  const spikes = (r1, r2, n, rot) => Array.from({ length: n * 2 }, (_, i) => { const a = (i * Math.PI) / n + rot, r = i % 2 ? r2 : r1; return [r * Math.cos(a), r * Math.sin(a)]; });
  mark("crash", "Crash (a collision, an impact)", [112, 92], { main: "#ffd23f", edge: "#c62828" }, (o, c) =>
    S.poly(spikes(44, 24, 9, 0.2), c.main, { sw: 2.4, stroke: c.edge }) + S.poly(spikes(22, 12, 7, 0.5), "#ffffff", { sw: 1.6 }) +
    [[-50, -30, -38, -22], [48, -26, 36, -18], [-46, 30, -34, 20], [46, 32, 34, 22]].map(([x1, y1, x2, y2]) => S.path(`M${x1},${y1} L${x2},${y2}`, { sw: 2.6 })).join(""),
    "Between two vehicles (or a vehicle and a wall) at the point of impact: a collision, a quasi-delict, a common carrier's liability.");

  CC.register("fire", {
    category: "effects", label: "Fire (flames rising from a spot)", size: [100, 124], anchor: [50, 120], points: { top: [0, -120], base: [0, 0] },
    options: {}, defaults: {}, colors: { outer: "#f28c28", inner: "#ffd23f", core: "#e0392b" },
    notes: "Anchor is where the fire starts (a building's door or roof, a car): arson, fire insurance, a fortuitous event. Scale it with size; put several for a big fire.",
    draw: (o, c) => {
      const flame = (x, h, w, fill) => `<path d="M${x},0 C${x - w},-${h * 0.25} ${x - w * 0.6},-${h * 0.7} ${x},-${h} C${x + w * 0.6},-${h * 0.7} ${x + w},-${h * 0.25} ${x},0 Z" fill="${fill}" stroke="${INK4}" stroke-width="2" stroke-linejoin="round"/>`;
      return flame(-22, 80, 24, c.outer) + flame(22, 86, 24, c.outer) + flame(0, 116, 34, c.outer) + flame(0, 78, 22, c.inner) + flame(0, 40, 12, c.core);
    },
  });

  CC.register("flood", {
    category: "effects", label: "Flood water (drawn over what it covers)", size: [400, 90], anchor: [0, 0],
    sizeFor: (o) => [Math.max(40, o.width), Math.max(20, o.height)], anchorFor: () => [0, 0],
    pointsFor: (o) => ({ surface: [CC.r2(Math.max(40, o.width) / 2), 6] }),
    options: { width: "number", height: "number" }, defaults: { width: 400, height: 90 },
    colors: { water: "#3a86c8" },
    notes: "x, y = the top-left of the water surface; it is semi-transparent and drawn over houses, cars and people listed before it (they look half under water). A flood, a typhoon, force majeure, a fortuitous event.",
    draw: (o, c) => {
      const W = Math.max(40, o.width), H = Math.max(20, o.height);
      let top = "M0,6";
      for (let x = 0; x < W; x += 40) top += ` Q${x + 10},0 ${Math.min(W, x + 20)},6 Q${Math.min(W, x + 30)},12 ${Math.min(W, x + 40)},6`;
      let g = `<path d="${top} L${W},${H} L0,${H} Z" fill="${c.water}" fill-opacity="0.55" stroke="${INK4}" stroke-width="2" stroke-linejoin="round"/>`;
      for (let y = 26; y < H - 8; y += 22) for (let x = (y % 44) + 10; x + 24 <= W; x += 70) g += S.path(`M${x},${y} q6,-4 12,0 t12,0`, { stroke: "#ffffff", sw: 1.8 });
      return g;
    },
  });

  mark("storm", "Storm (cloud, rain and lightning)", [140, 156], { cloud: "#6b7078", rain: "#5aa9e6", bolt: "#ffd23f" }, (o, c) =>
    [[-36, -36, 26], [-6, -46, 30], [28, -38, 26], [48, -26, 18], [-52, -24, 18]].map(([x, y, r]) => S.circle(x, y, r, c.cloud, { sw: 2 })).join("") +
    S.rect(-56, -30, 112, 22, c.cloud, { sw: 0, stroke: "none" }) + S.path("M-56,-8 H56", { sw: 2 }) +
    [-44, -24, -4, 16, 36].map((x) => S.path(`M${x},2 l-8,22 M${x + 10},30 l-8,22`, { stroke: c.rain, sw: 3 })).join("") +
    S.poly([[6, -6], [-12, 26], [2, 26], [-10, 60], [22, 18], [8, 18], [18, -6]], c.bolt, { sw: 2 }),
    "A typhoon, a storm or a calamity: force majeure, a fortuitous event, insurance against loss.");

  CC.register("pollution", {
    category: "effects", label: "Pollution (into water, into the air, an oil spill)", size: [154, 112], anchor: [77, 106], points: { top: [0, -106], center: [0, -40] },
    options: { kind: ["water", "air", "spill"] }, defaults: { kind: "water" },
    colors: { sludge: "#5a4a2e", smoke: "#4b4f57", water: "#5aa9e6", pipe: "#9aa0a8" },
    notes: "Environmental harm: kind water (a pipe pouring waste into water), air (dark smoke; put it over a factory's stack) or spill (an oil slick on water). For environmental cases, nuisance and the right to a healthful ecology.",
    draw: (o, c) => {
      if (o.kind === "air") return [[-40, -40, 22], [-10, -62, 26], [24, -50, 24], [42, -78, 20], [6, -88, 18], [-30, -78, 18]].map(([x, y, r]) => S.circle(x, y, r, c.smoke, { sw: 2 })).join("") +
        S.path("M-34,-50 q6,-6 14,-2 M18,-56 q8,-8 16,0", { stroke: "#7d838c", sw: 2 });
      if (o.kind === "spill") return S.ellipse(0, -14, 74, 16, c.water, { sw: 2 }) +
        `<path d="M-44,-14 Q-40,-28 -16,-24 Q6,-32 26,-22 Q48,-20 40,-10 Q20,-2 -4,-6 Q-30,-2 -44,-14 Z" fill="#1d1d22" stroke="${INK4}" stroke-width="1.6"/>` +
        S.path("M-30,-16 Q-10,-24 10,-18", { stroke: "#7b52ab", sw: 2 }) + S.path("M-24,-12 Q-4,-20 16,-14", { stroke: "#2f8f5b", sw: 2 });
      return S.ellipse(10, -14, 64, 14, c.water, { sw: 2 }) + `<ellipse cx="22" cy="-14" rx="34" ry="8" fill="${c.sludge}" stroke="none"/>` +
        S.rect(-77, -96, 44, 16, c.pipe, { sw: 2 }) + `<path d="M-33,-92 Q-14,-90 -10,-60 Q-6,-30 10,-16 L22,-16 Q4,-34 0,-60 Q-4,-86 -33,-84 Z" fill="${c.sludge}" stroke="${INK4}" stroke-width="1.6"/>` +
        S.circle(40, -20, 3, "#ffffff", { sw: 1 }) + S.circle(52, -14, 2.4, "#ffffff", { sw: 1 });
    },
  });

  CC.register("fumes", {
    category: "effects", label: "Fumes drifting (across a border)", size: [240, 90], anchor: [120, 45],
    sizeFor: (o) => [Math.max(100, o.width), 90], anchorFor: (o) => [Math.max(100, o.width) / 2, 45],
    pointsFor: (o) => ({ center: [0, 0], start: [CC.r2(-Math.max(100, o.width) / 2), 8], end: [CC.r2(Math.max(100, o.width) / 2), 0] }),
    options: { width: "number", border: [true, false] }, defaults: { width: 240, border: true },
    colors: { smoke: "#8a8f98", line: "#c62828" },
    notes: "Anchored at its centre. Smoke drifting left to right (flip for leftward), from a stack to the harm it does. border draws a dashed boundary it crosses; false when the panel already has a border or divider.",
    draw: (o, c) => {
      const W = Math.max(100, o.width), l = -W / 2, n = Math.max(3, Math.round(W / 30));
      let g = o.border ? `<g data-border="1">` + S.path("M0,-43 V43", { stroke: c.line, sw: 4, dash: "9 6" }) + "</g>" : "";
      for (let i = 0; i < n; i++) {
        const r = 8 + (16 * i) / (n - 1), x = l + 14 + ((W - 46) * i) / (n - 1), y = (i % 2 ? -5 : 5) - i / 2;
        g += `<g opacity="0.9">` + S.circle(x - r * 0.6, y + 3, r * 0.7, c.smoke, { sw: 1.8 }) + S.circle(x + r * 0.6, y + 2, r * 0.75, c.smoke, { sw: 1.8 }) + S.circle(x, y - 3, r, c.smoke, { sw: 1.8 }) + "</g>";
      }
      return g + S.path(`M${l + 6},30 q12,-7 24,0 t24,0 M${l + 24},40 q10,-5 20,0 t20,0`, { sw: 2.4 });
    },
  });

  CC.register("warming", {
    category: "effects", label: "Warming globe (a hot Earth with a thermometer)", size: [80, 100], anchor: [40, 100], points: { top: [0, -96], center: [-7, -50] },
    options: { text: "text" }, defaults: { text: "" },
    colors: { sea: "#f2a03d", land: "#c0492b", heat: "#c62828" },
    notes: "Global warming, climate change, greenhouse gas emissions. Anchored at the bottom like the globe, so it can take its place. text writes a short figure under it, such as 1.5°C.",
    draw: (o, c) =>
      S.path("M-24,-83 q-6,-4 0,-7 q6,-3 0,-7 M-7,-84 q-6,-4 0,-7 q6,-3 0,-6 M10,-83 q-6,-4 0,-7 q6,-3 0,-7", { stroke: c.heat, sw: 2.6 }) +
      S.circle(-7, -50, 30, c.sea, { sw: 2.4 }) +
      `<path d="M-27,-66 q8,-8 16,-2 q4,10 -6,14 q-8,6 -12,-2 Z M-3,-58 q10,-6 16,4 q2,12 -8,14 q-10,-4 -8,-18 Z M-19,-40 q8,-2 10,8 q-4,8 -10,4 Z" fill="${c.land}" stroke="${INK4}" stroke-width="1.4"/>` +
      S.rect(26, -80, 9, 56, "#ffffff", { rx: 4.5, sw: 2 }) + S.circle(30.5, -23, 8, c.heat, { sw: 2 }) + S.rect(28.5, -70, 4, 44, c.heat, { sw: 0, stroke: "none" }) +
      S.path("M35,-70 h3 M35,-58 h3 M35,-46 h3", { sw: 1.6 }) +
      (o.text ? S.txt(0, -3, o.text, { size: 16, font: "head", fill: c.heat, maxw: 76 }) : ""),
  });
})(CC);

if (typeof module !== "undefined") module.exports = CC;
