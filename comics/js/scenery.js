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
})(CC);

if (typeof module !== "undefined") module.exports = CC;
