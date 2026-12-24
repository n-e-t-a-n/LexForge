/* People: one registered drawing, "person", built from parts.
   Local units: feet at 0,0; an adult stands about 110 units tall. */
var CC = (typeof window !== "undefined" ? window : globalThis).CC ||
  ((typeof window !== "undefined" ? window : globalThis).CC = {});

(function (CC) {
  const { rect, txt, circle, ellipse, path, poly } = CC.svg;
  const INK = CC.INK;

  const SKIN = { t1: "#f6d7b8", t2: "#eabf96", t3: "#d9a273", t4: "#c18656", t5: "#9b6640", t6: "#6e4529" };

  // Outfit palettes: used when the JSON leaves main/accent/legs unset.
  const OUTFIT = {
    suit:         { main: "#2f3e5c", accent: "#a8232f", legs: "#2a3347" },
    barong:       { main: "#f3ead2", accent: "#c4ae7a", legs: "#1f1f24" },
    casual:       { main: "#3e8ed0", accent: "#ffffff", legs: "#3b5b8c" },
    dress:        { main: "#d1495b", accent: "#ffffff", legs: "skin" },
    police:       { main: "#1f3f77", accent: "#f2c230", legs: "#18305c" },
    military:     { main: "#5b6b3a", accent: "#3f4a28", legs: "#4d5a30" },
    guard:        { main: "#dfe9f5", accent: "#22395c", legs: "#1f1f24" },
    sheriff:      { main: "#b89b6a", accent: "#d4a017", legs: "#5a4a2e" },
    helper:       { main: "#6fa8dc", accent: "#ffffff", legs: "#3d3d4a" },
    doctor:       { main: "#ffffff", accent: "#6aa3d8", legs: "#4b5563" },
    nurse:        { main: "#5fb3a8", accent: "#ffffff", legs: "#5fb3a8" },
    chef:         { main: "#ffffff", accent: "#c62828", legs: "#55575e" },
    construction: { main: "#f28c28", accent: "#ffe66b", legs: "#3b5b8c" },
    farmer:       { main: "#c7a86a", accent: "#ffffff", legs: "#6b5b3e" },
    fisher:       { main: "#2f6f8f", accent: "#e8e1d0", legs: "#2f6f8f" },
    seafarer:     { main: "#ffffff", accent: "#22395c", legs: "#ffffff" },
    pilot:        { main: "#ffffff", accent: "#d4a017", legs: "#1f2633" },
    judge:        { main: "#1d1d22", accent: "#ffffff", legs: "#1d1d22" },
    lawyer:       { main: "#30343f", accent: "#2b5797", legs: "#2a2d36" },
    teacher:      { main: "#8e6bb0", accent: "#ffffff", legs: "#3d3d4a" },
    student:      { main: "#ffffff", accent: "#22395c", legs: "#22395c" },
    priest:       { main: "#1d1d22", accent: "#ffffff", legs: "#1d1d22" },
    nun:          { main: "#1d1d22", accent: "#ffffff", legs: "#1d1d22" },
    prisoner:     { main: "#f28c28", accent: "#ffffff", legs: "#f28c28" },
    mechanic:     { main: "#3b5f8a", accent: "#2b3f5c", legs: "#3b5f8a" },
    vendor:       { main: "#c0392b", accent: "#efe0b9", legs: "#3d3d4a" },
    rider:        { main: "#1a8f4f", accent: "#e6e6e6", legs: "#25272e" },
    bride:        { main: "#ffffff", accent: "#f3c6d6", legs: "skin" },
    cafgu:        { main: "#76804a", accent: "#26262b", legs: "#59623a" },
    "japanese-ww2": { main: "#ab9652", accent: "#c62828", legs: "#8d7b42" },
    basketball:   { main: "#e8762c", accent: "#ffffff", legs: "skin" },
    firefighter:  { main: "#b08d52", accent: "#f5e14a", legs: "#6d5635" },
    graduation:   { main: "#1f2a56", accent: "#f2c230", legs: "#1f1f24" },
  };
  const HAT = { hardhat: "#f5c518", "chef-hat": "#ffffff", "police-cap": "#1f3f77", "nurse-cap": "#ffffff",
    salakot: "#d9b56b", "grad-cap": "#1d1d22", cap: "#c62828", helmet: "#2f3e5c", hijab: "#6a8caf", crown: "#f5c518", veil: "#ffffff", "field-cap": "#ab9652", turban: "#ffffff", "fire-helmet": "#c62828" };

  const SH_L = [-15, -62], SH_R = [15, -62];
  const ARMS = {
    stand: [[SH_L, [-21, -47], [-21, -33]], [SH_R, [21, -47], [21, -33]]],
    point: [[SH_L, [-21, -47], [-21, -33]], [SH_R, [31, -63], [47, -68]]],
    wave:  [[SH_L, [-21, -47], [-21, -33]], [SH_R, [27, -75], [31, -93]]],
    give:  [[SH_L, [-21, -47], [-21, -33]], [SH_R, [29, -54], [44, -54]]],
    hold:  [[SH_L, [-22, -48], [-8, -44]], [SH_R, [22, -48], [8, -44]]],
    cross: [[SH_L, [-21, -50], [9, -47]], [SH_R, [21, -50], [-9, -47]]],
    hips:  [[SH_L, [-29, -52], [-17, -40]], [SH_R, [29, -52], [17, -40]]],
    shrug: [[SH_L, [-30, -60], [-34, -73]], [SH_R, [30, -60], [34, -73]]],
    cheer: [[SH_L, [-25, -79], [-29, -97]], [SH_R, [25, -79], [29, -97]]],
    sit:   [[SH_L, [-21, -47], [-8, -38]], [SH_R, [21, -47], [10, -38]]],
    walk:  [[SH_L, [-23, -48], [-27, -36]], [SH_R, [22, -48], [29, -38]]],
    kneel: [[SH_L, [-22, -48], [-8, -44]], [SH_R, [22, -48], [8, -44]]],
    sign:  [[SH_L, [-18, -48], [-4, -40]], [SH_R, [24, -48], [32, -38]]],
    shake: [[SH_L, [-21, -47], [-21, -33]], [SH_R, [28, -52], [40, -50]]],
    oath:  [[SH_L, [-18, -52], [-4, -48]], [SH_R, [28, -64], [28, -92]]],
    run:   [[SH_L, [-27, -48], [-37, -42]], [SH_R, [27, -54], [33, -66]]],
    punch: [[SH_L, [-24, -56], [-10, -70]], [SH_R, [33, -62], [50, -62]]],
    cuffed: [[SH_L, [-18, -46], [-6, -36]], [SH_R, [18, -46], [6, -36]]],
    carry: [[SH_L, [-20, -48], [-2, -44]], [SH_R, [20, -50], [6, -54]]],
    lie:   [[SH_L, [-21, -47], [-21, -33]], [SH_R, [21, -47], [21, -33]]],
    // holding hands: "handhold" reaches down and out (a grown-up), "reach-up" is the child's arm raised to meet it
    handhold: [[SH_L, [-21, -47], [-21, -33]], [SH_R, [26, -46], [34, -36]]],
    "reach-up": [[SH_L, [-21, -47], [-21, -33]], [SH_R, [27, -57], [36, -51]]],
    // both hands out in front, the upper body leaning back: a tug of war
    pull: [[SH_L, [6, -40], [30, -38]], [SH_R, [29, -45], [39, -38]]],
  };
  // poses whose upper body leans, in degrees about the hips
  const LEAN = { pull: -12 };
  function lean(pose, [x, y]) {
    if (!LEAN[pose]) return [x, y];
    const a = (LEAN[pose] * Math.PI) / 180, dy = y + 30;
    return [CC.r2(x * Math.cos(a) - dy * Math.sin(a)), CC.r2(x * Math.sin(a) + dy * Math.cos(a) - 30)];
  }
  const DROP = { sit: 14, kneel: 12 };
  const BEHIND = ["cuffed"];  // poses whose arms go behind the body

  // Play mode swings an arm from one pose to another. It draws the person with arms of its own
  // (o.__arms, set only by code: resolveOpts never lets a comic's JSON set it).
  const LEG_KIND = { walk: "walk", sit: "sit", kneel: "kneel", run: "run", punch: "punch", pull: "pull" };
  CC.personPose = {
    arms: (pose) => (ARMS[pose] || ARMS.stand).map((arm) => arm.map((p) => p.slice())),
    lerp: (a, b, t) => a.map((arm, i) => arm.map((p, j) => [p[0] + (b[i][j][0] - p[0]) * t, p[1] + (b[i][j][1] - p[1]) * t])),
    // true when only the arms differ, so an arm can swing from one to the other
    sameBody: (a, b) => a !== "lie" && b !== "lie" && (LEG_KIND[a] || "stand") === (LEG_KIND[b] || "stand") &&
      (DROP[a] || 0) === (DROP[b] || 0) && BEHIND.includes(a) === BEHIND.includes(b),
  };
  const BODY = { adult: { k: 1 }, child: { k: 0.7 }, elderly: { k: 0.95 }, pregnant: { k: 1 } };

  // ------------------------------------------------------------ faces
  const MOUTH = {
    smile: path("M-7,-80 Q0,-73 7,-80", { sw: 2.2 }),
    grin: `<path d="M-8,-81 Q0,-69 8,-81 Z" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`,
    frown: path("M-6,-75 Q0,-81 6,-75", { sw: 2.2 }),
    flat: path("M-5,-78 L5,-78", { sw: 2.2 }),
    side: path("M-3,-78 L6,-79", { sw: 2.2 }),
    open: ellipse(0, -78, 4.5, 5.5, "#7a2020", { sw: 1.8 }),
    o: ellipse(0, -78, 3, 3.6, "#7a2020", { sw: 1.6 }),
    smug: path("M-6,-79 Q1,-75 7,-82", { sw: 2.2 }),
    wobble: path("M-6,-76 Q-3,-79 0,-76 Q3,-73 6,-76", { sw: 2.2 }),
  };
  const BROWS = {
    angry: path("M-11,-96 L-3,-92.5 M3,-92.5 L11,-96", { sw: 2.4 }),
    worried: path("M-11,-92.5 L-3,-96 M3,-96 L11,-92.5", { sw: 2.4 }),
    raised: path("M-11,-95 Q-7,-98 -3,-95 M3,-97 Q7,-100 11,-97", { sw: 2.2 }),
  };
  const FACES = {
    smile: ["smile"], grin: ["grin"], neutral: ["flat"], frown: ["frown"], sad: ["frown", "worried"],
    worried: ["wobble", "worried", "sweat"], angry: ["frown", "angry"], yell: ["open", "angry"],
    shock: ["o", "raised", "sweat"], smug: ["smug", "raised"], cry: ["open", "worried", "tears"], think: ["side", "raised", "look-up"],
    hurt: ["wobble", "worried", null, "squint"], ko: ["flat", null, null, "x"], sleep: ["flat", null, null, "closed"],
  };
  const EYES = {
    closed: path("M-9,-88 Q-6,-85 -3,-88 M3,-88 Q6,-85 9,-88", { sw: 2 }),
    x: path("M-8.5,-91 L-3.5,-85 M-3.5,-91 L-8.5,-85 M3.5,-91 L8.5,-85 M8.5,-91 L3.5,-85", { sw: 2 }),
    squint: path("M-9,-91 L-4,-88 L-9,-85 M9,-91 L4,-88 L9,-85", { sw: 2 }),
  };

  function face(name) {
    const [mouth, brows, extra, eyes] = FACES[name] || FACES.smile;
    const up = extra === "look-up" ? -2 : 0;
    let out = (EYES[eyes] || circle(-6, -88 + up, 2.3, INK, { sw: 0 }) + circle(6, -88 + up, 2.3, INK, { sw: 0 })) + MOUTH[mouth];
    if (brows) out += BROWS[brows];
    if (extra === "sweat") out += `<path d="M17,-100 Q21,-93 17,-90 Q13,-93 17,-100 Z" fill="#9fd3ff" stroke="${INK}" stroke-width="1.3"/>`;
    if (extra === "tears") out += `<path d="M-8,-85 Q-10,-78 -8,-74 M8,-85 Q10,-78 8,-74" fill="none" stroke="#5aa9e6" stroke-width="2.6" stroke-linecap="round"/>`;
    return out;
  }

  // ------------------------------------------------------------ hair (back layer, front layer)
  function hair(style, col) {
    const top = `<path d="M-17.5,-89 Q-18,-108 0,-107 Q18,-108 17.5,-89 Q12,-99 1,-97 Q-9,-100 -17.5,-89 Z" fill="${col}" stroke="${INK}" stroke-width="2"/>`;
    switch (style) {
      case "bald": return ["", path("M-8,-101 Q-3,-104 3,-102", { stroke: "#ffffff", sw: 2 })];
      case "long": return [`<path d="M-18,-92 Q-22,-66 -13,-61 L13,-61 Q22,-66 18,-92 Z" fill="${col}" stroke="${INK}" stroke-width="2"/>`, top];
      case "curly": return ["", [[-13, -97], [-6, -103], [2, -105], [10, -102], [15, -95], [-16, -90], [17, -88]]
        .map(([x, y]) => circle(x, y, 6, col, { sw: 1.6 })).join("")];
      case "bun": return ["", top + circle(0, -109, 7, col, { sw: 1.8 })];
      case "ponytail": return [`<path d="M14,-98 Q30,-92 24,-70 Q20,-80 13,-88 Z" fill="${col}" stroke="${INK}" stroke-width="2"/>`, top];
      case "spiky": return ["", `<path d="M-17,-88 L-15,-104 L-9,-97 L-5,-110 L0,-99 L5,-110 L9,-97 L15,-104 L17,-88 Q8,-96 0,-95 Q-8,-96 -17,-88 Z" fill="${col}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`];
      case "wavy": return [`<path d="M-18,-90 Q-24,-80 -18,-72 Q-24,-66 -16,-60 L16,-60 Q24,-66 18,-72 Q24,-80 18,-90 Z" fill="${col}" stroke="${INK}" stroke-width="2"/>`, top];
      default: return ["", top];
    }
  }

  // ------------------------------------------------------------ headwear
  const star = (cx, cy, r, fill) => poly(Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
    return [CC.r2(cx + rr * Math.cos(a)), CC.r2(cy + rr * Math.sin(a))];
  }), fill, { sw: 0.8 });
  // the cloth flaps a field cap hangs over the back of the neck
  const capFlaps = (col) => [-1, 1].map((s) => `<path d="M${13 * s},-99 L${23 * s},-97 L${25 * s},-72 L${15 * s},-70 Z" fill="${col}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`).join("");
  function headwear(kind, col) {
    switch (kind) {
      case "hardhat":
        return `<path d="M-19,-93 Q-19,-115 0,-115 Q19,-115 19,-93 Z" fill="${col}" stroke="${INK}" stroke-width="2.5"/>` +
          rect(-24, -97, 48, 6.5, col, { rx: 3, sw: 2 }) + path("M0,-114 V-97", { stroke: "#00000033", sw: 3 });
      case "chef-hat":
        return [[-10, -116], [0, -121], [10, -116]].map(([x, y]) => circle(x, y, 9, col, { sw: 2 })).join("") +
          rect(-14, -114, 28, 14, col, { rx: 2, sw: 2 }) + rect(-17, -103, 34, 7, col, { rx: 2, sw: 2 });
      case "police-cap":
        return `<path d="M-18,-97 Q-16,-112 0,-113 Q16,-112 18,-97 Z" fill="${col}" stroke="${INK}" stroke-width="2.2"/>` +
          `<path d="M-19,-97 Q0,-91 19,-97 Q14,-92 0,-91 Q-14,-92 -19,-97 Z" fill="${INK}"/>` + circle(0, -104, 3.5, "#f2c230", { sw: 1.4 });
      case "nurse-cap":
        return poly([[-13, -100], [13, -100], [10, -110], [-10, -110]], col, { sw: 2 }) +
          path("M0,-108 V-102 M-3,-105 H3", { stroke: "#c62828", sw: 2 });
      case "salakot":
        return poly([[-34, -94], [0, -122], [34, -94]], col, { sw: 2.2 }) +
          path("M-20,-104 L0,-121 L20,-104 M-10,-99 L0,-121 L10,-99", { stroke: "#00000040", sw: 1.5 }) + circle(0, -122, 2.5, col, { sw: 1.5 });
      case "grad-cap":
        return poly([[-26, -104], [0, -112], [26, -104], [0, -97]], col, { sw: 2 }) +
          rect(-13, -102, 26, 8, col, { rx: 1, sw: 2 }) + path("M14,-104 L20,-92", { stroke: "#f5c518", sw: 2.4 }) + circle(20, -91, 2.4, "#f5c518", { sw: 1 });
      case "cap":
        return `<path d="M-18,-92 Q-18,-111 0,-111 Q18,-111 18,-92 Z" fill="${col}" stroke="${INK}" stroke-width="2.2"/>` +
          `<path d="M-6,-93 Q14,-96 30,-92 Q16,-88 -6,-90 Z" fill="${col}" stroke="${INK}" stroke-width="2"/>` + circle(0, -110, 2, col, { sw: 1.2 });
      case "helmet":
        return `<path d="M-21,-80 Q-23,-112 0,-113 Q23,-112 21,-80 L15,-80 L15,-90 L-15,-90 L-15,-80 Z" fill="${col}" stroke="${INK}" stroke-width="2.4"/>` +
          rect(-15, -101, 30, 6, "#9fd3ff", { rx: 3, sw: 1.8 });
      case "field-cap":
        return `<path d="M-17,-97 Q-15,-113 0,-112 Q15,-113 17,-97 Z" fill="${col}" stroke="${INK}" stroke-width="2.2"/>` +
          rect(-18, -100, 36, 5, "#6f5f30", { sw: 1.4 }) + `<path d="M-12,-95 Q0,-89 12,-95 Z" fill="#3a3122" stroke="${INK}" stroke-width="1.6"/>` +
          star(0, -105.5, 4.2, "#f5c518");
      case "turban":
        return `<g data-turban="1"><path d="M-19,-95 Q-24,-114 0,-116 Q24,-114 19,-95 Q0,-103 -19,-95 Z" fill="${col}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
          path("M-20,-103 Q-6,-100 8,-101 M-18,-110 Q2,-108 20,-102 M-6,-115 Q8,-113 16,-108", { stroke: "#88888899", sw: 1.8 }) + "</g>";
      case "fire-helmet":
        return `<g data-firehat="1"><path d="M-18,-97 Q-19,-118 0,-118 Q19,-118 18,-97 Z" fill="${col}" stroke="${INK}" stroke-width="2.4"/>` +
          `<path d="M-25,-93 Q-22,-101 0,-101 Q22,-101 25,-93 Q10,-97 0,-97 Q-10,-97 -25,-93 Z" fill="${col}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` +
          poly([[-7, -113], [7, -113], [6, -104], [0, -100], [-6, -104]], "#f2c230", { sw: 1.4 }) + "</g>";
      case "hijab":
        return "";  // drawn by headBack/headFront so it frames the face
      case "veil":
        return path("M-14,-104 Q0,-110 14,-104", { stroke: "#f3c6d6", sw: 3 }) + circle(-9, -105, 3, "#f3c6d6", { sw: 1.2 }) + circle(9, -105, 3, "#f3c6d6", { sw: 1.2 });
      case "crown":
        return poly([[-15, -100], [-17, -116], [-8, -107], [0, -119], [8, -107], [17, -116], [15, -100]], col, { sw: 2 }) +
          circle(0, -119, 2.6, "#e0392b", { sw: 1.2 });
      default: return "";
    }
  }
  const hijabBack = (col) => `<path d="M-22,-88 Q-24,-112 0,-111 Q24,-112 22,-88 L24,-62 Q0,-54 -24,-62 Z" fill="${col}" stroke="${INK}" stroke-width="2.2"/>`;
  const hijabFront = (col) => `<path d="M-17,-84 Q-19,-104 0,-104 Q19,-104 17,-84 Q18,-100 0,-100 Q-18,-100 -17,-84 Z" fill="${col}" stroke="${INK}" stroke-width="1.6"/>`;
  const bridalVeil = (col) => `<path d="M-19,-102 Q0,-112 19,-102 L29,-40 Q0,-32 -29,-40 Z" fill="${col}" fill-opacity="0.78" stroke="${INK}" stroke-width="2"/>`;
  const nunVeil = (col, band) => `<path d="M-23,-86 Q-25,-112 0,-111 Q25,-112 23,-86 L26,-58 L-26,-58 Z" fill="${col}" stroke="${INK}" stroke-width="2.2"/>` +
    `<path d="M-18,-92 Q0,-104 18,-92" fill="none" stroke="${band}" stroke-width="4"/>`;

  // ------------------------------------------------------------ outfits (torso layer; long garments reach down)
  function torso(outfit, c) {
    const m = c.main, a = c.accent;
    const base = rect(-17, -70, 34, 42, m, { rx: 11 });
    const tie = (col) => poly([[0, -68], [-4.5, -62], [0, -44], [4.5, -62]], col, { sw: 1.5 });
    const vShirt = (col) => poly([[-7, -70], [0, -55], [7, -70]], col, { sw: 1.5 });
    switch (outfit) {
      case "suit": return base + vShirt("#ffffff") + tie(a) + path("M-7,-70 L-3,-48 M7,-70 L3,-48", { sw: 1.6 }) + circle(0, -38, 1.6, INK, { sw: 0 });
      case "lawyer": return base + vShirt("#ffffff") + tie(a) + path("M-7,-70 L-3,-48 M7,-70 L3,-48", { sw: 1.6 }) + circle(-10, -58, 2.6, "#d4a017", { sw: 1 });
      case "barong": return base + path("M-8,-66 V-34 M0,-64 V-32 M8,-66 V-34", { stroke: a, sw: 1.8 }) +
        path("M-4,-60 l4,-4 l4,4 l-4,4 Z M-4,-46 l4,-4 l4,4 l-4,4 Z", { stroke: a, sw: 1.4 }) + path("M-6,-70 L0,-64 L6,-70", { sw: 1.6 });
      case "casual": return base + path("M-7,-70 Q0,-62 7,-70", { sw: 1.8 });
      case "dress": return poly([[-17, -36], [17, -36], [25, -10], [-25, -10]], m) + base + path("M-7,-70 Q0,-62 7,-70", { sw: 1.8 }) +
        rect(-17, -40, 34, 4, a, { sw: 1.4 });
      case "police": return base + rect(-17, -36, 34, 6, INK, { sw: 1 }) + circle(-8, -58, 3.4, a, { sw: 1.3 }) +
        rect(3, -62, 10, 7, m, { rx: 1, sw: 1.4 }) + path("M-5,-70 L0,-64 L5,-70", { sw: 1.6 });
      case "military": return base + [[-9, -60], [6, -54], [-4, -44], [9, -38], [-12, -36]].map(([x, y]) => ellipse(x, y, 4.5, 3, a, { sw: 0 })).join("") +
        rect(-17, -36, 34, 5, "#3a3122", { sw: 1 });
      case "guard": return base + tie(INK) + circle(-10, -60, 3, a, { sw: 1.2 }) + rect(4, -62, 9, 6, "#d4a017", { rx: 1, sw: 1.2 });
      // court sheriff or process server: khaki shirt, a star badge, a dark belt
      case "sheriff": return base + path("M-6,-70 L0,-63 L6,-70", { sw: 1.6 }) + rect(4, -61, 9, 7, m, { rx: 1, sw: 1.3 }) + rect(-17, -36, 34, 5, "#3a3122", { sw: 1 }) +
        `<g data-badge="1">${poly([[-9, -64.5], [-7.6, -60.4], [-3.3, -60.4], [-6.8, -57.8], [-5.5, -53.7], [-9, -56.2], [-12.5, -53.7], [-11.2, -57.8], [-14.7, -60.4], [-10.4, -60.4]], a, { sw: 1.1 })}</g>`;
      // house helper: a plain dress shirt under a white apron
      case "helper": return base + path("M-7,-70 Q0,-62 7,-70", { sw: 1.8 }) +
        `<g data-apron="1">${path("M-8,-59 L-6,-69 M8,-59 L6,-69", { sw: 1.4 })}${rect(-9, -60, 18, 14, a, { rx: 2, sw: 1.4 })}${poly([[-15, -47], [15, -47], [17, -29], [-17, -29]], a, { sw: 1.6 })}</g>`;
      case "doctor": return rect(-17, -70, 34, 42, a, { rx: 11 }) + tie("#22395c") +
        poly([[-19, -70], [-4, -70], [-4, -14], [-21, -14]], m, { sw: 2.2 }) + poly([[19, -70], [4, -70], [4, -14], [21, -14]], m, { sw: 2.2 }) +
        rect(8, -50, 9, 8, m, { rx: 1, sw: 1.4 }) + path("M11,-52 V-46", { stroke: "#2b5797", sw: 1.8 });
      case "nurse": return base + poly([[-7, -70], [0, -60], [7, -70]], "#ffffff", { sw: 1.4 }) + rect(5, -54, 9, 7, m, { rx: 1, sw: 1.2 });
      case "chef": return base + [-48, -40, -32].flatMap((y) => [circle(-5, y - 10, 1.8, INK, { sw: 0 }), circle(5, y - 10, 1.8, INK, { sw: 0 })]).join("") +
        poly([[-6, -70], [6, -70], [0, -63]], a, { sw: 1.4 });
      case "construction": return rect(-17, -70, 34, 42, "#8a8f98", { rx: 11 }) + poly([[-17, -66], [-5, -70], [-5, -28], [-17, -28]], m, { sw: 2 }) +
        poly([[17, -66], [5, -70], [5, -28], [17, -28]], m, { sw: 2 }) + rect(-17, -52, 12, 4, a, { sw: 1 }) + rect(5, -52, 12, 4, a, { sw: 1 }) +
        rect(-17, -40, 12, 4, a, { sw: 1 }) + rect(5, -40, 12, 4, a, { sw: 1 });
      case "farmer": return base + path("M-16,-68 Q-2,-58 6,-70", { stroke: a, sw: 5 }) + rect(-21, -50, 8, 5, m, { rx: 2, sw: 1.4 }) + rect(13, -50, 8, 5, m, { rx: 2, sw: 1.4 });
      case "fisher": return rect(-17, -70, 34, 42, a, { rx: 11 }) + path("M-15,-62 H15 M-16,-55 H16", { stroke: "#2f6f8f", sw: 2 }) +
        rect(-12, -52, 24, 24, m, { rx: 3, sw: 2 }) + path("M-10,-52 L-12,-70 M10,-52 L12,-70", { stroke: m, sw: 3.5 }) + circle(-8, -48, 1.6, "#f2c230", { sw: 0.8 }) + circle(8, -48, 1.6, "#f2c230", { sw: 0.8 });
      case "seafarer": return base + poly([[-17, -70], [17, -70], [10, -57], [0, -50], [-10, -57]], a, { sw: 1.8 }) + poly([[-4, -54], [4, -54], [0, -44]], "#c62828", { sw: 1.2 });
      case "pilot": return base + tie(INK) + rect(-18, -70, 10, 5, INK, { sw: 1 }) + rect(8, -70, 10, 5, INK, { sw: 1 }) +
        path("M-16,-67.5 H-10 M10,-67.5 H16", { stroke: a, sw: 1.6 }) + path("M5,-58 L14,-58 M7,-60 L12,-56 M12,-60 L7,-56", { stroke: a, sw: 1.6 });
      case "judge": return poly([[-17, -70], [17, -70], [25, -6], [-25, -6]], m, { sw: 2.5 }) + base +
        rect(-5, -70, 4, 10, a, { sw: 1 }) + rect(1, -70, 4, 10, a, { sw: 1 }) + path("M0,-58 V-10", { stroke: "#ffffff22", sw: 2 });
      case "teacher": return rect(-17, -70, 34, 42, a, { rx: 11 }) + poly([[-17, -66], [-4, -70], [-6, -28], [-17, -28]], m, { sw: 2 }) +
        poly([[17, -66], [4, -70], [6, -28], [17, -28]], m, { sw: 2 }) + circle(-9, -46, 1.6, INK, { sw: 0 }) + circle(-9, -38, 1.6, INK, { sw: 0 });
      case "student": return base + poly([[-8, -70], [0, -64], [8, -70], [0, -67]], m, { sw: 1.5 }) + circle(-8, -56, 4, a, { sw: 1.2 });
      case "priest": return base + rect(-3, -70, 6, 5, a, { sw: 1.2 });
      case "nun": return poly([[-17, -70], [17, -70], [24, -6], [-24, -6]], m, { sw: 2.5 }) + base + poly([[-10, -70], [10, -70], [0, -56]], a, { sw: 1.4 });
      case "prisoner": return base + rect(-12, -60, 13, 8, "#ffffff", { rx: 1, sw: 1.2 }) + path("M-10,-56 H-1", { stroke: INK, sw: 1.6 });
      case "mechanic": return base + path("M0,-68 V-30", { sw: 1.6 }) + rect(-14, -60, 10, 8, a, { rx: 1, sw: 1.3 }) +
        ellipse(8, -42, 4, 2.5, "#2a2a2a55", { sw: 0 }) + ellipse(-9, -36, 3, 2, "#2a2a2a55", { sw: 0 });
      case "vendor": return base + rect(-13, -56, 26, 40, a, { rx: 3, sw: 2 }) + path("M-13,-56 L-16,-68 M13,-56 L16,-68", { sw: 1.6 }) + rect(-7, -38, 14, 9, a, { rx: 1, sw: 1.4 });
      case "rider": return base + rect(-17, -50, 34, 5, a, { sw: 1.2 }) + path("M0,-69 V-29", { sw: 1.6 }) + path("M-6,-70 Q0,-66 6,-70", { sw: 2 });
      case "bride": return poly([[-16, -40], [16, -40], [30, -2], [-30, -2]], m) + base + path("M-9,-70 Q0,-60 9,-70", { sw: 1.8 }) +
        rect(-17, -44, 34, 5, a, { sw: 1.4 }) + path("M-12,-26 Q-4,-30 4,-26 M-20,-12 Q-6,-17 8,-12 M10,-20 Q18,-23 24,-16", { stroke: "#e3e6ee", sw: 1.6 });
      // CAFGU militia: a camouflage shirt worn open over a dark T-shirt, with an arm patch
      case "cafgu": return rect(-17, -70, 34, 42, a, { rx: 11 }) + [-1, 1].map((s) => poly([[17 * s, -67], [6 * s, -70], [5 * s, -30], [17 * s, -30]], m, { sw: 2 })).join("") +
        [[-11, -58], [11, -52], [-10, -40], [12, -37]].map(([x, y]) => ellipse(x, y, 4, 2.8, "#3f4a28", { sw: 0 })).join("") +
        `<g data-patch="1">${rect(7, -66, 8, 7, "#f2c230", { rx: 2, sw: 1.2 })}</g>` + rect(-17, -34, 34, 5, "#6b4f2a", { sw: 1.2 }) + rect(-3, -34, 6, 5, "#d4a017", { sw: 1 });
      // Imperial Japanese Army, Second World War: khaki tunic, collar tabs, cross strap, belt pouches
      case "japanese-ww2": return base + path("M0,-64 V-38", { sw: 1.4 }) + [-57, -49, -42].map((y) => circle(3, y, 1.4, INK, { sw: 0 })).join("") +
        [-1, 1].map((s) => poly([[2 * s, -68], [11 * s, -70], [12 * s, -63], [3 * s, -62]], a, { sw: 1.3 })).join("") +
        path("M-14,-66 L11,-36", { stroke: "#5a4326", sw: 3.4 }) + rect(-17, -36, 34, 6, "#5a4326", { sw: 1.4 }) + rect(-4, -36, 8, 6, "#d4a017", { sw: 1 }) +
        rect(-15, -38, 8, 10, "#6b5132", { rx: 1.5, sw: 1.4 }) + rect(7, -38, 8, 10, "#6b5132", { rx: 1.5, sw: 1.4 });
      // basketball jersey: a sleeveless top with a trimmed neckline and side stripes, no number (the arms are drawn bare, the shorts with the legs)
      case "basketball": return rect(-17, -70, 34, 42, c.skin, { rx: 11 }) +
        `<g data-jersey="1"><path d="M-13,-69 L-7,-70 Q0,-58 7,-70 L13,-69 Q11,-57 17,-53 V-29 H-17 V-53 Q-11,-57 -13,-69 Z" fill="${m}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` +
        `<g data-trim="1">` + path("M-7,-66.5 Q0,-54.5 7,-66.5 M-13.5,-52 V-34 M13.5,-52 V-34 M-16,-33 H16", { stroke: a, sw: 2.4 }) + "</g></g>";
      // firefighter's turnout coat with reflective bands
      case "firefighter": return `<g data-turnout="1">` + rect(-19, -70, 38, 49, m, { rx: 9 }) + path("M0,-68 V-22", { sw: 1.8 }) +
        rect(-19, -49, 38, 6, a, { sw: 1.2 }) + rect(-19, -31, 38, 6, a, { sw: 1.2 }) + path("M-18,-46 H18 M-18,-28 H18", { stroke: "#c9ccd2", sw: 1.8 }) +
        path("M-8,-70 L0,-62 L8,-70", { sw: 2.4 }) + "</g>";
      // academic gown with a hood trim
      case "graduation": return `<g data-gown="1">` + poly([[-17, -70], [17, -70], [26, -15], [-26, -15]], m, { sw: 2.5 }) + base +
        path("M0,-48 V-17", { stroke: "#ffffff55", sw: 2 }) + path("M-12,-70 L0,-46 L12,-70", { stroke: INK, sw: 8 }) + path("M-12,-70 L0,-46 L12,-70", { stroke: a, sw: 5 }) +
        vShirt("#ffffff") + "</g>";
      default: return base;
    }
  }

  // a sash from the right shoulder to the left hip, with a rosette
  const sash = (col) => `<g data-sash="1">${poly([[-15, -68], [-6, -70], [17, -40], [17, -29], [10, -29]], col, { sw: 1.8 })}` +
    path("M-10,-69 L15,-35", { stroke: "#f2c230", sw: 2 }) + circle(13, -32, 5, "#f2c230", { sw: 1.4 }) + circle(13, -32, 2, col, { sw: 0.8 }) + "</g>";
  // rope wound round the body and arms, and round the ankles
  const coil = (d) => path(d, { stroke: INK, sw: 4.6 }) + path(d, { stroke: "#d9b36c", sw: 2.6 });
  const boundBody = () => `<g data-rope="1">${[-58, -50, -42].map((y) => coil(`M-23,${y} Q0,${y + 7} 23,${y - 1}`)).join("")}</g>`;
  const boundAnkles = () => `<g data-rope="1">${coil("M-14,-12 Q0,-8 14,-12")}${coil("M-14,-7 Q0,-3 14,-7")}</g>`;

  function accessory(kind) {
    switch (kind) {
      case "glasses": return circle(-6, -88, 5.4, "none", { sw: 1.8 }) + circle(6, -88, 5.4, "none", { sw: 1.8 }) + path("M-0.8,-88 L0.8,-88", { sw: 1.8 });
      case "tie": return poly([[0, -68], [-4.5, -62], [0, -44], [4.5, -62]], "#a8232f", { sw: 1.5 });
      case "stethoscope": return path("M-9,-70 Q-12,-54 0,-50 Q12,-54 9,-70", { stroke: "#3a3a3a", sw: 2.2 }) + circle(0, -48, 3.2, "#b8bec7", { sw: 1.4 });
      case "badge": return rect(6, -60, 9, 11, "#ffffff", { rx: 1.5, sw: 1.4 }) + rect(8, -58, 5, 4, "#9aa0a8", { sw: 0 });
      case "lanyard": return path("M-8,-70 L0,-50 L8,-70", { stroke: "#2b5797", sw: 1.8 }) + rect(-5, -50, 10, 13, "#ffffff", { rx: 1.5, sw: 1.4 });
      case "bag": return path("M-14,-68 L14,-34", { stroke: "#6b3f22", sw: 3 }) + rect(10, -38, 16, 13, "#8b5a2b", { rx: 2.5, sw: 1.8 });
      case "bandage": return path("M-17.5,-95 Q0,-102 17.5,-95", { stroke: INK, sw: 8 }) + path("M-17.5,-95 Q0,-102 17.5,-95", { stroke: "#ffffff", sw: 5.5 }) +
        path("M8,-101 l5,4 M13,-101 l-5,4", { stroke: "#c9ccd2", sw: 1.4 });
      case "sling": return path("M-7,-69 L-16,-46", { stroke: "#ffffff", sw: 4 }) + poly([[-23, -49], [1, -48], [-12, -36]], "#ffffff", { sw: 2 });
      // a gauze pad taped over one eye: an eye injury
      case "eyepatch": return `<g data-eyepatch="1">${path("M-15,-96 L16,-83", { stroke: INK, sw: 3.6 })}${path("M-15,-96 L16,-83", { stroke: "#ffffff", sw: 2 })}${ellipse(6, -88, 6.2, 5.4, "#ffffff", { sw: 1.6 })}</g>`;
      default: return "";
    }
  }

  // where each posed leg starts and how far down its thigh goes, for shorts
  const THIGHS = { walk: [[[-6, -30], [-11, -15]], [[6, -30], [10, -15]]], sit: [[[-6, -18], [6, -18]], [[6, -18], [16, -18]]],
    kneel: [[[-6, -20], [-7, -8]], [[6, -20], [15, -15]]], run: [[[-6, -30], [-15, -20]], [[6, -30], [14, -20]]], punch: [[[-6, -30], [-12, -16]], [[6, -30], [12, -16]]] };
  function shortsOn(pose, col) {
    const t = THIGHS[pose];
    const g = t ? t.map(([[x1, y1], [x2, y2]]) => path(`M${x1},${y1} L${x2},${y2}`, { stroke: INK, sw: 14 }) + path(`M${x1},${y1} L${x2},${y2}`, { stroke: col, sw: 10 })).join("")
      : rect(-14, -32, 13, 17, col, { rx: 2, sw: 2 }) + rect(1, -32, 13, 17, col, { rx: 2, sw: 2 });
    return `<g data-shorts="1">${g}</g>`;
  }

  function legs(pose, col, shorts) {
    const shoe = (x, y) => ellipse(x, y, 7.5, 3.8, INK, { sw: 0 });
    const leg = (pts) => path("M" + pts.map((p) => p.join(",")).join(" L"), { stroke: INK, sw: 11 }) + path("M" + pts.map((p) => p.join(",")).join(" L"), { stroke: col, sw: 7 });
    if (shorts) return legs(pose, col) + shortsOn(pose, shorts);
    switch (pose) {
      case "walk": return leg([[-6, -30], [-14, -4]]) + leg([[6, -30], [13, -4]]) + shoe(-15, -2) + shoe(15, -2);
      case "sit": return leg([[-6, -18], [10, -18], [12, -3]]) + leg([[6, -18], [20, -18], [22, -3]]) + shoe(15, -2) + shoe(25, -2);
      case "kneel": return leg([[-6, -20], [-7, -3], [-22, -3]]) + leg([[6, -20], [18, -14], [18, -3]]) + shoe(-24, -2.5) + shoe(20, -2);
      case "run": return leg([[-6, -30], [-18, -16], [-29, -15]]) + leg([[6, -30], [17, -16], [15, -4]]) + shoe(-31, -14) + shoe(17, -2);
      case "punch": return leg([[-6, -30], [-17, -3]]) + leg([[6, -30], [17, -3]]) + shoe(-19, -2) + shoe(19, -2);
      // braced: both feet out toward what is being pulled
      case "pull": return leg([[-6, -30], [4, -3]]) + leg([[6, -30], [25, -3]]) + shoe(6, -2) + shoe(28, -2);
      default: return rect(-12, -32, 9, 31, col, { rx: 3.5, sw: 2.2 }) + rect(3, -32, 9, 31, col, { rx: 3.5, sw: 2.2 }) + shoe(-9, -1.5) + shoe(9, -1.5);
    }
  }

  function limb(pts, color, skin) {
    const d = "M" + pts.map((p) => p.join(",")).join(" L");
    const [hx, hy] = pts[pts.length - 1];
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="${d}" fill="none" stroke="${color}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>` +
      circle(hx, hy, 4.6, skin, { sw: 2 });
  }

  function holdPoint(pose, arms) {
    const [L, R] = arms || ARMS[pose];
    const l = L[L.length - 1], r = R[R.length - 1];
    if (pose === "oath") return l;
    return ["hold", "sit", "kneel", "cross", "carry"].includes(pose) ? [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2] : r;
  }

  function held(o) {
    if (!o.holds || o.holds === "none") return "";
    const def = CC.get(o.holds);
    if (!def) return "";
    // holds_text goes to whatever option the object labels itself with (text, title or sign)
    const label = ["text", "title", "sign"].find((k) => def.options[k] === "text");
    const oo = CC.resolveOpts(def, o.holds_text && label ? { [label]: o.holds_text } : {});
    const cc = CC.resolveColors(def, o.holds_colors);
    const size = def.sizeFor ? def.sizeFor(oo) : def.size, anchor = def.anchorFor ? def.anchorFor(oo) : def.anchor;
    const k = (o.holds_scale || 1) * 36 / Math.max(size[0], size[1]);
    const [hx, hy] = holdPoint(o.pose, o.__arms);
    const cx = size[0] / 2 - anchor[0], cy = size[1] / 2 - anchor[1];
    const tx = hx - k * cx, ty = hy - (k * size[1]) / 2 + 6 - k * cy;
    return `<g transform="translate(${CC.r2(tx)},${CC.r2(ty)}) scale(${CC.r2(k)})">${def.draw(oo, cc)}</g>`;
  }

  function drawAdult(o, c) {
    // lying down: the standing figure, turned onto the ground with the head to the left of the feet
    if (o.pose === "lie") {
      const e = extents(Object.assign({}, o, { pose: "stand" }));
      return `<g transform="translate(0,${CC.r2(-e.left)}) rotate(-90)">${drawAdult(Object.assign({}, o, { pose: "stand", lying: true }), c)}</g>`;
    }
    const pal = OUTFIT[o.outfit] || OUTFIT.casual;
    const skin = c.skin || SKIN[o.skin] || SKIN.t2;
    const col = { main: c.main || pal.main, accent: c.accent || pal.accent };
    const legCol = c.legs || (pal.legs === "skin" ? skin : pal.legs);
    const hatCol = c.hat || HAT[o.headwear] || "#c62828";
    const drop = DROP[o.pose] || 0;
    const accs = o.accessories || [];
    const [L0, R] = o.__arms || ARMS[o.pose] || ARMS.stand;
    // an arm in a sling is bent across the chest
    const L = accs.includes("sling") && !BEHIND.includes(o.pose) && !o.__arms ? [SH_L, [-19, -50], [-3, -45]] : L0;
    const nun = o.outfit === "nun", hijab = o.headwear === "hijab", veil = o.headwear === "veil";
    const [hairBack, hairFront] = nun || hijab ? ["", ""] : hair(o.hair, c.hair);
    let up = "";
    if (nun) up += nunVeil(col.main, col.accent);
    if (hijab) up += hijabBack(hatCol);
    if (veil) up += bridalVeil(hatCol);
    if (o.headwear === "field-cap") up += capFlaps(hatCol);
    const bare = o.outfit === "basketball";
    const arms = limb(L, bare ? skin : col.main, skin) + limb(R, bare ? skin : col.main, skin);
    if (BEHIND.includes(o.pose)) up += arms;
    up += hairBack + torso(o.outfit, Object.assign({ skin }, col));
    if (o.body === "pregnant") up += ellipse(0, -40, 15.5, 12.5, col.main, { sw: 2.5 });
    for (const acc of accs) if (!["glasses", "bandage", "sling", "eyepatch", "sash", "rope"].includes(acc)) up += accessory(acc);
    if (accs.includes("sash")) up += sash(c.sash || "#c62828");
    if (!BEHIND.includes(o.pose)) up += arms;
    if (accs.includes("rope")) up += boundBody();
    if (accs.includes("sling")) up += accessory("sling");
    up += circle(0, -87, 17, skin, { sw: 2.5 });
    if (o.body === "elderly") up += path("M-12,-84 l-3,1 M12,-84 l3,1 M-4,-97 h8", { stroke: "#00000055", sw: 1.4 });
    up += hairFront + face(o.face);
    if (accs.includes("glasses")) up += accessory("glasses");
    if (accs.includes("eyepatch")) up += accessory("eyepatch");
    if (accs.includes("bandage")) up += accessory("bandage");
    if (hijab) up += hijabFront(hatCol);
    if (!hijab) up += headwear(o.headwear, hatCol);
    up += held(o);
    if (LEAN[o.pose]) up = `<g transform="rotate(${LEAN[o.pose]} 0 -30)">${up}</g>`;
    const ankles = accs.includes("rope") && (o.pose === "stand" || o.pose === "cuffed" || o.pose === "hold") ? boundAnkles() : "";
    return legs(o.pose, legCol, bare ? col.main : "") + ankles + `<g transform="translate(0,${drop})">${up}</g>`;
  }

  const k = (o) => (BODY[o.body] || BODY.adult).k;

  // How far the drawing reaches left, right and up (adult units, before body scale).
  const HAT_TOP = { hardhat: 117, "chef-hat": 132, "police-cap": 115, "nurse-cap": 112, salakot: 126, "grad-cap": 114, cap: 113, helmet: 115, hijab: 113, crown: 124, veil: 114, "field-cap": 113, turban: 117, "fire-helmet": 119 };
  const HAT_HALF = { salakot: 36, "grad-cap": 28, helmet: 23, hijab: 26, "chef-hat": 21, veil: 31, "field-cap": 27, turban: 23, "fire-helmet": 27 };
  const LEGS_X = { walk: [23, 23], sit: [16, 33], kneel: [32, 26], run: [40, 25], punch: [28, 28], pull: [20, 37] };
  function extents(o) {
    if (o.pose === "lie") {
      // the standing box, turned: its height becomes the length on the ground
      const e = extents(Object.assign({}, o, { pose: "stand" }));
      return { left: e.top, right: 6, top: e.left + e.right };
    }
    const [L, R] = ARMS[o.pose] || ARMS.stand, drop = DROP[o.pose] || 0;
    const limbs = [...L, ...R].map((p) => lean(o.pose, p));
    const xs = limbs.map((p) => p[0]), ys = limbs.map((p) => p[1] + drop);
    const hatHalf = HAT_HALF[o.headwear] || (o.hair === "wavy" ? 25 : 20);
    const [legL, legR] = LEGS_X[o.pose] || [20, 20];
    let left = Math.max(hatHalf, legL, 22, -Math.min(...xs) + 6), right = Math.max(hatHalf, legR, 22, Math.max(...xs) + 6);
    if (o.outfit === "bride") { left = Math.max(left, 32); right = Math.max(right, 32); }
    if (o.headwear === "cap") right = Math.max(right, 32);
    if (o.hair === "ponytail") right = Math.max(right, 32);
    if (LEAN[o.pose]) { left = Math.max(left, hatHalf + 18); }  // the head hangs back
    let top = Math.max((HAT_TOP[o.headwear] || (o.hair === "bun" ? 118 : 110)) - drop, -Math.min(...ys) + 6) + 2;
    if (LEAN[o.pose]) top += hatHalf * 0.22;  // a leaning head tips its hat up
    if (o.holds && o.holds !== "none" && CC.get(o.holds)) {
      const def = CC.get(o.holds), oo = CC.resolveOpts(def, {}), size = def.sizeFor ? def.sizeFor(oo) : def.size;
      const kk = (o.holds_scale || 1) * 36 / Math.max(size[0], size[1]);
      const [hx, hy] = lean(o.pose, holdPoint(o.pose)), half = (size[0] * kk) / 2 + 2;
      left = Math.max(left, -(hx - half)); right = Math.max(right, hx + half);
      top = Math.max(top, -(hy + drop - size[1] * kk - 6) + 2);
      if (LEAN[o.pose]) {
        // a held thing leans with the body: keep its turned corners inside too
        const [px, py] = holdPoint(o.pose);
        for (const dx of [-half, half]) for (const y of [py + 6, py + 6 - size[1] * kk]) {
          const [x2, y2] = lean(o.pose, [px + dx, y]);
          left = Math.max(left, -x2); right = Math.max(right, x2); top = Math.max(top, 2 - y2);
        }
      }
    }
    return { left, right, top };
  }
  function pointsFor(o) {
    if (o.pose === "lie") {
      // standing points turned onto the ground: (x, y) -> (y, -x - left); "top" sits above the head
      const e = extents(Object.assign({}, o, { pose: "stand" })), st = pointsFor(Object.assign({}, o, { pose: "stand" })), s = k(o);
      const turn = ([x, y]) => [CC.r2(y), CC.r2(-x - e.left * s)];
      const pts = {};
      for (const [name, pt] of Object.entries(st)) pts[name] = turn(pt);
      pts.feet = [0, 0];
      pts.top = [pts.head[0], CC.r2(-(e.left + e.right) * s)];
      return pts;
    }
    const drop = DROP[o.pose] || 0, s = k(o);
    const [L, R] = ARMS[o.pose] || ARMS.stand;
    const raw = { head: [0, -87], top: [0, -112], mouth: [0, -79], chest: [0, -52],
      hand_l: L[L.length - 1], hand_r: R[R.length - 1], hold: holdPoint(o.pose) };
    const pts = {};
    for (const name of Object.keys(raw)) raw[name] = lean(o.pose, raw[name]);
    for (const [name, [x, y]] of Object.entries(raw)) pts[name] = [CC.r2(x * s), CC.r2((y + drop) * s)];
    pts.feet = [0, 0];
    return pts;
  }

  CC.register("person", {
    category: "people", label: "Person (built from parts)",
    size: [100, 132], anchor: [50, 132],
    sizeFor: (o) => { const e = extents(o); return [CC.r2((e.left + e.right) * k(o)), CC.r2(e.top * k(o))]; },
    anchorFor: (o) => { const e = extents(o); return [CC.r2(e.left * k(o)), CC.r2(e.top * k(o))]; },
    pointsFor,
    points: pointsFor({ body: "adult", pose: "stand" }),
    options: {
      body: ["adult", "child", "elderly", "pregnant"],
      skin: Object.keys(SKIN),
      hair: ["short", "long", "curly", "bun", "bald", "ponytail", "spiky", "wavy"],
      outfit: Object.keys(OUTFIT),
      headwear: ["none", "hardhat", "chef-hat", "police-cap", "nurse-cap", "salakot", "grad-cap", "cap", "helmet", "hijab", "crown", "veil", "field-cap", "turban", "fire-helmet"],
      accessories: ["glasses", "tie", "stethoscope", "badge", "lanyard", "bag", "bandage", "sling", "eyepatch", "sash", "rope"],
      pose: Object.keys(ARMS),
      face: Object.keys(FACES),
    },
    defaults: { body: "adult", skin: "t2", hair: "short", outfit: "casual", headwear: "none", accessories: [], pose: "stand", face: "smile", holds: "none" },
    colors: { main: null, accent: null, legs: null, hair: "#2b2118", skin: null, hat: null, sash: "#c62828" },
    notes: "Feet at the anchor. The box follows the pose, headwear and held object, so it is lopsided when one arm reaches out. Colors left null use the outfit's own palette and the skin option. 'holds' takes any object name (scaled to fit the hand); 'holds_text' sets that object's text; 'holds_scale' resizes it (about 1.6 makes text on a held paper readable). Pose 'hold' carries the object in front of the face, so above holds_scale 1.1 it covers the face: for a paper, book or bag that must be read, use pose 'give', which holds it out to the side. Point speech tails at 'top'. Poses: 'sign' writes at a desk or table (holds 'pen'); 'shake' reaches out at waist height, so two people facing each other (flip one) whose x are about 80 apart meet hand to hand; 'oath' raises the right hand (holds goes to the left hand, e.g. 'law-book'); 'carry' cradles 'baby' in both arms; 'cuffed' has the hands behind the back (add police beside); 'run' and 'punch' are mid-action; 'lie' lays the person on the ground with the head to the left of x (flip to put the head right), for the injured, the ill, the sleeping or the dead (faces 'hurt', 'ko', 'sleep'). Walking out with one's things: pose 'walk' holding 'box'. A bride: outfit 'bride' with headwear 'veil'. A CAFGU militia member: outfit 'cafgu', usually with headwear 'cap'. A Japanese soldier of the Second World War: outfit 'japanese-ww2' with headwear 'field-cap'. A basketball player: outfit 'basketball' (the main color is the jersey). Holding hands: two adults both take pose 'handhold', one flipped, x about 68 apart; a child takes pose 'reach-up' beside an adult in 'handhold', x about 59 apart (times size). Tug of war: two people in pose 'pull', one flipped, with the 'rope' drawing (kind 'taut') between their hands, or a child between them holding on. A firefighter: outfit 'firefighter' with headwear 'fire-helmet'. A graduate: outfit 'graduation' with headwear 'grad-cap'. A mayor or other official: accessory 'sash' (color 'sash'). A cleric such as an Ayatollah: headwear 'turban' (color 'hat') with outfit 'judge' as a dark robe. Someone tied up: accessory 'rope' with pose 'stand' or 'lie'.",
    draw(o, c) {
      const s = k(o);
      const inner = drawAdult(o, c);
      return s === 1 ? inner : `<g transform="scale(${s})">${inner}</g>`;
    },
  });

  // An empty silhouette: someone who is missing, unknown or not identified. Same box as a standing adult.
  CC.register("silhouette", {
    category: "people", label: "Silhouette (a missing or unknown person)", size: [54, 112], anchor: [27, 112],
    points: { head: [0, -87], top: [0, -112], chest: [0, -52], feet: [0, 0] },
    options: { mark: [true, false] }, defaults: { mark: true },
    colors: { main: "#eef0f4", line: "#5b6270" },
    notes: "An empty dashed outline of a person: someone who is missing or has disappeared, or whose identity is not known. Same size as a standing person. mark false leaves out the question mark.",
    draw: (o, c) => `<path d="M-12,-1 V-31 L-17,-33 V-48 L-18,-34 Q-22,-29 -26,-34 L-24,-56 Q-22,-68 -8,-71 Q-17,-76 -17,-88 Q-17,-105 0,-105 Q17,-105 17,-88 Q17,-76 8,-71 Q22,-68 24,-56 L26,-34 Q22,-29 18,-34 L17,-48 V-33 L12,-31 V-1 H2 L1,-27 H-1 L-2,-1 Z" fill="${c.main}" stroke="${c.line}" stroke-width="2.6" stroke-dasharray="6 4" stroke-linejoin="round"/>` +
      (o.mark ? `<g data-mark="1">${txt(0, -42, "?", { size: 30, font: "head", fill: c.line })}</g>` : ""),
  });

  // A crowd: a row of people seen from the chest up, back row a little higher.
  const CROWD_SHIRTS = ["#3e8ed0", "#c0392b", "#2f8f5b", "#8e6bb0", "#e0a030", "#2f3e5c", "#d1495b", "#5fb3a8"];
  const CROWD_SKIN = ["t2", "t4", "t3", "t5", "t1", "t6"];
  const CROWD_HAIR = ["#2b2118", "#5a3a22", "#1d1d22", "#8a6a3a"];
  const crowdCount = (o) => Math.max(2, Math.min(12, Math.round(CC.num(o.count, 5))));
  // one mood for the whole group: the mouth, plus brows for worried and angry
  function crowdMouth(face, x, y) {
    const m = (d) => path(d, { sw: 1.6 });
    switch (face) {
      case "neutral": return m(`M${x - 3.5},${y - 40} H${x + 3.5}`);
      case "sad": return m(`M${x - 4},${y - 38} Q${x},${y - 42} ${x + 4},${y - 38}`);
      case "worried": return m(`M${x - 4},${y - 39} Q${x - 2},${y - 41} ${x},${y - 39} Q${x + 2},${y - 37} ${x + 4},${y - 39}`) +
        path(`M${x - 8},${y - 51} L${x - 2},${y - 53} M${x + 2},${y - 53} L${x + 8},${y - 51}`, { sw: 1.4 });
      case "angry": return m(`M${x - 4},${y - 38} Q${x},${y - 42} ${x + 4},${y - 38}`) +
        path(`M${x - 8},${y - 53} L${x - 2},${y - 50} M${x + 2},${y - 50} L${x + 8},${y - 53}`, { sw: 1.6 });
      case "shock": return ellipse(x, y - 39.5, 2.6, 3.2, "#7a2020", { sw: 1.2 });
      default: return m(`M${x - 4},${y - 41} Q${x},${y - 38} ${x + 4},${y - 41}`);
    }
  }
  const crowdWidth = (n) => 26 * (n - 1) + 40;
  CC.register("crowd", {
    category: "people", label: "Crowd (a group of people, chest up)",
    size: [144, 78], anchor: [72, 78],
    sizeFor: (o) => [crowdWidth(crowdCount(o)), 78], anchorFor: (o) => [crowdWidth(crowdCount(o)) / 2, 78],
    pointsFor: (o) => ({ top: [0, -78], center: [0, -40] }),
    points: { top: [0, -78], center: [0, -40] },
    options: { count: "number", face: ["smile", "neutral", "sad", "worried", "angry", "shock"] }, defaults: { count: 5, face: "smile" },
    colors: {},
    notes: "Any group: the investing public, employees, residents, protesters, a class suit. count is 2 to 12 people. face sets the whole group's mood (defrauded investors: sad or angry). Feet line at the anchor; give it a label pill or a sign above.",
    draw(o) {
      const n = crowdCount(o), w = crowdWidth(n);
      const one = (i) => {
        const x = -w / 2 + 20 + i * 26, back = i % 2 === 1, y = back ? -8 : 0;
        const skin = SKIN[CROWD_SKIN[i % CROWD_SKIN.length]], shirt = CROWD_SHIRTS[(i * 3) % CROWD_SHIRTS.length];
        return `<g data-person="${i + 1}">` + rect(x - 17, y - 34, 34, 34, shirt, { rx: 11 }) + circle(x, y - 48, 13, skin, { sw: 2.2 }) +
          `<path d="M${x - 13},${y - 50} Q${x - 13},${y - 64} ${x},${y - 63} Q${x + 13},${y - 64} ${x + 13},${y - 50} Q${x + 6},${y - 57} ${x},${y - 56} Q${x - 6},${y - 57} ${x - 13},${y - 50} Z" fill="${CROWD_HAIR[i % CROWD_HAIR.length]}" stroke="${INK}" stroke-width="1.6"/>` +
          circle(x - 4.5, y - 47, 1.7, INK, { sw: 0 }) + circle(x + 4.5, y - 47, 1.7, INK, { sw: 0 }) + crowdMouth(o.face, x, y) + "</g>";
      };
      // back row first, so the front row overlaps it
      let g = "";
      for (let i = 1; i < n; i += 2) g += one(i);
      for (let i = 0; i < n; i += 2) g += one(i);
      return g;
    },
  });

  // Troops: soldiers on the march, rifles on their shoulders.
  const troopCount = (o) => Math.max(2, Math.min(10, Math.round(CC.num(o.count, 4))));
  const troopWidth = (n) => 32 * (n - 1) + 50;
  CC.register("troops", {
    category: "people", label: "Troops (soldiers on the march)", size: [146, 116], anchor: [73, 116],
    sizeFor: (o) => [troopWidth(troopCount(o)), 116], anchorFor: (o) => [troopWidth(troopCount(o)) / 2, 116],
    pointsFor: () => ({ top: [0, -116], center: [0, -60] }), points: { top: [0, -116], center: [0, -60] },
    options: { count: "number", army: ["modern", "japanese-ww2"] }, defaults: { count: 4, army: "modern" },
    colors: { uniform: null, helmet: null },
    notes: "Armed forces on the move: invasion, occupation, armed conflict, a military operation. count is 2 to 10 soldiers, marching right (flip to march left). army japanese-ww2 gives Japanese soldiers of the Second World War (khaki, field caps). For a single soldier use a person with outfit military and headwear helmet.",
    draw(o, c) {
      const n = troopCount(o), w = troopWidth(n), jp = o.army === "japanese-ww2";
      const uni = c.uniform || (jp ? OUTFIT["japanese-ww2"].main : "#5b6b3a"), hat = c.helmet || (jp ? HAT["field-cap"] : "#4d5a30");
      let g = "";
      for (let i = 0; i < n; i++) {
        const x = -w / 2 + 25 + i * 32, skin = SKIN[CROWD_SKIN[i % CROWD_SKIN.length]];
        g += `<g data-soldier="${i + 1}">` +
          path(`M${x - 4},-40 L${x - 14},-2 M${x + 4},-40 L${x + 12},-2`, { stroke: INK, sw: 9 }) + path(`M${x - 4},-40 L${x - 14},-2 M${x + 4},-40 L${x + 12},-2`, { stroke: uni, sw: 6 }) +
          ellipse(x - 15, -2, 6, 3, INK, { sw: 0 }) + ellipse(x + 13, -2, 6, 3, INK, { sw: 0 }) +
          rect(x - 12, -76, 24, 38, uni, { rx: 8, sw: 2 }) + path(`M${x + 10},-70 L${x + 26},-102`, { stroke: "#3a3a32", sw: 4 }) +
          (jp ? `<g data-fieldcap="1">` + poly([[x - 7, -96], [x - 15, -94], [x - 16, -77], [x - 9, -76]], hat, { sw: 1.8 }) + "</g>" + rect(x - 12, -42, 24, 5, "#5a4326", { sw: 1.2 }) +
            poly([[x + 2, -76], [x + 10, -76], [x + 9, -71], [x + 3, -71]], "#c62828", { sw: 1 }) : "") +
          circle(x, -88, 11, skin, { sw: 2 }) + (jp
            ? `<path d="M${x - 12},-93 Q${x - 11},-105 ${x},-104 Q${x + 11},-105 ${x + 12},-93 Z" fill="${hat}" stroke="${INK}" stroke-width="2"/>` +
              poly([[x + 4, -93], [x + 19, -92], [x + 12, -89]], "#3a3122", { sw: 1.2 }) + star(x + 2, -98.5, 3.4, "#f5c518")
            : `<path d="M${x - 13},-88 Q${x - 13},-106 ${x},-106 Q${x + 13},-106 ${x + 13},-88 Z" fill="${hat}" stroke="${INK}" stroke-width="2"/>`) +
          circle(x + 4, -86, 1.6, INK, { sw: 0 }) + path(`M${x - 10},-68 L${x + 12},-58`, { stroke: INK, sw: 1.6 }) + "</g>";
      }
      return g;
    },
  });
})(CC);

if (typeof module !== "undefined") module.exports = CC;
