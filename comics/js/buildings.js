/* Buildings. Local units: ground at y=0, centered on x=0 (anchor = bottom center).
   Every building takes a "sign" option (text on its sign board). */
var CC = (typeof window !== "undefined" ? window : globalThis).CC ||
  ((typeof window !== "undefined" ? window : globalThis).CC = {});

(function (CC) {
  const { rect, txt, path, poly, circle, ellipse } = CC.svg;
  const INK = CC.INK;

  // ------------------------------------------------------------ shared art helpers
  // largest font size (up to max) at which text fits width; k below 0.5 means the heading font
  const fit = (text, width, max, k = 0.47) => Math.max(7, Math.min(max, width / Math.max(CC.svg.tw(text, 1, k < 0.5 ? "head" : "body"), 0.5)));
  function signBoard(cx, cy, w, h, text, o = {}) {
    if (!text) return "";
    const size = fit(text, w - 10, o.max || h * 0.72, 0.47);
    return rect(cx - w / 2, cy - h / 2, w, h, o.fill || "#fff", { rx: 3, sw: 2 }) +
      txt(cx, cy + size * 0.36, text, { size, font: "head", fill: o.fg || INK, maxw: w - 4 });
  }
  function windows(x0, y0, cols, rows, ww, wh, gx, gy, fill) {
    let s = "";
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) s += rect(x0 + c * (ww + gx), y0 + r * (wh + gy), ww, wh, fill, { rx: 1.5, sw: 1.6 });
    return s;
  }
  const doorway = (cx, w, h, fill) => rect(cx - w / 2, -h, w, h, fill, { rx: 2, sw: 2 }) + circle(cx + w / 2 - 5, -h / 2, 1.8, "#f5c518", { sw: 1 });
  CC.art = { fit, signBoard, windows, doorway };

  function classical(w, h, o, c, extra = "") {
    const l = -w / 2, top = -h, pb = top + 30, eh = 22, ct = pb + eh, cb = -16;
    let g = poly([[l - 8, pb], [0, top], [l + w + 8, pb]], c.main) + rect(l + 4, ct, w - 8, cb - ct, c.shade) + rect(l - 4, pb, w + 8, eh, c.band);
    const size = fit(o.sign, w - 4, 16, 0.43);
    g += txt(0, pb + eh / 2 + size * 0.36, o.sign, { size, fill: "#fff", font: "head", maxw: w + 4 });
    const n = o.columns, cw = w * 0.09;
    for (let i = 0; i < n; i++) {
      const cx = l + 12 + cw / 2 + i * ((w - 24 - cw) / (n - 1));
      g += rect(cx - cw / 2, ct, cw, cb - ct, c.main, { sw: 2 }) + rect(cx - cw / 2 - 3, ct, cw + 6, 6, c.main, { sw: 2 });
    }
    g += rect(l - 6, -16, w + 12, 8, c.main, { sw: 2 }) + rect(l - 12, -8, w + 24, 8, c.main, { sw: 2 });
    return g + extra;
  }

  CC.art.classical = classical;

  CC.register("court", {
    category: "buildings", label: "Court (columns and steps)", size: [174, 150], anchor: [87, 150],
    points: { top: [0, -150], sign: [0, -109], door: [0, -16], left: [-87, -60], right: [87, -60] },
    options: { sign: "text", columns: [3, 4, 5] }, defaults: { sign: "COURT", columns: 4 },
    colors: { main: "#f4f1ec", shade: "#d5dae2", band: "#7a1f2b" },
    notes: "Long sign text shrinks to fit the band. Use for any court: RTC, CA, Supreme Court.",
    draw: (o, c) => classical(150, 150, o, c, `<g transform="translate(0,-132)">${path("M-10,0 H10 M0,-8 V6 M-10,0 l-4,7 h8 Z M10,0 l-4,7 h8 Z", { sw: 1.6 })}</g>`),
  });

  CC.register("agency", {
    category: "buildings", label: "Government agency (columns and flag)", size: [174, 190], anchor: [87, 190],
    points: { top: [0, -150], flag: [62, -186], sign: [0, -109], door: [0, -16], left: [-87, -60], right: [87, -60] },
    options: { sign: "text", columns: [3, 4, 5] }, defaults: { sign: "AGENCY", columns: 4 },
    colors: { main: "#eef1f5", shade: "#d5dae2", band: "#22395c", flag: "#c62828" },
    notes: "SEC, BIR, DOLE, any office. Put the agency's short name in sign.",
    draw: (o, c) => classical(150, 150, o, c, path("M58,-138 V-190", { sw: 2.5 }) + poly([[58, -190], [86, -182], [58, -174]], c.flag, { sw: 2 })),
  });

  CC.register("office-tower", {
    category: "buildings", label: "Office tower", size: [110, 170], anchor: [55, 170],
    points: { top: [0, -170], sign: [0, -149], door: [0, 0], left: [-55, -85], right: [55, -85] },
    options: { sign: "text", floors: [3, 4, 5] }, defaults: { sign: "", floors: 4 },
    colors: { main: "#6c7a96", window: "#ffe9a8", door: "#2f2b3a" },
    notes: "Any company office or holding company. Use main for the company color.",
    draw(o, c) {
      const w = 110, h = 170, l = -55;
      return rect(l, -h, w, h, c.main) + signBoard(0, -h + 21, w - 16, 26, o.sign) +
        windows(l + 12, -h + 42 + (4 - o.floors) * 12, 3, o.floors, 18, 14, (w - 24 - 54) / 2, 10, c.window) + doorway(0, 22, 30, c.door);
    },
  });

  CC.register("factory", {
    category: "buildings", label: "Factory or plant (hall, smokestack, silos)", size: [200, 177], anchor: [100, 177],
    // the smoke puffs rise above the stack; without smoke the box ends at the stack
    sizeFor: (o) => [200, o.smoke ? 177 : 165], anchorFor: (o) => [100, o.smoke ? 177 : 165],
    points: { top: [0, -135], sign: [-40, -54], door: [-40, 0], left: [-100, -40], right: [100, -60], stack: [-74, -135] },
    options: { sign: "text", smoke: [true, false] }, defaults: { sign: "", smoke: true },
    colors: { main: "#9aa0a8", roof: "#7d838c", silo: "#b8bdc4", stripe: "#e0392b", window: "#ffe9a8" },
    notes: "Any plant, mill or factory. The smoke puffs rise about 30 units above the stack.",
    draw(o, c) {
      const w = 200, h = 135, l = -100, top = -h, hw = w * 0.6, ht = -h * 0.58;
      let g = rect(l + 18, top, 16, h, "#c9ccd2") + rect(l + 18, top, 16, 8, c.stripe, { sw: 2 }) + rect(l + 18, top + 16, 16, 8, c.stripe, { sw: 2 });
      if (o.smoke) g += [[l + 30, top - 12, 9], [l + 44, top - 22, 11], [l + 62, top - 28, 12]].map(([x, y, r]) => circle(x, y, r, "#e4e4e8", { sw: 1.8 })).join("");
      const tw = hw / 4, pts = [[l, ht]];
      for (let i = 0; i < 4; i++) pts.push([l + i * tw, ht - 16], [l + (i + 1) * tw, ht]);
      g += poly(pts, c.roof) + rect(l, ht, hw, -ht, c.main) + signBoard(l + hw / 2, ht + 23, 68, 26, o.sign);
      for (let i = 0; i < 4; i++) g += rect(l + 10 + (i * (hw - 34)) / 3, ht + 46, 14, 12, c.window, { rx: 1.5, sw: 1.5 });
      const sw = (w - hw - 12) / 2;
      for (let i = 0; i < 2; i++) {
        const sx = l + hw + 4 + i * (sw + 4), st = top + 14 - i * 8;
        g += rect(sx, st, sw, -st, c.silo) + ellipse(sx + sw / 2, st, sw / 2, 5, "#d3d7dc", { sw: 2 });
      }
      return g;
    },
  });
})(CC);

/* ---------------------------------------------------------------- more buildings */
(function (CC) {
  const { rect, txt, path, poly, circle, ellipse } = CC.svg;
  const { signBoard, windows, doorway, classical } = CC.art;
  const INK = CC.INK;
  const GLASS = "#bfe3f2";

  // size [w, h]; anchor = bottom centre unless `anchor` is given
  function bldg(name, label, size, colors, draw, extra = {}) {
    const [w, h] = size;
    const anchor = extra.anchor || [w / 2, h];
    const left = -anchor[0], right = w - anchor[0], top = -anchor[1];
    CC.register(name, Object.assign({
      category: "buildings", label, size, anchor,
      points: { top: [0, top], door: [0, 0], left: [left, top / 2], right: [right, top / 2] },
      options: { sign: "text" }, defaults: { sign: "" }, colors, draw,
    }, extra));
  }
  const arch = (x, w, h, fill) => `<path d="M${x - w / 2},0 V${-h + w / 2} Q${x - w / 2},${-h} ${x},${-h} Q${x + w / 2},${-h} ${x + w / 2},${-h + w / 2} V0 Z" fill="${fill}" stroke="${INK}" stroke-width="2"/>`;
  const archWin = (x, y, w, h, fill) => `<path d="M${x - w / 2},${y} V${y - h + w / 2} Q${x - w / 2},${y - h} ${x},${y - h} Q${x + w / 2},${y - h} ${x + w / 2},${y - h + w / 2} V${y} Z" fill="${fill}" stroke="${INK}" stroke-width="1.8"/>`;

  bldg("bank", "Bank", [164, 132], { main: "#f1ead8", shade: "#d9d2bf", band: "#2f6f4f" },
    (o, c) => classical(140, 132, o, c, circle(0, -116, 7, "#d4a017", { sw: 1.5 }) + txt(0, -112.5, "₱", { size: 10 })),
    { options: { sign: "text", columns: [3, 4, 5] }, defaults: { sign: "BANK", columns: 4 } });

  bldg("house", "House", [134, 120], { main: "#f3d9a4", roof: "#b5473a", trim: "#8d5a3b", window: GLASS, door: "#7a4b2a" }, (o, c) =>
    rect(28, -112, 14, 30, c.trim) + rect(-55, -72, 110, 72, c.main) + poly([[-67, -70], [0, -118], [67, -70]], c.roof) +
    doorway(-24, 24, 42, c.door) + rect(10, -58, 34, 26, c.window, { sw: 2 }) + path("M27,-58 V-32 M10,-45 H44", { sw: 1.6 }) +
    (o.sign ? signBoard(0, -88, 52, 16, o.sign) : ""));

  // Same size and anchor as house, so it can replace a house in a panel without moving anything.
  bldg("family-home", "Family home (a house under the law's protection)", [134, 120],
    { main: "#f3d9a4", roof: "#b5473a", trim: "#8d5a3b", window: GLASS, door: "#7a4b2a", shield: "#2e6db4", heart: "#d1495b" }, (o, c) =>
    CC.get("house").draw({ sign: o.sign }, c) +
    `<g data-heart="1"><path d="M0,-98.5 C-11,-106 -5,-113 0,-107.5 C5,-113 11,-106 0,-98.5 Z" fill="${c.heart}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/></g>` +
    (o.shield ? `<g data-shield="1"><path d="M-34,-67 H-14 V-56 Q-14,-47 -24,-44 Q-34,-47 -34,-56 Z" fill="${c.shield}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M-29,-58 l4,4 l7,-8" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>` : ""),
    { options: { sign: "text", shield: [true, false] }, defaults: { sign: "", shield: true },
      points: { top: [0, -120], door: [0, 0], left: [-67, -60], right: [67, -60], shield: [-24, -56] },
      notes: "The dwelling house where a family lives: the family home that the Family Code keeps safe from execution, forced sale or attachment (Arts. 152 to 162). Same size as house. The heart marks it as the family's home and the shield over the door as protected. shield false draws it unprotected: a home whose exemption was lost, never proved, or does not reach the debt. sign names the family or the place." });

  bldg("nipa-hut", "Nipa hut (bamboo house on stilts)", [126, 124], { main: "#d9b77a", roof: "#a8874f", trim: "#8a6a3d" }, (o, c) =>
    [-40, -14, 14, 40].map((x) => rect(x - 2.5, -32, 5, 32, c.trim, { sw: 1.5 })).join("") + rect(-48, -36, 96, 6, c.trim, { sw: 2 }) +
    rect(-44, -80, 88, 44, c.main) + path("M-30,-80 V-36 M-16,-80 V-36 M2,-80 V-36 M18,-80 V-36 M34,-80 V-36", { stroke: "#b08f55", sw: 1.4 }) +
    rect(8, -70, 24, 18, "#5a4026", { sw: 1.8 }) + rect(-32, -72, 22, 36, "#6b4f2a", { sw: 1.8 }) +
    poly([[-63, -76], [-36, -124], [36, -124], [63, -76]], c.roof) + path("M-50,-86 H50 M-44,-98 H44 M-38,-110 H38", { stroke: "#8a6d3b", sw: 1.4 }) +
    path("M-28,-30 L-36,0 M-14,-30 L-22,0 M-31,-19 H-17 M-34,-8 H-20", { stroke: c.trim, sw: 2 }) + (o.sign ? signBoard(0, -58, 56, 14, o.sign) : ""));

  bldg("condo", "Condominium tower", [96, 210], { main: "#9fb3c8", trim: "#5d6f86", window: "#e8f4ff", door: "#2f3e5c" }, (o, c) =>
    rect(-45, -200, 90, 200, c.main) + rect(-48, -210, 96, 12, c.trim) + windows(-36, -188, 3, 8, 16, 12, 9, 8, c.window) +
    [-176, -156, -136, -116, -96, -76, -56].map((y) => path(`M-45,${y} H45`, { stroke: c.trim, sw: 1.4 })).join("") +
    doorway(0, 22, 24, c.door) + (o.sign ? signBoard(0, -204, 74, 12, o.sign, { max: 10 }) : ""));

  bldg("hospital", "Hospital", [156, 142], { main: "#f4f6f8", trim: "#2a9d8f", window: GLASS, cross: "#d62828" }, (o, c) =>
    rect(-72, -112, 144, 112, c.main) + rect(-76, -116, 152, 8, c.trim) + rect(-16, -142, 32, 28, "#ffffff", { sw: 2 }) +
    path("M0,-136 V-120 M-8,-128 H8", { stroke: c.cross, sw: 5, cap: "butt" }) + signBoard(0, -98, 96, 18, o.sign) +
    windows(-64, -78, 5, 2, 18, 14, 9, 10, c.window) + rect(-28, -36, 56, 6, c.trim, { sw: 2 }) + rect(-16, -30, 32, 30, GLASS, { sw: 2 }) + path("M0,-30 V0", { sw: 1.6 }),
    { defaults: { sign: "HOSPITAL" } });

  bldg("school", "School (gable, clock and flag)", [172, 152], { main: "#f2e3c6", roof: "#a33b2b", window: GLASS, door: "#7a4b2a", flag: "#2e6db4" }, (o, c) =>
    rect(-80, -90, 160, 90, c.main) + rect(-84, -94, 168, 8, c.roof) + poly([[-32, -92], [0, -124], [32, -92]], c.roof) +
    circle(0, -105, 9, "#ffffff", { sw: 1.8 }) + path("M0,-105 V-111 M0,-105 L4,-103", { sw: 1.5 }) +
    path("M70,-94 V-152", { sw: 2.2 }) + poly([[70, -152], [86, -146], [70, -140]], c.flag, { sw: 1.8 }) +
    windows(-72, -78, 3, 2, 16, 14, 8, 10, c.window) + windows(24, -78, 3, 2, 16, 14, 8, 10, c.window) +
    doorway(0, 28, 38, c.door) + signBoard(0, -60, 64, 16, o.sign),
    { defaults: { sign: "SCHOOL" } });

  bldg("church", "Church (bell tower and cross)", [124, 196], { main: "#f2ead8", roof: "#8b3a2b", window: "#9fd3ff", door: "#7a4b2a" }, (o, c) =>
    rect(-50, -110, 100, 110, c.main) + poly([[-58, -108], [0, -146], [58, -108]], c.roof) +
    archWin(-32, -40, 14, 36, c.window) + archWin(32, -40, 14, 36, c.window) +
    rect(-18, -170, 36, 64, c.main) + poly([[-23, -168], [0, -188], [23, -168]], c.roof) + circle(0, -142, 7, c.window, { sw: 1.6 }) +
    path("M0,-186 V-196 M-5,-191 H5", { sw: 2.4 }) + arch(0, 28, 46, c.door) + (o.sign ? signBoard(0, -78, 70, 14, o.sign) : ""));

  bldg("mosque", "Mosque (dome and minaret)", [150, 184], { main: "#f2ead8", dome: "#2a9d8f", window: "#9fd3ff", door: "#7a4b2a" }, (o, c) =>
    rect(56, -160, 14, 160, c.main) + rect(52, -130, 22, 5, c.main, { sw: 1.6 }) + poly([[54, -160], [63, -180], [72, -160]], c.dome, { sw: 1.8 }) +
    rect(-55, -90, 110, 90, c.main) + `<path d="M-38,-90 Q-40,-150 0,-152 Q40,-150 38,-90 Z" fill="${c.dome}" stroke="${INK}" stroke-width="2.4"/>` +
    path("M0,-152 V-162", { sw: 2 }) + `<path d="M3,-178 A7,7 0 1 0 3,-164 A5.5,5.5 0 1 1 3,-178 Z" fill="${c.dome}" stroke="${INK}" stroke-width="1.4"/>` +
    archWin(-34, -36, 14, 32, c.window) + archWin(34, -36, 14, 32, c.window) + arch(0, 28, 48, c.door) + (o.sign ? signBoard(0, -74, 70, 14, o.sign) : ""));

  bldg("store", "Store (awning and sign)", [140, 116], { main: "#f0e1c2", awning: "#d62828", window: GLASS, door: "#5a4632" }, (o, c) =>
    rect(-66, -96, 132, 96, c.main) + signBoard(0, -104, 124, 20, o.sign) +
    [0, 1, 2, 3, 4, 5, 6].map((i) => rect(-70 + i * 20, -80, 20, 16, i % 2 ? "#ffffff" : c.awning, { sw: 1.6 })).join("") +
    rect(-58, -56, 62, 44, c.window) + rect(16, -56, 34, 56, c.door) + circle(44, -28, 2, "#f5c518", { sw: 1 }),
    { defaults: { sign: "STORE" } });

  bldg("sari-sari", "Sari-sari store", [112, 104], { main: "#c49a6c", roof: "#9aa0a8", trim: "#6b4f2a" }, (o, c) =>
    rect(-50, -80, 100, 80, c.main) + path("M-50,-60 H50 M-50,-20 H50", { stroke: "#a87f55", sw: 1.4 }) +
    rect(-38, -64, 76, 34, "#3b2a1a", { sw: 2 }) + [["#e0392b", -32], ["#f5c518", -20], ["#2e6db4", -8], ["#2f8f5b", 4], ["#e07a1f", 16], ["#7b52ab", 26]]
      .map(([col, x]) => rect(x, -52, 9, 14, col, { sw: 1 })).join("") +
    [-30, -18, -6, 6, 18, 30].map((x) => path(`M${x},-64 V-30`, { stroke: c.trim, sw: 1.6 })).join("") + rect(-42, -30, 84, 5, c.trim, { sw: 1.6 }) +
    poly([[-56, -78], [56, -78], [50, -98], [-50, -98]], c.roof) + path("M-40,-80 L-36,-96 M-20,-80 L-18,-96 M0,-80 V-96 M20,-80 L18,-96 M40,-80 L36,-96", { stroke: "#7d838c", sw: 1.3 }) +
    signBoard(0, -88, 74, 14, o.sign, { max: 10 }),
    { defaults: { sign: "SARI-SARI" } });

  bldg("restaurant", "Restaurant", [148, 118], { main: "#f6e7d0", awning: "#c0392b", window: GLASS, door: "#6b3f22" }, (o, c) =>
    rect(-70, -94, 140, 94, c.main) + signBoard(0, -106, 118, 22, o.sign) + rect(-74, -80, 148, 12, c.awning, { sw: 2 }) +
    rect(-62, -60, 40, 30, c.window) + rect(22, -60, 40, 30, c.window) + rect(-16, -58, 32, 58, c.door) +
    path("M-6,-48 V-36 M-9,-48 V-43 M-3,-48 V-43 M-9,-43 Q-6,-40 -3,-43 M6,-48 V-36 M6,-48 Q10,-44 6,-41", { stroke: "#f5e6c8", sw: 1.4 }),
    { defaults: { sign: "RESTAURANT" } });

  bldg("warehouse", "Warehouse", [186, 112], { main: "#b9c2cc", roof: "#7d8794", door: "#8a939e", trim: "#5d6670" }, (o, c) =>
    rect(-88, -80, 176, 80, c.main) + [-66, -44, 44, 66].map((x) => path(`M${x},-80 V0`, { stroke: "#9aa4ae", sw: 1.4 })).join("") +
    `<path d="M-92,-80 Q0,-112 92,-80 Z" fill="${c.roof}" stroke="${INK}" stroke-width="2.4"/>` +
    rect(-36, -60, 72, 60, c.door) + [-50, -40, -30, -20, -10].map((y) => path(`M-36,${y} H36`, { stroke: "#6f7882", sw: 1.3 })).join("") +
    rect(50, -36, 20, 36, c.trim, { sw: 2 }) + (o.sign ? signBoard(0, -70, 96, 14, o.sign) : ""));

  bldg("farm", "Farm (barn, silo and fence)", [176, 144], { main: "#b5473a", roof: "#7a2f27", silo: "#c9ccd2", fence: "#e8dcc4" }, (o, c) =>
    [-86, -76, -66].map((x) => rect(x - 2, -26, 4, 26, c.fence, { sw: 1.4 })).join("") + rect(-88, -20, 34, 4, c.fence, { sw: 1.2 }) + rect(-88, -10, 34, 4, c.fence, { sw: 1.2 }) +
    rect(60, -120, 28, 120, c.silo) + `<path d="M60,-120 Q74,-144 88,-120 Z" fill="${c.roof}" stroke="${INK}" stroke-width="2"/>` +
    poly([[-55, 0], [-55, -70], [-28, -100], [28, -100], [55, -70], [55, 0]], c.main) + path("M-55,-70 H55", { stroke: c.roof, sw: 3 }) +
    rect(-22, -56, 44, 56, "#ffffff", { sw: 2 }) + path("M-22,-56 L22,0 M22,-56 L-22,0", { stroke: c.main, sw: 3 }) +
    rect(-10, -88, 20, 14, "#ffffff", { sw: 1.8 }) + (o.sign ? signBoard(0, -63, 58, 12, o.sign, { max: 9 }) : ""),
    { anchor: [88, 144] });

  bldg("port", "Port (pier, crane and containers)", [212, 164], { water: "#5aa9e6", dock: "#8a6a4b", crane: "#f2b134", box1: "#c0392b", box2: "#2e6db4", box3: "#2f8f5b" }, (o, c) =>
    rect(-106, -14, 212, 14, c.water, { sw: 0, stroke: "none" }) + path("M-100,-8 q6,-4 12,0 t12,0 M-40,-6 q6,-4 12,0 t12,0 M40,-8 q6,-4 12,0 t12,0", { stroke: "#ffffff", sw: 1.6 }) +
    [-90, -50, -10, 30, 70].map((x) => rect(x - 3, -30, 6, 26, c.dock, { sw: 1.4 })).join("") + rect(-100, -34, 200, 10, c.dock) +
    rect(-84, -160, 10, 126, c.crane) + rect(-84, -160, 104, 8, c.crane) + path("M-74,-134 L-44,-152 M-74,-104 L-44,-152", { stroke: "#c48c10", sw: 2 }) +
    path("M8,-152 V-104", { sw: 1.8 }) + rect(-6, -104, 28, 16, c.box2, { sw: 1.8 }) +
    rect(24, -54, 46, 20, c.box1, { sw: 1.8 }) + rect(70, -54, 30, 20, c.box3, { sw: 1.8 }) + rect(36, -74, 46, 20, c.box2, { sw: 1.8 }) +
    (o.sign ? signBoard(56, -128, 84, 18, o.sign) : ""),
    { defaults: { sign: "PORT" } });

  bldg("hotel", "Hotel", [132, 184], { main: "#e9d8b8", trim: "#8b2635", window: "#ffe9a8" }, (o, c) =>
    rect(-58, -166, 116, 166, c.main) + signBoard(0, -174, 96, 18, o.sign) + windows(-48, -150, 4, 5, 16, 14, 8, 10, c.window) +
    rect(-14, -26, 28, 26, GLASS, { sw: 2 }) + poly([[-32, -34], [32, -34], [38, -24], [-38, -24]], c.trim, { sw: 2 }) +
    rect(-35, -24, 4, 24, c.trim, { sw: 1.4 }) + rect(31, -24, 4, 24, c.trim, { sw: 1.4 }),
    { defaults: { sign: "HOTEL" } });

  bldg("clubhouse", "Clubhouse with a golf green", [196, 90], { main: "#f2ead8", roof: "#3f6b4a", window: GLASS, green: "#6cc08b", flag: "#c62828" }, (o, c) =>
    ellipse(84, -3, 26, 5, c.green, { sw: 1.6 }) + path("M90,-3 V-56", { sw: 2 }) + poly([[90, -56], [108, -50], [90, -44]], c.flag, { sw: 1.6 }) +
    rect(-80, -60, 140, 60, c.main) + windows(-72, -48, 5, 1, 18, 16, 10, 0, c.window) + poly([[-88, -58], [-70, -84], [50, -84], [68, -58]], c.roof) +
    [-74, -44, -14, 16, 46].map((x) => rect(x, -58, 4, 58, "#ffffff", { sw: 1.3 })).join("") + signBoard(-10, -71, 96, 14, o.sign, { max: 10 }),
    { anchor: [88, 90], defaults: { sign: "CLUBHOUSE" } });

  bldg("stock-exchange", "Stock exchange (ticker band)", [166, 148], { main: "#4b5d73", window: GLASS }, (o, c) =>
    path("M54,-136 V-148", { sw: 2 }) + rect(-78, -136, 156, 136, c.main) + signBoard(0, -122, 128, 20, o.sign) +
    rect(-78, -104, 156, 24, INK, { sw: 2 }) +
    [[-66, true], [-36, false], [-6, true], [24, true], [54, false]].map(([x, up]) => poly(up ? [[x, -86], [x + 6, -98], [x + 12, -86]] : [[x, -98], [x + 6, -86], [x + 12, -98]], up ? "#3ddc84" : "#ff5252", { sw: 0, stroke: "none" }) +
      path(`M${x + 15},-92 h10`, { stroke: "#cfd8dc", sw: 2 })).join("") +
    rect(-60, -72, 120, 72, c.window) + [-30, 0, 30].map((x) => path(`M${x},-72 V0`, { sw: 1.6 })).join("") + path("M-60,-40 H60", { sw: 1.6 }),
    { defaults: { sign: "STOCK EXCHANGE" } });

  bldg("police-station", "Police station", [156, 132], { main: "#e8eef5", band: "#1f3f77", door: "#2f3e5c", window: GLASS }, (o, c) =>
    `<path d="M-8,-108 V-120 Q0,-128 8,-120 V-108 Z" fill="#e0392b" stroke="${INK}" stroke-width="2"/>` +
    rect(-72, -100, 144, 100, c.main) + rect(-76, -108, 152, 20, c.band) +
    txt(0, -98 + 5, o.sign, { size: CC.art.fit(o.sign, 140, 15, 0.43), font: "head", fill: "#ffffff", maxw: 148 }) +
    windows(-62, -76, 2, 2, 20, 16, 10, 10, c.window) + windows(22, -76, 2, 2, 20, 16, 10, 10, c.window) + rect(-16, -46, 32, 46, c.door) +
    poly([[0, -66], [3, -59], [10, -58], [5, -53], [6, -46], [0, -50], [-6, -46], [-5, -53], [-10, -58], [-3, -59]], "#f2c230", { sw: 1.2 }),
    { defaults: { sign: "POLICE" } });

  bldg("jail", "Jail (barred windows and watchtower)", [184, 164], { main: "#9aa0a8", trim: "#6b7078", bars: INK, gate: "#4b4f56" }, (o, c) =>
    rect(56, -150, 30, 150, c.main) + rect(52, -164, 38, 18, c.trim, { sw: 2 }) + rect(-80, -90, 160, 90, c.main) +
    [-74, -54, -34, -14].map((y, i) => path(`M-80,${y} H80`, { stroke: "#868c94", sw: 1.2 })).join("") +
    [-62, 14].map((x) => rect(x, -72, 30, 22, "#2b2b2b", { sw: 2 }) + [8, 15, 22].map((d) => path(`M${x + d},-72 V-50`, { stroke: "#9aa0a8", sw: 2 })).join("")).join("") +
    rect(-16, -56, 32, 56, c.gate) + [-10, -4, 2, 8].map((x) => path(`M${x},-56 V0`, { stroke: "#9aa0a8", sw: 2 })).join("") +
    (o.sign ? signBoard(-20, -80, 80, 14, o.sign) : ""),
    { anchor: [92, 164], defaults: { sign: "JAIL" } });

  bldg("mall", "Shopping mall", [208, 116], { main: "#f0e6d8", trim: "#c0392b", window: "#ffe9a8" }, (o, c) =>
    rect(-100, -104, 200, 104, c.main) + rect(-104, -114, 208, 12, c.trim, { sw: 2 }) + signBoard(0, -88, 140, 24, o.sign) +
    rect(-34, -58, 68, 58, GLASS) + path("M0,-58 V0 M-34,-30 H34", { sw: 1.6 }) +
    rect(-92, -52, 48, 36, c.window) + rect(44, -52, 48, 36, c.window) + rect(-96, -58, 56, 8, c.trim, { sw: 1.6 }) + rect(40, -58, 56, 8, c.trim, { sw: 1.6 }),
    { defaults: { sign: "MALL" } });

  bldg("gas-station", "Gas station (canopy and pumps)", [196, 112], { main: "#f4f6f8", accent: "#2a9d8f" }, (o, c) =>
    rect(-70, -96, 8, 96, c.main, { sw: 2 }) + rect(62, -96, 8, 96, c.main, { sw: 2 }) + rect(-88, -112, 176, 18, c.main) + rect(-88, -100, 176, 5, c.accent, { sw: 1 }) +
    rect(-32, -46, 22, 46, c.accent) + rect(-28, -40, 14, 9, "#e8f4ff", { sw: 1.4 }) + rect(12, -46, 22, 46, c.accent) + rect(16, -40, 14, 9, "#e8f4ff", { sw: 1.4 }) +
    path("M-10,-30 q8,4 6,14 M34,-30 q8,4 6,14", { sw: 2 }) + path("M84,0 V-70", { sw: 3 }) + signBoard(84, -84, 38, 24, o.sign, { max: 12 }),
    { anchor: [92, 112], defaults: { sign: "GAS" } });

  // ------------------------------------------------------------ batch 3
  CC.register("embassy", {
    category: "buildings", label: "Embassy (gate, flag, crest)", size: [196, 176], anchor: [98, 176],
    points: { top: [0, -124], flag: [76, -172], sign: [0, -100], door: [0, -30], gate: [0, 0], left: [-98, -60], right: [98, -60] },
    options: { sign: "text" }, defaults: { sign: "EMBASSY" },
    colors: { main: "#f2ede3", roof: "#8a6d4b", window: "#bfe3f2", flag: "#c62828", flag2: "#ffffff", fence: "#2f3e5c" },
    notes: "A foreign state's embassy or consulate: diplomatic premises, asylum, immunity. sign: the country or EMBASSY. Recolour flag and flag2 for the sending state.",
    draw(o, c) {
      let g = rect(-80, -122, 160, 92, c.main) + rect(-86, -128, 172, 10, c.roof, { rx: 2, sw: 2 }) + CC.art.signBoard(0, -100, 96, 20, o.sign) +
        CC.art.windows(-66, -80, 4, 1, 18, 18, 18, 0, c.window) + CC.art.windows(42, -80, 1, 1, 18, 18, 0, 0, c.window) + rect(-14, -60, 28, 30, "#6b4f35", { rx: 2, sw: 2 }) +
        circle(0, -70, 6, "#d4a017", { sw: 1.4 }) + path("M76,-128 V-176", { sw: 2.5 }) + poly([[76, -176], [98, -170], [76, -164]], c.flag, { sw: 1.6 }) +
        poly([[76, -164], [98, -158], [76, -152]], c.flag2, { sw: 1.6 });
      for (let x = -94; x <= 94; x += 9) if (Math.abs(x) > 22) g += path(`M${x},-30 V0`, { stroke: c.fence, sw: 2.6 });
      return g + path("M-96,-28 H-22 M22,-28 H96", { stroke: c.fence, sw: 3.2 }) + rect(-22, -4, 44, 4, "#c9ccd2", { sw: 1.4 });
    },
  });
})(CC);

if (typeof module !== "undefined") module.exports = CC;
