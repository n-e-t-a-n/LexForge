/* Vehicles. Anchor = bottom centre (wheels or keel on the ground/water line), facing
   right; flip the item to face left. The plane is anchored at its centre. */
var CC = (typeof window !== "undefined" ? window : globalThis).CC ||
  ((typeof window !== "undefined" ? window : globalThis).CC = {});

(function (CC) {
  const { rect, txt, path, poly, circle, ellipse } = CC.svg;
  const INK = CC.INK;
  const GLASS = "#bfe3f2";
  const wheel = (x, y, r) => circle(x, y, r, "#2b2b2b", { sw: 2 }) + circle(x, y, r * 0.42, "#b8bec7", { sw: 1.4 });
  const sign = (cx, cy, w, h, text) => (text && CC.art ? CC.art.signBoard(cx, cy, w, h, text) : "");

  function veh(name, label, size, colors, draw, extra = {}) {
    const [w, h] = size;
    CC.register(name, Object.assign({
      category: "vehicles", label, size, anchor: extra.anchor || [w / 2, h],
      points: extra.points || { top: [0, -h + 2], driver: [w * 0.15, -h * 0.6] },
      options: { sign: "text" }, defaults: { sign: "" }, colors, draw,
      notes: "Faces right; flip the item to face left." + (extra.note ? " " + extra.note : ""),
    }, extra));
  }

  veh("car", "Car", [124, 58], { main: "#2e6db4", window: GLASS }, (o, c) =>
    poly([[-30, -34], [-18, -54], [22, -54], [36, -34]], c.main) + poly([[-24, -36], [-14, -50], [0, -50], [0, -36]], c.window, { sw: 1.6 }) +
    poly([[4, -36], [4, -50], [20, -50], [30, -36]], c.window, { sw: 1.6 }) + rect(-60, -36, 120, 24, c.main, { rx: 8 }) +
    rect(52, -30, 8, 6, "#ffe9a8", { rx: 2, sw: 1.2 }) + rect(-60, -30, 6, 6, "#e0392b", { rx: 2, sw: 1.2 }) + wheel(-34, -10, 10) + wheel(34, -10, 10) +
    sign(0, -24, 50, 12, o.sign));

  veh("jeepney", "Jeepney", [176, 86], { main: "#c0392b", accent: "#f5c518", roof: "#e8e1d0", window: GLASS }, (o, c) =>
    rect(-84, -60, 150, 44, c.main, { rx: 4 }) + rect(-80, -74, 142, 12, c.roof, { rx: 3 }) + rect(66, -50, 22, 34, c.main, { rx: 4 }) +
    rect(84, -46, 4, 20, "#c9ccd2", { sw: 1.2 }) + rect(-80, -56, 140, 16, c.window, { sw: 1.6 }) + [-52, -24, 4, 32].map((x) => path(`M${x},-56 V-40`, { sw: 1.6 })).join("") +
    path("M-84,-30 H66", { stroke: c.accent, sw: 4 }) + path("M-84,-24 H66", { stroke: "#2e6db4", sw: 3 }) +
    path("M74,-50 l4,-10 l4,6 l2,-8", { stroke: "#c9ccd2", sw: 2 }) + wheel(-56, -12, 12) + wheel(56, -12, 12) + sign(-10, -80, 90, 12, o.sign),
    { points: { top: [0, -84], driver: [52, -50], door: [-84, -30] }, note: "Use sign for the route board on the roof." });

  veh("tricycle", "Tricycle (motorcycle with sidecar)", [118, 78], { main: "#2f8f5b", accent: "#f5c518", seat: "#2b2b2b" }, (o, c) =>
    rect(-58, -60, 62, 44, c.main, { rx: 6 }) + rect(-62, -70, 70, 12, c.accent, { rx: 3 }) + rect(-50, -52, 30, 22, "#3b3b3b", { rx: 3, sw: 1.6 }) +
    path("M4,-34 L38,-34 L50,-12", { stroke: "#555555", sw: 5 }) + rect(10, -42, 24, 8, c.seat, { rx: 3, sw: 1.6 }) + path("M38,-34 L44,-56 M40,-56 H50", { sw: 3 }) +
    wheel(-30, -10, 10) + wheel(50, -10, 10) + sign(-26, -64, 52, 10, o.sign),
    { points: { top: [-20, -76], driver: [22, -50], seat: [-36, -42] } });

  veh("bus", "Bus", [206, 96], { main: "#f2b134", stripe: "#c0392b", window: GLASS }, (o, c) =>
    rect(-98, -86, 196, 72, c.main, { rx: 10 }) + [0, 1, 2, 3, 4, 5].map((i) => rect(-88 + i * 28, -76, 24, 22, c.window, { sw: 1.6 })).join("") +
    rect(80, -76, 14, 50, c.window, { sw: 1.6 }) + path("M-98,-40 H98", { stroke: c.stripe, sw: 5 }) + wheel(-62, -14, 13) + wheel(60, -14, 13) +
    sign(0, -92, 120, 10, o.sign), { points: { top: [0, -94], door: [87, -14], driver: [80, -60] } });

  veh("truck", "Truck (cab and cargo box)", [186, 96], { main: "#2e6db4", cargo: "#e8e1d0", window: GLASS }, (o, c) =>
    rect(-92, -88, 128, 74, c.cargo, { rx: 3 }) + rect(40, -66, 48, 52, c.main, { rx: 6 }) + rect(58, -60, 24, 18, c.window, { sw: 1.6 }) +
    rect(36, -20, 56, 6, "#555555", { sw: 1.4 }) + wheel(-62, -12, 12) + wheel(-32, -12, 12) + wheel(62, -12, 12) + sign(-28, -52, 104, 22, o.sign),
    { points: { top: [-28, -94], driver: [70, -50], cargo: [-28, -52] } });

  veh("motorcycle", "Motorcycle", [94, 62], { main: "#c0392b", seat: "#2b2b2b" }, (o, c) =>
    path("M-30,-14 L-6,-32 L24,-32 L32,-14", { stroke: "#555555", sw: 4 }) + rect(-14, -40, 34, 12, c.main, { rx: 5 }) + rect(-20, -44, 20, 7, c.seat, { rx: 3, sw: 1.4 }) +
    path("M24,-32 L30,-50 M26,-50 H38", { sw: 3 }) + circle(36, -40, 4, "#ffe9a8", { sw: 1.2 }) + wheel(-30, -13, 13) + wheel(32, -13, 13),
    { points: { top: [0, -60], seat: [-10, -44] }, options: {}, defaults: {} });

  veh("ship", "Ship (hull, cabin, funnel)", [244, 140], { main: "#c0392b", hull: "#2f3e5c", cabin: "#f4f6f8", window: GLASS, funnel: "#f2b134" }, (o, c) =>
    rect(30, -128, 22, 42, c.funnel) + rect(30, -128, 22, 8, INK, { sw: 1 }) + rect(-40, -90, 96, 44, c.cabin) + [0, 1, 2, 3, 4].map((i) => circle(-26 + i * 18, -68, 5, c.window, { sw: 1.4 })).join("") +
    poly([[-120, -48], [120, -48], [102, 0], [-104, 0]], c.hull) + path("M-112,-30 H110", { stroke: c.main, sw: 5 }) +
    (o.sign ? txt(-40, -14, o.sign, { size: Math.min(13, 120 / Math.max(o.sign.length, 1) / 0.56), fill: "#ffffff" }) : ""),
    { points: { top: [41, -128], deck: [-80, -48], bow: [120, -48] }, note: "Anchor is the waterline at the middle of the hull; set y to the sea backdrop's water point. sign writes the ship's name on the hull." });

  veh("boat", "Boat (banca with outriggers)", [126, 70], { main: "#e9d8a6", trim: "#2e6db4", sail: "#ffffff" }, (o, c) =>
    path("M0,-24 V-68", { sw: 2.4 }) + poly([[2, -66], [2, -30], [34, -30]], c.sail, { sw: 1.8 }) +
    path("M-60,-12 H60", { stroke: "#8a6a3d", sw: 3 }) + path("M-40,-22 L-56,-12 M40,-22 L56,-12", { stroke: "#8a6a3d", sw: 2.4 }) +
    `<path d="M-50,-24 Q0,-6 50,-24 L44,-14 Q0,4 -44,-14 Z" fill="${c.main}" stroke="${INK}" stroke-width="2.2"/>` + path("M-46,-20 Q0,-4 46,-20", { stroke: c.trim, sw: 2.5 }),
    { points: { top: [0, -68], seat: [-14, -20] }, note: "Anchor is the waterline." });

  veh("plane", "Plane", [206, 74], { main: "#f4f6f8", accent: "#2e6db4", window: GLASS }, (o, c) =>
    poly([[-88, -10], [-100, -36], [-80, -36], [-60, -10]], c.accent) + ellipse(0, 0, 98, 15, c.main, { sw: 2.4 }) +
    poly([[-20, 4], [20, 4], [-6, 32], [-30, 32]], c.accent) + poly([[-20, -4], [16, -4], [-4, -26], [-26, -26]], c.accent, { sw: 2 }) +
    [0, 1, 2, 3, 4, 5].map((i) => circle(-50 + i * 18, -3, 3.4, c.window, { sw: 1.2 })).join("") + path("M84,-6 Q92,-2 96,2", { stroke: c.window, sw: 3 }),
    { anchor: [103, 37], size: [206, 74], points: { nose: [98, 0], tail: [-96, -30], center: [0, 0] }, note: "Anchored at its centre, for the sky." });

  // ------------------------------------------------------------ batch 3: armed forces
  veh("warship", "Warship (navy or coast guard)", [200, 78], { main: "#7d8a99", deck: "#5e6b78", stripe: "#c62828", window: GLASS }, (o, c) =>
    path("M-30,-76 V-48 M-40,-68 H-20", { sw: 2.4 }) + rect(-46, -48, 52, 22, c.main, { sw: 2 }) + rect(-36, -62, 30, 14, c.main, { sw: 2 }) +
    [0, 1, 2].map((i) => rect(-32 + i * 9, -58, 6, 5, c.window, { sw: 1 })).join("") +
    rect(30, -40, 22, 12, c.deck, { rx: 3, sw: 2 }) + path("M50,-36 H82", { sw: 4.5 }) +
    poly([[-98, -28], [100, -28], [84, 0], [-92, 0]], c.main) + path("M-90,-14 H88", { stroke: c.stripe, sw: 3 }) +
    (o.sign ? txt(-50, -5, o.sign, { size: Math.min(12, 90 / Math.max(o.sign.length, 1) / 0.56), fill: "#ffffff" }) : ""),
    { points: { top: [-30, -76], deck: [0, -28], bow: [100, -28], gun: [82, -36] },
      note: "A navy ship or coast guard cutter. Anchor is the waterline; set y to a sea backdrop's water point or a maritime-zones zone point. sign writes its name or number on the hull." });

  veh("tank", "Tank (armed forces, occupation)", [150, 74], { main: "#5b6b3a", track: "#3a3a32" }, (o, c) =>
    rect(-66, -24, 132, 22, c.track, { rx: 11, sw: 2.2 }) + [-50, -26, -2, 22, 46].map((x) => circle(x, -13, 7, "#6b6b60", { sw: 1.6 })).join("") +
    poly([[-60, -24], [-52, -42], [56, -42], [64, -24]], c.main) + rect(-30, -60, 54, 20, c.main, { rx: 7, sw: 2.2 }) + path("M24,-52 H74", { sw: 5 }) +
    path("M24,-52 H72", { stroke: c.main, sw: 2.5 }) + circle(-14, -50, 3, "#3f4a28", { sw: 1 }),
    { points: { top: [-3, -60], gun: [74, -52] }, note: "Armed forces, invasion, occupation, use of force. Pair with troops and an explosion for armed conflict." });
})(CC);

if (typeof module !== "undefined") module.exports = CC;
