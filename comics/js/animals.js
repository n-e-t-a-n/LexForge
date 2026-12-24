/* Animals. Anchor = between the feet (bottom centre), facing right; flip to face left. */
var CC = (typeof window !== "undefined" ? window : globalThis).CC ||
  ((typeof window !== "undefined" ? window : globalThis).CC = {});

(function (CC) {
  const { rect, path, poly, circle, ellipse } = CC.svg;
  const INK = CC.INK;
  const eye = (x, y) => circle(x, y, 1.8, INK, { sw: 0 });
  const legs = (xs, top, len, col, w = 6) => xs.map((x) => rect(x - w / 2, top, w, len, col, { rx: 2, sw: 1.8 })).join("");

  function animal(name, label, size, colors, draw, points, extra = {}) {
    const [w, h] = size;
    CC.register(name, Object.assign({
      category: "animals", label, size, anchor: [w / 2, h], points,
      options: {}, defaults: {}, colors, draw, notes: "Faces right; flip the item to face left.",
    }, extra));
  }

  animal("dog", "Dog", [86, 56], { main: "#c68642", spot: "#8b5a2b" }, (o, c) =>
    path("M-26,-30 Q-38,-44 -32,-50", { stroke: c.main, sw: 5 }) + legs([-18, -8, 10, 20], -22, 21, c.main) + ellipse(0, -28, 26, 13, c.main) +
    ellipse(-6, -32, 7, 5, c.spot, { sw: 0 }) + circle(26, -40, 12, c.main) + ellipse(36, -36, 7, 5, c.main, { sw: 1.8 }) + circle(42, -37, 2.4, INK, { sw: 0 }) +
    `<path d="M20,-50 Q14,-38 22,-34 Z" fill="${c.spot}" stroke="${INK}" stroke-width="1.6"/>` + eye(29, -43),
    { head: [26, -40], top: [26, -54], tail: [-32, -50] });

  animal("cat", "Cat", [62, 50], { main: "#9aa0a8", stripe: "#6b7078" }, (o, c) =>
    path("M-20,-18 Q-34,-26 -28,-44", { stroke: c.main, sw: 5 }) + legs([-12, -4, 6, 14], -14, 13, c.main, 5) + ellipse(-2, -18, 19, 11, c.main) +
    path("M-8,-26 v6 M0,-28 v7", { stroke: c.stripe, sw: 2 }) + circle(16, -30, 11, c.main) + poly([[8, -38], [9, -48], [15, -40]], c.main, { sw: 1.6 }) +
    poly([[18, -40], [24, -48], [25, -37]], c.main, { sw: 1.6 }) + eye(14, -31) + eye(21, -31) + path("M22,-27 l8,-1 M22,-25 l8,1", { sw: 1 }),
    { head: [16, -30], top: [16, -48] });

  animal("carabao", "Carabao (water buffalo)", [144, 90], { main: "#5a5d63", horn: "#d8cfc0" }, (o, c) =>
    path("M-50,-50 Q-60,-40 -56,-26", { stroke: c.main, sw: 3 }) + legs([-40, -26, 18, 32], -30, 29, c.main, 9) + ellipse(-6, -46, 50, 24, c.main) +
    ellipse(48, -48, 16, 13, c.main) + `<path d="M40,-58 Q20,-80 44,-86 Q34,-72 48,-62 Z M56,-58 Q76,-80 52,-86 Q62,-72 50,-62 Z" fill="${c.horn}" stroke="${INK}" stroke-width="1.8"/>` +
    ellipse(58, -42, 7, 5, "#6e7178", { sw: 1.4 }) + eye(46, -52),
    { head: [48, -48], top: [48, -86], back: [-6, -70] });

  animal("cow", "Cow", [128, 84], { main: "#ffffff", spot: "#1f1f24", nose: "#f2b6b0" }, (o, c) =>
    path("M-46,-56 Q-56,-44 -52,-30", { stroke: INK, sw: 2.4 }) + legs([-36, -24, 18, 30], -30, 29, c.main, 8) + rect(-48, -64, 86, 38, c.main, { rx: 16 }) +
    ellipse(-24, -52, 10, 7, c.spot, { sw: 0 }) + ellipse(6, -40, 12, 8, c.spot, { sw: 0 }) + ellipse(-6, -24, 7, 4, c.nose, { sw: 1.2 }) +
    ellipse(46, -58, 14, 16, c.main) + ellipse(52, -48, 11, 7, c.nose, { sw: 1.4 }) + path("M38,-72 l-4,-6 M54,-72 l4,-6", { stroke: "#a68a64", sw: 3 }) + eye(44, -62) + eye(54, -62),
    { head: [46, -58], top: [46, -78], back: [-6, -64] });

  animal("horse", "Horse", [132, 106], { main: "#8b5a2b", mane: "#3b2a1a" }, (o, c) =>
    path("M-46,-60 Q-62,-50 -56,-30", { stroke: c.mane, sw: 6 }) + legs([-36, -24, 20, 32], -48, 47, c.main, 7) + ellipse(-8, -58, 42, 18, c.main) +
    poly([[22, -66], [36, -96], [50, -92], [38, -58]], c.main) + ellipse(52, -88, 16, 9, c.main) + path("M24,-74 L36,-100", { stroke: c.mane, sw: 5 }) +
    poly([[36, -98], [38, -106], [42, -97]], c.main, { sw: 1.4 }) + eye(48, -92) + circle(64, -86, 1.6, INK, { sw: 0 }),
    { head: [50, -90], top: [40, -104], back: [-8, -76] });

  animal("pig", "Pig", [88, 54], { main: "#f2a7b0", snout: "#e88a97" }, (o, c) =>
    path("M-32,-30 q-8,-4 -4,-10 q6,-2 2,6", { stroke: INK, sw: 1.8 }) + legs([-20, -10, 10, 20], -16, 15, c.main, 7) + ellipse(0, -26, 32, 18, c.main) +
    ellipse(34, -28, 7, 8, c.snout, { sw: 1.6 }) + circle(32, -30, 1.4, INK, { sw: 0 }) + circle(36, -30, 1.4, INK, { sw: 0 }) +
    poly([[16, -40], [20, -50], [26, -40]], c.main, { sw: 1.6 }) + eye(24, -34),
    { head: [28, -32], top: [20, -50] });

  animal("goat", "Goat", [78, 72], { main: "#e8e1d0", horn: "#8a7a64" }, (o, c) =>
    path("M-24,-38 l-6,-8", { stroke: INK, sw: 2.4 }) + legs([-16, -8, 8, 16], -30, 29, c.main, 5) + ellipse(-4, -36, 24, 13, c.main) +
    poly([[16, -42], [26, -58], [36, -50], [30, -38]], c.main) + path("M24,-58 Q22,-70 30,-68 M28,-58 Q30,-70 36,-66", { stroke: c.horn, sw: 2.6 }) +
    path("M32,-40 l-2,10 l4,-2", { stroke: "#cfc6b4", sw: 3 }) + eye(29, -52),
    { head: [28, -50], top: [30, -68] });

  animal("chicken", "Chicken (hen or rooster)", [50, 58], { main: "#f2f2f2", comb: "#e0392b", tail: "#2f6f4f", beak: "#f2b134" }, (o, c) =>
    (o.kind === "rooster" ? `<path d="M-14,-26 Q-30,-46 -20,-54 Q-24,-40 -10,-30 Z" fill="${c.tail}" stroke="${INK}" stroke-width="1.6"/>` : poly([[-14, -24], [-24, -36], [-12, -32]], c.main, { sw: 1.6 })) +
    path("M-4,-10 V0 M4,-10 V0 M-4,0 h-4 M4,0 h4", { stroke: c.beak, sw: 2 }) + ellipse(-2, -20, 14, 11, o.kind === "rooster" ? "#c0622b" : c.main) +
    circle(10, -34, 7, o.kind === "rooster" ? "#c0622b" : c.main) + `<path d="M6,-41 q2,-6 4,0 q2,-6 4,0 Z" fill="${c.comb}" stroke="${INK}" stroke-width="1.2"/>` +
    poly([[16, -35], [22, -33], [16, -31]], c.beak, { sw: 1.2 }) + eye(11, -36),
    { head: [10, -34], top: [10, -44] },
    { options: { kind: ["hen", "rooster"] }, defaults: { kind: "hen" }, notes: "Faces right; flip to face left. kind rooster gives a fighting cock (sabong)." });

  // ------------------------------------------------------------ sea life
  // a thick branch or flipper: an ink line under a slightly thinner colour line
  const limb = (d, col, w) => path(d, { sw: w + 3.5 }) + path(d, { stroke: col, sw: w });

  animal("giant-clam", "Giant clam", [92, 62], { main: "#e9dcc3", ridge: "#b59f7a", mantle: "#2f8fc4", spot: "#7b52ab" }, (o, c) =>
    `<path d="M-42,-30 Q-46,-60 -30,-52 Q-24,-66 -10,-54 Q0,-68 12,-54 Q26,-66 32,-52 Q46,-60 42,-30 Z" fill="${c.main}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
    path("M-26,-50 L-18,-32 M-6,-56 L-3,-33 M16,-55 L11,-33 M31,-49 L23,-32", { stroke: c.ridge, sw: 2.4 }) +
    `<path d="M-42,-28 Q-32,-42 -22,-30 Q-11,-44 0,-30 Q11,-44 22,-30 Q32,-42 42,-28 Q20,-14 0,-20 Q-20,-14 -42,-28 Z" fill="${c.mantle}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
    [[-24, -26], [-8, -30], [8, -25], [24, -29]].map(([x, y]) => circle(x, y, 2.6, c.spot, { sw: 1 })).join("") +
    `<path d="M-44,-28 Q-32,-10 -22,-22 Q-11,-8 0,-20 Q11,-8 22,-22 Q32,-10 44,-28 Q42,-2 0,-2 Q-42,-2 -44,-28 Z" fill="${c.main}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
    path("M-22,-20 L-10,-5 M0,-18 V-5 M22,-20 L10,-5", { stroke: c.ridge, sw: 2.4 }),
    { head: [0, -30], top: [0, -60] },
    { notes: "A giant clam, for endangered marine life, poaching and harm to the reef. A person can hold it (holds: giant-clam)." });

  animal("coral", "Coral", [96, 84], { main: "#ef6f6c", second: "#f2a03d", bleached: "#d9d5cc", rock: "#8d8f96" }, (o, c) => {
    const rock = `<path d="M-46,-1 Q-40,-18 -20,-14 Q0,-22 20,-14 Q42,-18 46,-1 Z" fill="${c.rock}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
    if (o.state === "damaged") return `<g data-broken="1">` + limb("M-22,-12 V-34 M-22,-24 L-34,-34", c.bleached, 8) + limb("M6,-14 V-28 L16,-38", c.bleached, 9) +
      limb("M28,-12 L32,-26", c.bleached, 7) + path("M-28,-37 l5,4 l4,-5 l4,4 M11,-37 l4,4 l3,-5", { sw: 2 }) + "</g>" + rock +
      limb("M-44,-6 L-30,-4 M34,-5 L44,-10 M-8,-5 L8,-8", c.bleached, 5);
    return limb("M22,-12 V-44 L12,-58 M22,-36 L38,-50 V-66 M22,-48 L26,-70", c.second, 8) +
      limb("M-18,-12 V-48 L-36,-62 V-72 M-18,-38 L-4,-54 V-76 M-28,-55 L-40,-52 M-4,-60 L6,-68", c.main, 9) + rock;
  }, { top: [0, -80], center: [0, -40] },
  { options: { state: ["alive", "damaged"] }, defaults: { state: "alive" },
    notes: "Coral on a rock. state damaged draws it broken and bleached: a destroyed reef, dredging, blast or cyanide fishing. Put several for a reef." });

  animal("sea-turtle", "Sea turtle", [108, 80], { main: "#4f9a5c", shell: "#8a6a32", plate: "#b08d47" }, (o, c) => {
    const skin = (d) => `<path d="${d}" fill="${c.main}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;
    return skin("M8,-58 Q22,-82 44,-76 Q34,-62 22,-52 Z") + skin("M8,-22 Q22,2 44,-4 Q34,-18 22,-28 Z") +
      skin("M-22,-56 Q-34,-72 -46,-68 Q-44,-56 -30,-48 Z") + skin("M-22,-24 Q-34,-8 -46,-12 Q-44,-24 -30,-32 Z") + skin("M-36,-44 L-52,-40 L-36,-36 Z") +
      ellipse(38, -40, 15, 11, c.main, { sw: 2.2 }) + eye(43, -45) + eye(43, -35) +
      ellipse(-6, -40, 34, 25, c.shell, { sw: 2.6 }) +
      poly([[-18, -48], [-6, -54], [6, -48], [6, -32], [-6, -26], [-18, -32]], c.plate, { sw: 1.8 }) +
      path("M-6,-54 V-65 M6,-48 L18,-57 M6,-32 L18,-23 M-6,-26 V-15 M-18,-32 L-31,-23 M-18,-48 L-31,-57", { sw: 1.8 });
  }, { head: [38, -40], top: [0, -76], center: [-6, -40] },
  { notes: "A sea turtle seen from above, for endangered species, poaching and marine life. Faces right; flip to face left. A person can hold it." });

  animal("dolphin", "Dolphin or whale (in the water)", [124, 84], { main: "#6f8fae", belly: "#e8eef3", water: "#5aa9e6" }, (o, c) => {
    const skin = (d, fill = c.main) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
    const sea = skin("M-60,-2 Q-60,-14 -48,-14 Q-38,-22 -26,-13 Q-12,-20 0,-13 Q14,-20 28,-13 Q40,-22 50,-13 Q60,-14 60,-2 Z", c.water);
    if (o.kind === "whale") return `<g data-spout="1">` + limb("M22,-58 Q22,-76 8,-78 M22,-58 Q22,-76 36,-78 M22,-58 V-74", c.water, 4) + "</g>" +
      skin("M-38,-20 Q-54,-32 -48,-48 Q-60,-52 -60,-66 Q-48,-66 -42,-56 Q-36,-68 -24,-66 Q-26,-52 -40,-48 Q-36,-36 -24,-34 Q-10,-60 22,-58 Q58,-54 56,-20 Q50,-6 10,-8 Q-22,-8 -38,-20 Z") +
      skin("M-8,-14 Q20,-28 55,-24 Q50,-6 10,-8 Q-2,-9 -8,-14 Z", c.belly) + path("M32,-30 Q42,-26 54,-30", { sw: 2 }) + eye(36, -40) +
      skin("M2,-18 Q-4,-4 -16,-4 Q-12,-14 -6,-20 Z") + sea;
    return skin("M-40,-14 Q-48,-10 -58,-14 Q-52,-22 -44,-22 Q-46,-30 -56,-34 Q-42,-38 -36,-28 Q-28,-60 4,-66 Q10,-78 -2,-82 Q22,-82 24,-65 Q34,-61 40,-52 Q48,-46 59,-38 Q58,-32 50,-34 Q42,-34 36,-32 Q18,-44 -4,-38 Q-24,-32 -34,-18 Z") +
      skin("M36,-32 Q18,-44 -4,-38 Q-24,-32 -34,-18 Q-22,-44 4,-47 Q24,-50 36,-40 Q44,-35 59,-38 Q58,-32 50,-34 Z", c.belly) +
      skin("M10,-41 Q10,-26 -4,-22 Q-2,-32 0,-39 Z") + eye(35, -48) + sea;
  }, { head: [36, -46], top: [6, -80], center: [0, -40] },
  { options: { kind: ["dolphin", "whale"] }, defaults: { kind: "dolphin" },
    notes: "A dolphin leaping, or a whale with a spout: marine mammals, their protection or standing to sue for them. Faces right; flip to face left." });
})(CC);

if (typeof module !== "undefined") module.exports = CC;
