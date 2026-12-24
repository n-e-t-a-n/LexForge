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

  // the name on the hull, shrunk to fit
  const hullName = (o, x, y, w) => (o.sign ? txt(x, y, o.sign, { size: Math.min(13, w / Math.max(o.sign.length, 1) / 0.56), fill: "#ffffff" }) : "");
  const hull = (c) => poly([[-120, -48], [120, -48], [102, 0], [-104, 0]], c.hull) + path("M-112,-30 H110", { stroke: c.main, sw: 5 });
  const SHIPS = {
    cargo: (o, c) => rect(30, -128, 22, 42, c.funnel) + rect(30, -128, 22, 8, INK, { sw: 1 }) + rect(-40, -90, 96, 44, c.cabin) +
      [0, 1, 2, 3, 4].map((i) => circle(-26 + i * 18, -68, 5, c.window, { sw: 1.4 })).join("") + hull(c) + hullName(o, -40, -14, 120),
    // bridge forward, a big cable reel aft, and cables in the water sending sound down
    survey: (o, c) => path("M62,-94 V-134 M48,-124 H76", { sw: 3 }) + circle(62, -134, 6, c.cabin, { sw: 2 }) +
      rect(30, -94, 62, 46, c.cabin) + [0, 1, 2].map((i) => rect(38 + i * 18, -84, 11, 12, c.window, { sw: 1.4 })).join("") +
      circle(-64, -70, 22, c.funnel) + circle(-64, -70, 12, "none", { sw: 2 }) + circle(-64, -70, 3, INK, { sw: 1 }) +
      path("M-78,-48 L-64,-70 L-50,-48", { sw: 3.5 }) + hull(c) + hullName(o, 10, -14, 110) +
      `<g data-survey="1">` + path("M-72,-86 Q-118,-70 -112,-20 Q-108,12 -70,12 H96", { sw: 2.8 }) +
      [-56, -8, 40, 88].map((x) => circle(x, 12, 5, c.funnel, { sw: 1.8 }) +
        path(`M${x - 8},20 Q${x},27 ${x + 8},20 M${x - 14},27 Q${x},40 ${x + 14},27`, { stroke: "#0b4f8a", sw: 2.6 })).join("") + "</g>",
    // a cutter arm into the seabed at the back, a pipe spraying sand out the front
    dredger: (o, c) => rect(-52, -86, 46, 38, c.cabin) + [0, 1].map((i) => rect(-44 + i * 18, -78, 12, 12, c.window, { sw: 1.4 })).join("") +
      path("M14,-48 L34,-108 L54,-48 M34,-108 L-100,-52", { sw: 3 }) +
      `<g data-dredger="1">` + path("M58,-48 V-84 L92,-106", { sw: 12, cap: "butt" }) + path("M58,-49 V-84 L91,-105", { stroke: c.funnel, sw: 7, cap: "butt" }) +
      // the jet of sand and water, and the new land it piles up ahead of the bow
      path("M91,-112 Q146,-134 164,-14 L130,-14 Q132,-92 93,-99 Z", { fill: "#d9b36c", sw: 1.8 }) +
      path("M100,-108 Q138,-108 146,-30 M112,-112 Q150,-100 156,-28", { stroke: "#8a6a3d", sw: 2, dash: true }) +
      [[126, -54], [168, -46], [138, -36], [158, -120]].map(([x, y]) => circle(x, y, 3, "#d9b36c", { sw: 1.2 })).join("") +
      path("M112,0 Q128,-20 146,-24 Q166,-20 178,0 Z", { fill: "#d9b36c", sw: 2.2 }) + "</g>" +
      hull(c) + hullName(o, 0, -14, 120) + path("M-88,-42 L-112,18", { sw: 12 }) + path("M-88,-42 L-112,18", { stroke: c.funnel, sw: 7 }) +
      circle(-111, 18, 9, "#6b7078", { sw: 2 }) + path("M-118,13 L-104,23 M-115,25 L-107,11", { sw: 2 }),
    // a wooden hull, a high stern, square sails and a skull flag
    pirate: (o, c) => `<g data-pirate="1">` + path("M-46,-40 V-126 M40,-40 V-122", { sw: 4 }) +
      [[-46, -110, 40, 52], [40, -104, 34, 46]].map(([x, y, w, h]) =>
        `<path d="M${x - w},${y} H${x + w} Q${x + w + 16},${y + h / 2} ${x + w},${y + h} H${x - w} Q${x - w + 16},${y + h / 2} ${x - w},${y} Z" fill="${c.cabin}" stroke="${INK}" stroke-width="2.4"/>`).join("") +
      rect(-46, -140, 42, 28, "#1b1b1f", { sw: 1.6 }) + circle(-25, -130, 7, "#ffffff", { sw: 0, stroke: "none" }) + rect(-29.5, -126, 9, 5, "#ffffff", { sw: 0, stroke: "none", rx: 1 }) +
      circle(-27.8, -131, 1.8, "#1b1b1f", { sw: 0, stroke: "none" }) + circle(-22.2, -131, 1.8, "#1b1b1f", { sw: 0, stroke: "none" }) +
      path("M-36,-121 L-14,-115 M-14,-121 L-36,-115", { stroke: "#ffffff", sw: 2.4 }) +
      path("M84,-44 L120,-68", { sw: 3.5 }) +
      path("M-118,-76 H-78 V-46 H76 L120,-54 Q108,-8 80,0 H-92 Q-112,-30 -118,-76 Z", { fill: "#8a5a32", sw: 2.6 }) +
      path("M-106,-24 H100", { stroke: c.main, sw: 5 }) + [-104, -90].map((x) => rect(x - 4, -68, 9, 10, "#ffe9a8", { sw: 1.4 })).join("") +
      [-56, -24, 8, 40].map((x) => circle(x, -36, 5, "#2b1c10", { sw: 1.4 })).join("") + "</g>" + hullName(o, 0, -8, 120),
  };
  veh("ship", "Ship (cargo, seismic survey, dredger or pirate)", [244, 140], { main: "#c0392b", hull: "#2f3e5c", cabin: "#f4f6f8", window: GLASS, funnel: "#f2b134" },
    (o, c) => (SHIPS[o.design] || SHIPS.cargo)(o, c),
    { options: { sign: "text", design: ["cargo", "survey", "dredger", "pirate"] }, defaults: { sign: "", design: "cargo" },
      // the survey cables and the dredger's cutter hang below the waterline, and the dredger sprays sand past its bow;
      // the anchor stays where it was
      sizeFor: (o) => [o.design === "dredger" ? 302 : 244, o.design === "survey" ? 176 : o.design === "dredger" ? 170 : 140], anchorFor: () => [122, 140],
      points: { top: [41, -128], deck: [-80, -48], bow: [120, -48] },
      note: "Anchor is the waterline at the middle of the hull; set y to the sea backdrop's water point. sign writes the ship's name on the hull. design: survey trails cables that send sound into the sea (oil and gas exploration), dredger digs the seabed and sprays sand (island building, reclamation), pirate is for piracy or the piracy analogy." });

  // a flat barge carrying a power plant: generator house, two stacks and the lines that take the power away
  veh("power-barge", "Power barge (floating power plant)", [244, 140], { main: "#c0392b", hull: "#2f3e5c", cabin: "#f4f6f8", funnel: "#f2b134" }, (o, c) =>
    `<g data-power-barge="1">` +
      [-74, -46].map((x) => rect(x, -124, 18, 50, c.funnel) + rect(x, -124, 18, 9, INK, { sw: 1 })).join("") +
      circle(-52, -131, 7, "#e4e4e8", { sw: 1.6 }) + circle(-38, -136, 4, "#e4e4e8", { sw: 1.4 }) +
      rect(-92, -86, 116, 38, c.cabin) + [-82, -68, -54].map((x) => path(`M${x},-78 V-56 M${x + 6},-78 V-56`, { sw: 1.8 })).join("") +
      poly([[2, -82], [-18, -62], [-8, -62], [-16, -46], [10, -68], [-1, -68], [10, -82]], "#ffd23f", { sw: 1.8 }) +
      // transmission mast and cables
      path("M50,-48 L66,-128 L82,-48 M55,-72 L76,-92 M77,-72 L56,-92 M46,-112 H86 M52,-128 H80", { sw: 2.6 }) +
      [46, 86].map((x) => circle(x, -106, 4, c.main, { sw: 1.4 })).join("") + path("M24,-78 Q40,-92 46,-106 M86,-106 Q104,-86 120,-86", { sw: 1.6 }) +
      rect(-120, -48, 240, 48, c.hull, { rx: 3 }) + path("M-116,-30 H116", { stroke: c.main, sw: 5 }) + "</g>" + hullName(o, 0, -14, 180),
    { anchor: [122, 140], points: { top: [-65, -133], deck: [-100, -48], bow: [120, -48] },
      note: "A barge that generates electricity, or a company that owns one. Anchor is the waterline; it can also sit on a ground line. sign writes its name on the hull." });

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

  // ------------------------------------------------------------ bicycles
  veh("bicycle", "Bicycle", [92, 60], { main: "#2f8f5b", seat: "#2b2b2b" }, (o, c) => {
    const tyre = (x) => circle(x, -20, 18, "none", { sw: 4 }) + path(`M${x - 15},-20 H${x + 15} M${x},-35 V-5`, { stroke: "#8a939e", sw: 1.2 }) + circle(x, -20, 2.6, INK, { sw: 1 });
    const frame = "M-26,-20 L-10,-43 H19 L2,-20 Z M2,-20 L-12,-47 M26,-20 L17,-51";
    return tyre(-26) + tyre(26) + path(frame, { sw: 6 }) + path(frame, { stroke: c.main, sw: 3 }) +
      rect(-20, -52, 16, 6, c.seat, { rx: 3, sw: 1.4 }) + path("M17,-51 L15,-57 H26", { sw: 3 }) + circle(2, -20, 5, "#b8bec7", { sw: 1.8 });
  }, { options: {}, defaults: {}, points: { top: [0, -58], seat: [-12, -52], handle: [24, -57] } });

  veh("shared-road", "Road split between bicycles and motor vehicles", [240, 140],
    { road: "#8a8f98", lane: "#5cb985", car: "#2e6db4", window: GLASS }, (o, c) =>
    rect(-119, -138, 238, 137, c.road, { sw: 2.4 }) + rect(-119, -68, 238, 67, c.lane, { sw: 2.4 }) +
    path("M-116,-68 H116", { stroke: "#ffffff", sw: 6, cap: "butt" }) +
    `<g transform="translate(0,-78)">${CC.get("car").draw({ sign: "" }, { main: c.car, window: c.window })}</g>` +
    `<g transform="translate(0,-5)">${CC.get("bicycle").draw({}, { main: "#ffffff", seat: "#2b2b2b" })}</g>` +
    [-92, 92].map((x) => path(`M${x - 14},-34 H${x + 12} M${x + 2},-44 L${x + 14},-34 L${x + 2},-24`, { stroke: "#ffffff", sw: 5 })).join(""),
    { options: {}, defaults: {}, points: { top: [0, -140], bikes: [-70, -34], cars: [-80, -102], center: [0, -68] },
      notes: "A road seen from the side, half for motor vehicles (top, grey) and half for bicycles (bottom, green). Use it for road sharing, bike lanes or a demand to give up road space." });

  // ------------------------------------------------------------ train, bulldozer, steering wheel
  const railway = (c) => Array.from({ length: 11 }, (_, i) => rect(-108 + i * 21, -5, 10, 5, "#8a6a3d", { sw: 1.2 })).join("") + path("M-109,-6 H109", { stroke: "#4b4f56", sw: 3.5 });
  // the track alone, running away from the viewer
  const trackArt = () => `<g data-track="1">` + poly([[-72, -1], [-22, -86], [22, -86], [72, -1]], "#c9bda6", { sw: 1.8 }) +
    [[-8, 58, 9], [-27, 47, 8], [-43, 37, 6], [-57, 29, 5], [-69, 22, 4], [-79, 17, 3.5]].map(([y, w, h]) => rect(-w, y - h / 2, w * 2, h, "#8a6a3d", { sw: 1.4 })).join("") +
    [-1, 1].map((s) => path(`M${s * 42},-2 L${s * 10},-85`, { sw: 8 }) + path(`M${s * 42},-3 L${s * 10},-84`, { stroke: "#b8bec7", sw: 4 })).join("") + "</g>";
  veh("train", "Train (or railway track)", [224, 92], { main: "#2e6db4", coach: "#e8e1d0", stripe: "#f5c518", window: GLASS }, (o, c) => {
    if (o.design === "track") return trackArt();
    return railway(c) + `<g data-loco="1">` +
      // coach
      rect(-106, -64, 92, 46, c.coach, { rx: 5 }) + [0, 1, 2, 3].map((i) => rect(-98 + i * 21, -56, 15, 16, c.window, { sw: 1.6 })).join("") +
      path("M-106,-30 H-14", { stroke: c.main, sw: 4 }) + path("M-14,-26 H-6", { sw: 4 }) +
      // locomotive
      rect(-6, -76, 46, 58, c.main, { rx: 5 }) + rect(0, -68, 14, 18, c.window, { sw: 1.6 }) + rect(20, -68, 14, 18, c.window, { sw: 1.6 }) +
      path("M40,-54 H86 Q106,-50 106,-32 V-18 H40 Z", { fill: c.main, sw: 2.4 }) + rect(56, -68, 12, 14, "#4b4f56", { sw: 2 }) +
      path("M-6,-32 H105", { stroke: c.stripe, sw: 5 }) + circle(98, -42, 4, "#ffe9a8", { sw: 1.4 }) + "</g>" +
      [-90, -68, -46, -28, 8, 30, 66, 90].map((x) => wheel(x, -15, 8)).join("") + sign(-60, -72, 80, 14, o.sign);
  },
    { anchor: [112, 92], options: { sign: "text", design: ["train", "track"] }, defaults: { sign: "", design: "train" },
      sizeFor: (o) => (o.design === "track" ? [150, 90] : [224, 92]), anchorFor: (o) => (o.design === "track" ? [75, 90] : [112, 92]),
      pointsFor: (o) => (o.design === "track" ? { top: [0, -86], center: [0, -43] } : { top: [17, -76], driver: [17, -59], front: [106, -30] }),
      note: "A railway or train project. sign names the line. design track is only the rails and sleepers, for a track or right of way." });

  veh("bulldozer", "Bulldozer", [164, 94], { main: "#f2b134", blade: "#8a939e", soil: "#a8794a", window: GLASS }, (o, c) =>
    path("M6,-72 V-48", { sw: 8 }) + circle(8, -82, 5, "#d5d8de", { sw: 1.4 }) + circle(17, -87, 3.5, "#d5d8de", { sw: 1.2 }) +
    rect(-62, -84, 44, 58, c.main, { rx: 4 }) + rect(-55, -77, 30, 26, c.window, { sw: 1.8 }) + rect(-67, -90, 54, 9, c.main, { rx: 3, sw: 2 }) +
    rect(-20, -52, 52, 28, c.main, { rx: 4 }) + [-2, 6, 14, 22].map((x) => path(`M${x},-45 V-33`, { sw: 1.8 })).join("") +
    rect(-72, -28, 108, 26, "#3a3a32", { rx: 13, sw: 2.4 }) + [-56, -34, -12, 10, 24].map((x) => circle(x, -15, 8, "#8a939e", { sw: 1.8 })).join("") +
    path("M12,-30 L50,-20", { sw: 9 }) + path("M12,-30 L50,-20", { stroke: c.main, sw: 4.5 }) +
    `<path d="M46,-56 Q62,-30 52,-1 L64,-1 Q74,-30 56,-56 Z" fill="${c.blade}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
    // earth and debris pushed ahead of the blade
    (o.rubble ? `<g data-rubble="1">` + path("M62,-1 Q66,-30 74,-28 Q80,-24 81,-1 Z", { fill: c.soil, sw: 2 }) +
      poly([[68, -36], [76, -40], [79, -33], [71, -30]], c.soil, { sw: 1.6 }) + poly([[72, -52], [78, -55], [80, -48], [74, -46]], c.soil, { sw: 1.4 }) + "</g>" : ""),
    { anchor: [82, 93], options: { rubble: [true, false] }, defaults: { rubble: true },
      points: { top: [-40, -90], driver: [-40, -52], blade: [60, -28] },
      note: "Demolition, clearing or bulldozing of land, earthmoving. rubble false leaves out the pushed earth." });

  const ringArt = (c) => circle(0, 0, 29, "none", { sw: 13 }) + circle(0, 0, 29, "none", { stroke: c.main, sw: 8 }) +
    path("M-28,-3 L0,0 L28,-3 M0,0 V28", { sw: 9 }) + path("M-27,-3 L0,0 L27,-3 M0,0 V27", { stroke: c.main, sw: 4.5 }) + circle(0, 0, 9, c.hub, { sw: 2.2 });
  veh("steering-wheel", "Steering wheel (whole or come off)", [88, 100], { main: "#3b3f46", hub: "#b8bec7" }, (o, c) => {
    if (o.state !== "detached") {
      return path("M0,-50 V-2", { sw: 12 }) + path("M0,-50 V-3", { stroke: c.hub, sw: 7 }) + rect(-16, -8, 32, 8, c.hub, { rx: 3, sw: 2 }) +
        `<g transform="translate(0,-58)">${ringArt(c)}</g>`;
    }
    // the wheel has jumped off its column
    return `<g data-detached="1">` + path("M0,-24 V-2", { sw: 12, cap: "butt" }) + path("M0,-23 V-3", { stroke: c.hub, sw: 7, cap: "butt" }) + rect(-16, -8, 32, 8, c.hub, { rx: 3, sw: 2 }) +
      poly([[-6, -24], [-3, -30], [0, -25], [3, -29], [6, -24]], c.hub, { sw: 1.8 }) +
      `<g transform="translate(6,-64) rotate(24)">${ringArt(c)}</g>` +
      path("M-30,-26 L-18,-32 M-34,-42 L-24,-44 M24,-18 L14,-24", { stroke: "#e0392b", sw: 3.5 }) + "</g>";
  },
    { anchor: [44, 100], options: { state: ["whole", "detached"] }, defaults: { state: "whole" },
      points: { top: [0, -96], center: [0, -58] },
      note: "A vehicle's steering: a driver's control, or with state detached a steering defect or a part that came off." });
})(CC);

if (typeof module !== "undefined") module.exports = CC;
