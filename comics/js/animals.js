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
})(CC);

if (typeof module !== "undefined") module.exports = CC;
