/* Scenery and backdrops. Anchor = top-left corner. Put scenery first in a panel's
   items so everything else is drawn on top of it. Backdrops take width and height
   (usually the panel's own) and give a "floor" point where feet go. */
var CC = (typeof window !== "undefined" ? window : globalThis).CC ||
  ((typeof window !== "undefined" ? window : globalThis).CC = {});

(function (CC) {
  const { rect, path, poly, circle, ellipse } = CC.svg;
  const INK = CC.INK;
  const none = { sw: 0, stroke: "none" };

  CC.register("ground", {
    category: "scenery", label: "Ground strip", size: [800, 40], anchor: [0, 0],
    sizeFor: (o) => [o.width, o.height], anchorFor: () => [0, 0], pointsFor: () => ({ top_left: [0, 0] }),
    options: { width: "number", height: "number" }, defaults: { width: 800, height: 40 },
    colors: { main: "#efe8d6", line: INK },
    notes: "Place at x=0 with y = where feet stand; width = panel width; height = panel height minus y.",
    draw: (o, c) => rect(0, 0, o.width, o.height, c.main, none) + path(`M0,0 H${o.width}`, { stroke: c.line, sw: 2 }),
  });

  // backdrop(name, label, colors, floorFrom(w,h), draw(w,h,o,c), notes)
  function backdrop(name, label, colors, floor, draw, notes = "", extraPoints = () => ({})) {
    CC.register(name, {
      category: "scenery", label, size: [800, 300], anchor: [0, 0],
      sizeFor: (o) => [o.width, o.height], anchorFor: () => [0, 0],
      pointsFor: (o) => Object.assign({ floor: [o.width / 2, floor(o.width, o.height)] }, extraPoints(o.width, o.height)),
      options: { width: "number", height: "number" }, defaults: { width: 800, height: 300 },
      colors,
      notes: `Fills a whole panel: x=0, y=0, width and height = the panel's. Feet go at the floor point (y = ${floor(800, 300)} when the panel is 300 tall). ${notes}`.trim(),
      draw: (o, c) => `<g>${draw(o.width, o.height, o, c)}</g>` + rect(0, 0, o.width, o.height, "none", { sw: 0, stroke: "none" }),
    });
  }
  const clouds = (pts) => pts.map(([x, y, s]) => ellipse(x, y, 22 * s, 9 * s, "#ffffff", { sw: 1.4 }) + ellipse(x + 14 * s, y - 6 * s, 16 * s, 9 * s, "#ffffff", { sw: 1.4 })).join("");

  backdrop("courtroom", "Courtroom (judge's bench, seal, witness stand)", { wall: "#d9c3a0", panel: "#c4a77a", wood: "#8b5a2b", floor: "#a9825a", seal: "#d4a017" },
    (w, h) => h - 36,
    (w, h, o, c) => {
      const f = h - 36, bx = w / 2;
      let g = rect(0, 0, w, h, c.wall, none) + rect(0, f - 70, w, 70, c.panel, none) + path(`M0,${f - 70} H${w}`, { stroke: "#9c7f54", sw: 2 });
      for (let x = 40; x + 50 <= w; x += 80) g += rect(x, f - 60, 50, 50, "none", { stroke: "#9c7f54", sw: 1.5 });
      g += circle(bx, f - 150, 24, c.seal, { sw: 2 }) + path(`M${bx - 10},${f - 150} H${bx + 10} M${bx},${f - 160} V${f - 140}`, { sw: 1.6 });
      if (o.bench) g += rect(bx - 120, f - 92, 240, 92, c.wood) + rect(bx - 128, f - 100, 256, 10, "#a0703f", { sw: 2 });
      g += rect(w * 0.15 - 34, f - 56, 68, 56, c.wood) + rect(w * 0.15 - 38, f - 62, 76, 8, "#a0703f", { sw: 2 });
      return g + rect(0, f, w, h - f, c.floor, none) + path(`M0,${f} H${w}`, { sw: 2 });
    },
    "Set bench to false and add a judge-bench object after the judge to seat a judge behind the bench.",
    (w, h) => ({ bench: [w / 2, h - 36 - 100], witness: [w * 0.15, h - 36 - 62], seal: [w / 2, h - 186] }));
  CC.get("courtroom").options.bench = [true, false];
  CC.get("courtroom").defaults.bench = true;

  backdrop("office-room", "Office (window, clock, cabinet)", { wall: "#e8eef3", floor: "#b8c2cc", window: "#bfe3f2", cabinet: "#8a939e" },
    (w, h) => h - 30,
    (w, h, o, c) => {
      const f = h - 30, wx = w * 0.55, ww = w * 0.28;
      return rect(0, 0, w, h, c.wall, none) + rect(wx, 30, ww, h * 0.42, c.window, { sw: 3 }) +
        [0.1, 0.3, 0.55, 0.75].map((k, i) => rect(wx + ww * k, 30 + h * 0.42 - 30 - i * 8, ww * 0.12, 30 + i * 8, "#8fa7bf", { sw: 0, stroke: "none" })).join("") +
        path(`M${wx + ww / 2},30 V${30 + h * 0.42} M${wx},${30 + h * 0.21} H${wx + ww}`, { sw: 2 }) +
        circle(w * 0.14, 60, 20, "#ffffff", { sw: 2 }) + path(`M${w * 0.14},60 V48 M${w * 0.14},60 L${w * 0.14 + 9},64`, { sw: 1.8 }) +
        rect(w * 0.88, f - 110, 60, 110, c.cabinet) + path(`M${w * 0.88},${f - 73} h60 M${w * 0.88},${f - 37} h60`, { sw: 1.6 }) +
        rect(0, f, w, h - f, c.floor, none) + path(`M0,${f} H${w}`, { sw: 2 });
    });

  backdrop("home-room", "Living room (window, sofa, picture)", { wall: "#f3e3c3", floor: "#b98458", sofa: "#c0392b", window: "#bfe3f2", curtain: "#6a8caf" },
    (w, h) => h - 30,
    (w, h, o, c) => {
      const f = h - 30, sx = w * 0.55;
      return rect(0, 0, w, h, c.wall, none) + rect(w * 0.12, 34, w * 0.2, h * 0.4, c.window, { sw: 3 }) +
        rect(w * 0.1, 30, w * 0.05, h * 0.46, c.curtain, { sw: 1.6 }) + rect(w * 0.29, 30, w * 0.05, h * 0.46, c.curtain, { sw: 1.6 }) +
        rect(w * 0.6, 44, 70, 50, "#ffffff", { sw: 3 }) + path(`M${w * 0.6 + 8},86 l18,-22 l14,14 l12,-10 l10,18`, { stroke: "#2f8f5b", sw: 2 }) +
        rect(sx, f - 64, w * 0.3, 36, c.sofa, { rx: 8 }) + rect(sx - 10, f - 46, w * 0.3 + 20, 34, c.sofa, { rx: 8 }) + rect(sx, f - 12, 8, 12, INK, { sw: 0 }) + rect(sx + w * 0.3 - 8, f - 12, 8, 12, INK, { sw: 0 }) +
        rect(0, f, w, h - f, c.floor, none) + path(`M0,${f} H${w}`, { sw: 2 }) + ellipse(w * 0.45, f + 14, w * 0.18, 8, "#e9c46a", { sw: 1.4 });
    });

  backdrop("classroom", "Classroom (blackboard and clock)", { wall: "#e7f0e0", floor: "#c4a77a", board: "#2f4f3a" },
    (w, h) => h - 30,
    (w, h, o, c) => {
      const f = h - 30;
      return rect(0, 0, w, h, c.wall, none) + rect(w * 0.2, 30, w * 0.6, h * 0.42, c.board, { sw: 4, stroke: "#8b5a2b" }) +
        path(`M${w * 0.25},${60} h${w * 0.2} M${w * 0.25},${84} h${w * 0.3} M${w * 0.25},${108} h${w * 0.14}`, { stroke: "#e8f0e8", sw: 2.5 }) +
        rect(w * 0.2, 30 + h * 0.42, w * 0.6, 6, "#8b5a2b", { sw: 1.6 }) + circle(w * 0.9, 56, 20, "#ffffff", { sw: 2 }) +
        path(`M${w * 0.9},56 V44 M${w * 0.9},56 L${w * 0.9 + 9},60`, { sw: 1.8 }) + rect(0, f, w, h - f, c.floor, none) + path(`M0,${f} H${w}`, { sw: 2 });
    });

  backdrop("hospital-room", "Hospital room (window, IV stand, curtain)", { wall: "#dff0ea", floor: "#c9d6d3", window: "#bfe3f2", curtain: "#9ec9e0" },
    (w, h) => h - 30,
    (w, h, o, c) => {
      const f = h - 30, iv = w * 0.78;
      return rect(0, 0, w, h, c.wall, none) + rect(w * 0.08, 36, w * 0.22, h * 0.38, c.window, { sw: 3 }) +
        path(`M${w * 0.4},18 H${w * 0.98}`, { sw: 3 }) + rect(w * 0.9, 18, w * 0.08, f - 18, c.curtain, { sw: 1.6 }) +
        path(`M${iv},${f} V${f - 150} M${iv - 14},${f} h28 M${iv},${f - 150} h14`, { sw: 2.5 }) + rect(iv + 8, f - 150, 14, 20, "#e8f4ff", { rx: 3, sw: 1.6 }) +
        rect(0, f, w, h - f, c.floor, none) + path(`M0,${f} H${w}`, { sw: 2 });
    });

  backdrop("street", "Street (sidewalk, road, lamp posts)", { sky: "#cfe8f7", walk: "#c9c3b5", road: "#5a5f66", lamp: "#4b4f56" },
    (w, h) => h - 46,
    (w, h, o, c) => {
      let g = rect(0, 0, w, h - 70, c.sky, none) + rect(0, h - 70, w, 24, c.walk, none) + rect(0, h - 46, w, 46, c.road, none) + path(`M0,${h - 70} H${w} M0,${h - 46} H${w}`, { sw: 2 });
      for (let x = 20; x < w; x += 60) g += rect(x, h - 25, 30, 4, "#f5f5f5", none);
      for (let x = 120; x < w; x += 260) g += path(`M${x},${h - 70} V${h - 170} q0,-12 16,-12`, { stroke: c.lamp, sw: 4 }) + ellipse(x + 20, h - 180, 9, 5, "#ffe9a8", { sw: 1.6 });
      return g;
    }, "People walk on the sidewalk (the floor point); cars sit on the road point.",
    (w, h) => ({ road: [w / 2, h - 8] }));

  backdrop("sea", "Sea and sky (horizon, waves)", { sky: "#cfe8f7", sea: "#5aa9e6", foam: "#ffffff" },
    (w, h) => h * 0.62,
    (w, h, o, c) => {
      let g = rect(0, 0, w, h * 0.55, c.sky, none) + rect(0, h * 0.55, w, h * 0.45, c.sea, none) + path(`M0,${h * 0.55} H${w}`, { sw: 2 }) + clouds([[w * 0.2, 40, 1], [w * 0.7, 60, 0.8]]);
      for (let y = h * 0.65; y < h; y += 28) for (let x = (y * 3) % 60; x + 32 <= w; x += 90) g += path(`M${x},${y} q8,-6 16,0 t16,0`, { stroke: c.foam, sw: 2 });
      return g;
    }, "Boats and ships sit on the water point; the floor point is the waterline.",
    (w, h) => ({ horizon: [w / 2, h * 0.55], water: [w / 2, h * 0.72] }));

  backdrop("rice-field", "Rice field (paddies, far mountains)", { sky: "#cfe8f7", hills: "#7fa88c", rice: "#8cc63f", rows: "#5f9a2c", dike: "#a7895c" },
    (w, h) => h - 30,
    (w, h, o, c) => {
      const t = h * 0.45;
      let g = rect(0, 0, w, t, c.sky, none) + poly([[0, t], [w * 0.15, t - 50], [w * 0.32, t - 10], [w * 0.5, t - 60], [w * 0.7, t - 5], [w * 0.85, t - 45], [w, t]], c.hills, { sw: 2 }) +
        rect(0, t, w, h - t, c.rice, none) + path(`M0,${t} H${w}`, { sw: 2 });
      for (let y = t + 14; y < h - 30; y += 16) g += path(`M0,${y} H${w}`, { stroke: c.rows, sw: 2, dash: "6 5" });
      return g + rect(0, h - 30, w, 30, c.dike, none) + path(`M0,${h - 30} H${w}`, { sw: 2 });
    });

  backdrop("mountains", "Mountains (layered peaks, grass)", { sky: "#cfe8f7", far: "#9bb5c9", near: "#5e8c6a", grass: "#8cc63f" },
    (w, h) => h - 30,
    (w, h, o, c) => rect(0, 0, w, h, c.sky, none) + clouds([[w * 0.8, 36, 0.9]]) +
      poly([[0, h - 60], [w * 0.2, h * 0.25], [w * 0.38, h - 90], [w * 0.6, h * 0.15], [w * 0.82, h - 100], [w, h * 0.35], [w, h - 30], [0, h - 30]], c.far, { sw: 2 }) +
      poly([[0, h - 40], [w * 0.12, h * 0.5], [w * 0.3, h - 50], [w * 0.5, h * 0.45], [w * 0.72, h - 40], [w * 0.9, h * 0.55], [w, h - 50], [w, h - 30], [0, h - 30]], c.near, { sw: 2 }) +
      rect(0, h - 30, w, 30, c.grass, none) + path(`M0,${h - 30} H${w}`, { sw: 2 }));

  backdrop("skyline", "City skyline", { sky: "#cfe8f7", city: "#8fa7bf", window: "#ffe9a8", ground: "#c9c3b5" },
    (w, h) => h - 30,
    (w, h, o, c) => {
      let g = rect(0, 0, w, h, c.sky, none), x = 0, i = 0;
      while (x < w) {
        const bw = Math.min(50 + ((i * 37) % 40), w - x), bh = 80 + ((i * 53) % 110);
        if (bw < 12) break;
        g += rect(x, h - 30 - bh, bw, bh, c.city, { sw: 2 });
        for (let wy = h - 30 - bh + 12; wy < h - 44; wy += 18) for (let wx = x + 8; wx < x + bw - 10; wx += 14) if ((wx + wy + i) % 3) g += rect(wx, wy, 6, 8, c.window, { sw: 0, stroke: "none" });
        x += bw + 6; i++;
      }
      return g + rect(0, h - 30, w, 30, c.ground, none) + path(`M0,${h - 30} H${w}`, { sw: 2 });
    });

  backdrop("sky", "Open sky (sun and clouds)", { sky: "#cfe8f7", sun: "#f5c518" },
    (w, h) => h,
    (w, h, o, c) => rect(0, 0, w, h, c.sky, none) + circle(w * 0.85, 50, 26, c.sun, { sw: 2 }) + clouds([[w * 0.15, 50, 1], [w * 0.45, 90, 1.2], [w * 0.7, 140, 0.8]]),
    "For planes, birds or anything in the air.", (w, h) => ({ sun: [w * 0.85, 50] }));

  // ------------------------------------------------------------ batch 3: halls of the international community, islands
  const unEmblem = (x, y, r, col) => circle(x, y, r, col, { sw: 2 }) + circle(x, y, r * 0.6, "none", { stroke: "#ffffff", sw: 1.5 }) +
    path(`M${x - r * 0.6},${y} H${x + r * 0.6} M${x},${y - r * 0.6} V${y + r * 0.6}`, { stroke: "#ffffff", sw: 1.2 }) +
    path(`M${x - r * 1.25},${y + r * 0.2} Q${x - r * 1.2},${y + r} ${x},${y + r * 1.2} Q${x + r * 1.2},${y + r} ${x + r * 1.25},${y + r * 0.2}`, { stroke: "#7fa88c", sw: 3 });
  backdrop("assembly-hall", "Assembly hall (UN General Assembly, Security Council, a conference)",
    { wall: "#c9d6e6", floor: "#8aa0b8", desk: "#e8e1cf", emblem: "#4a90c8" },
    (w, h) => h - 30,
    (w, h, o, c) => {
      const f = h - 30, cx = w / 2;
      let g = rect(0, 0, w, h, c.wall, none) + rect(cx - 70, 16, 140, f - 120, "#b5c5d9", { sw: 2 }) + unEmblem(cx, 56, 22, c.emblem) +
        rect(0, f, w, h - f, c.floor, none) + path(`M0,${f} H${w}`, { sw: 2 });
      if (o.layout === "council") {
        g += `<path d="M${cx - 150},${f - 90} V${f - 30} Q${cx - 150},${f + 10} ${cx - 100},${f + 10} H${cx + 100} Q${cx + 150},${f + 10} ${cx + 150},${f - 30} V${f - 90}" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>` +
          `<path d="M${cx - 150},${f - 90} V${f - 30} Q${cx - 150},${f + 10} ${cx - 100},${f + 10} H${cx + 100} Q${cx + 150},${f + 10} ${cx + 150},${f - 30} V${f - 90}" fill="none" stroke="${c.desk}" stroke-width="11" stroke-linecap="round"/>`;
        for (let i = 0; i < 7; i++) g += circle(cx - 120 + i * 40, f - 12, 6, "#2f6fae", { sw: 1.4 });
      } else {
        for (let row = 0; row < 3; row++) {
          const y = f - 18 - row * 26, half = 0.16 + row * 0.09;
          for (let i = 0; i < 9 + row * 2; i++) {
            const t = i / (8 + row * 2), x = w * (0.5 - half - 0.1) + t * w * (2 * half + 0.2);
            g += rect(x - 12, y - 8, 24, 10, c.desk, { rx: 2, sw: 1.4 });
          }
        }
      }
      return g;
    },
    "layout: assembly (rows of desks) or council (a horseshoe table, for the Security Council). For a speech, put a person at the podium point and the podium drawing after them at the same point, so they stand behind it; delegates can be people or a crowd in front.",
    (w, h) => ({ podium: [w / 2, h - 30 - 84], emblem: [w / 2, 56] }));
  CC.get("assembly-hall").options.layout = ["assembly", "council"];
  CC.get("assembly-hall").defaults.layout = "assembly";

  const TRIBUNAL_SKIN = ["#eabf96", "#c18656", "#f6d7b8", "#9b6640", "#d9a273", "#6e4529"];
  backdrop("tribunal-hall", "International court or tribunal (a bench of robed judges)",
    { wall: "#d8cfc0", panel: "#b89b76", bench: "#7a4b2a", robe: "#1d1d22", emblem: "#d4a017" },
    (w, h) => h - 26,
    (w, h, o, c) => {
      const f = h - 26, n = Math.max(3, Math.min(21, Math.round(CC.num(o.judges, 15)))), bw = w * 0.86, bx = (w - bw) / 2, top = f - 86;
      let g = rect(0, 0, w, h, c.wall, none) + rect(0, 30, w, top - 30, c.panel, none) + circle(w / 2, 56, 18, c.emblem, { sw: 2 }) +
        path(`M${w / 2 - 9},56 H${w / 2 + 9} M${w / 2},47 V65`, { sw: 1.6 });
      for (let i = 0; i < n; i++) {
        const x = bx + ((i + 0.5) * bw) / n, s = Math.min(1, (bw / n) / 34);
        g += `<g data-judge="${i + 1}">` + rect(x - 12 * s, top - 40 * s, 24 * s, 40 * s, "#5a3a22", { rx: 4, sw: 1.4 }) +
          `<path d="M${x - 13 * s},${top} Q${x - 13 * s},${top - 22 * s} ${x},${top - 22 * s} Q${x + 13 * s},${top - 22 * s} ${x + 13 * s},${top} Z" fill="${c.robe}" stroke="${INK}" stroke-width="1.6"/>` +
          poly([[x - 4 * s, top - 22 * s], [x + 4 * s, top - 22 * s], [x, top - 15 * s]], "#ffffff", { sw: 1 }) +
          circle(x, top - 30 * s, 8 * s, TRIBUNAL_SKIN[i % TRIBUNAL_SKIN.length], { sw: 1.6 }) + "</g>";
      }
      return g + rect(bx - 6, top, bw + 12, f - top, c.bench, { rx: 3 }) + rect(bx - 12, top - 6, bw + 24, 10, "#a0703f", { rx: 2, sw: 2 }) +
        circle(w / 2, top + 40, 14, c.emblem, { sw: 2 }) + rect(0, f, w, h - f, "#a9825a", none) + path(`M0,${f} H${w}`, { sw: 2 });
    },
    "judges: how many sit on the bench (3 to 21, default 15). The ICJ, ITLOS, an arbitral tribunal, any international court. Parties and their agents stand at the floor point in front.",
    (w, h) => ({ bench: [w / 2, h - 26 - 86], emblem: [w / 2, 56] }));
  CC.get("tribunal-hall").options.judges = "number";
  CC.get("tribunal-hall").defaults.judges = 15;

  CC.register("island", {
    category: "scenery", label: "Island, rock, reef or atoll (sits on the water)", size: [150, 90], anchor: [75, 76],
    points: { top: [0, -76], center: [0, -10], water: [0, 0] },
    options: { kind: ["island", "rock", "reef", "atoll"], design: ["natural", "artificial", "low-tide", "rising"], high_text: "text", low_text: "text" },
    defaults: { kind: "island", design: "natural", high_text: "HIGH TIDE", low_text: "LOW TIDE" },
    colors: { sand: "#f2d49b", grass: "#7fb069", rock: "#9aa0a8", water: "#9fd0ee", reef: "#e8836b" },
    notes: "Anchor is the waterline; put it on a sea backdrop's water point or a maritime-zones zone point. kind: island (sand and a palm tree), rock (bare rock above water), reef (mostly under water), atoll (a ring of sand around a lagoon). design (replaces the kind): artificial (a platform built on a reef, with buildings and a crane), low-tide (a low-tide elevation: dry at the LOW TIDE line, covered at the HIGH TIDE line; use size 1.2 or more) or rising (the sea swallowing an inhabited island). For territory, maritime features and features in dispute.",
    draw(o, c) {
      const ring = ellipse(0, 2, 72, 11, c.water, { sw: 1.6 });
      switch (o.design !== "natural" ? o.design : o.kind) {
        case "artificial": return ring + `<g data-artificial="1">` + ellipse(0, 4, 68, 8, c.reef, { sw: 1.4 }) +
          poly([[-64, 4], [-56, -16], [56, -16], [64, 4]], "#c9ccd2", { sw: 2.4 }) + path("M-48,-6 H46", { stroke: "#5a5f66", sw: 5 }) + path("M-44,-6 H42", { stroke: "#ffffff", sw: 1.4, dash: "6 5" }) +
          rect(-48, -40, 34, 24, "#f2f2f2", { sw: 2 }) + [-43, -33, -23].map((x) => rect(x, -34, 6, 7, "#5aa9e6", { sw: 1 })).join("") +
          path("M-2,-16 V-34", { sw: 3 }) + `<path d="M-14,-34 A12,12 0 0 1 10,-34 Z" fill="#ffffff" stroke="${INK}" stroke-width="2"/>` +
          path("M34,-16 V-70 M34,-70 H4 M34,-70 H46 M34,-60 L22,-70", { stroke: "#e0a800", sw: 4 }) + path("M10,-70 V-54", { sw: 1.6 }) + rect(5, -54, 10, 7, "#8b5a2b", { sw: 1.4 }) + "</g>";
        case "low-tide": return `<g data-low-tide="1">` + rect(-72, -48, 144, 60, "#cfe8f7", { sw: 0, stroke: "none" }) + rect(-72, -15, 144, 27, c.water, { sw: 0, stroke: "none" }) +
          poly([[-58, 12], [-36, -14], [-20, -36], [-6, -30], [8, -34], [24, -12], [42, 12]], c.rock, { sw: 2.2 }) +
          `<rect x="-58" y="-15" width="100" height="27" fill="${c.water}" fill-opacity="0.45"/>` +
          path("M-72,-48 H72", { stroke: "#1f5f99", sw: 2.4, dash: "7 4" }) + path("M-72,-15 H-35 M25,-15 H72", { stroke: "#1f5f99", sw: 2.4 }) +
          CC.svg.txt(0, -54, o.high_text, { size: 12, font: "head", fill: "#1f5f99", maxw: 140 }) + CC.svg.txt(51, -20, o.low_text, { size: 11, font: "head", fill: "#1f5f99", maxw: 48 }) + "</g>";
        case "rising": return `<g data-rising="1">` + ellipse(0, -2, 56, 10, c.sand, { sw: 2.2 }) +
          rect(-34, -34, 30, 28, "#f3e3c3", { sw: 2 }) + poly([[-40, -34], [-19, -54], [2, -34]], "#c0622b", { sw: 2 }) + rect(-26, -28, 9, 10, "#5aa9e6", { sw: 1.4 }) +
          path("M24,-4 Q20,-38 30,-60", { stroke: "#6b4f35", sw: 4 }) +
          [[-22, -6], [-8, -14], [8, -14], [22, -4]].map(([dx, dy]) => `<path d="M30,-60 q${dx / 2},${dy - 2} ${dx},${dy + 4}" fill="none" stroke="${c.grass}" stroke-width="5" stroke-linecap="round"/>`).join("") +
          `<path d="M-72,-18 q9,-6 18,0 t18,0 t18,0 t18,0 t18,0 t18,0 t18,0 t18,0 V12 H-72 Z" fill="${c.water}" fill-opacity="0.82" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
          [-58, 58].map((x) => path(`M${x},-20 V-46 M${x - 8},-37 L${x},-46 L${x + 8},-37`, { stroke: "#c62828", sw: 4 })).join("") + "</g>";
        case "rock": return ring + poly([[-40, 0], [-30, -26], [-12, -36], [4, -30], [20, -44], [34, -22], [44, 0]], c.rock, { sw: 2.2 }) +
          path("M-20,-20 l8,-6 M14,-28 l6,8", { stroke: "#6b7078", sw: 1.6 });
        case "reef": return ring + ellipse(0, 0, 58, 9, "#6fb5d9", { sw: 1.4 }) +
          [[-36, -2], [-14, -4], [8, -2], [30, -3]].map(([x, y]) => path(`M${x},${y} q-4,-9 0,-14 M${x},${y} q5,-8 2,-12`, { stroke: c.reef, sw: 3 })).join("") +
          path("M-60,6 q6,-4 12,0 t12,0 M20,7 q6,-4 12,0 t12,0", { stroke: "#ffffff", sw: 1.6 });
        case "atoll": return ring + ellipse(0, -4, 64, 14, c.sand, { sw: 2.2 }) + ellipse(0, -4, 44, 8, c.water, { sw: 1.6 }) +
          path("M-50,-10 q-2,-18 4,-26 M48,-10 q2,-16 -4,-24", { stroke: "#6b4f35", sw: 3 }) + ellipse(-48, -38, 9, 4, c.grass, { sw: 1.4 }) + ellipse(42, -36, 9, 4, c.grass, { sw: 1.4 });
        default: return ring + ellipse(0, -4, 58, 14, c.sand, { sw: 2.2 }) + ellipse(-10, -9, 30, 6, c.grass, { sw: 0, stroke: "none" }) +
          path("M14,-8 Q10,-36 20,-60", { stroke: "#6b4f35", sw: 4 }) +
          [[-22, -6], [-8, -14], [8, -14], [22, -4]].map(([dx, dy]) => `<path d="M20,-60 q${dx / 2},${dy - 6} ${dx},${dy}" fill="none" stroke="${c.grass}" stroke-width="5" stroke-linecap="round"/>`).join("");
      }
    },
  });

  // ------------------------------------------------------------ batch 4: property, meetings, prison
  const LOT = { fl: [-110, 0], fr: [100, 0], br: [124, -58], bl: [-86, -58] };
  const lerp = (a, b, t = 0.5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const centroid = (pts) => pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length], [0, 0]).map(CC.r2);
  CC.register("land-lot", {
    category: "scenery", label: "Land lot (a parcel with a fence, boundary markers and a sign)", size: [258, 106], anchor: [126, 102],
    points: { front_left: LOT.fl, front_right: LOT.fr, back_left: LOT.bl, back_right: LOT.br, center: centroid([LOT.fl, LOT.fr, LOT.br, LOT.bl]),
      half_left: centroid([LOT.fl, lerp(LOT.fl, LOT.fr), lerp(LOT.bl, LOT.br), LOT.bl]), half_right: centroid([lerp(LOT.fl, LOT.fr), LOT.fr, LOT.br, lerp(LOT.bl, LOT.br)]),
      sign: [-60, -78], top: [7, -96] },
    options: { fence: ["full", "partial", "none"], markers: [true, false], split: [false, true], sign: "text" },
    defaults: { fence: "full", markers: true, split: false, sign: "" },
    colors: { grass: "#a8d08d", half: "#cfe3a8", fence: "#8b5a2b", marker: "#c9ccd2" },
    notes: "A parcel of land seen from the front: ownership, a sale, a mortgage, a title, a boundary or easement dispute. fence: full (back and sides), partial (back only) or none. markers: boundary monuments at the four corners. split: true draws a dashed line across the middle (partition, co-ownership, encroachment, a sold portion); the two halves are points half_left and half_right. sign writes the lot's name on a board (e.g. Lot 15-C). Stand people, houses or a for-sale sign on its points.",
    draw(o, c) {
      const { fl, fr, br, bl } = LOT, P = (pts, fill, opt) => poly(pts, fill, opt);
      let g = P([fl, fr, br, bl], c.grass, { sw: 2.4 });
      if (o.split) g += P([lerp(fl, fr), fr, br, lerp(bl, br)], c.half, { sw: 0, stroke: "none" }) + P([fl, fr, br, bl], "none", { sw: 2.4 }) +
        `<g data-split="1">${path(`M${lerp(fl, fr).join(",")} L${lerp(bl, br).join(",")}`, { stroke: "#c62828", sw: 2.6, dash: "7 5" })}</g>`;
      const post = ([x, y]) => rect(x - 2.5, y - 26, 5, 26, c.fence, { sw: 1.4 });
      const rail = (a, b, h) => path(`M${a[0]},${a[1] - h} L${b[0]},${b[1] - h}`, { stroke: c.fence, sw: 3 });
      const along = (a, b, n) => { let s = rail(a, b, 20) + rail(a, b, 10); for (let i = 0; i <= n; i++) s += post(lerp(a, b, i / n)); return s; };
      if (o.fence !== "none") g += along(bl, br, 5);
      if (o.fence === "full") g += along(bl, fl, 2) + along(br, fr, 2);  // the sides run back steeply: few posts
      if (o.markers) for (const [x, y] of [fl, fr, br, bl]) g += rect(x - 4, y - 9, 8, 10, c.marker, { rx: 1, sw: 1.6 });
      if (o.sign) g += path("M-60,-68 V-40", { stroke: c.fence, sw: 3 }) + CC.art.signBoard(-60, -78, 72, 20, o.sign);
      return g;
    },
  });

  const BOARD_SKIN = ["#eabf96", "#c18656", "#f6d7b8", "#9b6640", "#d9a273", "#6e4529"];
  const BOARD_SUIT = ["#2f3e5c", "#30343f", "#5a3a22", "#3b5f8a", "#4b3a5c"];
  backdrop("boardroom", "Boardroom (a board meeting around a long table)",
    { wall: "#e6e1d6", floor: "#9c8466", table: "#7a4b2a", chair: "#2f3e5c", screen: "#ffffff" },
    (w, h) => h - 30,
    (w, h, o, c) => {
      const f = h - 30, n = Math.max(3, Math.min(12, Math.round(CC.num(o.directors, 7)))), tl = w * 0.1, tr = w * 0.78, ty = f - 70;
      let g = rect(0, 0, w, h, c.wall, none) + rect(w * 0.34, 22, w * 0.3, Math.max(40, ty - 120), c.screen, { sw: 2.4 });
      for (let i = 0; i < n; i++) {
        const x = tl + 28 + (i * (tr - tl - 56)) / (n - 1);
        g += `<g data-director="${i + 1}">` + rect(x - 15, ty - 58, 30, 58, c.chair, { rx: 5, sw: 1.6 }) +
          `<path d="M${x - 15},${ty} Q${x - 15},${ty - 26} ${x},${ty - 26} Q${x + 15},${ty - 26} ${x + 15},${ty} Z" fill="${BOARD_SUIT[i % BOARD_SUIT.length]}" stroke="${INK}" stroke-width="1.6"/>` +
          poly([[x - 4, ty - 26], [x + 4, ty - 26], [x, ty - 18]], "#ffffff", { sw: 1 }) + circle(x, ty - 36, 10, BOARD_SKIN[i % BOARD_SKIN.length], { sw: 1.6 }) + "</g>";
      }
      g += rect(tl - 20, ty, tr - tl + 40, 14, "#a0703f", { rx: 3, sw: 2 }) + rect(tl - 10, ty + 14, tr - tl + 20, f - ty - 14, c.table, { sw: 2 });
      g += rect(tr + 44, f - 92, 30, 52, c.chair, { rx: 5, sw: 1.6 }) + rect(tr + 40, f - 44, 38, 10, c.chair, { rx: 3, sw: 1.6 }) + path(`M${tr + 46},${f - 34} V${f} M${tr + 72},${f - 34} V${f}`, { sw: 3 });
      return g + rect(0, f, w, h - f, c.floor, none) + path(`M0,${f} H${w}`, { sw: 2 });
    },
    "directors: how many sit at the table (3 to 12, default 7). A board meeting, a stockholders' meeting, a vote. The chairperson or a speaker stands at the head point at the right end of the table. The screen is blank: put a bars or pie chart there (its top-left at the screen point).",
    (w, h) => ({ head: [w * 0.78 + 58, h - 30], table: [w * 0.44, h - 30 - 70], screen: [w * 0.49, 22] }));
  CC.get("boardroom").options.directors = "number";
  CC.get("boardroom").defaults.directors = 7;

  backdrop("prison-cell", "Prison cell (inside: wall, cot, small barred window)",
    { wall: "#a7adb5", floor: "#7d838c", cot: "#6b7078", sheet: "#e8e1cf" },
    (w, h) => h - 30,
    (w, h, o, c) => {
      const f = h - 30;
      let g = rect(0, 0, w, h, c.wall, none);
      for (let y = 20; y < f; y += 26) for (let x = (y / 26) % 2 ? -30 : 0; x < w; x += 60) { const x0 = Math.max(0, x), x1 = Math.min(w, x + 60); g += rect(x0, y, x1 - x0, Math.min(26, f - y), "none", { stroke: "#8d939b", sw: 1.4 }); }
      g += rect(w * 0.62, 30, 70, 50, "#2f3e5c", { sw: 2.4 }) + [1, 2, 3].map((i) => path(`M${w * 0.62 + i * 17.5},30 V80`, { stroke: "#9aa0a8", sw: 4 })).join("");
      g += rect(w * 0.06, f - 44, w * 0.3, 12, c.sheet, { rx: 3, sw: 2 }) + rect(w * 0.06, f - 34, w * 0.3, 8, c.cot, { sw: 2 }) +
        path(`M${w * 0.07},${f - 26} V${f} M${w * 0.35},${f - 26} V${f}`, { sw: 3 });
      return g + rect(0, f, w, h - f, c.floor, none) + path(`M0,${f} H${w}`, { sw: 2 });
    },
    "Inside a cell: detention, imprisonment, habeas corpus, a detainee. For the bars in front of the prisoner, add cell-bars after them.",
    (w, h) => ({ cot: [w * 0.21, h - 30 - 44], window: [w * 0.62 + 35, 80] }));

  // ------------------------------------------------------------ nature: forest, logs, farmland, river, empty land
  const ink = (d, fill, sw = 2) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const stump = (x, y, s, c) => `<g data-stump="1">` + ink(`M${x - 14 * s},${y} Q${x - 9 * s},${y - 4 * s} ${x - 10 * s},${y - 20 * s} H${x + 10 * s} Q${x + 9 * s},${y - 4 * s} ${x + 14 * s},${y} Z`, c.trunk) +
    ellipse(x, y - 20 * s, 10 * s, 4 * s, c.wood, { sw: 1.8 }) + ellipse(x, y - 20 * s, 5 * s, 2 * s, "none", { stroke: c.trunk, sw: 1.2 }) + "</g>";
  // a log lying down, its sawn end toward the right
  const lyingLog = (x, y, len, r, c) => rect(x, y - r * 2, len, r * 2, c.trunk, { rx: r * 0.7, sw: 2 }) + ellipse(x + len - r * 0.6, y - r, r * 0.7, r, c.wood, { sw: 1.8 }) +
    ellipse(x + len - r * 0.6, y - r, r * 0.3, r * 0.45, "none", { stroke: c.trunk, sw: 1.2 });
  const tree = (x, y, h, r, leaf, c) => rect(x - r * 0.18, y - h, r * 0.36, h, c.trunk, { sw: 1.6 }) +
    ink(`M${x - r},${y - h} q${-r * 0.35},${-r * 0.7} ${r * 0.45},${-r * 0.8} q${r * 0.1},${-r * 0.75} ${r * 0.75},${-r * 0.45} q${r * 0.6},${-r * 0.35} ${r * 0.6},${r * 0.45} q${r * 0.65},${r * 0.2} ${r * 0.2},${r * 0.8} q${-r * 0.3},${r * 0.5} ${-r},${r * 0.2} q${-r * 0.55},${r * 0.35} ${-r},${-r * 0.2} Z`, leaf);

  backdrop("forest", "Forest or rainforest (standing or logged)",
    { sky: "#cfe8f7", far: "#6f9f78", leaf: "#3f8f4e", leaf2: "#5cab4f", trunk: "#7a5230", wood: "#e2c08c", ground: "#7fae4f", soil: "#c29a6b" },
    (w, h) => h - 30,
    (w, h, o, c) => {
      const f = h - 30, logged = o.state === "logged", hz = f - Math.min(f * 0.3, 70);
      let g = rect(0, 0, w, h, c.sky, none);
      let far = `M0,${hz}`;
      for (let x = 0; x < w; x += 40) far += ` Q${Math.min(w, x + 20)},${hz - (logged ? 22 : 46)} ${Math.min(w, x + 40)},${hz}`;
      g += ink(`${far} V${f} H0 Z`, c.far);
      if (logged) {
        g += rect(0, hz, w, f - hz, c.soil, none) + path(`M0,${hz} H${w}`, { sw: 2 });
        for (let i = 0, x = 26; x < w - 16; x += 52, i++) g += stump(x, i % 2 ? f - 4 : hz + 22, i % 2 ? 1.1 : 0.75, c);
        for (let x = 60; x + 70 < w; x += 190) g += lyingLog(x, f - 26, 66, 8, c);
      } else {
        for (let i = 0, x = 38; x < w - 36; x += 46, i++) g += tree(x, hz + 16, Math.min(f * 0.4, 66 + (i % 3) * 16), 26, c.leaf, c);
        for (let i = 0, x = 46; x < w - 42; x += 62, i++) g += tree(x, f, Math.min(f * 0.25, 28 + (i % 2) * 14), 30, c.leaf2, c);
      }
      return g + rect(0, f, w, h - f, logged ? c.soil : c.ground, none) + path(`M0,${f} H${w}`, { sw: 2 });
    },
    "state: standing (a dense forest) or logged (stumps and felled logs): timber licences, deforestation, the right to a balanced ecology.");
  CC.get("forest").options.state = ["standing", "logged"];
  CC.get("forest").defaults.state = "standing";

  CC.register("logs", {
    category: "scenery", label: "Cut logs or stumps (logging)", size: [112, 66], anchor: [56, 64], points: { top: [0, -62], center: [0, -30] },
    options: { kind: ["pile", "stumps"] }, defaults: { kind: "pile" },
    colors: { trunk: "#8b5a2b", wood: "#e2c08c", steel: "#c9ccd2" },
    notes: "Feet-level like a person. kind pile (a stack of cut logs, seen from the sawn ends) or stumps (tree stumps with an axe): logging, timber, a logging licence, illegal cutting.",
    draw(o, c) {
      if (o.kind === "stumps") return stump(-30, 0, 1.3, c) + stump(26, 0, 1.6, c) + path("M24,-34 L48,-58", { sw: 7 }) + path("M24,-34 L48,-58", { stroke: c.trunk, sw: 4 }) +
        ink("M22,-44 L12,-34 Q18,-24 30,-28 L32,-34 Z", c.steel);
      const end = (x, y) => circle(x, y, 13, c.trunk, { sw: 2.2 }) + circle(x, y, 9, c.wood, { sw: 1.4 }) + circle(x, y, 4.5, "none", { stroke: c.trunk, sw: 1.4 }) + circle(x, y, 1.2, c.trunk, { sw: 0 });
      return rect(-30, -26, 82, 24, c.trunk, { rx: 8, sw: 2 }) + [[-39, -13], [-13, -13], [13, -13], [39, -13], [-26, -34], [0, -34], [26, -34], [-13, -49], [13, -49]].map(([x, y]) => end(x, y)).join("");
    },
  });

  CC.register("crop-field", {
    category: "scenery", label: "Crop field (damaged or healthy)", size: [176, 100], anchor: [88, 96], points: { top: [0, -96], center: [0, -30], sign: [56, -56] },
    options: { state: ["damaged", "healthy"], sign: "text" }, defaults: { state: "damaged", sign: "" },
    colors: { soil: "#b98a5a", green: "#4f9e3f", dead: "#a8842c", wood: "#6b5138" },
    notes: "Farmland with rows of crops, anchored like a farm. state damaged (withered crops and a bare tree: fumes, drought, pollution) or healthy. sign writes a place on a board.",
    draw(o, c) {
      const bad = o.state !== "healthy";
      let g = poly([[-86, 2], [86, 2], [66, -44], [-66, -44]], c.soil, { sw: 2.4 });
      g += path("M-52,0 L-40,-42 M-18,0 L-14,-42 M18,0 L14,-42 M52,0 L40,-42", { stroke: "#8f6840", sw: 2 });
      // a bare dead tree, or a leafy one, at the back left
      g += path("M-62,-40 V-84 M-62,-62 L-78,-80 M-62,-70 L-46,-90 M-72,-74 L-74,-90", { stroke: c.wood, sw: 5 });
      if (!bad) g += circle(-70, -78, 12, c.green, { sw: 2 }) + circle(-52, -80, 12, c.green, { sw: 2 }) + circle(-61, -86, 12, c.green, { sw: 2 });
      // a corn plant: thin stalk, long drooping leaves, an ear and a tassel; damaged, the same plant bent over and brown
      const plant = (x, y, s) => {
        const col = bad ? c.dead : c.green, at = (d) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (m, px, py) => `${CC.r2(x + px * s)},${CC.r2(y + py * s)}`);
        const leaf = (d) => ink(at(d), col, 1.1);
        if (bad) return path(at("M0,0 L1,-13 Q3,-22 13,-17"), { stroke: col, sw: 2.6 * s }) +
          leaf("M0,-6 Q-10,-10 -13,1 Q-8,-5 0,-3 Z") + leaf("M1,-11 Q10,-11 11,-1 Q7,-8 1,-8 Z") + leaf("M13,-17 Q20,-13 17,-5 Q15,-12 11,-14 Z");
        return path(at("M0,0 V-27"), { stroke: col, sw: 2.4 * s }) +
          leaf("M0,-5 Q-11,-17 -17,-5 Q-10,-11 0,-1 Z") + leaf("M0,-9 Q11,-22 17,-10 Q10,-15 0,-5 Z") + leaf("M0,-16 Q-9,-27 -14,-17 Q-8,-21 0,-12 Z") +
          ellipse(x + 3 * s, y - 17 * s, 2.6 * s, 6 * s, "#f2c230", { sw: 1.1 }) + path(at("M0,-27 L-5,-33 M0,-27 V-35 M0,-27 L5,-33"), { stroke: "#d9a520", sw: 1.6 * s });
      };
      for (const [y, s, xs] of [[-24, 0.95, [-38, -8, 22, 52]], [0, 1.3, [-58, -20, 20, 58]]])
        for (const x of xs) g += plant(x, y, s);
      if (o.sign) g += path("M56,-42 V-56", { stroke: c.wood, sw: 3 }) + CC.art.signBoard(32, -66, 100, 20, o.sign);
      return g;
    },
  });

  CC.register("river", {
    category: "scenery", label: "River (winding between two banks)", size: [154, 112], anchor: [77, 106], points: { top: [0, -106], center: [0, -44], left_bank: [-52, -30], right_bank: [52, -30] },
    options: { state: ["clean", "polluted"] }, defaults: { state: "clean" },
    colors: { bank: "#8cc63f", water: "#5aa9e6", sludge: "#7a6234", hills: "#7fa88c" },
    notes: "A named river (label it with a pill). Same size as pollution. state polluted turns the water brown with litter and a dead fish. A river as the border of two States is the map drawing with river true.",
    draw(o, c) {
      const bad = o.state === "polluted";
      const water = "M-8,-78 C24,-66 -40,-46 -20,-30 C-2,-16 -40,-6 -52,4 L40,4 C26,-12 52,-22 24,-38 C2,-50 34,-66 6,-78 Z";
      let g = ink("M-75,4 V-64 Q-52,-88 -26,-76 Q0,-96 30,-78 Q54,-90 75,-66 V4 Z", c.bank) +
        ink("M-60,-72 Q-36,-106 -12,-80 M6,-80 Q34,-104 58,-74", c.hills) + ink(water, bad ? c.sludge : c.water);
      if (bad) return g + `<g data-sludge="1">` + rect(-6, -54, 12, 8, "#e8e1cf", { sw: 1.4 }) + circle(20, -18, 4, "#c62828", { sw: 1.4 }) + circle(-26, -4, 3, "#d7dbe0", { sw: 1.2 }) +
        ink("M-8,-14 q9,-10 20,0 q-11,10 -20,0 l-8,6 v-12 Z", "#c9ccd2", 1.6) + path("M4,-16 l4,4 M8,-16 l-4,4", { sw: 1.4 }) + "</g>";
      return g + path("M-4,-62 q6,-4 12,0 M-18,-38 q6,-4 12,0 M2,-20 q6,-4 12,0 M-30,-4 q6,-4 12,0 t12,0", { stroke: "#ffffff", sw: 2 });
    },
  });

  // a mushroom cloud standing on a far horizon at (x, y), h tall
  const mushroom = (x, y, h, c) => {
    const k = h / 100, P = (px, py) => `${CC.r2(x + px * k)},${CC.r2(y + py * k)}`;
    return `<g data-mushroom="1">` + ink(`M${P(-30, 0)} Q${P(-10, -6)} ${P(-9, -30)} L${P(-7, -60)} H${CC.r2(x + 7 * k)} L${P(9, -30)} Q${P(10, -6)} ${P(30, 0)} Z`, c.stem) +
      ink(`M${P(-22, -57)} C${P(-52, -50)} ${P(-56, -82)} ${P(-34, -84)} C${P(-36, -104)} ${P(-6, -108)} ${P(0, -96)} C${P(12, -110)} ${P(40, -100)} ${P(34, -84)} C${P(58, -82)} ${P(52, -50)} ${P(22, -57)} Q${P(0, -66)} ${P(-22, -57)} Z`, c.cloud, 2.4) +
      ink(`M${P(-30, -70)} Q${P(-14, -60)} ${P(0, -72)} Q${P(16, -60)} ${P(32, -72)}`, "none", 1.8) +
      ellipse(x, y - 40 * k, 19 * k, 4 * k, "none", { sw: 1.8 }) + ellipse(x, y, 42 * k, 5 * k, c.stem, { sw: 1.8 }) + "</g>";
  };
  backdrop("wasteland", "Empty land with a mushroom cloud far off",
    { sky: "#f6d9a8", land: "#b9a583", crack: "#8d7a5c", cloud: "#f28c28", stem: "#c9a06a" },
    (w, h) => h - 30,
    (w, h, o, c) => {
      const hz = h * 0.66;
      let g = rect(0, 0, w, hz, c.sky, none) + rect(0, hz, w, h - hz, c.land, none) + path(`M0,${hz} H${w}`, { sw: 2 });
      if (o.cloud !== false) g += mushroom(w / 2, hz, Math.min(h * 0.46, w * 0.6), c);
      for (let i = 0, x = 20; x + 46 < w; x += 76, i++) { const y = hz + 16 + (i % 3) * ((h - hz - 30) / 3); g += path(`M${x},${y} l14,5 l10,-3 l16,7 M${x + 24},${y + 2} l-4,9`, { stroke: c.crack, sw: 2 }); }
      return g;
    },
    "A nuclear weapon or its effects, shown far off. cloud false leaves the land empty.",
    (w, h) => ({ cloud: [w / 2, h * 0.66 - Math.min(h * 0.46, w * 0.6) * 0.8], horizon: [w / 2, h * 0.66] }));
  CC.get("wasteland").options.cloud = [true, false];
  CC.get("wasteland").defaults.cloud = true;
})(CC);

if (typeof module !== "undefined") module.exports = CC;
