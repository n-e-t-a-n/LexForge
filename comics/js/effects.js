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
})(CC);

if (typeof module !== "undefined") module.exports = CC;
