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

  // ------------------------------------------------------------ second round: rubble, rocks, a broken chain, puppet strings
  const chunk = (pts, fill) => S.poly(pts, fill, { sw: 2.2 });
  const stone = (x, y, r, fill) => chunk([[x - r, y + r * 0.25], [x - r * 0.6, y - r * 0.65], [x + r * 0.2, y - r * 0.8], [x + r, y - r * 0.15], [x + r * 0.6, y + r * 0.7], [x - r * 0.45, y + r * 0.7]], fill) +
    S.path(`M${x - r * 0.35},${y - r * 0.3} l${r * 0.45},${-r * 0.12}`, { stroke: "#ffffff", sw: 1.6 });

  CC.register("rubble", {
    category: "effects", label: "Rubble (a bombed or collapsed building)", size: [150, 110], anchor: [75, 108], points: { top: [0, -108], center: [0, -40] },
    options: { kind: ["building", "heap"] }, defaults: { kind: "building" },
    colors: { main: "#c9b9a0", concrete: "#a9aeb6", window: "#2f3e5c", smoke: "#8a8f98" },
    notes: "Anchor is the ground. kind building (a broken wall with smoke over a heap of debris) or heap (debris only): a bombing, a demolition, an earthquake or collapse. For the blast itself use explosion.",
    draw(o, c) {
      let g = "";
      if (o.kind === "building") g += `<g data-building="1">` + [[24, -80, 13], [38, -92, 14], [52, -84, 11]].map(([x, y, r]) => S.circle(x, y, r, c.smoke, { sw: 1.8 })).join("") +
        chunk([[-58, -8], [-58, -94], [-44, -84], [-32, -102], [-20, -78], [-6, -86], [4, -56], [16, -62], [18, -8]], c.main) +
        [[-48, -68], [-22, -64], [-48, -42], [-22, -40]].map(([x, y]) => S.rect(x, y, 16, 17, c.window, { sw: 2 })).join("") +
        S.path("M-6,-76 l-6,14 l8,8 l-5,12 M-56,-22 l12,4 l4,-8", { sw: 2 }) + S.path("M4,-56 q10,-16 20,-10 M16,-62 q14,-4 18,8 M-32,-102 l4,-5", { stroke: "#7a4b2a", sw: 2.6 }) + "</g>";
      g += chunk([[-72, 0], [-54, -18], [-30, -12], [-6, -30], [16, -18], [40, -34], [58, -16], [72, 0]], c.concrete);
      g += chunk([[-60, -2], [-52, -22], [-32, -16], [-38, -2]], c.main) + chunk([[-20, -4], [-8, -26], [14, -20], [6, -2]], "#c0622b") +
        chunk([[24, -6], [30, -26], [52, -30], [56, -12], [40, -2]], c.main) + chunk([[-44, -20], [-28, -34], [-18, -22], [-32, -12]], c.concrete) + stone(62, -6, 8, c.concrete) + stone(4, -5, 7, c.main);
      return g + S.path("M40,-34 q4,-18 16,-18 M-54,-18 q-12,-8 -14,-18", { stroke: "#7a4b2a", sw: 2.6 }) + S.path("M-74,0 H74", { sw: 2.4 });
    },
  });

  CC.register("rocks", {
    category: "effects", label: "Rocks and stones (a pile, or stones being thrown)", size: [90, 52], anchor: [45, 50],
    sizeFor: (o) => (o.kind === "thrown" ? [96, 68] : [90, 52]), anchorFor: (o) => (o.kind === "thrown" ? [48, 34] : [45, 50]),
    pointsFor: (o) => ({ center: [0, o.kind === "thrown" ? 0 : -20] }), points: { center: [0, -20] },
    options: { kind: ["pile", "thrown"] }, defaults: { kind: "pile" },
    colors: { main: "#9aa0a8", second: "#8a7f70" },
    notes: "kind pile (stones lying on the ground, x y = the ground) or thrown (stones flying left to right, anchored at its centre; flip for leftward): stoning, violence on a picket line, a quarry.",
    draw(o, c) {
      if (o.kind === "thrown") return `<g data-thrown="1">` + S.path("M-46,-22 H-12 M-38,-12 H-16 M-46,14 H-14 M-30,26 H4 M-20,-2 H-2", { sw: 2.6 }) + stone(12, -18, 14, c.main) + stone(32, 8, 12, c.second) + stone(8, 18, 10, c.main) + "</g>";
      return stone(-24, -13, 18, c.main) + stone(20, -15, 21, c.second) + stone(0, -34, 14, c.main) + stone(-2, -7, 10, c.second) + stone(36, -5, 7, c.main) + stone(-40, -4, 5, c.second);
    },
  });

  const link = (x, y, rot, col) => `<g transform="translate(${x},${y}) rotate(${rot})"><rect x="-15" y="-10" width="30" height="20" rx="10" fill="none" stroke="${INK4}" stroke-width="10"/><rect x="-15" y="-10" width="30" height="20" rx="10" fill="none" stroke="${col}" stroke-width="5.5"/></g>`;
  CC.register("broken-chain", {
    category: "effects", label: "Broken chain (a tie that is cut)", size: [140, 68], anchor: [70, 34], points: { center: [0, 0], left: [-70, 0], right: [70, 0] },
    options: { state: ["broken", "whole"] }, defaults: { state: "broken" },
    colors: { main: "#b9bec6", spark: "#ffd23f" },
    notes: "Anchored at its centre, between two parties. state broken (snapped in the middle: an agency ended, an adoption or other legal tie rescinded, a causal link broken) or whole (the tie still holds).",
    draw(o, c) {
      if (o.state === "whole") return [-44, 0, 44].map((x) => link(x, 0, 0, c.main)).join("") +
        [-22, 22].map((x) => S.rect(x - 14, -4, 28, 8, c.main, { rx: 4, sw: 2.4 })).join("");  // every other link is seen edge on
      // the two halves sag away from the break, each ending in a link torn open
      const torn = (d) => S.path(d, { sw: 10 }) + S.path(d, { stroke: c.main, sw: 5.5 });
      return `<g data-broken="1">` + link(-50, 9, 14, c.main) + link(-30, 4, 14, c.main) + torn("M-10,-10 Q-22,-13 -24,-3 Q-25,9 -10,7") +
        link(50, 9, -14, c.main) + link(30, 4, -14, c.main) + torn("M10,-10 Q22,-13 24,-3 Q25,9 10,7") +
        S.poly([[-3, -30], [4, -16], [-1, -15], [5, -2], [-6, -18], [0, -19]], c.spark, { sw: 1.6 }) + S.path("M-14,-20 l-6,-9 M14,-20 l6,-9 M-12,18 l-5,9 M12,18 l5,9 M0,14 V28", { sw: 2.8 }) + "</g>";
    },
  });

  const PUP = (o) => [Math.max(40, o.width), Math.max(40, o.height), Math.max(0, o.drop)];
  CC.register("puppet-strings", {
    category: "effects", label: "Puppet strings (someone controls this one)", size: [76, 146], anchor: [38, 90],
    sizeFor: (o) => { const [w, h, d] = PUP(o); return [w, h + d]; }, anchorFor: (o) => { const [w, h] = PUP(o); return [w / 2, h]; },
    pointsFor: (o) => { const [w, h, d] = PUP(o); return { hand: [0, -h], end: [0, 0], left_end: [-w / 2 + 8, d], right_end: [w / 2 - 8, d] }; },
    points: { hand: [0, -90], end: [0, 0] },
    options: { width: "number", height: "number", drop: "number", hand: [true, false] }, defaults: { width: 76, height: 90, drop: 56, hand: true },
    colors: { wood: "#a0703f", string: "#c62828", skin: "#eabf96", sleeve: "#2f3e5c" },
    notes: "Control, direction, a State or company acting through another. Put it after the puppet in the list; x = the puppet's middle, y = its top (a person's point top). height is how far above the hand is, width the spread, drop how far below y the two side strings reach (about 60 for a person's hands, 0 for a building). hand false leaves only the control bar.",
    draw(o, c) {
      const [w, h, d] = PUP(o), x = w / 2 - 8, y = -h + 34;
      const string = (x1, y1, x2, y2) => S.path(`M${x1},${y1} L${x2},${y2}`, { sw: 4 }) + S.path(`M${x1},${y1} L${x2},${y2}`, { stroke: c.string, sw: 2 }) + S.circle(x2, y2, 3.4, c.string, { sw: 1.4 });
      // the middle string reaches a little past y, to touch the hair under a person's "top" point
      let g = string(0, y + 4, 0, Math.min(8, d) - 4) + string(-x, y, -x, d - 4) + string(x, y, x, d - 4);
      g += S.rect(-w / 2 + 1, y - 7, w - 2, 9, c.wood, { rx: 3, sw: 2.2 }) + S.rect(-5, y - 16, 10, 25, c.wood, { rx: 3, sw: 2.2 });
      if (o.hand) g += `<g data-hand="1">` + S.rect(-11, -h + 1, 22, 9, c.sleeve, { sw: 2 }) + S.rect(-12, -h + 9, 24, 14, c.skin, { rx: 6, sw: 2 }) + [-9, -3, 3, 9].map((fx) => S.rect(fx - 3, y - 17, 6, 12, c.skin, { rx: 3, sw: 1.6 })).join("") + "</g>";
      return g;
    },
  });
})(CC);

if (typeof module !== "undefined") module.exports = CC;
