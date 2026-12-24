/* Objects. Anchor = bottom center unless the notes say otherwise. Objects can stand
   on their own or be held by a person (person option "holds"). */
var CC = (typeof window !== "undefined" ? window : globalThis).CC ||
  ((typeof window !== "undefined" ? window : globalThis).CC = {});

(function (CC) {
  const { rect, txt, path, poly, circle, ellipse, tw } = CC.svg;
  const INK = CC.INK;
  const fit = (CC.art && CC.art.fit) || ((t, w, m) => Math.min(m, w / (String(t).length * 0.5)));
  const lines = (x0, y0, x1, n, gap = 9, col = "#b9b9c4") => {
    let s = "";
    for (let i = 0; i < n; i++) s += path(`M${x0},${y0 + i * gap} H${x1 - (i % 3) * 8}`, { stroke: col, sw: 3 });
    return s;
  };

  CC.register("document", {
    category: "objects", label: "Document (paper with title)", size: [70, 90], anchor: [35, 90],
    points: { top: [0, -90], center: [0, -45] },
    options: { title: "text", lines: "number" }, defaults: { title: "", lines: 5 },
    colors: { main: "#ffffff", fold: "#d8d8de" },
    notes: "A letter, order, rule or any paper. title may use \\n for two lines. Put a stamp item on top for ADVISORY, VOID and the like.",
    draw(o, c) {
      const w = 70, h = 90, x = -35, y = -90, f = 14;
      let g = `<path d="M${x},${y} H${x + w - f} L${x + w},${y + f} V${y + h} H${x} Z" fill="${c.main}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` +
        `<path d="M${x + w - f},${y} V${y + f} H${x + w}" fill="${c.fold}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
      let ty = y + 26;
      if (o.title) {
        const t = String(o.title), size = fit(t.split("\n").reduce((a, b) => (a.length > b.length ? a : b)), w - 14, 11, 0.56);
        ty = y + f + 4 + size * 0.8;  // first line starts below the folded corner
        g += txt(0, ty, t, { size, maxw: w - 8 });
        ty += size * 1.2 * (t.split("\n").length - 1) + 10;
      }
      const n = Math.min(o.lines, Math.floor((y + h - 8 - ty) / 9) + 1);
      return g + lines(x + 8, ty, x + w - 8, Math.max(0, n));
    },
  });

  CC.register("share-certificates", {
    category: "objects", label: "Stack of share certificates", size: [64, 48], anchor: [32, 48],
    points: { top: [0, -48], center: [0, -24] },
    options: { text: "text" }, defaults: { text: "SHARES" }, colors: { main: "#e6f4dc", seal: "#d4a017" },
    draw(o, c) {
      let g = "";
      for (let i = 2; i >= 0; i--) g += rect(-32 + i * 4, -46 + i * 4, 56, 36, c.main, { rx: 2, sw: 1.8 });
      const size = fit(o.text, 44, 9, 0.56);
      return g + txt(-4, -24, o.text, { size, maxw: 50 }) + circle(14, -16, 4, c.seal, { sw: 1.2 }) + path("M-26,-18 H4", { stroke: "#9ab38c", sw: 2 });
    },
  });

  CC.register("briefcase", {
    category: "objects", label: "Briefcase", size: [46, 38], anchor: [23, 38],
    points: { top: [0, -38], center: [0, -17] },
    options: {}, defaults: {}, colors: { main: "#7a4b2a" },
    draw: (o, c) => rect(-23, -30, 46, 30, c.main, { rx: 4, sw: 2.2 }) + path("M-8,-30 V-37 H8 V-30", { sw: 2.4 }) + path("M-23,-18 H23", { sw: 1.6 }) + rect(-4, -21, 8, 6, "#d4a017", { rx: 1, sw: 1.2 }),
  });

  CC.register("megaphone", {
    category: "objects", label: "Megaphone (points right)", size: [54, 34], anchor: [27, 34],
    points: { mouth: [10, -17], handle: [-18, -10] },
    options: {}, defaults: {}, colors: { main: "#e0392b" },
    draw: (o, c) => poly([[-24, -21], [6, -32], [6, -2], [-24, -13]], c.main, { sw: 2 }) + rect(-27, -22, 6, 10, "#555", { rx: 2, sw: 1.6 }) +
      path("M12,-26 Q18,-17 12,-8 M18,-30 Q26,-17 18,-4", { sw: 2 }),
  });

  CC.register("cash", {
    category: "objects", label: "Cash (bills)", size: [56, 30], anchor: [28, 30],
    points: { top: [0, -30], center: [0, -15] },
    options: { text: "text" }, defaults: { text: "₱" }, colors: { main: "#7fc77a" },
    draw(o, c) {
      const size = fit(o.text, 30, 14, 0.56);
      return rect(-24, -28, 48, 22, c.main, { rx: 2, sw: 1.8 }) + rect(-28, -24, 48, 22, c.main, { rx: 2, sw: 1.8 }) +
        ellipse(-4, -13, 9, 7, "#ffffff55", { sw: 1.2 }) + txt(-4, -13 + size * 0.36, o.text, { size, maxw: 40 });
    },
  });

  CC.register("price-tag", {
    category: "objects", label: "Price tag (title and text)", size: [170, 104], anchor: [85, 104],
    points: { hole: [-70, -52], center: [5, -52], top: [0, -104] },
    options: { title: "text", text: "text" }, defaults: { title: "PRICE", text: "" }, colors: { main: "#ffe08a", string: INK },
    notes: "text may use \\n line breaks; keep each line under about 22 characters.",
    draw(o, c) {
      let g = path("M-70,-52 C-84,-60 -88,-88 -76,-101", { stroke: c.string, sw: 2 }) +
        poly([[-78, -102], [62, -102], [85, -52], [62, -2], [-78, -2]], c.main) + circle(-70, -52, 7, "#fff", { sw: 2 });
      g += txt(0, -78, o.title, { size: 20, font: "head" });
      if (o.text) {
        const ls = String(o.text).split("\n"), size = Math.min(12, 54 / ls.length);
        g += txt(0, -60 + size * 0.36, o.text, { size });
      }
      return g;
    },
  });

  CC.register("crown", {
    category: "objects", label: "Crown (control, power)", size: [76, 44], anchor: [38, 44],
    points: { top: [0, -44], center: [0, -20] },
    options: {}, defaults: {}, colors: { main: "#f5c518", gem: "#e0392b" },
    draw: (o, c) => poly([[-33, -4], [-37, -36], [-18, -19], [0, -42], [18, -19], [37, -36], [33, -4]], c.main) +
      [[-37, -36], [0, -42], [37, -36]].map(([x, y]) => circle(x, y, 4.4, c.gem, { sw: 1.5 })).join(""),
  });

  CC.register("door", {
    category: "objects", label: "Door (optional sign above)", size: [40, 70], anchor: [20, 70],
    sizeFor: (o) => [o.sign ? Math.max(40, tw(o.sign, 11) + 16) : 40, o.sign ? 96 : 70],
    anchorFor: (o) => [o.sign ? Math.max(40, tw(o.sign, 11) + 16) / 2 : 20, o.sign ? 96 : 70],
    pointsFor: (o) => ({ top: [0, o.sign ? -96 : -70], knob: [12, -35], center: [0, -35] }),
    options: { sign: "text" }, defaults: { sign: "" }, colors: { main: "#c0392b", sign: "#1f7a3a" },
    draw(o, c) {
      let g = rect(-20, -70, 40, 70, c.main, { rx: 2 }) + rect(-14, -62, 28, 22, "#00000018", { rx: 1, sw: 1.2 }) + circle(12, -35, 2.6, "#f5c518", { sw: 1.2 });
      if (o.sign) {
        const w = tw(o.sign, 11) + 14;
        g += rect(-w / 2, -96, w, 20, c.sign, { rx: 10, sw: 2 }) + txt(0, -82, o.sign, { size: 11, fill: "#fff" });
      }
      return g;
    },
  });

  CC.register("podium", {
    category: "objects", label: "Podium or lectern (optional front text)", size: [76, 70], anchor: [38, 70],
    points: { top: [0, -70], center: [0, -35] },
    options: { text: "text" }, defaults: { text: "" }, colors: { main: "#9b6a43", top: "#b98458" },
    notes: "Draw the person first, then the podium, so the podium hides the legs.",
    draw(o, c) {
      let g = poly([[-30, -62], [30, -62], [24, 0], [-24, 0]], c.main) + rect(-38, -70, 76, 10, c.top, { rx: 2, sw: 2 });
      if (o.text) g += txt(0, -28, o.text, { size: fit(o.text, 44, 14, 0.43), font: "head", fill: "#fff", maxw: 52 });
      return g;
    },
  });

  CC.register("crate", {
    category: "objects", label: "Crate or platform (optional front text)", size: [86, 36], anchor: [43, 36],
    points: { top: [0, -36], center: [0, -18] },
    options: { text: "text" }, defaults: { text: "" }, colors: { main: "#c9b28a" },
    notes: "A person can stand on it: put the person's feet at the crate's top point.",
    draw(o, c) {
      let g = rect(-43, -36, 86, 36, c.main, { rx: 2 }) + path("M-43,-24 H43 M-43,-12 H43", { stroke: "#00000022", sw: 1.5 });
      if (o.text) g += txt(0, -12, o.text, { size: fit(o.text, 70, 14, 0.43), font: "head", maxw: 80 });
      return g;
    },
  });

  CC.register("checklist", {
    category: "objects", label: "Checklist (each line starts with + or x)", size: [220, 90], anchor: [0, 0],
    sizeFor: (o) => [Math.max(120, Math.max(...o.items.map((s) => tw(String(s).slice(1).trim(), 13))) + 46), o.items.length * 26 + 14],
    anchorFor: () => [0, 0],
    pointsFor: (o) => ({ top_left: [0, 0] }),
    options: { items: "list" }, defaults: { items: ["+ first point", "x second point"] },
    colors: { main: "#ffffff", yes: "#1f7a3a", no: "#c62828" },
    notes: "Anchor is the top-left corner. Lines starting with + get a green check, lines starting with x a red cross.",
    draw(o, c) {
      const [w, h] = [Math.max(120, Math.max(...o.items.map((s) => tw(String(s).slice(1).trim(), 13))) + 46), o.items.length * 26 + 14];
      let g = rect(0, 0, w, h, c.main, { rx: 6, sw: 2.5 });
      o.items.forEach((s, i) => {
        const ok = String(s).trim().startsWith("+"), y = 26 + i * 26;
        g += (ok ? path(`M12,${y - 6} l5,6 l9,-12`, { stroke: c.yes, sw: 3.2 }) : path(`M12,${y - 12} l12,12 M24,${y - 12} l-12,12`, { stroke: c.no, sw: 3.2 })) +
          txt(34, y, String(s).trim().slice(1).trim(), { size: 13, anchor: "start", fill: ok ? INK : c.no });
      });
      return g;
    },
  });
})(CC);

/* ---------------------------------------------------------------- more objects */
(function (CC) {
  const { rect, txt, path, poly, circle, ellipse, tw } = CC.svg;
  const INK = CC.INK;
  const fit = CC.art.fit;

  // size [w, h]; anchor = bottom centre
  function obj(name, label, size, colors, draw, extra = {}) {
    const [w, h] = size;
    CC.register(name, Object.assign({
      category: "objects", label, size, anchor: [w / 2, h],
      points: { top: [0, -h], center: [0, -h / 2] }, options: {}, defaults: {}, colors, draw,
    }, extra));
  }
  const textOpt = (def) => ({ options: { text: "text" }, defaults: { text: def } });
  const paperTitle = (title, w, y, max = 11) => (title ? txt(0, y, title, { size: fit(String(title).split("\n").reduce((a, b) => (a.length > b.length ? a : b)), w, max, 0.56), maxw: w + 4 }) : "");
  const docDraw = (o, c) => CC.get("document").draw(Object.assign({ lines: 4 }, o), c);

  // papers
  obj("contract", "Contract (title, text, two signatures)", [70, 90], { main: "#ffffff", fold: "#d8d8de", ink: "#2b5797" }, (o, c) =>
    docDraw({ title: o.title, lines: 3 }, c) + path("M-28,-18 q4,-8 8,0 t8,0 M4,-18 q4,-8 8,0 t8,0", { stroke: c.ink, sw: 1.8 }) + path("M-28,-12 H-6 M4,-12 H26", { sw: 1.2 }),
    { options: { title: "text" }, defaults: { title: "CONTRACT" } });

  obj("deed", "Deed (rolled paper with ribbon)", [74, 92], { main: "#f6edd6", ribbon: "#c0392b" }, (o, c) =>
    rect(-32, -84, 64, 76, c.main, { sw: 2.2 }) + ellipse(0, -84, 35, 6, c.main, { sw: 2 }) + ellipse(0, -8, 35, 6, c.main, { sw: 2 }) +
    paperTitle(o.title, 54, -64, 10) + [0, 1, 2].map((i) => path(`M-22,${-48 + i * 9} H22`, { stroke: "#c9bfa6", sw: 2.5 })).join("") +
    poly([[-6, -14], [0, -2], [6, -14]], c.ribbon, { sw: 1.4 }) + circle(0, -16, 6, c.ribbon, { sw: 1.4 }),
    { options: { title: "text" }, defaults: { title: "DEED OF SALE" } });

  obj("land-title", "Land title (framed certificate with seal)", [74, 94], { main: "#fbf6e6", frame: "#2f6f4f", seal: "#d4a017" }, (o, c) =>
    rect(-36, -92, 72, 92, c.main, { sw: 2.4 }) + rect(-31, -87, 62, 82, "none", { stroke: c.frame, sw: 2 }) + paperTitle(o.title, 54, -72, 10) +
    [0, 1, 2].map((i) => path(`M-22,${-56 + i * 9} H22`, { stroke: "#c9c2a8", sw: 2.5 })).join("") + circle(16, -18, 8, c.seal, { sw: 1.6 }) + path("M12,-10 l-3,9 M20,-10 l3,9", { stroke: c.seal, sw: 2 }),
    { options: { title: "text" }, defaults: { title: "LAND TITLE" } });

  // batch 5 (family-law papers). certificate, writ and dna-test share the document's size and anchor,
  // so any of them can replace a document in a panel, or in a hand, without moving anything.
  const paperTitleAt = (title, w, top, max = 10) => {
    if (!title) return { svg: "", next: top + 16 };
    const t = String(title), rows = t.split("\n"), size = fit(rows.reduce((a, b) => (a.length > b.length ? a : b)), w, max, 0.56);
    return { svg: txt(0, top + size * 0.8, t, { size, maxw: w + 4 }), next: top + size * 0.8 + size * 1.2 * (rows.length - 1) + 9 };
  };
  const seal = (x, y, r, fill) => `<g data-seal="1">` + poly([[x - r * 0.6, y + r * 0.5], [x - r, y + r * 2], [x - r * 0.15, y + r * 1.35]], fill, { sw: 1.2 }) +
    poly([[x + r * 0.6, y + r * 0.5], [x + r, y + r * 2], [x + r * 0.15, y + r * 1.35]], fill, { sw: 1.2 }) +
    circle(x, y, r, fill, { sw: 1.6 }) + circle(x, y, r * 0.55, "none", { stroke: "#ffffff", sw: 1.2 }) + "</g>";

  obj("certificate", "Certificate (bordered paper with a ribbon seal)", [70, 90], { main: "#fbf6e6", frame: "#2e5c9a", seal: "#c0392b" }, (o, c) => {
    const t = paperTitleAt(o.title, 48, -80);
    const n = Math.max(0, Math.min(3, Math.floor((-36 - t.next) / 8) + 1));
    return rect(-35, -90, 70, 90, c.main, { sw: 2.4 }) + rect(-30, -85, 60, 80, "none", { stroke: c.frame, sw: 1.8 }) +
      [[-30, -85], [30, -85], [-30, -5], [30, -5]].map(([x, y]) => circle(x, y, 2.6, c.frame, { sw: 0, stroke: "none" })).join("") + t.svg +
      Array.from({ length: n }, (_, i) => path(`M-19,${CC.r2(t.next + i * 8)} H19`, { stroke: "#c9c2a8", sw: 2.4 })).join("") + seal(0, -24, 8, c.seal);
  }, { options: { title: "text" }, defaults: { title: "CERTIFICATE" },
    notes: "An official record or certificate: birth, baptismal, marriage or death certificate, a civil registry record, a decree of adoption, a stock or gift certificate. title may use \\n for two lines (BIRTH\\nCERTIFICATE reads better than one long line). Same size as document, so a person can hold it the same way. Put a stamp on top for VOID, SIMULATED, CANCELLED and the like." });

  obj("writ", "Writ or court order (legal paper with a wax seal)", [70, 90], { main: "#ffffff", fold: "#d8d8de", margin: "#c0392b", seal: "#a8232f" }, (o, c) => {
    const t = String(o.title || ""), rows = t.split("\n"), size = t ? fit(rows.reduce((a, b) => (a.length > b.length ? a : b)), 44, 10, 0.56) : 0;
    const ty = -90 + 14 + 4 + size * 0.8, next = t ? ty + size * 1.2 * (rows.length - 1) + 9 : -66;
    const n = Math.max(0, Math.min(4, Math.floor((-34 - next) / 8) + 1));
    return docDraw({ title: "", lines: 0 }, c) + path("M-27,-84 V-6 M-24,-84 V-6", { stroke: c.margin, sw: 1.1 }) +
      (t ? txt(4, ty, t, { size, maxw: 48 }) : "") +
      Array.from({ length: n }, (_, i) => path(`M-18,${CC.r2(next + i * 8)} H${27 - (i % 3) * 7}`, { stroke: "#b9b9c4", sw: 2.4 })).join("") +
      seal(-9, -22, 7, c.seal) + path("M6,-14 q4,-8 8,0 t8,0", { stroke: "#2b5797", sw: 1.6 }) + path("M6,-9 H24", { sw: 1.1 });
  }, { options: { title: "text" }, defaults: { title: "WRIT" },
    notes: "A paper that comes from a court: a writ of execution, attachment, habeas corpus, amparo or injunction, a temporary restraining order, a summons, a subpoena, a hold departure order. title may use \\n for two lines (WRIT OF\\nEXECUTION). Same size as document. For a pleading a party files (petition, complaint, motion) use document." });

  // second round (2026-12-24): papers and marks that must not be mistaken for a plain document
  const sheet = (x, y, w, h, fill, rx = 1) => rect(x, y, w, h, fill, { rx, sw: 2.2 });
  const oneLine = (t, x, y, w, max, o = {}) => (t ? txt(x, y, t, Object.assign({ size: fit(t, w, max, 0.6), maxw: w + 4 }, o)) : "");
  // a round seal with a toothed edge
  const toothed = (x, y, r, fill) => poly(Array.from({ length: 40 }, (_, i) => {
    const a = (i * Math.PI) / 20, rr = i % 2 ? r * 0.87 : r;
    return [CC.r2(x + rr * Math.cos(a)), CC.r2(y + rr * Math.sin(a))];
  }), fill, { sw: 1.6 });

  obj("telegram", "Telegram (a form with pasted tape strips)", [72, 50], { main: "#f6d87c", band: "#27496d", tape: "#fffdf4" }, (o, c) => {
    const strip = (y, turn, words) => `<g data-tape="1" transform="rotate(${turn} 0 ${y})">` + rect(-31, y - 4, 62, 8, c.tape, { rx: 0, sw: 1 }) +
      path(words, { stroke: INK, sw: 2.6 }) + "</g>";
    return sheet(-36, -50, 72, 50, c.main, 2) + rect(-36, -50, 72, 15, c.band, { rx: 2, sw: 1.8 }) + oneLine(o.text, 0, -39, 62, 11, { fill: "#ffffff" }) +
      strip(-27, -1.5, "M-27,-27 h9 m3,0 h15 m3,0 h6 m3,0 h13") + strip(-17, 1.2, "M-27,-17 h14 m3,0 h7 m3,0 h18 m3,0 h5") +
      strip(-7, -0.8, "M-27,-7 h6 m3,0 h12 m3,0 h10");
  }, Object.assign(textOpt("TELEGRAM"), { notes: "A telegram, cable, telex or wireless message: an urgent message sent by wire. text is the heading (TELEGRAM, CABLE, TELEX, WIRELESS, WIRE). Put its words in a box bubble. Same size as letter; a person can hold it (holds_scale about 1.5)." }));

  obj("payslip", "Payslip or pay envelope", [70, 90], { main: "#ffffff", band: "#2f7d4f", edge: "#d9ecd9", envelope: "#c9a36a", minus: "#c62828" }, (o, c) => {
    const less = o.deductions === true;
    const minus = (x, y) => path(`M${x},${y} h6`, { stroke: c.minus, sw: 2.6 });
    if (o.kind === "envelope") {
      return `<g data-envelope="1">` + rect(-26, -88, 24, 44, "#7fc77a", { rx: 1, sw: 1.8 }) + circle(-14, -74, 6, "#ffffff77", { sw: 1.2 }) +
        rect(-6, -80, 34, 40, c.main, { rx: 1, sw: 1.8 }) + [0, 1, 2].map((i) => path(`M-1,${-72 + i * 7} h13`, { stroke: "#9aa0a8", sw: 2 }) +
          (less && i ? minus(15, -72 + i * 7) : path(`M16,${-72 + i * 7} h7`, { stroke: INK, sw: 2 }))).join("") +
        sheet(-34, -56, 68, 56, c.envelope, 3) + path("M-34,-56 Q0,-38 34,-56", { sw: 1.8 }) +
        oneLine(o.title, 0, -17, 56, 14) + (less ? circle(24, -38, 8, "#ffffff", { sw: 1.8 }) + path("M20,-38 h8", { stroke: c.minus, sw: 3 }) : "") + "</g>";
    }
    let g = sheet(-35, -90, 70, 90, c.main) + [-35, 27].map((x) => rect(x, -90, 8, 90, c.edge, { rx: 0, sw: 1.2 }) +
      [-82, -66, -50, -34, -18, -7].map((y) => circle(x + 4, y, 2, "#ffffff", { sw: 1 })).join("")).join("") +
      rect(-27, -90, 54, 17, c.band, { rx: 0, sw: 1.6 }) + oneLine(o.title, 0, -77.5, 46, 11, { fill: "#ffffff" }) +
      path("M7,-70 V-27", { stroke: "#9aa0a8", sw: 1.2 });
    [-64, -55, -46, -37].forEach((y, i) => {
      const off = less && i > 0;
      g += path(`M-22,${y} h${[22, 17, 24, 19][i]}`, { stroke: "#9aa0a8", sw: 2.6 }) +
        (off ? `<g data-deduction="1">${minus(10, y)}${path(`M18,${y} h6`, { stroke: c.minus, sw: 2.6 })}</g>` : path(`M12,${y} h11`, { stroke: INK, sw: 2.6 }));
    });
    return g + rect(-23, -24, 46, 18, c.edge, { rx: 2, sw: 1.8 }) + txt(-10, -11, "₱", { size: 13 }) + path("M0,-15 h17", { sw: 4 });
  }, { options: { kind: ["slip", "envelope"], deductions: [false, true], title: "text" }, defaults: { kind: "slip", deductions: false, title: "PAYSLIP" },
    notes: "Wages: a payslip or payroll entry, backwages, salary, a missing wage. kind envelope is a pay envelope with cash (title PAY or SWELDO reads well). deductions true shows red minus lines: check-off, union dues, charges taken from pay. Same size as document." });

  obj("notary-seal", "Notarized document or notary's seal", [70, 90], { main: "#ffffff", fold: "#d8d8de", seal: "#d4a017", ink: "#2b5797" }, (o, c) => {
    const big = (x, y, r) => `<g data-notary="1">` + toothed(x, y, r, c.seal) + circle(x, y, r * 0.7, "#fff3c4", { sw: 1.4 }) +
      txt(x, y - r * 0.04, "NOTARY", { size: CC.r2(r * 0.31), maxw: r * 1.4 }) + txt(x, y + r * 0.34, "PUBLIC", { size: CC.r2(r * 0.31), maxw: r * 1.4 }) + "</g>";
    if (o.kind === "seal") return big(0, -32, 32);
    return docDraw({ title: o.title, lines: 2 }, c) + path("M-28,-12 q3,-9 6,-1 t6,-2 q3,-6 6,1", { stroke: c.ink, sw: 1.8 }) + path("M-29,-7 H-6", { sw: 1.2 }) +
      poly([[4, -14], [-1, -1], [9, -6]], "#c0392b", { sw: 1.2 }) + poly([[24, -14], [29, -1], [19, -6]], "#c0392b", { sw: 1.2 }) + big(14, -28, 20);
  }, { options: { kind: ["document", "seal"], title: "text" }, defaults: { kind: "document", title: "" },
    sizeFor: (o) => (o.kind === "seal" ? [64, 64] : [70, 90]), anchorFor: (o) => (o.kind === "seal" ? [32, 64] : [35, 90]),
    points: { top: [0, -90], center: [0, -45] }, pointsFor: (o) => (o.kind === "seal" ? { top: [0, -64], center: [0, -32] } : { top: [0, -90], center: [0, -45] }),
    notes: "Notarization: a notarized or public document (kind document, same size as document; title names it) or the notary's seal by itself (kind seal). Put a stamp on top for FAKE or NOT NOTARIZED." });

  obj("case-folder", "Case folder (a docket or case file)", [70, 90], { main: "#e0b260", back: "#c4913f", label: "#ffffff" }, (o, c) =>
    `<path d="M-35,-4 V-80 H0 L6,-90 H28 L33,-80 H35 V-4 Z" fill="${c.back}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` +
    `<g transform="rotate(4 0 -60)">${rect(-27, -82, 54, 40, "#ffffff", { rx: 1, sw: 1.6 })}${path("M-20,-76 H18", { stroke: "#b9b9c4", sw: 2.4 })}</g>` +
    sheet(-35, -70, 70, 70, c.main, 3) + rect(-27, -56, 54, 26, c.label, { rx: 2, sw: 1.8 }) +
    (o.title ? txt(0, String(o.title).includes("\n") ? -45 : -39, o.title, { size: fit(String(o.title).split("\n").reduce((a, b) => (a.length > b.length ? a : b)), 48, 11, 0.6), maxw: 52 }) : "") +
    path("M-22,-20 H22 M-22,-12 H10", { stroke: "#8a6428", sw: 2.4 }),
    { options: { title: "text" }, defaults: { title: "CASE FILE" },
      notes: "A case, a docket or a case record: the file of a suit, a case number, evidence dossiers, a decision cited as a file. title goes on the label (a G.R. number or a case name, \\n for two lines). Same size as document." });

  obj("signature", "Signature (a scribble over a line)", [76, 34], { ink: "#1f4e99", forged: "#c62828", line: INK }, (o, c) => {
    const fake = o.forged === true, ink = fake ? c.forged : c.ink;
    const scribble = fake
      ? "M-30,-16 l3,-8 l3,-5 l1,6 l-3,9 l5,-6 l3,-5 l1,8 l4,-4 l3,-4 l1,7 l4,-3 l2,-9 l4,-5 l-1,8 l-3,10 l6,-6 l3,1 l3,-4 l2,5 l5,-3"
      : "M-30,-14 C-22,-34 -14,-32 -20,-18 C-24,-8 -15,-12 -10,-21 C-9,-12 -5,-12 0,-19 C0,-11 5,-12 9,-18 C12,-32 22,-32 15,-18 C10,-8 16,-11 22,-17 Q27,-20 32,-18";
    return `<g data-sign="${fake ? "forged" : "true"}">` + path(scribble, { stroke: ink, sw: 2.8 }) + "</g>" +
      path(fake ? "M-34,-10 H24" : "M-34,-10 H34", { stroke: c.line, sw: 1.4 }) +
      (fake ? circle(31, -11, 7.5, "#ffffff", { stroke: c.forged, sw: 1.8 }) + txt(31, -7, "?", { size: 12, fill: c.forged }) : "") +
      oneLine(o.text, fake ? -5 : 0, -1, 60, 8);
  }, { options: { forged: [false, true], text: "text" }, defaults: { forged: false, text: "" },
    notes: "A signature, on its own or laid over any paper: signing, consent, authority, a signature specimen. forged true is a shaky red copy with a question mark: forgery, a disputed signature. text prints a name under the line; leave it empty for no name." });

  obj("ticket", "Ticket (airline or admission stub)", [84, 46], { main: "#ffffff", band: "#2e6db4", admit: "#f6b93b" }, (o, c) => {
    const tear = path("M18,-42 V-4", { sw: 1.6 }).replace("/>", ' stroke-dasharray="3 3"/>');
    if (o.kind === "admission") {
      return `<path d="M-41,-44 H41 V-30 Q34,-23 41,-16 V-2 H-41 V-16 Q-34,-23 -41,-30 Z" fill="${c.admit}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` + tear +
        oneLine(o.title, -10, -26, 42, 13) + txt(-10, -11, "★ ★ ★", { size: 8, maxw: 40 }) +
        `<g transform="translate(29,-23)">${[-7, -3, 0, 4, 7].map((x, i) => path(`M${x},-12 V12`, { sw: i % 2 ? 1 : 2.4 })).join("")}</g>`;
    }
    return `<g data-airline="1">` + sheet(-41, -44, 82, 42, c.main, 4) + rect(-41, -44, 82, 13, c.band, { rx: 3, sw: 1.6 }) + tear +
      oneLine(o.title, -11, -34, 50, 10, { fill: "#ffffff" }) +
      // a plane seen from above, flying right
      `<path transform="translate(-12,-19)" d="M13,0 Q12,-2.5 8,-2.5 H2 L-5,-11 H-9 L-5,-2.5 H-10 L-13,-6 H-15.5 L-14,0 L-15.5,6 H-13 L-10,2.5 H-5 L-9,11 H-5 L2,2.5 H8 Q12,2.5 13,0 Z" fill="${c.band}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>` +
      path("M-35,-8 h12 M-9,-8 h19", { stroke: "#9aa0a8", sw: 2.4 }) + [23, 26, 30, 33, 36].map((x, i) => path(`M${x},-26 V-8`, { sw: i % 2 ? 2.6 : 1.2 })).join("") + "</g>";
  }, { options: { kind: ["airline", "admission"], title: "text" }, defaults: { kind: "airline", title: "TICKET" },
    notes: "A ticket. kind airline is a plane ticket: a flight, carriage of passengers, a travel agency. kind admission is a cinema or show stub: admission fees, amusement tax, a lottery or raffle. A person can hold it (holds_scale about 1.6)." });

  obj("receipt", "Receipt (a torn-off till strip)", [50, 90], { main: "#ffffff", total: "#fff3c4" }, (o, c) => {
    const teeth = (y, d) => Array.from({ length: 9 }, (_, i) => `${-23 + i * 5.75},${y + (i % 2 ? d : 0)}`);
    return `<path d="M${teeth(-89, 4).join(" L")} L${teeth(-1, -4).reverse().join(" L")} Z" fill="${c.main}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` +
      oneLine(o.title, 0, -72, 40, 10) +
      [-61, -52, -43].map((y, i) => path(`M-17,${y} h${[17, 12, 19][i]} M8,${y} h9`, { stroke: "#9aa0a8", sw: 2.6 })).join("") +
      path("M-18,-34 H18", { sw: 1.4 }).replace("/>", ' stroke-dasharray="3 3"/>') +
      rect(-18, -28, 36, 17, c.total, { rx: 2, sw: 1.6 }) + txt(-8, -15.5, "₱", { size: 12 }) + path("M1,-19.5 h12", { sw: 3.6 });
  }, { options: { title: "text" }, defaults: { title: "RECEIPT" },
    notes: "Proof of payment or of money received: a receipt, an official receipt, a loan or claim receipt, a voucher. title is the heading (RECEIPT, O.R.). A person can hold it (holds_scale about 1.5)." });

  // a thumbprint: ridges looping inside one another, about 34 wide and 44 tall round (0, 0)
  const ridges = (col) => `<g data-ridges="1"><ellipse cx="0" cy="0" rx="18" ry="23" fill="${col}" fill-opacity="0.14" stroke="none"/>` +
    path("M-16,9 C-20,-12 -10,-21 0,-21 C11,-21 18,-12 17,2 C17,9 15,15 12,18 M-11,17 C-12,12 -13,6 -12,-2 C-11,-12 -6,-15 0,-15 C8,-15 12,-9 12,0 C12,9 10,16 6,21 " +
      "M-5,20 C-6,13 -7,6 -7,-1 C-6,-7 -3,-9 1,-9 C5,-9 7,-5 6,2 C6,10 4,17 1,22 M0,15 C0,9 -2,4 -1,-1 C0,-4 2,-3 1,2", { stroke: col, sw: 2.5 }) + "</g>";
  obj("thumbprint", "Thumbmark (by itself or on a paper)", [40, 50], { ink: "#3d3a8c", main: "#ffffff", fold: "#d8d8de" }, (o, c) =>
    o.kind === "paper"
      ? docDraw({ title: o.title, lines: 2 }, c) + `<g transform="translate(2,-27) scale(0.86)">${ridges(c.ink)}</g>` + path("M-24,-6 H24", { sw: 1.4 })
      : `<g transform="translate(0,-25)">${ridges(c.ink)}</g>`,
    { options: { kind: ["mark", "paper"], title: "text" }, defaults: { kind: "mark", title: "" },
      sizeFor: (o) => (o.kind === "paper" ? [70, 90] : [40, 50]), anchorFor: (o) => (o.kind === "paper" ? [35, 90] : [20, 50]),
      pointsFor: (o) => (o.kind === "paper" ? { top: [0, -90], center: [0, -45] } : { top: [0, -50], center: [0, -25] }),
      notes: "A thumbmark used as a signature, often by a person who cannot write. kind mark is the print alone, to lay on a deed or other paper. kind paper is a thumbmarked paper a person can hold (title names it), same size as document." });

  obj("torn-paper", "Torn paper (ripped in two)", [92, 90], { main: "#ffffff" }, (o, c) => {
    const t = String(o.title || ""), cut = Math.ceil(t.length / 2), size = t ? fit(t.slice(0, cut), 25, 11, 0.62) : 0;
    const half = (side, turn, pts, word, wx) => `<g data-half="${side}" transform="rotate(${turn} ${side === "left" ? -20 : 20} -40)">` + poly(pts, c.main, { sw: 2.2 }) +
      (word ? txt(wx, -66, word, { size, maxw: 30 }) : "") + [-52, -42, -32, -22].map((y, i) => path(`M${wx - 11},${y} h${22 - (i % 2) * 5}`, { stroke: "#b9b9c4", sw: 2.6 })).join("") + "</g>";
    const edge = [[0, -82], [-7, -70], [2, -60], [-8, -47], [1, -36], [-7, -23], [0, -8]];
    return half("left", -7, [[-39, -82], ...edge.map(([x, y]) => [x - 4, y]), [-39, -8]], t.slice(0, cut), -23) +
      half("right", 7, [[39, -82], [39, -8], ...edge.slice().reverse().map(([x, y]) => [x + 6, y])], t.slice(cut), 24);
  }, { options: { title: "text" }, defaults: { title: "CONTRACT" },
    notes: "A paper torn in two: a contract torn up, a repudiated or revoked agreement, a destroyed will or deed. title is split across the two halves; keep it to one word." });

  obj("credit-card", "Credit card", [66, 44], { main: "#2f3e6b", chip: "#e2b93b", ink: "#ffffff" }, (o, c) =>
    sheet(-32, -42, 64, 42, c.main, 6) + rect(-25, -30, 14, 11, c.chip, { rx: 2.5, sw: 1.4 }) + path("M-25,-24.5 h14 M-18,-30 v11", { sw: 0.8 }) +
    path("M-6,-29 q4,4.5 0,9 M-1,-31 q6,6.5 0,13", { stroke: c.ink, sw: 1.6 }) +
    [-26, -12, 2, 16].map((x) => [0, 3, 6, 9].map((d) => circle(x + d, -12, 1.1, c.ink, { sw: 0, stroke: "none" })).join("")).join("") +
    oneLine(o.text, 0, -34, 54, 7, { fill: c.ink }) + path("M-25,-5 h20", { stroke: c.ink, sw: 2 }),
    Object.assign(textOpt("CREDIT"), { notes: "A credit card: card charges, support or expenses paid by card, a card debt. text is printed along the top. Same size as id-card; a person can hold it (holds_scale about 1.3)." }));

  obj("x-ray", "X-ray or scan film", [70, 90], { main: "#14283d", bone: "#dcecf7", clip: "#b8bec7" }, (o, c) => {
    const bone = { stroke: c.bone, sw: 3 };
    let pic;
    if (o.part === "scan") {
      pic = [[-14, -66], [14, -66], [-14, -40], [14, -40]].map(([x, y], i) => `<g data-slice="1">` + ellipse(x, y, 11, 11.5, "#5d7d99", { stroke: c.bone, sw: 2.2 }) +
        path(`M${x},${y - 8} V${y + 8} M${x - 3},${y - 4} q${-5 - i},4 0,8 M${x + 3},${y - 4} q${5 + i},4 0,8`, { stroke: c.bone, sw: 1.4 }) + "</g>").join("");
    } else if (o.part === "spine") {
      pic = `<g data-spine="1">` + [-80, -73, -66, -59, -52, -45, -38].map((y, i) => rect(-8 + [0, 1.5, 2, 1, -1, -2, 0][i], y, 16, 6, c.bone, { rx: 2, sw: 0.8 })).join("") +
        path("M-24,-34 Q-20,-21 -4,-28 M24,-34 Q20,-21 4,-28", bone) + "</g>";
    } else {
      pic = `<g data-chest="1">` + path("M0,-78 V-26", { stroke: c.bone, sw: 4.5 }) + [-70, -60, -50, -40].map((y, i) => {
        const w = [17, 22, 24, 22][i];
        return path(`M-3,${y} Q${-w},${y - 4} ${-w},${y + 10} M3,${y} Q${w},${y - 4} ${w},${y + 10}`, bone);
      }).join("") + path("M-3,-77 Q-12,-73 -24,-77 M3,-77 Q12,-73 24,-77", { stroke: c.bone, sw: 2.4 }) + "</g>";
    }
    return sheet(-35, -90, 70, 90, c.main, 3) + rect(-31, -86, 62, 68, "none", { rx: 2, stroke: "#4c6a85", sw: 1.4 }) + pic +
      rect(-12, -90, 24, 7, c.clip, { rx: 2, sw: 1.6 }) + oneLine(o.title, 0, -6, 58, 10, { fill: "#ffffff" });
  }, { options: { part: ["chest", "spine", "scan"], title: "text" }, defaults: { part: "chest", title: "X-RAY" },
    notes: "A medical film: an x-ray (part chest or spine) or an MRI or CT scan (part scan). Injury, illness, a seafarer's disability claim, a medical finding. title is printed at the bottom (X-RAY, MRI, a date). Same size as document." });

  obj("eye-chart", "Eye chart", [62, 90], { main: "#ffffff", frame: "#2f3e5c" }, (o, c) =>
    sheet(-30, -90, 60, 90, c.frame, 3) + rect(-25, -85, 50, 80, c.main, { rx: 1, sw: 1.4 }) +
    [["E", -63, 24], ["F P", -48, 13], ["T O Z", -36.5, 10], ["L P E D", -27, 8], ["P E C F D", -19, 6.5]]
      .map(([t, y, size]) => txt(0, y, t, { size, maxw: 46 })).join("") +
    rect(-20, -16, 40, 3, "#c62828", { rx: 0, sw: 0 }) + rect(-20, -11, 40, 3, "#2f8f5b", { rx: 0, sw: 0 }),
    { notes: "An eye chart: eyesight, an eye disease such as glaucoma, loss of vision, an optometrist or eye examination." });

  obj("film-reel", "Film reel (a movie)", [90, 70], { main: "#8a93a0", film: "#2b2f36", frame: "#bfe3f5" }, (o, c) => {
    let g = `<path d="M-12,-14 C4,-10 8,-24 44,-22 V-4 C16,-6 14,4 -12,0 Z" fill="${c.film}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
    g += [[10, -15.5, -8], [25, -18, -2], [40, -19, 0]].map(([x, y, turn]) => `<g data-frame="1" transform="rotate(${turn} ${x - 3} ${y + 6})">` +
      rect(x - 9, y + 2, 11, 9, c.frame, { rx: 1, sw: 1 }) + rect(x - 7, y - 0.8, 2.6, 1.8, "#ffffff", { rx: 0, sw: 0 }) + rect(x - 2, y - 0.8, 2.6, 1.8, "#ffffff", { rx: 0, sw: 0 }) + "</g>").join("");
    g += circle(-12, -36, 32, c.main, { sw: 2.4 });
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      g += `<g data-hole="1">${circle(CC.r2(-12 + 18.5 * Math.cos(a)), CC.r2(-36 + 18.5 * Math.sin(a)), 8.5, c.film, { sw: 1.8 })}</g>`;
    }
    return g + circle(-12, -36, 6, "#d7dbe0", { sw: 1.8 }) + circle(-12, -36, 2, INK, { sw: 0 });
  }, { notes: "Movies and the film industry: a film, a producer, a cinema, film grading or classification, broadcast or copyright in a motion picture." });

  obj("dna-test", "DNA test result (paper with a double helix)", [70, 90], { main: "#ffffff", fold: "#d8d8de", strand: "#2e6db4", strand2: "#c0392b", result: "#1b7a3d" }, (o, c) =>
    docDraw({ title: o.title, lines: 0 }, c) + `<g data-helix="1">` +
    [-18, -6, 6, 18].map((x) => path(`M${x},-49 V-35`, { stroke: "#8a8a94", sw: 1.6 })).join("") +
    path("M-24,-42 q6,-14 12,0 t12,0 t12,0 t12,0", { stroke: c.strand, sw: 2.6 }) + path("M-24,-42 q6,14 12,0 t12,0 t12,0 t12,0", { stroke: c.strand2, sw: 2.6 }) + "</g>" +
    (o.result ? txt(0, -14, o.result, { size: fit(o.result, 54, 12, 0.56), fill: c.result, maxw: 58 }) : path("M-20,-20 H20 M-20,-12 H12", { stroke: "#b9b9c4", sw: 2.4 })),
    { options: { title: "text", result: "text" }, defaults: { title: "DNA TEST", result: "" },
      notes: "A DNA paternity test or its result: proof of filiation, a court-ordered DNA test, a probability of paternity. result is printed under the helix (for example 99.9997%); leave it empty for a test not yet taken. Same size as document. Put a stamp on top for ORDERED, ADMISSIBLE and the like." });

  obj("ledger", "Ledger (book of accounts)", [70, 90], { main: "#2f5d50", spine: "#1f3f36", page: "#fbf6e6", rule: "#c0392b" }, (o, c) =>
    rect(-35, -90, 70, 90, c.main, { rx: 3, sw: 2.4 }) + rect(-35, -90, 11, 90, c.spine, { rx: 3, sw: 2 }) +
    rect(-17, -78, 46, 22, c.page, { rx: 2, sw: 1.6 }) + paperTitle(o.title, 40, -63, 10) +
    rect(-17, -48, 46, 38, c.page, { sw: 1.6 }) + path("M-17,-38 H29 M-17,-29 H29 M-17,-20 H29", { stroke: "#b9b9c4", sw: 1.4 }) + path("M9,-48 V-10 M19,-48 V-10", { stroke: c.rule, sw: 1.2 }),
    { options: { title: "text" }, defaults: { title: "LEDGER" },
      notes: "A book of accounts: a ledger, books of account, an audit trail, a customer's charge account, records that do not add up. title is written on the cover label. Put a magnifying-glass beside it for an audit and a stamp on top for DISCREPANCIES." });

  // a sheet of ice with icicles and a snowflake, inside the passbook's box
  const ice = () => {
    const flake = [0, 60, 120].map((deg) => { const a = (deg * Math.PI) / 180, dx = CC.r2(9 * Math.cos(a)), dy = CC.r2(9 * Math.sin(a));
      return `M${-dx},${-11 - dy} L${dx},${-11 + dy}`; }).join(" ");
    return `<g data-ice="1"><rect x="-29" y="-42" width="58" height="42" rx="6" fill="#bfe9ff" fill-opacity="0.45" stroke="#2f86c8" stroke-width="2.6"/>` +
      `<path d="M-28,-41 H28 V-37 L24,-37 L21,-30 L18,-37 L8,-37 L5,-33 L2,-37 L-12,-37 L-16,-29 L-20,-37 L-28,-37 Z" fill="#eafaff" stroke="#2f86c8" stroke-width="1.2" stroke-linejoin="round"/>` +
      circle(0, -11, 10.5, "#2f86c8", { sw: 1.6 }) + path(flake, { stroke: "#ffffff", sw: 2.2 }) + "</g>";
  };
  obj("passbook", "Bank passbook", [58, 42], { main: "#1f5fa8", band: "#f2c230" }, (o, c) =>
    rect(-29, -42, 58, 42, c.main, { rx: 4, sw: 2.2 }) + rect(-29, -14, 58, 6, c.band, { sw: 1.2 }) +
    (o.text ? txt(0, -24, o.text, { size: fit(o.text, 48, 10, 0.56), fill: "#ffffff", maxw: 52 }) : "") + (o.frozen === true ? ice() : ""),
    { options: { text: "text", frozen: [false, true] }, defaults: { text: "PASSBOOK", frozen: false },
      notes: "A bank passbook: a savings or joint account, a deposit, money one person put in another's name. text is printed on the cover. frozen true encases it in ice with a snowflake: a frozen account, a freeze order. Small enough to hold; set holds_scale to about 1.4 so the word can be read." });

  obj("safe", "Safe or safety deposit box", [72, 80], { main: "#6b7280", door: "#9aa3ad", dial: "#e5e7eb" }, (o, c) =>
    rect(-30, -8, 12, 8, "#3f4650", { sw: 1.6 }) + rect(18, -8, 12, 8, "#3f4650", { sw: 1.6 }) + rect(-36, -80, 72, 74, c.main, { rx: 5, sw: 2.4 }) +
    (o.state === "open"
      ? rect(-28, -72, 56, 58, "#2b2f36", { rx: 3, sw: 2 }) + path("M-28,-43 H28", { stroke: "#6b7280", sw: 2 }) + poly([[28, -72], [35, -68], [35, -18], [28, -14]], c.door, { sw: 2 })
      : rect(-28, -72, 56, 58, c.door, { rx: 3, sw: 2 }) + circle(-4, -43, 11, c.dial, { sw: 2 }) + path("M-4,-54 V-49 M-4,-37 V-32 M-15,-43 H-10 M2,-43 H7", { sw: 1.4 }) + circle(-4, -43, 2.2, INK, { sw: 0 }) +
        path("M16,-52 V-34", { sw: 4 }) + (o.text ? txt(0, -62, o.text, { size: fit(o.text, 48, 8, 0.56), maxw: 52 }) : "")),
    { options: { state: ["closed", "open"], text: "text" }, defaults: { state: "closed", text: "" },
      notes: "A safe or a bank's safety deposit box: papers and valuables kept under lock, a box opened after a death. state: closed (with a dial) or open (empty inside; put a document beside it for what was taken out). text labels the door of a closed safe." });

  obj("pill-bottle", "Pill bottle (medicine)", [34, 58], { main: "#e67e22", cap: "#ffffff", label: "#ffffff" }, (o, c) =>
    rect(-11, -58, 22, 11, c.cap, { rx: 2, sw: 2 }) + rect(-15, -48, 30, 48, c.main, { rx: 5, sw: 2.2 }) + rect(-15, -37, 30, 23, c.label, { sw: 1.6 }) +
    (o.text ? txt(0, -22, o.text, { size: fit(o.text, 26, 9, 0.56), maxw: 28 }) : ""), Object.assign(textOpt("Rx"), { notes: "A bottle of medicine: a prescription, a drug or a dose in dispute, an overdose, treatment. text is printed on the label; keep it to one short word. A person can hold it." }));

  // batch 6 (one-off things writers asked for)
  const star5 = (cx, cy, r, fill) => poly(Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
    return [CC.r2(cx + rr * Math.cos(a)), CC.r2(cy + rr * Math.sin(a))];
  }), fill, { sw: 1.6 });

  obj("heart", "Heart (whole or broken)", [48, 44], { main: "#d1495b" }, (o, c) =>
    `<path d="M0,-3 C-27,-21 -15,-45 0,-31 C15,-45 27,-21 0,-3 Z" fill="${c.main}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
    (o.state === "broken" ? `<g data-crack="1">${path("M0,-31 l-5,8 l8,6 l-7,7 l4,7", { stroke: INK, sw: 4.6 })}${path("M0,-31 l-5,8 l8,6 l-7,7 l4,7", { stroke: "#ffffff", sw: 2.4 })}</g>` : ""),
    { options: { state: ["whole", "broken"] }, defaults: { state: "whole" },
      notes: "Love, a marriage, a couple, a parent's affection. state broken: a separation in fact, an estrangement, infidelity, a marriage that has failed. Put it between or above two people; rings stay the drawing for the marriage bond itself." });

  obj("sewing-machine", "Sewing machine", [84, 66], { main: "#2f3e5c", base: "#5b4636", wheel: "#d4a017", thread: "#c0392b" }, (o, c) =>
    rect(-42, -12, 84, 12, c.base, { rx: 2, sw: 2.2 }) + rect(14, -54, 20, 42, c.main, { rx: 4, sw: 2.2 }) + rect(-36, -54, 70, 14, c.main, { rx: 6, sw: 2.2 }) +
    rect(-36, -54, 15, 28, c.main, { rx: 4, sw: 2.2 }) + path("M-28.5,-26 V-13", { sw: 1.6 }) + path("M-33,-13 H-24", { sw: 2.2 }) + circle(34, -40, 7, c.wheel, { sw: 1.8 }) +
    rect(-8, -63, 8, 9, c.thread, { rx: 1, sw: 1.4 }),
    { notes: "A sewing machine: a dressmaker or tailor, a home business, work a person did to earn and contribute, piece-rate work." });

  obj("magic-wand", "Magic wand (a quick fix that does not exist)", [56, 58], { main: "#f5c518" }, (o, c) =>
    path("M-20,-6 L8,-36", { stroke: INK, sw: 6 }) + path("M3,-30.6 L8,-36", { stroke: "#ffffff", sw: 3 }) + star5(14, -43, 10, c.main) +
    path("M-9,-44 v-8 M-13,-48 h8 M24,-18 v-6 M21,-21 h6", { stroke: c.main, sw: 2.2 }),
    { notes: "A magic wand: a claim, a label or a formula a party hopes will make a problem vanish at a touch, when the law asks for proof. Courts use the phrase for a defense that does not work by merely being invoked." });

  obj("test-tube", "Test tube (a chemical or a lab sample)", [34, 74], { glass: "#eaf6fb", liquid: "#e2b93b", fumes: "#9aa0a8" }, (o, c) =>
    `<g data-tube="1"><path d="M-8,-52 V-14 Q-8,-2 0,-2 Q8,-2 8,-14 V-52 Z" fill="${c.glass}" stroke="none"/>` +
    (o.contents === "empty" ? "" : `<path d="M-8,-30 V-14 Q-8,-2 0,-2 Q8,-2 8,-14 V-30 Z" fill="${c.liquid}" stroke="none"/>`) +
    `<path d="M-8,-52 V-14 Q-8,-2 0,-2 Q8,-2 8,-14 V-52" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` +
    rect(-11, -56, 22, 5, c.glass, { rx: 2, sw: 2 }) + (o.contents === "empty" ? "" : circle(-2, -16, 2, "#ffffff", { sw: 0, stroke: "none" }) + circle(3, -23, 1.5, "#ffffff", { sw: 0, stroke: "none" })) + "</g>" +
    (o.state === "fuming" ? `<g data-fumes="1">${circle(-4, -62, 5, c.fumes, { sw: 1.4 })}${circle(5, -65, 4, c.fumes, { sw: 1.4 })}${circle(0, -70, 3, c.fumes, { sw: 1.2 })}</g>` : ""),
    { options: { state: ["calm", "fuming"], contents: ["liquid", "empty"] }, defaults: { state: "calm", contents: "liquid" },
      notes: "A test tube: a school science experiment, a chemical, a laboratory sample (blood, a swab) for a test. state fuming adds fumes, for a compound that is being heated or is about to burst. contents empty draws a clean tube, for a test that was not taken. A person can hold it." });

  obj("goggles", "Safety goggles", [52, 26], { lens: "#bfe3f5", strap: "#3a3a3a" }, (o, c) =>
    path("M-25,-13 H25", { stroke: c.strap, sw: 5 }) + rect(-23, -22, 21, 18, c.lens, { rx: 6, sw: 2.2 }) + rect(2, -22, 21, 18, c.lens, { rx: 6, sw: 2.2 }) +
    path("M-2,-14 H2", { sw: 2.2 }) + path("M-18,-18 l4,-2 M7,-18 l4,-2", { stroke: "#ffffff", sw: 1.6 }),
    { notes: "Protective goggles or other safety gear: a precaution that was required, or one that nobody provided. Put a stamp or a red cross beside it for gear that was missing." });

  obj("witness-stand", "Witness stand (front panel, draw after the witness)", [100, 64], { main: "#8b5a2b", top: "#a0703f", plate: "#f6edd6" }, (o, c) =>
    rect(-42, -54, 84, 54, c.main) + rect(-50, -62, 100, 10, c.top, { rx: 2, sw: 2 }) + rect(-32, -44, 64, 34, "none", { stroke: "#6b4420", sw: 2 }) +
    (o.text ? rect(-26, -36, 52, 16, c.plate, { rx: 2, sw: 1.4 }) + txt(0, -24.5, o.text, { size: fit(o.text, 46, 10, 0.56), maxw: 48 }) : ""),
    Object.assign(textOpt("WITNESS"), { points: { top: [0, -62], witness_feet: [0, -20] },
      notes: "The box a witness testifies from: testimony, cross-examination, a witness the court believed or did not. Put the witness (pose stand or oath) with feet at witness_feet, then this stand later in the items list so it hides the legs. text is the plate on the front." }));

  obj("placard", "Placard (a protest sign on a stick)", [64, 88], { main: "#fff8dc", stick: "#8b5a2b" }, (o, c) => {
    const t = String(o.text || ""), rows = t.split("\n"), size = t ? fit(rows.reduce((a, b) => (a.length > b.length ? a : b)), 54, 13, 0.56) : 0;
    return rect(-2.5, -50, 5, 50, c.stick, { sw: 1.6 }) + rect(-32, -88, 64, 42, c.main, { rx: 3, sw: 2.4 }) +
      (t ? txt(0, -67 + size * 0.35 - (rows.length - 1) * size * 0.6, t, { size, maxw: 58 }) : "");
  }, Object.assign(textOpt("RALLY"), { notes: "A sign on a stick: a protest, a rally, a strike or picket, a youth or labor group, a demand made in public. text may use \\n for two lines; keep it to a few short words. A person can hold it (pose give, holds_scale about 1.8)." }));

  obj("cctv", "CCTV camera (on a wall bracket)", [56, 46], { main: "#f2f2f5", arm: "#6b7280", lens: "#2b2f36" }, (o, c) =>
    rect(-28, -46, 7, 24, "#8a8f98", { sw: 1.6 }) + path("M-21,-36 H-8 L-2,-28", { stroke: c.arm, sw: 4 }) +
    poly([[-10, -36], [22, -30], [20, -16], [-12, -22]], c.main, { sw: 2.2 }) + circle(21, -23, 6, c.lens, { sw: 2 }) + circle(21, -23, 2.2, "#6aa3d8", { sw: 0, stroke: "none" }) +
    circle(-4, -27, 1.8, "#c62828", { sw: 0, stroke: "none" }),
    { notes: "A security camera: someone watching from afar, a parent checking on children by camera, recorded evidence, surveillance. It hangs from a wall on its left; flip the item to hang it from the right. Put it high in the panel." });

  obj("sofa", "Sofa or long bench (bamboo)", [124, 66], { main: "#c9a45c", slat: "#d9b77a" }, (o, c) =>
    rect(-56, -18, 6, 18, c.main, { sw: 1.8 }) + rect(50, -18, 6, 18, c.main, { sw: 1.8 }) +
    [-48, -32, -16, 0, 16, 32, 48].map((x) => rect(x - 2.5, -57, 5, 30, c.slat, { sw: 1.4 })).join("") +
    rect(-60, -64, 120, 8, c.main, { rx: 3, sw: 2 }) + rect(-60, -28, 120, 10, c.main, { rx: 3, sw: 2 }) + rect(-61, -46, 8, 20, c.main, { rx: 2, sw: 1.8 }) + rect(53, -46, 8, 20, c.main, { rx: 2, sw: 1.8 }),
    { points: { top: [0, -64], center: [0, -32], seat: [0, -28] },
      notes: "A long seat for a home or a waiting room: a bamboo sofa, a bench. A person with pose sit or lie rests on it: put the person's feet at the seat point (pose lie puts the head to the left), and list the sofa first so the person is drawn on top." });

  obj("check", "Check (amount and signature)", [112, 48], { main: "#e6f2e6", line: "#7aa37a", ink: "#2b5797" }, (o, c) =>
    rect(-56, -46, 112, 44, c.main, { rx: 3, sw: 2 }) + path("M-48,-30 H10 M-48,-14 H10", { stroke: c.line, sw: 1.6 }) + rect(18, -38, 32, 14, "#ffffff", { sw: 1.4 }) +
    txt(34, -27, o.text, { size: fit(o.text, 28, 10, 0.56), maxw: 30 }) + path("M18,-14 q5,-8 10,0 t10,0 t10,0", { stroke: c.ink, sw: 1.6 }),
    textOpt("₱"));

  obj("letter", "Letter in an envelope", [72, 50], { main: "#f6f0e2", stamp: "#c0392b" }, (o, c) =>
    rect(-36, -48, 72, 48, c.main, { rx: 2, sw: 2.2 }) + path("M-36,-48 L0,-20 L36,-48", { sw: 1.8 }) + rect(20, -44, 12, 14, c.stamp, { sw: 1.2 }) +
    (o.text ? txt(-6, -8, o.text, { size: fit(o.text, 50, 9, 0.56), maxw: 60 }) : ""), textOpt(""));

  obj("id-card", "ID card (photo and name)", [66, 44], { main: "#ffffff", band: "#2e6db4", photo: "#cfd8dc" }, (o, c) =>
    rect(-32, -42, 64, 42, c.main, { rx: 5, sw: 2 }) + rect(-32, -42, 64, 9, c.band, { rx: 0, sw: 1.4 }) + rect(-26, -30, 18, 22, c.photo, { sw: 1.4 }) +
    circle(-17, -23, 4, "#9aa0a8", { sw: 0, stroke: "none" }) + (o.text ? txt(12, -18, o.text, { size: fit(o.text, 34, 8, 0.56), maxw: 36 }) : "") + path("M-2,-10 H26", { stroke: "#b9b9c4", sw: 2 }),
    textOpt(""));

  obj("money-bag", "Money bag", [58, 66], { main: "#c9a36a", tie: "#8b5a2b" }, (o, c) =>
    `<path d="M-12,-50 Q-30,-40 -28,-18 Q-26,0 0,0 Q26,0 28,-18 Q30,-40 12,-50 Z" fill="${c.main}" stroke="${INK}" stroke-width="2.2"/>` +
    poly([[-12, -50], [-16, -64], [0, -56], [16, -64], [12, -50]], c.main, { sw: 2 }) + path("M-12,-50 H12", { stroke: c.tie, sw: 3 }) +
    txt(0, -16, o.text, { size: fit(o.text, 34, 22, 0.56), maxw: 44 }), textOpt("₱"));

  // batch 7 (2026-12-24)
  obj("milk-can", "Milk or infant formula tin", [48, 64], { main: "#4f93d2", label: "#ffffff", lid: "#d7dbe0", skin: "#f6d7b8" }, (o, c) =>
    rect(-21, -55, 42, 55, c.main, { rx: 4, sw: 2.2 }) + rect(-23, -61, 46, 8, c.lid, { rx: 3, sw: 2 }) + path("M-10,-61 Q0,-65 10,-61", { sw: 2 }) + path("M-21,-5 H21", { sw: 1.4 }) +
    rect(-21, -46, 42, 37, c.label, { sw: 1.6 }) + circle(0, -33, 9, c.skin, { sw: 1.6 }) + path("M-1,-42 q5,-2 3,3", { sw: 1.4 }) +
    circle(-3, -34, 1.2, INK, { sw: 0 }) + circle(3, -34, 1.2, INK, { sw: 0 }) + path("M-3,-29.5 Q0,-27 3,-29.5", { sw: 1.3 }) +
    (o.text ? txt(0, -13, o.text, { size: fit(o.text, 36, 12, 0.43), font: "head", maxw: 40 }) : ""),
    Object.assign(textOpt("MILK"), { notes: "A tin of powdered milk or infant formula: breastmilk substitutes, a milk code, a food product in dispute. text is on the label; keep it to one short word. A person can hold it." }));

  obj("thermometer", "Thermometer with a figure", [100, 112], { main: "#c62828", glass: "#ffffff", tag: "#fff3c4" }, (o, c) =>
    `<rect x="-40" y="-108" width="18" height="90" rx="9" fill="${c.glass}" stroke="${INK}" stroke-width="2.4"/>` +
    circle(-31, -18, 16, c.glass, { sw: 2.4 }) + circle(-31, -18, 11, c.main, { sw: 0, stroke: "none" }) + rect(-35, -72, 8, 50, c.main, { sw: 0, stroke: "none" }) +
    [-98, -85, -72, -59, -46].map((y) => path(`M-22,${y} H-15`, { sw: 2 })).join("") +
    poly([[-13, -72], [-3, -84], [48, -84], [48, -60], [-3, -60]], c.tag, { sw: 2.2 }) +
    txt(22, -64, o.text, { size: fit(o.text, 44, 21, 0.45), font: "head", maxw: 48 }),
    Object.assign(textOpt("1.5\u00b0C"), { notes: "A temperature or a warming limit: climate change, a fever, a heat standard. text is the figure beside the reading (the red column does not change with it)." }));

  obj("weather-station", "Weather instruments (wind gauge, vane, recorder)", [84, 108], { main: "#8a93a0", cup: "#c0392b", box: "#ffffff" }, (o, c) =>
    path("M0,-90 V-3 M0,-24 L-18,-2 M0,-24 L18,-2", { sw: 6 }) + path("M0,-90 V-3 M0,-24 L-18,-2 M0,-24 L18,-2", { stroke: c.main, sw: 3 }) +
    path("M-28,-95 H28", { sw: 3.4 }) + circle(0, -95, 4, c.main, { sw: 1.8 }) +
    `<path d="M-28,-105 A10,10 0 0 0 -28,-85 Z M28,-105 A10,10 0 0 0 28,-85 Z" fill="${c.cup}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
    path("M-28,-68 H30", { sw: 3.4 }) + poly([[26, -75], [40, -68], [26, -61]], c.cup, { sw: 1.8 }) + poly([[-28, -68], [-40, -80], [-24, -80], [-14, -68], [-24, -56], [-40, -56]], c.cup, { sw: 1.8 }) +
    rect(-19, -52, 38, 26, c.box, { rx: 3, sw: 2.2 }) + path("M-14,-38 l5,-6 l5,9 l6,-11 l5,7 l7,-4", { stroke: "#2b5797", sw: 1.8 }),
    { notes: "Weather and monitoring instruments: wind direction and speed, recorders, air quality monitoring, a technical study or a regime of measurements." });

  // legal
  obj("gavel", "Gavel and sound block", [78, 59], { main: "#7a4b2a", block: "#a0703f" }, (o, c) =>
    rect(-30, -10, 44, 10, c.block, { rx: 2, sw: 2 }) + `<g transform="rotate(-25 0 -26)">${rect(-4, -30, 46, 6, c.main, { rx: 2, sw: 1.8 })}${rect(-18, -40, 18, 26, c.main, { rx: 3, sw: 2 })}</g>`,
    { anchor: [33, 59], points: { head: [-8, -30], handle: [30, -36], top: [0, -46] } });

  // people's things (batch 1)
  obj("pen", "Pen (for signing)", [40, 14], { main: "#2b5797" }, (o, c) =>
    `<g transform="rotate(-20 0 -7)">${rect(-16, -10, 26, 6, c.main, { rx: 2.5, sw: 1.6 })}${CC.svg.poly([[10, -10], [18, -7], [10, -4]], "#e8d6b0", { sw: 1.4 })}${rect(-14, -11, 10, 2, "#d4a017", { sw: 0.8 })}</g>`,
    { points: { tip: [17, -10], top: [0, -14] } });
  obj("baby", "Baby (swaddled infant)", [48, 30], { blanket: "#f4c2d7", skin: "#eabf96" }, (o, c) =>
    ellipse(-4, -14, 20, 12, c.blanket, { sw: 2.2 }) + path("M-18,-10 Q-6,-4 8,-12 M-14,-20 Q-2,-13 8,-20", { stroke: "#ffffff", sw: 1.8 }) +
    circle(15, -16, 9.5, c.skin, { sw: 2 }) + path("M10,-24 Q15,-28 20,-24", { stroke: "#5a3a22", sw: 2 }) +
    path("M12.5,-16.5 h2 M17,-16.5 h2", { sw: 1.4 }) + path("M13.5,-12.5 Q15.5,-11 17.5,-12.5", { sw: 1.2 }),
    { points: { head: [15, -16], top: [0, -30] }, notes: "Cradled in arms: a person with pose 'carry' and holds 'baby'. Also for birth, filiation and custody stories." });
  obj("box", "Cardboard box with papers (packing up)", [56, 44], { main: "#c8a27a", papers: "#ffffff" }, (o, c) =>
    rect(-20, -40, 14, 16, c.papers, { sw: 1.4 }) + rect(-4, -42, 16, 18, c.papers, { sw: 1.4 }) + rect(10, -38, 12, 14, "#f2e6a8", { sw: 1.4 }) +
    rect(-26, -30, 52, 30, c.main, { rx: 2, sw: 2.2 }) + CC.svg.poly([[-26, -30], [-28, -36], [-14, -36], [-12, -30]], c.main, { sw: 1.8 }) +
    CC.svg.poly([[26, -30], [28, -36], [14, -36], [12, -30]], c.main, { sw: 1.8 }) + path("M-10,-16 h20", { stroke: "#8a6a44", sw: 2 }),
    { notes: "An employee's things in a box: walking out after dismissal or resignation (a person with pose 'walk' holding 'box')." });

  obj("scales", "Scales of justice", [86, 78], { main: "#d4a017" }, (o, c) => {
    const post = path("M0,-70 V-6 M-16,-4 H16", { sw: 3 }) + path("M0,-70 V-6", { stroke: c.main, sw: 2 });
    const knob = circle(0, -72, 4, c.main, { sw: 1.4 }), foot = rect(-18, -8, 36, 8, c.main, { rx: 2, sw: 1.8 });
    if (o.tip !== "left" && o.tip !== "right") return post + path("M-34,-62 H34", { stroke: c.main, sw: 3 }) + knob +
      path("M-34,-62 L-42,-34 M-34,-62 L-26,-34 M34,-62 L26,-34 M34,-62 L42,-34", { sw: 1.2 }) +
      `<path d="M-44,-34 Q-34,-24 -24,-34 Z M24,-34 Q34,-24 44,-34 Z" fill="${c.main}" stroke="${INK}" stroke-width="1.8"/>` + foot;
    // tipped: the beam leans, and the pan on the named side hangs low with a weight in it
    const d = o.tip === "left" ? 11 : -11;
    const pan = (x, y, heavy) => path(`M${x},${y} L${x - 8},${y + 28} M${x},${y} L${x + 8},${y + 28}`, { sw: 1.2 }) +
      (heavy ? rect(x - 6, y + 19, 12, 9, "#5b6270", { rx: 1.5, sw: 1.4 }) : "") +
      `<path d="M${x - 10},${y + 28} Q${x},${y + 38} ${x + 10},${y + 28} Z" fill="${c.main}" stroke="${INK}" stroke-width="1.8"/>`;
    return `<g data-tip="${o.tip}">` + post + path(`M-32,${-62 + d} L32,${-62 - d}`, { sw: 5 }) + path(`M-32,${-62 + d} L32,${-62 - d}`, { stroke: c.main, sw: 3 }) + knob +
      pan(-32, -62 + d, d > 0) + pan(32, -62 - d, d < 0) + foot + "</g>";
  }, { options: { tip: ["level", "left", "right"] }, defaults: { tip: "level" },
    notes: "Justice, weighing two sides. tip left or right drops that pan (with a weight in it): one side outweighs the other. level is balanced." });

  obj("law-book", "Law book (spine label)", [50, 66], { main: "#7a1f2b", band: "#d4a017", pages: "#f6f0e2" }, (o, c) => {
    const cover = rect(-20, -64, 44, 62, c.pages, { rx: 2, sw: 1.8 }) + rect(-24, -64, 42, 62, c.main, { rx: 3, sw: 2.2 });
    if (o.design !== "constitution") return cover + rect(-24, -54, 42, 6, c.band, { sw: 1 }) + rect(-24, -18, 42, 6, c.band, { sw: 1 }) +
      txt(-3, -30, o.text, { size: fit(o.text, 36, 12, 0.43), font: "head", fill: "#ffffff", maxw: 40 });
    const t = o.text && o.text !== "LAW" ? o.text : "CONSTITUTION";
    return cover + rect(-21, -61, 36, 56, "none", { stroke: c.band, sw: 1.4 }) + circle(-3, -43, 11, c.band, { sw: 1.4 }) + star5(-3, -43, 7.5, "#fff6d0") +
      rect(-23.5, -25, 41, 13, c.band, { sw: 1.2 }) + txt(-3, -15.5, t, { size: fit(t, 38, 10, 0.43), font: "head", maxw: 39 });
  }, { options: { text: "text", design: ["code", "constitution"] }, defaults: { text: "LAW", design: "code" },
    notes: "A code or statute, with a short label in text. design constitution is the Constitution: a sealed cover lettered CONSTITUTION (text replaces the word)." });

  obj("handcuffs", "Handcuffs", [80, 34], { main: "#b8bec7" }, (o, c) => {
    const cuff = (x) => `<path d="M${x - 4},-28 A13,13 0 1 0 ${x + 9},-17" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>` +
      `<path d="M${x - 4},-28 A13,13 0 1 0 ${x + 9},-17" fill="none" stroke="${c.main}" stroke-width="4" stroke-linecap="round"/>` + rect(x - 6, -34, 14, 12, c.main, { rx: 2, sw: 1.8 });
    return cuff(-24) + cuff(18) + ellipse(-8, -26, 5, 3, "none", { stroke: INK, sw: 2 }) + ellipse(0, -26, 5, 3, "none", { stroke: INK, sw: 2 });
  });

  // office and home
  obj("laptop", "Laptop", [84, 54], { main: "#4b5563", screen: "#9fd3ff" }, (o, c) =>
    rect(-30, -52, 60, 40, c.main, { rx: 3, sw: 2 }) + rect(-25, -47, 50, 30, c.screen, { sw: 1.4 }) + poly([[-38, -12], [38, -12], [42, 0], [-42, 0]], c.main, { sw: 2 }));

  obj("phone", "Phone", [26, 46], { main: "#2b2b2b", screen: "#9fd3ff" }, (o, c) =>
    rect(-12, -46, 24, 46, c.main, { rx: 4, sw: 2 }) + rect(-9, -40, 18, 32, c.screen, { sw: 1.2 }) + circle(0, -4, 1.8, "#888888", { sw: 0 }));

  obj("calendar", "Calendar page", [62, 68], { main: "#ffffff", band: "#c62828" }, (o, c) => {
    const lines = String(o.text).split("\n");
    return rect(-30, -62, 60, 62, c.main, { rx: 4, sw: 2 }) + rect(-30, -62, 60, 16, c.band, { rx: 0, sw: 2 }) + path("M-16,-68 V-58 M16,-68 V-58", { sw: 3 }) +
      txt(0, -50, lines[0] || "", { size: 11, fill: "#ffffff" }) + txt(0, -14, lines[1] || "", { size: fit(lines[1] || "", 50, 26, 0.56), maxw: 56 });
  }, { options: { text: "text" }, defaults: { text: "JUL\n28" }, notes: "text: the month on the first line, the day on the second (\"JUL\\n28\")." });

  obj("clock", "Wall clock", [58, 58], { main: "#ffffff", rim: "#2f3e5c" }, (o, c) => {
    const a = ((o.hour % 12) / 12) * 2 * Math.PI, m = ((o.minute || 0) / 60) * 2 * Math.PI;
    return circle(0, -29, 27, c.rim, { sw: 2 }) + circle(0, -29, 22, c.main, { sw: 1.4 }) +
      path(`M0,-29 L${CC.r2(Math.sin(a) * 11)},${CC.r2(-29 - Math.cos(a) * 11)} M0,-29 L${CC.r2(Math.sin(m) * 17)},${CC.r2(-29 - Math.cos(m) * 17)}`, { sw: 2.4 });
  }, { options: { hour: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], minute: [0, 15, 30, 45] }, defaults: { hour: 3, minute: 0 } });

  obj("desk", "Office desk", [146, 64], { main: "#8b5a2b", top: "#a0703f" }, (o, c) =>
    rect(-66, -54, 8, 54, c.main, { sw: 1.8 }) + rect(20, -54, 46, 54, c.main, { sw: 2 }) + path("M20,-36 H66 M20,-18 H66", { sw: 1.4 }) + rect(-72, -64, 144, 10, c.top, { rx: 2, sw: 2 }),
    { points: { top: [0, -64], top_left: [-50, -64], top_right: [50, -64] } });

  obj("chair", "Chair (seat faces right)", [58, 86], { main: "#7a4b2a" }, (o, c) =>
    o.absent !== true ? rect(-24, -84, 8, 84, c.main, { sw: 1.8 }) + rect(-24, -40, 50, 8, c.main, { sw: 1.8 }) + rect(20, -34, 6, 34, c.main, { sw: 1.6 })
      // an empty seat seen from the front, with the outline of whoever should be in it
      : rect(-23, -30, 6, 30, c.main, { sw: 1.6 }) + rect(17, -30, 6, 30, c.main, { sw: 1.6 }) + rect(-23, -84, 46, 48, c.main, { rx: 8, sw: 2 }) + rect(-27, -38, 54, 10, c.main, { rx: 3, sw: 2 }) +
        `<g data-absent="1" fill="#ffffff" stroke="#3d3d4a" stroke-width="2.2" stroke-dasharray="4 3" stroke-linejoin="round"><circle cx="0" cy="-67" r="11"/><path d="M-17,-38 Q-17,-55 0,-55 Q17,-55 17,-38 Z"/></g>`,
    { options: { absent: [false, true] }, defaults: { absent: false }, points: { seat: [2, -40], top: [-20, -84] },
      notes: "A person with pose sit sits on it: put the person's feet near x+12, at the chair's own y. absent true is an empty seat with a dashed outline: a party that did not appear or was left out." });

  obj("table", "Table", [124, 58], { main: "#a0703f" }, (o, c) =>
    rect(-54, -50, 8, 50, c.main, { sw: 1.8 }) + rect(46, -50, 8, 50, c.main, { sw: 1.8 }) + rect(-62, -58, 124, 10, c.main, { rx: 2, sw: 2 }),
    { points: { top: [0, -58] } });

  obj("bed", "Bed", [156, 70], { main: "#8b5a2b", sheet: "#ffffff", blanket: "#6a8caf" }, (o, c) =>
    rect(-74, -70, 10, 70, c.main, { sw: 2 }) + rect(64, -48, 10, 48, c.main, { sw: 2 }) + rect(-66, -40, 132, 14, c.sheet, { rx: 4, sw: 2 }) +
    ellipse(-48, -44, 14, 7, c.sheet, { sw: 1.8 }) + rect(-30, -44, 96, 18, c.blanket, { rx: 4, sw: 2 }) + rect(-70, -26, 140, 8, c.main, { sw: 2 }),
    { points: { pillow: [-48, -48], top: [0, -46] }, notes: "To show someone lying in bed, draw the person after the bed with rotation -90." });

  obj("hammer", "Hammer", [54, 64], { main: "#8b5a2b", head: "#6b7078" }, (o, c) =>
    `<g transform="rotate(20 0 -32)">${rect(-3, -48, 6, 48, c.main, { rx: 2, sw: 1.8 })}${rect(-16, -60, 32, 12, c.head, { rx: 2, sw: 2 })}</g>`);

  obj("wrench", "Wrench", [54, 64], { main: "#9aa0a8" }, (o, c) =>
    `<g transform="rotate(30 0 -32)"><path d="M-4,-2 V-46 Q-14,-50 -12,-60 L-6,-56 L-2,-60 L2,-60 L6,-56 L12,-60 Q14,-50 4,-46 V-2 Z" fill="${c.main}" stroke="${INK}" stroke-width="2"/></g>`);

  obj("plate", "Plate of food (rice and viand)", [66, 28], { main: "#ffffff", rice: "#fbfaf4", food: "#a0522d" }, (o, c) =>
    ellipse(0, -8, 32, 8, c.main, { sw: 2 }) + `<path d="M-22,-10 Q-16,-26 -4,-10 Z" fill="${c.rice}" stroke="${INK}" stroke-width="1.6"/>` + ellipse(12, -12, 12, 6, c.food, { sw: 1.6 }));

  obj("gun", "Gun (cartoon pistol, points right)", [60, 38], { main: "#3b3f46", grip: "#6b4f2a" }, (o, c) =>
    rect(-26, -36, 54, 14, c.main, { rx: 3, sw: 2 }) + poly([[-26, -24], [-6, -24], [-12, 0], [-28, 0]], c.grip, { sw: 2 }) + path("M-6,-22 q4,8 -2,10", { sw: 2 }));

  obj("knife", "Knife (points right)", [64, 18], { main: "#d9dde4", handle: "#3b2a1a" }, (o, c) =>
    rect(-30, -12, 20, 9, c.handle, { rx: 3, sw: 1.8 }) + poly([[-10, -14], [30, -10], [-10, -2]], c.main, { sw: 1.8 }));

  obj("bolo", "Bolo (long blade, points right)", [88, 24], { main: "#d9dde4", handle: "#6b4f2a" }, (o, c) =>
    rect(-42, -14, 22, 10, c.handle, { rx: 3, sw: 1.8 }) + `<path d="M-20,-16 L30,-18 Q44,-14 40,-4 L-20,-4 Z" fill="${c.main}" stroke="${INK}" stroke-width="1.8"/>`);

  // symbols
  obj("key", "Key", [64, 28], { main: "#d4a017" }, (o, c) =>
    circle(-20, -14, 11, c.main, { sw: 2 }) + circle(-20, -14, 4, "#ffffff", { sw: 1.4 }) + rect(-9, -17, 40, 6, c.main, { sw: 1.8 }) + rect(20, -11, 4, 7, c.main, { sw: 1.4 }) + rect(27, -11, 4, 9, c.main, { sw: 1.4 }));

  obj("lock", "Padlock", [44, 56], { main: "#d4a017" }, (o, c) =>
    path("M-12,-30 V-42 Q-12,-54 0,-54 Q12,-54 12,-42 V-30", { stroke: "#9aa0a8", sw: 5 }) + rect(-20, -32, 40, 32, c.main, { rx: 4, sw: 2.2 }) + circle(0, -18, 4, INK, { sw: 0 }) + rect(-1.5, -18, 3, 8, INK, { sw: 0 }));

  obj("shield", "Shield (protection), optional text", [54, 64], { main: "#2e6db4", rim: "#d4a017" }, (o, c) =>
    `<path d="M0,-62 L24,-54 V-34 Q24,-12 0,0 Q-24,-12 -24,-34 V-54 Z" fill="${c.main}" stroke="${INK}" stroke-width="2.4"/>` +
    `<path d="M0,-56 L18,-50 V-34 Q18,-16 0,-6 Q-18,-16 -18,-34 V-50 Z" fill="none" stroke="${c.rim}" stroke-width="2"/>` +
    (o.text ? txt(0, -26, o.text, { size: fit(o.text, 32, 13, 0.43), font: "head", fill: "#ffffff", maxw: 38 }) : ""), textOpt(""));

  obj("trophy", "Trophy", [54, 68], { main: "#d4a017", base: "#6b4f2a" }, (o, c) =>
    path("M-16,-58 Q-30,-58 -24,-44 Q-20,-36 -12,-38 M16,-58 Q30,-58 24,-44 Q20,-36 12,-38", { stroke: c.main, sw: 3.5 }) +
    `<path d="M-18,-66 H18 Q18,-36 0,-30 Q-18,-36 -18,-66 Z" fill="${c.main}" stroke="${INK}" stroke-width="2.2"/>` + rect(-4, -30, 8, 14, c.main, { sw: 1.6 }) + rect(-16, -16, 32, 16, c.base, { rx: 2, sw: 2 }));

  // a row of robed judges seen behind the bench, drawn with the person drawing so they match
  const benchCount = (o) => Math.max(0, Math.min(7, Math.round(CC.num(o.judges, 0))));
  const benchHeight = (o) => (benchCount(o) ? 146 : 96);
  function benchJudges(o) {
    const n = benchCount(o), def = CC.get("person");
    if (!n || !def) return "";
    const gap = Math.min(52, 196 / n), k = n > 5 ? 0.7 : 0.85;
    return Array.from({ length: n }, (_, i) => {
      const po = CC.resolveOpts(def, { outfit: "judge", face: "neutral", skin: ["t2", "t4", "t3", "t1", "t5", "t2", "t3"][i], hair: ["short", "bun", "bald", "short", "wavy", "short", "curly"][i],
        accessories: i % 3 === 1 ? ["glasses"] : [] });
      const pc = CC.resolveColors(def, { hair: ["#2b2118", "#9a9a9a", "#2b2118", "#5a3a22", "#1d1d22", "#c8c8c8", "#2b2118"][i] });
      return `<g data-judge="${i + 1}" transform="translate(${CC.r2((i - (n - 1) / 2) * gap)},${CC.r2(-108 + 70 * k)}) scale(${k})">${def.draw(po, pc)}</g>`;
    }).join("");
  }

  obj("judge-bench", "Judge's bench (front panel, draw after the judge)", [224, 96], { main: "#8b5a2b", top: "#a0703f", seal: "#d4a017" }, (o, c) =>
    benchJudges(o) + rect(-104, -86, 208, 86, c.main) + rect(-112, -96, 224, 12, c.top, { rx: 2, sw: 2 }) + rect(-90, -72, 180, 58, "none", { stroke: "#6b4420", sw: 2 }) +
    circle(0, -44, 16, c.seal, { sw: 2 }) + path("M-8,-44 H8 M0,-52 V-36", { sw: 1.4 }) + (o.text ? txt(0, -18, o.text, { size: fit(o.text, 160, 12, 0.56), fill: "#f6e7d0", maxw: 190 }) : ""),
    { options: { text: "text", judges: "number" }, defaults: { text: "", judges: 0 },
      sizeFor: (o) => [224, benchHeight(o)], anchorFor: (o) => [112, benchHeight(o)],
      points: { top: [0, -96], judge_feet: [0, -40] }, pointsFor: (o) => ({ top: [0, -benchHeight(o)], judge_feet: [0, -40] }),
      notes: "Put the judge (pose stand) with feet at judge_feet, then this bench later in the items list so it hides the judge's legs. For a court of several members set judges (2 to 7): they are drawn behind the bench, so add no judge of your own. For a large court use tribunal-hall." });

  // ------------------------------------------------------------ batch 3: states and territory
  const star = (cx, cy, r, fill) => poly(Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
    return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
  }), fill, { sw: 0, stroke: "none" });
  const FLAG = { x: 2, y: -100, w: 62, h: 40 };
  // National flags drawn in their own colours: a writer cannot get one wrong by recolouring it.
  // The Hong Kong petal and star follow the official construction, one petal turned five times.
  const HK_PETAL = "M492.94,125.2a27.92,27.92 0 0 0-14.9,41.79a45.17,45.17 0 0 1-20.29,66.2a38.65,38.65 0 0 0-10.82,64.32a68.37,68.37 0 0 1-17.07-93.92a15.81,15.81 0 0 1-1.11-1.05a69.88,69.88 0 0 0 16.75,95.8a90.34,90.34 0 0 1 47.44-173.14Z";
  const HK_STAR = "M451.98,181.1l-27.56,12.02l29.37,6.48l-19.96-22.5l2.92,29.93Z";
  const NATIONAL = {
    israel: ({ x, y, w, h }, r) => r(x, y, w, h, "#ffffff") +
      [75, 600].map((top) => `<g data-stripe="1">${r(x, y + (h * top) / 800, w, (h * 125) / 800, "#0038b8")}</g>`).join("") +
      `<path transform="translate(${x + w / 2},${y + h / 2}) scale(${h / 800}) translate(-550,-400)" d="M423.8,472.85H676.18L550,254.29Z M550,545.7L676.18,327.15H423.82Z" fill="none" stroke="#0038b8" stroke-width="32"/>`,
    "hong-kong": ({ x, y, w, h }, r) => r(x, y, w, h, "#ee1c25") +
      `<g transform="translate(${x + w / 2},${y + h / 2}) scale(${CC.r2(h / 6) / 100}) translate(-450,-300)">` +
      [0, 72, 144, 216, 288].map((a) => `<g data-petal="1" transform="rotate(${a} 450 300)"><path d="${HK_PETAL}" fill="#ffffff"/><path d="${HK_STAR}" fill="#ee1c25"/></g>`).join("") + "</g>",
    mexico: ({ x, y, w, h }, r) => r(x, y, w / 3, h, "#006847") + r(x + w / 3, y, w / 3, h, "#ffffff") + r(x + (2 * w) / 3, y, w / 3, h, "#ce1126") +
      // the arms in a simple form: an eagle holding a snake, on a cactus, inside a half wreath
      `<g transform="translate(${x + w / 2},${y + h / 2}) scale(1.25)">` +
      path("M-10,-1 Q-10,10 0,11 Q10,10 10,-1", { stroke: "#5c7a2a", sw: 1.8 }) + [[-10, 2], [-8, 7], [-4, 10], [4, 10], [8, 7], [10, 2]].map(([px, py]) => ellipse(px, py, 1.8, 1.2, "#5c7a2a", { sw: 0, stroke: "none" })).join("") +
      [[-4, 6, 3.4, 2], [3.5, 6, 3.4, 2], [0, 7.5, 2.4, 2.8]].map(([px, py, rx, ry]) => ellipse(px, py, rx, ry, "#0f7a5c", { sw: 0.7 })).join("") +
      // far wing raised behind, then the body, the near head with a hooked beak, and the snake it holds
      `<path d="M-1,-3 Q0,-12 10,-13 L8.5,-10 L12,-9.5 L9.5,-7 L12.5,-5 L9.5,-3.5 L11.5,-0.5 Q7,1 3,1 Z" fill="#6e3516" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"/>` +
      `<path d="M-4,-5 Q1,-6 3,-2 L10,4 L7,4 L8,7 L3,4.5 Q-3,5 -4,0 Z" fill="#8f4620" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"/>` +
      path("M0,-2 Q3,-7 7,-9 M2,0 Q5,-3 8,-5", { stroke: "#d2a567", sw: 0.8 }) +
      circle(-3.5, -6, 2.8, "#a85a28", { sw: 0.8 }) + `<path d="M-5.6,-7.8 Q-10,-8 -9.4,-3.4 L-8,-5.2 L-5.6,-4.6 Z" fill="#f2b521" stroke="${INK}" stroke-width="0.6" stroke-linejoin="round"/>` +
      circle(-3.8, -6.6, 0.7, INK, { sw: 0 }) +
      path("M-8,-4.5 C-14,-4 -6,0 -11,1.5 Q-11,5 -4,3.5", { stroke: "#4e8a2e", sw: 1.6 }) + path("M-1,3 V6 M3,3 V6", { stroke: "#d4a017", sw: 1.2 }) + "</g>",
    // second round (2026-12-24). Arms and emblems are simplified; layout and colours follow the real flags.
    // Saudi Arabia (since 1973): the Shahada over a sword with its hilt to the right
    "saudi-arabia": ({ x, y, w, h }, r) => r(x, y, w, h, "#006c35") +
      txt(x + w / 2, y + 20, "لا إله إلا الله محمد رسول الله", { size: 5.6, fill: "#ffffff", maxw: 58 }) +
      `<g data-sword="1">` + path(`M${x + 10},${y + 30} H${x + 46}`, { stroke: "#ffffff", sw: 2 }) + path(`M${x + 46},${y + 26.5} V${y + 33.5} M${x + 46},${y + 30} H${x + 52}`, { stroke: "#ffffff", sw: 2 }) +
      circle(x + 52.5, y + 30, 1.5, "#ffffff", { sw: 0, stroke: "none" }) + "</g>",
    kuwait: ({ x, y, w, h }, r) => r(x, y, w, h / 3, "#007a3d") + r(x, y + h / 3, w, h / 3, "#ffffff") + r(x, y + (2 * h) / 3, w, h / 3, "#ce1126") +
      poly([[x, y], [x + w / 4, y + h / 3], [x + w / 4, y + (2 * h) / 3], [x, y + h]], "#000000", { sw: 0, stroke: "none" }),
    sudan: ({ x, y, w, h }, r) => r(x, y, w, h / 3, "#d21034") + r(x, y + h / 3, w, h / 3, "#ffffff") + r(x, y + (2 * h) / 3, w, h / 3, "#000000") +
      poly([[x, y], [x + w / 3, y + h / 2], [x, y + h]], "#007229", { sw: 0, stroke: "none" }),
    jordan: ({ x, y, w, h }, r) => r(x, y, w, h / 3, "#000000") + r(x, y + h / 3, w, h / 3, "#ffffff") + r(x, y + (2 * h) / 3, w, h / 3, "#007a3d") +
      poly([[x, y], [x + w / 2, y + h / 2], [x, y + h]], "#ce1126", { sw: 0, stroke: "none" }) +
      // the seven-pointed star
      poly(Array.from({ length: 14 }, (_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI) / 7, rr = i % 2 ? 2.6 : 4.8;
        return [CC.r2(x + 10 + rr * Math.cos(a)), CC.r2(y + h / 2 + rr * Math.sin(a))];
      }), "#ffffff", { sw: 0, stroke: "none" }),
    california: ({ x, y, w, h }, r) => r(x, y, w, h, "#ffffff") + r(x, y + (h * 5) / 6, w, h / 6, "#b71234") + star(x + 10, y + 8.5, 5.5, "#b71234") +
      ellipse(x + 32, y + 24, 20, 2.6, "#2e7d46", { sw: 0, stroke: "none" }) +
      // the grizzly, walking towards the pole
      `<path data-bear="1" d="M${x + 14},${y + 15} l3,-3 l1,-2.5 l2.5,1.5 Q${x + 25},${y + 9} ${x + 30},${y + 9} Q${x + 36},${y + 5} ${x + 43},${y + 8} Q${x + 51},${y + 11} ${x + 50},${y + 18} L${x + 48},${y + 24} H${x + 43} L${x + 43},${y + 20} L${x + 37},${y + 19} L${x + 35},${y + 24} H${x + 30} L${x + 31},${y + 20} L${x + 27},${y + 19} L${x + 24},${y + 23} H${x + 19} L${x + 23},${y + 17} L${x + 19},${y + 17} Z" fill="#7a4a24" stroke="#3d2412" stroke-width="0.8" stroke-linejoin="round"/>` +
      txt(x + w / 2, y + 32, "CALIFORNIA REPUBLIC", { size: 4.4, fill: "#4a2c17", maxw: 56 }),
    // the maple leaf as officially drawn, on the white square between two red quarters
    canada: ({ x, y, w, h }, r) => r(x, y, w, h, "#ffffff") + r(x, y, w / 4, h, "#d80621") + r(x + (3 * w) / 4, y, w / 4, h, "#d80621") +
      `<path transform="translate(${x + w / 2},${y + h / 2}) scale(${CC.r2((h / 4800) * 1000) / 1000})" d="m-90 2030 45-863a95 95 0 0 0-111-98l-859 151 116-320a65 65 0 0 0-20-73l-941-762 212-99a65 65 0 0 0 34-79l-186-572 542 115a65 65 0 0 0 73-38l105-247 423 454a65 65 0 0 0 111-57l-204-1052 327 189a65 65 0 0 0 91-27l332-652 332 652a65 65 0 0 0 91 27l327-189-204 1052a65 65 0 0 0 111 57l423-454 105 247a65 65 0 0 0 73 38l542-115-186 572a65 65 0 0 0 34 79l212 99-941 762a65 65 0 0 0-20 73l116 320-859-151a95 95 0 0 0-111 98l45 863z" fill="#d80621"/>`,
    // Democratic Republic of the Congo: since 2006, and the flag of 1997 to 2006
    "dr-congo": ({ x, y, w, h }, r) => r(x, y, w, h, "#007fff") +
      poly([[x, y + h], [x, y + h - 12], [x + w - 16, y], [x + w, y], [x + w, y + 12], [x + 16, y + h]], "#f7d618", { sw: 0, stroke: "none" }) +
      poly([[x, y + h], [x, y + h - 8], [x + w - 11, y], [x + w, y], [x + w, y + 8], [x + 11, y + h]], "#ce1021", { sw: 0, stroke: "none" }) +
      star(x + 11.5, y + 11, 9, "#f7d618"),
    "dr-congo-1997": ({ x, y, w, h }, r) => r(x, y, w, h, "#2f7fd6") + star(x + w / 2 + 4, y + h / 2 + 1, 13, "#f7d618") +
      [0, 1, 2, 3, 4, 5].map((i) => star(x + 7, CC.r2(y + 4.4 + i * 6.3), 3.2, "#f7d618")).join(""),
    "north-korea": ({ x, y, w, h }, r) => r(x, y, w, h, "#024fa2") + r(x, y + h / 6, w, (h * 2) / 3, "#ffffff") + r(x, y + (h * 2) / 9, w, (h * 5) / 9, "#ed1c27") +
      circle(x + w / 3, y + h / 2, 9, "#ffffff", { sw: 0, stroke: "none" }) + star(x + w / 3, y + h / 2, 8.8, "#ed1c27"),
    // United Nations: the world seen from the North Pole between two olive branches, in white
    un: ({ x, y, w, h }, r) => {
      const cx = x + w / 2, cy = y + 18, white = { stroke: "#ffffff", sw: 0.9 };
      let g = r(x, y, w, h, "#5b92e5") + [3.5, 7, 10.5].map((rr) => circle(cx, cy, rr, "none", white)).join("") +
        path(`M${cx - 10.5},${cy} H${cx + 10.5} M${cx},${cy - 10.5} V${cy + 10.5} M${cx - 7.4},${cy - 7.4} L${cx + 7.4},${cy + 7.4} M${cx + 7.4},${cy - 7.4} L${cx - 7.4},${cy + 7.4}`, { stroke: "#ffffff", sw: 0.6 }) +
        `<path d="M${cx - 7},${cy - 4} q3,-4 6,-2 l2,3 l-3,1 l-1,4 l-2,-2 Z M${cx + 2},${cy - 6} l5,2 l1,4 l-4,1 Z M${cx + 1},${cy + 2} l3,1 l-1,5 l-3,-3 Z" fill="#ffffff"/>` +
        path(`M${cx - 3},${cy + 15} C${cx - 14},${cy + 13} ${cx - 17},${cy + 2} ${cx - 13},${cy - 7} M${cx + 3},${cy + 15} C${cx + 14},${cy + 13} ${cx + 17},${cy + 2} ${cx + 13},${cy - 7}`, { stroke: "#ffffff", sw: 1.1 });
      for (const s of [-1, 1]) for (const [dx, dy, turn] of [[13.5, -6, 20], [15, -0.5, 0], [13.8, 5.5, -30], [10, 10.5, -50], [5.5, 13.5, -70]])
        g += `<ellipse cx="${CC.r2(cx + s * (dx + 0.8))}" cy="${CC.r2(cy + dy)}" rx="1.5" ry="2.9" fill="#ffffff" transform="rotate(${s * turn} ${CC.r2(cx + s * (dx + 0.8))} ${CC.r2(cy + dy)})"/>`;
      return g;
    },
    // Chile: a square blue canton as tall as the white band, with one star in its middle
    chile: ({ x, y, w, h }, r) => r(x, y, w, h / 2, "#ffffff") + r(x, y + h / 2, w, h / 2, "#d52b1e") + r(x, y, h / 2, h / 2, "#0039a6") +
      star(x + h / 4, y + h / 4, h / 8, "#ffffff"),
    // Greece: nine stripes, blue first, and a white cross on a blue square five stripes high
    greece: ({ x, y, w, h }, r) => {
      const s = h / 9, blue = "#0d5eaf";
      let g = "";
      for (let k = 0; k < 9; k++) g += r(x, CC.r2(y + k * s), w, CC.r2(s), k % 2 ? "#ffffff" : blue);
      return g + r(x, y, CC.r2(5 * s), CC.r2(5 * s), blue) + r(CC.r2(x + 2 * s), y, CC.r2(s), CC.r2(5 * s), "#ffffff") + r(x, CC.r2(y + 2 * s), CC.r2(5 * s), CC.r2(s), "#ffffff");
    },
    // Honduras, in the darker blue flown until 2022: five stars in an X in the middle of the white band
    honduras: ({ x, y, w, h }, r) => r(x, y, w, h, "#0073cf") + r(x, CC.r2(y + h / 3), w, CC.r2(h / 3), "#ffffff") +
      [[0, 0], [-10, -3.6], [10, -3.6], [-10, 3.6], [10, 3.6]].map(([dx, dy]) => `<g data-star="1">${star(x + w / 2 + dx, CC.r2(y + h / 2 + dy), 3.2, "#0073cf")}</g>`).join(""),
    // New Zealand: the Union Jack in the top quarter by the pole, and four red stars edged white (the Southern Cross)
    "new-zealand": ({ x, y, w, h }, r) => r(x, y, w, h, "#012169") + unionCanton() +
      [[0.75, 0.2, 3.6], [0.75, 0.8, 4.1], [0.635, 0.47, 3.6], [0.855, 0.39, 3.1]].map(([fx, fy, rr]) => {
        const cx = CC.r2(x + w * fx), cy = CC.r2(y + h * fy);
        return `<g data-star="1">${star(cx, cy, rr + 1.3, "#ffffff")}${star(cx, cy, rr, "#c8102e")}</g>`;
      }).join(""),
    // Hong Kong under British rule, 1959 to 1997: the blue ensign with the colony's arms (much simplified) on a white disc
    "hong-kong-1959": ({ x, y, w, h }, r) => {
      const cx = x + w * 0.75, cy = y + h / 2, flat = { sw: 0, stroke: "none" };
      // the junks on the shield
      const junk = (jx, jy) => path(`M${jx - 2.2},${jy} h4.4 l-1,1.5 h-2.4 Z`, { stroke: "#5a3a22", sw: 0.6 }) + poly([[jx - 1.4, jy - 0.4], [jx - 0.8, jy - 3], [jx + 1.6, jy - 2.4], [jx + 1.2, jy - 0.4]], "#8b5a2b", flat);
      return r(x, y, w, h, "#012169") + unionCanton() + circle(cx, cy, 11.5, "#ffffff", flat) +
        ellipse(cx, cy + 7.6, 8, 1.6, "#3f8f5b", flat) +
        // lion and dragon holding the shield
        path(`M${cx - 6},${cy + 7} q-4,-4 -1.5,-7 q-2.5,-3 1,-4.5`, { stroke: "#d4a017", sw: 2.2 }) + path(`M${cx + 6},${cy + 7} q4,-4 1.5,-7 q2.5,-3 -1,-4.5`, { stroke: "#c8102e", sw: 2.2 }) +
        `<path data-shield="1" d="M${cx - 4.6},${cy - 4} h9.2 v5 q0,4.5 -4.6,6 q-4.6,-1.5 -4.6,-6 Z" fill="#dbe9f6" stroke="#333333" stroke-width="0.7"/>` +
        rect(cx - 4.6, cy - 4, 9.2, 3, "#c8102e", { rx: 0, sw: 0.5 }) + path(`M${cx - 2},${cy - 2} h4`, { stroke: "#f5c518", sw: 1.2 }) +
        junk(cx - 1.9, cy + 2.4) + junk(cx + 2, cy + 3.8) +
        // the crest: a lion with a pearl
        ellipse(cx, cy - 6.6, 3, 1.7, "#d4a017", flat) + circle(cx + 2.6, cy - 7.6, 1.4, "#d4a017", flat) + circle(cx - 2.8, cy - 6, 1, "#9aa0a8", flat);
    },
    // China: one large star and four small ones, each small one with a point towards the large one
    china: ({ x, y, w, h }, r) => {
      const u = h / 20, at = (gx, gy) => [x + gx * u, y + gy * u];
      const one = ([cx, cy], rr, turn) => `<g data-star="1">` + poly(Array.from({ length: 10 }, (_, i) => {
        const a = turn + (i * Math.PI) / 5, k = i % 2 ? rr * 0.4 : rr;
        return [CC.r2(cx + k * Math.cos(a)), CC.r2(cy + k * Math.sin(a))];
      }), "#ffff00", { sw: 0, stroke: "none" }) + "</g>";
      const big = at(5, 5);
      return r(x, y, w, h, "#ee1c25") + one(big, 3 * u, -Math.PI / 2) +
        [[10, 2], [12, 4], [12, 7], [10, 9]].map(([gx, gy]) => { const c2 = at(gx, gy); return one(c2, 1.1 * u, Math.atan2(big[1] - c2[1], big[0] - c2[0])); }).join("");
    },
    ghana: ({ x, y, w, h }, r) => r(x, y, w, h / 3, "#ce1126") + r(x, y + h / 3, w, h / 3, "#fcd116") + r(x, y + (2 * h) / 3, w, h / 3, "#006b3f") +
      star(x + w / 2, y + h / 2 + 0.7, 7.3, "#000000"),
    senegal: ({ x, y, w, h }, r) => r(x, y, w / 3, h, "#00853f") + r(x + w / 3, y, w / 3, h, "#fdef42") + r(x + (2 * w) / 3, y, w / 3, h, "#e31b23") +
      star(x + w / 2, y + h / 2 + 0.5, 7, "#00853f"),
    djibouti: ({ x, y, w, h }, r) => r(x, y, w, h / 2, "#6ab2e7") + r(x, y + h / 2, w, h / 2, "#12ad2b") +
      poly([[x, y], [x + h * 0.866, y + h / 2], [x, y + h]], "#ffffff", { sw: 0, stroke: "none" }) + star(x + h * 0.29, y + h / 2 + 0.5, 6, "#d7141a"),
    // Iran (since 1980): the red emblem, and the writing along the two bands as rows of small marks
    iran: ({ x, y, w, h }, r) => {
      const cx = x + w / 2, cy = y + h / 2, red = "#da0000";
      const marks = (my) => `<g data-script="1">` + Array.from({ length: 11 }, (_, i) =>
        path(`M${CC.r2(x + 1 + i * 5.55)},${CC.r2(my)} h1.2 v-1.4 v1.4 h1.3 v-1 v1 h1.2`, { stroke: "#ffffff", sw: 0.7 })).join("") + "</g>";
      return r(x, y, w, h / 3, "#239f40") + r(x, y + h / 3, w, h / 3, "#ffffff") + r(x, y + (2 * h) / 3, w, h / 3, red) +
        marks(y + h / 3 - 0.8) + marks(y + (2 * h) / 3 + 2.2) +
        `<g data-emblem="1">` + path(`M${cx},${cy - 3.6} V${cy + 5.6}`, { stroke: red, sw: 1.5 }) +
        [-1, 1].map((k) => path(`M${cx + k * 1.4},${cy - 4} C${cx + k * 4.4},${cy - 1} ${cx + k * 3.8},${cy + 4} ${cx + k * 0.6},${cy + 5.6}`, { stroke: red, sw: 1.3 }) +
          path(`M${cx + k * 3},${cy - 4.6} C${cx + k * 8},${cy - 1} ${cx + k * 6.6},${cy + 5} ${cx + k * 1.2},${cy + 5.8}`, { stroke: red, sw: 1.3 })).join("") +
        path(`M${cx - 1.6},${cy - 5.6} q0.8,1.2 1.6,0 q0.8,1.2 1.6,0`, { stroke: red, sw: 0.9 }) + "</g>";
    },
    // Liechtenstein: the princely crown in the top corner by the pole
    liechtenstein: ({ x, y, w, h }, r) => {
      const cx = x + 15, gold = "#ffd83d", line = `stroke="#000000" stroke-width="0.7" stroke-linejoin="round"`;
      return r(x, y, w, h / 2, "#002b7f") + r(x, y + h / 2, w, h / 2, "#ce1126") +
        `<g data-crown="1"><path d="M${cx - 7},${y + 14} C${cx - 11},${y + 8} ${cx - 7},${y + 4.5} ${cx},${y + 7} C${cx + 7},${y + 4.5} ${cx + 11},${y + 8} ${cx + 7},${y + 14} Z" fill="${gold}" ${line}/>` +
        path(`M${cx},${y + 7} V${y + 14} M${cx - 3},${y + 14} Q${cx - 6},${y + 9} ${cx},${y + 7} Q${cx + 6},${y + 9} ${cx + 3},${y + 14}`, { stroke: "#000000", sw: 0.6 }) +
        rect(cx - 7.5, y + 13.5, 15, 3.4, gold, { rx: 0.6, sw: 0.7 }) + circle(cx, y + 5.6, 1.5, gold, { sw: 0.6 }) + path(`M${cx},${y + 4.2} V${y + 1.8} M${cx - 1.3},${y + 2.8} H${cx + 1.3}`, { stroke: gold, sw: 0.9 }) + "</g>";
    },
    // Bosnia and Herzegovina (since 1998): a yellow triangle, and white stars along its long side, the end ones cut in half
    bosnia: ({ x, y, w, h }, r) => {
      const left = x + w * 0.265, right = x + w * 0.765, flat = { sw: 0, stroke: "none" };
      const clip = (pts, edge, keep) => pts.flatMap((a, i) => {
        const b = pts[(i + 1) % pts.length], out = keep(a) ? [a] : [];
        if (keep(a) !== keep(b)) out.push([a[0] + ((b[0] - a[0]) * (edge - a[1])) / (b[1] - a[1]), edge]);
        return out;
      });
      const stars = Array.from({ length: 9 }, (_, i) => {
        const cx = left - 4.6 + ((right - left) * i) / 8, cy = y + (h * i) / 8;
        let pts = Array.from({ length: 10 }, (_, k) => {
          const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? 1.25 : 3.1;
          return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
        });
        pts = clip(clip(pts, y, (p) => p[1] >= y), y + h, (p) => p[1] <= y + h);
        return `<g data-star="1">${poly(pts.map(([px, py]) => [CC.r2(px), CC.r2(py)]), "#ffffff", flat)}</g>`;
      }).join("");
      return r(x, y, w, h, "#002395") + poly([[left, y], [right, y], [right, y + h]], "#fecb00", flat) + stars;
    },
    // Venezuela, 1863 to 1905 (decree of 29 July 1863): seven white stars in the blue band, six in a ring and one inside it
    "venezuela-1863": ({ x, y, w, h }, r) => r(x, y, w, h / 3, "#ffcc00") + r(x, y + h / 3, w, h / 3, "#00247d") + r(x, y + (2 * h) / 3, w, h / 3, "#cf142b") +
      Array.from({ length: 7 }, (_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI) / 3, d = i === 6 ? 0 : 4.9;
        return `<g data-star="1">${star(CC.r2(x + w / 2 + d * Math.cos(a)), CC.r2(y + h / 2 + d * Math.sin(a)), 1.8, "#ffffff")}</g>`;
      }).join(""),
    // Argentina, with the Sun of May: straight and wavy rays in turn, and a face
    argentina: ({ x, y, w, h }, r) => {
      const cx = x + w / 2, cy = y + h / 2, gold = "#f6b40e";
      const pt = (a, d) => `${CC.r2(cx + d * Math.cos(a))},${CC.r2(cy + d * Math.sin(a))}`;
      let rays = "";
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8, b = a + Math.PI / 16;
        rays += `<path d="M${pt(a - 0.13, 3)} L${pt(a, 6.6)} L${pt(a + 0.13, 3)} Z" fill="${gold}" stroke="#85340a" stroke-width="0.3"/>` +
          path(`M${pt(b, 3)} Q${pt(b + 0.14, 4)} ${pt(b, 4.6)} Q${pt(b - 0.14, 5.3)} ${pt(b, 6)}`, { stroke: gold, sw: 0.8 });
      }
      return r(x, y, w, h, "#74acdf") + r(x, CC.r2(y + h / 3), w, CC.r2(h / 3), "#ffffff") + `<g data-sun="1">` + rays +
        circle(cx, cy, 3.1, gold, { stroke: "#85340a", sw: 0.5 }) + circle(cx - 1, cy - 0.7, 0.45, "#85340a", { sw: 0, stroke: "none" }) + circle(cx + 1, cy - 0.7, 0.45, "#85340a", { sw: 0, stroke: "none" }) +
        path(`M${cx - 1},${cy + 1.2} q1,0.8 2,0`, { stroke: "#85340a", sw: 0.5 }) + "</g>";
    },
    // Nicaragua: the emblem in a simple form (a triangle with five volcanoes, a cap and a rainbow, in a ring)
    nicaragua: ({ x, y, w, h }, r) => {
      const cx = x + w / 2, cy = y + h / 2, gold = "#c9a227";
      return r(x, y, w, h, "#0067c6") + r(x, CC.r2(y + h / 3), w, CC.r2(h / 3), "#ffffff") + `<g data-emblem="1">` +
        circle(cx, cy, 6.4, "#ffffff", { stroke: gold, sw: 0.9 }) +
        `<path d="M${cx},${cy - 5.6} L${cx + 4.85},${cy + 2.8} H${cx - 4.85} Z" fill="#e8f4fb" stroke="${gold}" stroke-width="0.6" stroke-linejoin="round"/>` +
        [["#d52b1e", 2.5], ["#f6b40e", 2], ["#2e8b57", 1.5]].map(([col, rr]) => path(`M${cx - rr},${cy} a${rr},${rr} 0 0 1 ${2 * rr},0`, { stroke: col, sw: 0.5 })).join("") +
        path(`M${cx - 0.5},${cy - 0.2} q0,-2.2 1.4,-1.4`, { stroke: "#d52b1e", sw: 0.9 }) +
        `<path d="M${cx - 4},${cy + 2} l0.8,-1.6 l0.8,1.6 l0.8,-1.8 l0.8,1.8 l0.8,-2 l0.8,2 l0.8,-1.8 l0.8,1.8 l0.8,-1.6 l0.8,1.6 Z" fill="#2e7d46"/>` +
        rect(cx - 4.4, cy + 2, 8.8, 0.8, "#0067c6", { rx: 0, sw: 0 }) + "</g>";
    },
    // the Philippines: an equilateral triangle at the pole, a sun of eight rays (three beams each) and three stars,
    // each star with a point towards its corner of the triangle
    philippines: ({ x, y, w, h }, r) => {
      const gold = "#fcd116", apex = [x + h * 0.866, y + h / 2], sx = x + h * 0.2887, sy = y + h / 2;
      const at = (cx, cy, a, d) => [CC.r2(cx + d * Math.cos(a)), CC.r2(cy + d * Math.sin(a))];
      const flat = { sw: 0, stroke: "none" };
      let g = r(x, y, w, h / 2, "#0038a8") + r(x, y + h / 2, w, h / 2, "#ce1126") + poly([[x, y], [CC.r2(apex[0]), apex[1]], [x, y + h]], "#ffffff", flat);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        g += `<g data-ray="1">` + poly([[-0.3, 3.4], [-0.17, 7.9], [-0.085, 7], [0, 9.7], [0.085, 7], [0.17, 7.9], [0.3, 3.4]].map(([da, d]) => at(sx, sy, a + da, d)), gold, flat) + "</g>";
      }
      g += circle(CC.r2(sx), sy, 4, gold, flat);
      return g + [[x, y], [x, y + h], apex].map(([vx, vy]) => {
        const to = Math.atan2(vy - sy, vx - sx), [cx, cy] = at(vx, vy, to + Math.PI, 7.4);
        return `<g data-star="1">` + poly(Array.from({ length: 10 }, (_, i) => at(cx, cy, to + (i * Math.PI) / 5, i % 2 ? 1.3 : 3.2)), gold, flat) + "</g>";
      }).join("");
    },
    // Spain, without the arms: the yellow band is twice as high as each red one
    spain: ({ x, y, w, h }, r) => r(x, y, w, h / 4, "#aa151b") + r(x, y + h / 4, w, h / 2, "#f1bf00") + r(x, y + (3 * h) / 4, w, h / 4, "#aa151b"),
  };
  // the Union Jack at half size in the top corner by the pole, for the ensigns
  const unionCanton = () => `<g data-canton="1" transform="translate(${FLAG.x / 2},${FLAG.y / 2}) scale(0.5)">` +
    flagCloth("union", { field: "#012169", second: "#ffffff", third: "#c8102e" }) + "</g>";
  function flagCloth(design, c) {
    const { x, y, w, h } = FLAG, flat = { sw: 0, stroke: "none" };
    const r = (xx, yy, ww, hh, col) => rect(xx, yy, ww, hh, col, flat);
    if (Object.prototype.hasOwnProperty.call(NATIONAL, design)) return `<g data-flag="${design}">${NATIONAL[design](FLAG, r)}</g>` + rect(x, y, w, h, "none", { sw: 2 });
    let g;
    switch (design) {
      case "bicolor": g = r(x, y, w, h / 2, c.field) + r(x, y + h / 2, w, h / 2, c.second); break;
      case "tricolor-h": g = r(x, y, w, h / 3, c.field) + r(x, y + h / 3, w, h / 3, c.second) + r(x, y + (2 * h) / 3, w, h / 3, c.third); break;
      case "tricolor-v": g = r(x, y, w / 3, h, c.field) + r(x + w / 3, y, w / 3, h, c.second) + r(x + (2 * w) / 3, y, w / 3, h, c.third); break;
      case "cross": g = r(x, y, w, h, c.field) + r(x + w * 0.27, y, w * 0.14, h, c.second) + r(x, y + h * 0.42, w, h * 0.16, c.second); break;
      case "disc": g = r(x, y, w, h, c.field) + circle(x + w / 2, y + h / 2, h * 0.27, c.emblem, flat); break;
      case "triangle": g = r(x, y, w, h / 2, c.field) + r(x, y + h / 2, w, h / 2, c.third) + poly([[x, y], [x + w * 0.42, y + h / 2], [x, y + h]], c.second, flat) +
        circle(x + w * 0.13, y + h / 2, 4.5, c.emblem, flat); break;
      case "star": g = r(x, y, w, h, c.field) + star(x + 13, y + 11, 8, c.emblem); break;
      case "stripes": {
        // seven stripes (field, second, field...), and a canton in the third colour over the first four, by the
        // pole, with six stars in the emblem colour
        const sh = h / 7, cw = w * 0.42, ch = sh * 4;
        g = "";
        for (let k = 0; k < 7; k++) g += r(x, y + k * sh, w, sh, k % 2 ? c.second : c.field);
        g += r(x, y, cw, ch, c.third);
        for (let row = 0; row < 2; row++) for (let col = 0; col < 3; col++) g += star(x + (cw * (col + 0.5)) / 3, y + (ch * (row + 0.5)) / 2 + 0.4, 3.4, c.emblem);
        break;
      }
      case "union": {
        // a band from corner to corner, cut off square at the cloth's edges (t: half its width)
        const L = Math.hypot(w, h);
        const band = (t, col, mirror) => {
          const a = (t * L) / h, b = (t * L) / w;
          const pts = [[0, 0], [a, 0], [w, h - b], [w, h], [w - a, h], [0, b]];
          return poly(pts.map(([px, py]) => [x + (mirror ? w - px : px), y + py]), col, flat);
        };
        g = r(x, y, w, h, c.field) + band(4.4, c.second, false) + band(4.4, c.second, true) + band(1.6, c.third, false) + band(1.6, c.third, true) +
          r(x + w / 2 - 6.5, y, 13, h, c.second) + r(x, y + h / 2 - 6.5, w, 13, c.second) +
          r(x + w / 2 - 3.5, y, 7, h, c.third) + r(x, y + h / 2 - 3.5, w, 7, c.third);
        break;
      }
      default: g = r(x, y, w, h, c.field);
    }
    return g + rect(x, y, w, h, "none", { sw: 2 });
  }
  CC.register("flag", {
    category: "objects", label: "Flag on a pole (10 designs in any colours, plus 30 national flags)", size: [96, 110], anchor: [30, 110],
    points: { top: [0, -108], cloth: [33, -80], base: [0, 0] },
    options: { design: ["plain", "bicolor", "tricolor-h", "tricolor-v", "cross", "disc", "triangle", "star", "stripes", "union", "israel", "mexico", "hong-kong", "saudi-arabia", "kuwait", "sudan", "jordan", "california", "canada", "dr-congo", "dr-congo-1997", "north-korea", "un", "chile", "greece", "honduras", "new-zealand", "hong-kong-1959", "china", "ghana", "senegal", "djibouti", "iran", "liechtenstein", "bosnia", "venezuela-1863", "argentina", "nicaragua", "philippines", "spain"], mound: [false, true] },
    defaults: { design: "tricolor-h", mound: false },
    colors: { field: "#2e6db4", second: "#ffffff", third: "#c62828", emblem: "#f5c518", pole: "#9aa0a8" },
    notes: "A state, a ship's flag state, a party's nationality. Pick a design and set colors field, second, third and emblem to suggest the country (for the Philippines: design philippines, never triangle; for Spain: design spain; for the United States: design stripes, field #b22234, second #ffffff, third #3c3b6e, emblem #ffffff; for the United Kingdom: design union, field #012169, second #ffffff, third #c8102e). Red, white and blue bands (tricolor-h) are the Netherlands, never the United States. The designs israel, mexico and hong-kong are those flags, drawn in their own colours (the colour settings other than pole are ignored). So are saudi-arabia (never flip this flag: its sword would point the wrong way), kuwait, sudan, jordan, california (the US state), canada, north-korea (the DPRK), un (the United Nations), dr-congo (the Democratic Republic of the Congo since 2006) and dr-congo-1997 (its flag from 1997 to 2006, for events in those years). Also in their own colours: chile, greece, honduras (the blue flown until 2022), new-zealand and hong-kong-1959 (the British colonial flag, for Hong Kong from 1959 until the handover in July 1997; hong-kong is the flag since then). Also china, ghana, senegal, djibouti, iran (since 1980), liechtenstein, bosnia (Bosnia and Herzegovina since 1998, not for the 1992 to 1995 war years), venezuela-1863 (Venezuela from 1863 to 1905), argentina and nicaragua. mound: true plants it in a mound of earth, for occupation or a claim of sovereignty over land or an island. The pole stands at x; the cloth flies to the right (flip to fly left).",
    draw: (o, c) => (o.mound ? ellipse(0, -9, 28, 9, "#a7895c", { sw: 2 }) + path("M-16,-12 q6,-4 12,0 M4,-8 q6,-4 12,0", { stroke: "#7d6440", sw: 1.6 }) : "") +
      rect(-2.5, -106, 5, o.mound ? 100 : 106, c.pole, { rx: 2, sw: 1.6 }) + circle(0, -106, 3.5, "#d4a017", { sw: 1.2 }) + flagCloth(o.design, c),
  });

  obj("treaty", "Treaty (an agreement between states, one seal per party)", [84, 102], { paper: "#fbf6e6", seal: "#c62828", ribbon: "#2e6db4" }, (o, c) => {
    const n = Math.max(2, Math.min(8, Math.round(CC.num(o.parties, 2))));
    let g = rect(-38, -100, 76, 94, c.paper, { rx: 2, sw: 2 }) + paperTitle(o.title, 64, -84, 12) +
      path("M-28,-70 H28 M-28,-62 H28 M-28,-54 H28 M-28,-46 H18", { stroke: "#9aa0a8", sw: 1.6 });
    const r = Math.min(8, 56 / n / 1.15);
    for (let i = 0; i < n; i++) {
      const cx = n === 1 ? 0 : -28 + (56 * i) / (n - 1);
      g += `<g data-seal="${i + 1}">` + path(`M${cx - r * 0.5},-20 l-2,${r + 6} M${cx + r * 0.5},-20 l2,${r + 6}`, { stroke: c.ribbon, sw: 2.4 }) +
        circle(cx, -24, r, c.seal, { sw: 1.6 }) + circle(cx, -24, r * 0.55, "none", { stroke: "#ffffff99", sw: 1 }) + "</g>";
    }
    return g + path("M-28,-34 H-6 M6,-34 H28", { sw: 1.4 });
  }, { options: { title: "text", parties: "number" }, defaults: { title: "TREATY", parties: 2 },
    notes: "A treaty, convention or international agreement. parties: how many states signed (2 to 8 seals). title: its name (keep it short, e.g. UNCLOS).",
    points: { top: [0, -102], seals: [0, -24] } });

  obj("globe", "Globe (the world, the international community)", [72, 96], { sea: "#5aa9e6", land: "#7fb069", stand: "#8b5a2b" }, (o, c) =>
    path("M-34,-58 A34,34 0 0 0 26,-24", { stroke: c.stand, sw: 4 }) + rect(-4, -24, 8, 16, c.stand, { sw: 1.6 }) + rect(-22, -8, 44, 8, c.stand, { rx: 3, sw: 2 }) +
    circle(0, -58, 30, c.sea, { sw: 2.4 }) +
    `<path d="M-20,-74 q8,-8 16,-2 q4,10 -6,14 q-8,6 -12,-2 Z M4,-66 q10,-6 16,4 q2,12 -8,14 q-10,-4 -8,-18 Z M-12,-48 q8,-2 10,8 q-4,8 -10,4 Z" fill="${c.land}" stroke="${INK}" stroke-width="1.4"/>` +
    ellipse(0, -58, 12, 30, "none", { stroke: "#ffffff88", sw: 1.2 }) + path("M-30,-58 H30", { stroke: "#ffffff88", sw: 1.2 }),
    { notes: "The world, the international community, customary law, a state's place among nations.", points: { top: [0, -90], center: [0, -58] } });

  obj("passport", "Passport (with an optional visa stamp)", [50, 64], { cover: "#6b1d2a", gold: "#d4a017", stamp: "#2e6db4" }, (o, c) =>
    rect(-21, -62, 42, 58, c.cover, { rx: 3, sw: 2 }) + circle(0, -38, 9, "none", { stroke: c.gold, sw: 1.6 }) + path("M-5,-38 H5 M0,-43 V-33", { stroke: c.gold, sw: 1.2 }) +
    txt(0, -16, "PASSPORT", { size: 6.5, fill: c.gold, font: "head", maxw: 38 }) +
    (o.stamped ? `<g transform="rotate(-14 10 -50)">${ellipse(10, -50, 15, 9, "#ffffffcc", { stroke: c.stamp, sw: 1.8 })}${txt(10, -47.5, "VISA", { size: 8, fill: c.stamp, font: "head" })}</g>` : ""),
    { options: { stamped: [false, true] }, defaults: { stamped: false },
      notes: "Nationality, citizenship, travel, deportation, a foreign spouse. stamped: true adds a visa stamp. A person can hold it (holds: passport, holds_scale about 1.4).",
      points: { top: [0, -64], center: [0, -34] } });

  // ------------------------------------------------------------ batch 4: places and events
  CC.register("cell-bars", {
    category: "objects", label: "Prison bars (the front of a cell, drawn over whoever is inside)", size: [300, 240], anchor: [0, 0],
    sizeFor: (o) => [Math.max(40, o.width), Math.max(40, o.height)], anchorFor: () => [0, 0],
    pointsFor: (o) => ({ top: [CC.r2(Math.max(40, o.width) / 2), 0], lock: [CC.r2(Math.max(40, o.width) * 0.72), CC.r2(Math.max(40, o.height) * 0.55)] }),
    options: { width: "number", height: "number" }, defaults: { width: 300, height: 240 },
    colors: { bar: "#5e6b78", lock: "#d4a017" },
    notes: "The front of a cell. Put the prisoner first, then this later in the items list (x, y = its top-left corner) so the bars cover them. Use the prison-cell backdrop behind, or any wall. width and height in panel units.",
    draw(o, c) {
      const W = Math.max(40, o.width), H = Math.max(40, o.height);
      let g = "", i = 0;
      for (let x = 14; x <= W - 10; x += 28) g += `<g data-bar="${++i}">${rect(x - 3, 0, 6, H, c.bar, { sw: 1.6 })}</g>`;
      return g + rect(0, 0, W, 10, c.bar, { sw: 2 }) + rect(0, H * 0.45, W, 8, c.bar, { sw: 2 }) + rect(0, H - 10, W, 10, c.bar, { sw: 2 }) +
        rect(W * 0.72 - 9, H * 0.55 - 10, 18, 20, c.lock, { rx: 2, sw: 1.8 }) + circle(W * 0.72, H * 0.55 - 2, 2.6, INK, { sw: 0 });
    },
  });

  CC.register("corporate-veil", {
    category: "objects", label: "Corporate veil (closed, pierced or lifted)", size: [204, 166], anchor: [102, 162],
    points: { top: [0, -160], center: [0, -80], label: [0, -128] },
    options: { state: ["closed", "pierced", "lifted"], text: "text" }, defaults: { state: "closed", text: "corporate veil" },
    colors: { veil: "#b9a6d6", rod: "#6b4f35" },
    notes: "The corporation's separate personality, hiding the owners behind it. Put the owners (people, a crowd) first, then the veil later in the items list so it covers them. state: closed (the veil holds), pierced (a tear shows who is behind: piercing the veil, alter ego, fraud) or lifted (drawn aside). text is written on the cloth.",
    draw(o, c) {
      const ink = `stroke="${INK}" stroke-width="2" stroke-linejoin="round"`;
      let g = rect(-96, -158, 192, 8, c.rod, { rx: 4, sw: 2 }) + circle(-96, -154, 6, c.rod, { sw: 1.6 }) + circle(96, -154, 6, c.rod, { sw: 1.6 });
      if (o.state === "lifted") {
        g += `<path d="M-90,-150 L-36,-150 Q-48,-96 -60,-12 L-90,-12 Z" fill="${c.veil}" fill-opacity="0.85" ${ink}/>` +
          path("M-78,-148 Q-82,-80 -80,-14 M-64,-148 Q-70,-80 -70,-14 M-50,-148 Q-56,-84 -62,-14", { stroke: "#ffffff88", sw: 1.4 }) +
          path("M-92,-84 Q-62,-90 -44,-80", { stroke: c.rod, sw: 3 });
      } else {
        const sheet = "M-90,-150 L90,-150 L90,-10 Q66,-2 46,-10 Q24,-2 0,-10 Q-24,-2 -46,-10 Q-66,-2 -90,-10 Z";
        // a ragged tear, low enough that a face behind it shows through
        const rip = "M" + Array.from({ length: 16 }, (_, i) => { const t = (i * Math.PI) / 8, k = i % 2 ? 0.74 : 1;
          return `${CC.r2(26 * k * Math.cos(t))},${CC.r2(-64 + 32 * k * Math.sin(t))}`; }).join(" L") + " Z";
        g += `<path d="${sheet}${o.state === "pierced" ? " " + rip : ""}" fill="${c.veil}" fill-opacity="0.85" fill-rule="evenodd" ${ink}/>` +
          path("M-60,-148 Q-64,-80 -60,-12 M-30,-148 Q-34,-80 -30,-12 M30,-148 Q26,-80 30,-12 M60,-148 Q56,-80 60,-12", { stroke: "#ffffff88", sw: 1.4 });
      }
      if (o.text) g += txt(o.state === "lifted" ? -63 : 0, -128, o.text, { size: o.state === "lifted" ? 10 : 13, maxw: o.state === "lifted" ? 44 : 160 });
      return g;
    },
  });

  obj("wedding-arch", "Wedding arch (flowers over the couple)", [164, 182], { frame: "#ffffff", flower: "#f4a6c0", flower2: "#ffffff", leaf: "#7fb069" }, (o, c) => {
    let g = rect(-64, -112, 8, 112, c.frame, { sw: 2 }) + rect(56, -112, 8, 112, c.frame, { sw: 2 }) +
      path("M-60,-110 A60,60 0 0 1 60,-110", { stroke: INK, sw: 10 }) + path("M-60,-110 A60,60 0 0 1 60,-110", { stroke: c.frame, sw: 6 });
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI + (i * Math.PI) / 10, x = 60 * Math.cos(a), y = -110 + 60 * Math.sin(a);
      g += ellipse(x - 6, y + 4, 6, 3, c.leaf, { sw: 1 }) + circle(x, y, 7, i % 2 ? c.flower2 : c.flower, { sw: 1.4 });
    }
    return g + [-60, 60].map((x) => circle(x, -54, 7, c.flower, { sw: 1.4 }) + circle(x, -30, 6, c.flower2, { sw: 1.4 })).join("");
  }, { notes: "A wedding. Put the couple (outfit bride, a groom in barong or suit) under it, at its anchor; a priest or judge can stand between them.", points: { top: [0, -176], under: [0, 0] } });

  obj("rings", "Wedding rings", [56, 42], { metal: "#d4a017", stone: "#bfe3f2" }, (o, c) =>
    circle(-9, -18, 13, "none", { stroke: INK, sw: 6 }) + circle(-9, -18, 13, "none", { stroke: c.metal, sw: 3.5 }) +
    circle(9, -18, 13, "none", { stroke: INK, sw: 6 }) + circle(9, -18, 13, "none", { stroke: c.metal, sw: 3.5 }) +
    poly([[9, -38], [14, -33], [9, -28], [4, -33]], c.stone, { sw: 1.4 }),
    { notes: "Marriage, a proposal, an engagement, bigamy (two pairs)." });

  obj("coffin", "Coffin at a wake (candles and flowers)", [184, 106], { wood: "#7a4b2a", drape: "#4b3a5c", candle: "#f6f1e2", flower: "#ffffff" }, (o, c) => {
    let g = rect(-76, -40, 152, 40, c.drape, { rx: 2 }) + path("M-76,-30 Q-58,-20 -40,-30 Q-22,-20 -4,-30 Q14,-20 32,-30 Q50,-20 76,-30", { stroke: "#ffffff66", sw: 2 }) +
      poly([[-84, -58], [-70, -76], [70, -76], [84, -58], [70, -40], [-70, -40]], c.wood) + path("M-76,-58 H76", { stroke: "#5a3a22", sw: 2 }) +
      rect(-50, -54, 14, 4, "#d4a017", { sw: 1 }) + rect(36, -54, 14, 4, "#d4a017", { sw: 1 });
    for (const x of [-86, 86]) g += rect(x - 4, -62, 8, 62, c.candle, { sw: 1.6 }) + `<path d="M${x},-76 Q${x + 5},-68 ${x},-63 Q${x - 5},-68 ${x},-76 Z" fill="#f5c518" stroke="${INK}" stroke-width="1.2"/>`;
    return g + [-14, -4, 6, 16].map((x, i) => circle(x, -82 + (i % 2) * 3, 5, i % 2 ? "#f4a6c0" : c.flower, { sw: 1.2 })).join("");
  }, { notes: "A death and a wake: succession, a death claim, an insurance or labour case. Mourners (faces sad or cry) stand beside it.", points: { top: [0, -88], foot: [0, 0] } });

  obj("ballot-box", "Ballot box (voting, an election)", [80, 88], { box: "#d6ecf9", lid: "#2f3e5c", ballot: "#ffffff" }, (o, c) => {
    const label = o.text ? txt(0, -18, o.text, { size: fit(o.text, 54, 11, 0.56), maxw: 58 }) : "";
    return rect(-8, -86, 16, 22, c.ballot, { sw: 1.4 }) + path("M-4,-80 h8 M-4,-75 h8", { stroke: "#9aa0a8", sw: 1.2 }) +
      `<rect x="-32" y="-64" width="64" height="64" rx="3" fill="${c.box}" fill-opacity="0.85" stroke="${INK}" stroke-width="2.4"/>` +
      `<g transform="rotate(-12 -10 -30)">${rect(-22, -40, 22, 14, c.ballot, { sw: 1.2 })}</g>` + `<g transform="rotate(14 12 -24)">${rect(2, -32, 22, 14, c.ballot, { sw: 1.2 })}</g>` +
      rect(-36, -70, 72, 8, c.lid, { rx: 2, sw: 2 }) + rect(-10, -68, 20, 3, INK, { sw: 0 }) + label;
  }, Object.assign(textOpt(""), { notes: "Voting: a stockholders' or members' meeting, an election, a board vote. text labels the box (e.g. VOTES, PROXIES).", points: { top: [0, -88], slot: [0, -70] } }));

  obj("newspaper", "Newspaper (or the Official Gazette)", [100, 82], { paper: "#fbfaf6" }, (o, c) => {
    const head = o.headline ? txt(0, -48, o.headline, { size: fit(o.headline, 84, 11, 0.56), maxw: 88 }) : "";
    return rect(-46, -78, 92, 74, c.paper, { rx: 1, sw: 2 }) + paperTitle(o.title, 84, -64, 13) + path("M-40,-58 H40", { sw: 1.6 }) + head +
      rect(-40, -40, 34, 28, "#c9ccd2", { sw: 1.4 }) + path("M2,-38 H40 M2,-31 H40 M2,-24 H40 M2,-17 H32 M-40,-8 H40", { stroke: "#9aa0a8", sw: 1.4 });
  }, { options: { title: "text", headline: "text" }, defaults: { title: "THE DAILY NEWS", headline: "" },
    notes: "Publication: notice by publication, the Official Gazette (title OFFICIAL GAZETTE), libel, a news report, an announcement. title is the masthead; headline goes under it. Keep both short; a person can hold it.",
    points: { top: [0, -82], center: [0, -40] } });

  obj("magnifying-glass", "Magnifying glass (examining, interpreting, investigating)", [68, 68], { rim: "#2f3e5c", lens: "#cfe8f7", handle: "#6b4f35" }, (o, c) =>
    path("M6,-26 L28,-4", { stroke: INK, sw: 10 }) + path("M6,-26 L28,-4", { stroke: c.handle, sw: 6.5 }) +
    `<circle cx="-8" cy="-42" r="22" fill="${c.lens}" fill-opacity="0.6" stroke="${INK}" stroke-width="7"/>` + circle(-8, -42, 22, "none", { stroke: c.rim, sw: 4 }) +
    path("M-20,-50 Q-16,-58 -6,-58", { stroke: "#ffffff", sw: 2.4 }),
    { notes: "Examining evidence, reading a contract or statute closely, interpretation, investigation, due diligence. Point the lens at a document or a person.", points: { top: [-8, -68], lens: [-8, -42] } });

  // things the second round of writers asked for
  const ropeLen = (o) => CC.clamp(CC.num(o.length, 160), 60, 500);
  const label = (t, x, y, w, max, fill) => (t ? txt(x, y, t, { size: fit(t, w, max, 0.6), maxw: w + 2, fill: fill || INK }) : "");
  const line2 = (d, col, w = 3) => path(d, { stroke: INK, sw: w + 3 }) + path(d, { stroke: col, sw: w });

  obj("fax-machine", "Fax machine", [70, 58], { main: "#d9dde3", panel: "#4b5563" }, (o, c) =>
    rect(-14, -58, 34, 30, "#ffffff", { sw: 2 }) + path("M-8,-50 H14 M-8,-43 H10 M-8,-36 H14", { stroke: "#8a8a94", sw: 2.4 }) +
    poly([[-33, 0], [-30, -30], [30, -30], [33, 0]], c.main) + rect(-18, -33, 42, 7, c.panel, { rx: 2, sw: 1.8 }) +
    rect(-30, -36, 12, 30, c.panel, { rx: 6, sw: 2 }) + rect(-32, -37, 16, 10, c.panel, { rx: 4, sw: 2 }) + rect(-32, -14, 16, 10, c.panel, { rx: 4, sw: 2 }) +
    [-7, 3, 13].map((x) => [-19, -10].map((y) => rect(x, y, 6, 5, "#ffffff", { rx: 1, sw: 1.2 })).join("")).join("") + circle(26, -14, 3, "#c62828", { sw: 1.2 }),
    { notes: "Something sent by fax: a faxed notice, request, order or trade instruction. Put an arrow from it to whoever received the message." });

  obj("rifle", "Rifle (assault rifle, points right)", [92, 40], { main: "#3a3f47", wood: "#8a5a33" }, (o, c) =>
    poly([[-44, -28], [-24, -32], [-22, -20], [-30, -18], [-43, -10]], c.wood, { sw: 2 }) +
    rect(-24, -33, 40, 13, c.main, { rx: 2, sw: 2 }) + rect(16, -31, 18, 10, c.wood, { rx: 2, sw: 2 }) +
    rect(34, -29, 11, 5, c.main, { sw: 1.6 }) + path("M38,-29 V-36 M-6,-33 V-37 H10 V-33", { sw: 3 }) +
    poly([[-18, -20], [-9, -20], [-14, -3], [-23, -5]], c.wood, { sw: 2 }) + path("M-9,-20 Q-5,-12 0,-20", { sw: 2 }) +
    `<path d="M3,-20 H14 Q16,-8 24,-2 L14,0 Q4,-8 3,-20 Z" fill="${c.main}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`,
    { points: { muzzle: [45, -26], handle: [-15, -12], center: [0, -20] },
      notes: "A soldier's, rebel's or hijacker's assault rifle: armed force, a hijacking, a shooting in an armed conflict. It points right (flip to point left). For a handgun use gun. A person holding it: holds_scale about 1.8." });

  obj("rice-sack", "Sack of rice", [56, 66], { main: "#d8b878", tie: "#8a5a33" }, (o, c) =>
    `<path d="M-12,-52 L-20,-66 Q-8,-60 0,-65 Q8,-60 20,-66 L12,-52 Q28,-44 27,-20 Q30,-2 18,0 H-18 Q-30,-2 -27,-20 Q-28,-44 -12,-52 Z" fill="${c.main}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` +
    rect(-13, -55, 26, 6, c.tie, { rx: 3, sw: 1.8 }) + label(o.text, 0, -20, 44, 17) +
    path("M-19,-9 h6 M13,-9 h6 M-18,-38 h5 M13,-38 h5", { stroke: "#00000040", sw: 1.6 }),
    { options: { text: "text" }, defaults: { text: "RICE" },
      notes: "A sack of rice or other grain or produce: palay, a harvest, a sale or delivery of rice, sugar, fertilizer. text is printed on the sack; keep it to one short word." });

  const bloom = (x, y, col) => [0, 72, 144, 216, 288].map((d) => { const a = ((d - 90) * Math.PI) / 180;
    return circle(x + 5.6 * Math.cos(a), y + 5.6 * Math.sin(a), 5, col, { sw: 1.6 }); }).join("") + circle(x, y, 3.6, "#f2c230", { sw: 1.4 });
  obj("cut-flowers", "Cut flowers (a bunch in a pail)", [56, 72], { main: "#9aa3ad", flower: "#d1495b", flower2: "#8e6bb0", leaf: "#3f8f4f" }, (o, c) =>
    line2("M-6,-28 L-15,-52 M0,-28 V-58 M6,-28 L15,-50", c.leaf, 2.6) + ellipse(-10, -34, 9, 4, c.leaf, { sw: 1.6 }) + ellipse(10, -34, 9, 4, c.leaf, { sw: 1.6 }) +
    bloom(-16, -54, c.flower) + bloom(1, -61, c.flower2) + bloom(16, -51, c.flower) +
    poly([[-17, -30], [17, -30], [13, 0], [-13, 0]], c.main) + rect(-19, -33, 38, 6, c.main, { rx: 2, sw: 2 }),
    { notes: "Cut flowers: a backyard flower business, flowers sold on commission, a gift of flowers, a garden crop. A person can hold it." });

  const gem = (x, y, r, fill) => poly([[x - r, y], [x - r * 0.5, y - r * 0.7], [x + r * 0.5, y - r * 0.7], [x + r, y], [x, y + r]], fill, { sw: 1.4 });
  obj("jewelry", "Jewelry (ring, necklace or a tray of pieces)", [60, 56], { main: "#f2c230", gem: "#6fd0f0", tray: "#7a2e4a" }, (o, c) => {
    const ring = (x, y, r) => circle(x, y, r, "none", { stroke: INK, sw: 7 }) + circle(x, y, r, "none", { stroke: c.main, sw: 4 }) + gem(x, y - r - 4, r * 0.55, c.gem);
    const chain = (s, dy) => { const d = `M${-24 * s},${dy} Q${-22 * s},${dy + 34 * s} 0,${dy + 36 * s} Q${22 * s},${dy + 34 * s} ${24 * s},${dy}`;
      return line2(d, c.main, 3 * Math.max(0.7, s)) + gem(0, dy + 40 * s, 10 * s, c.gem); };
    if (o.design === "ring") return `<g data-ring="1">${ring(0, -19, 16)}</g>`;
    if (o.design === "necklace") return `<g data-necklace="1">${chain(1, -51)}</g>`;
    return `<g data-tray="1">` + rect(-29, -38, 58, 38, c.tray, { rx: 4, sw: 2.4 }) + rect(-24, -33, 48, 28, "#f6e7d0", { rx: 2, sw: 1.4 }) +
      chain(0.45, -30) + circle(-16, -13, 5, "none", { stroke: c.main, sw: 3 }) + gem(-16, -20, 3.6, c.gem) + circle(16, -13, 5, "none", { stroke: c.main, sw: 3 }) + gem(16, -20, 3.6, "#e0392b") + "</g>";
  }, { options: { design: ["tray", "ring", "necklace"] }, defaults: { design: "tray" },
    notes: "Jewelry given to be sold, pledged or delivered: design tray (several pieces), ring or necklace. For a marriage bond use rings. A person can hold it." });

  obj("gift-box", "Gift box (wrapped with a ribbon)", [56, 60], { main: "#3e8ed0", ribbon: "#d1495b" }, (o, c) =>
    rect(-24, -38, 48, 38, c.main, { rx: 2, sw: 2.4 }) + rect(-28, -47, 56, 11, c.main, { rx: 2, sw: 2.4 }) + rect(-5, -47, 10, 47, c.ribbon, { sw: 1.8 }) +
    `<path d="M0,-47 C-6,-62 -24,-60 -18,-50 Q-12,-45 0,-47 C12,-45 18,-50 18,-50 C24,-60 6,-62 0,-47 Z" fill="${c.ribbon}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
    circle(0, -48, 4, c.ribbon, { sw: 1.8 }) + (o.text ? rect(-22, -28, 44, 16, "#ffffff", { rx: 2, sw: 1.6 }) + label(o.text, 0, -16.5, 38, 11) : ""),
    { options: { text: "text" }, defaults: { text: "" },
      notes: "A gift or donation: a present to a child, a donation, a benefit given freely. text puts a short tag on the front. A person can hold it." });

  obj("raffle-drum", "Raffle drum (drawing of lots)", [78, 74], { main: "#f2c230", stand: "#8a5a33" }, (o, c) =>
    line2("M-28,-40 L-34,-2 M-28,-40 L-18,-2 M28,-40 L18,-2 M28,-40 L34,-2", c.stand, 4) +
    poly([[-30, -40], [-18, -66], [18, -66], [30, -40], [18, -14], [-18, -14]], "#fff6d8", { sw: 3 }) +
    [[-14, -28, -12], [0, -24, 15], [13, -30, -25], [-4, -36, 30], [8, -45, 8], [-15, -45, -30]].map(([x, y, a], i) =>
      `<rect x="${x - 5}" y="${y - 3.5}" width="10" height="7" fill="${["#e0392b", "#3e8ed0", "#2f8f5b"][i % 3]}" stroke="${INK}" stroke-width="1.2" transform="rotate(${a} ${x} ${y})"/>`).join("") +
    line2("M-30,-40 L-18,-66 H18 L30,-40 L18,-14 H-18 Z", c.main, 4) + circle(-30, -40, 4, c.stand, { sw: 1.8 }) + line2("M30,-40 H36 V-52", "#9aa3ad", 3) + circle(36, -54, 3.6, "#c62828", { sw: 1.4 }),
    { notes: "A raffle or drawing of lots: the raffle of a case to a branch or a division, a lottery, a random selection." });

  obj("wheelchair", "Wheelchair (empty, or with a seated person)", [76, 66], { main: "#2f3e5c", wheel: "#9aa3ad" }, (o, c) =>
    line2("M-16,-64 H-9 V-20 H26 L34,-5 H44", "#9aa3ad", 3.4) + rect(-13, -58, 9, 34, c.main, { rx: 3, sw: 2 }) + rect(-9, -20, 34, 7, c.main, { rx: 3, sw: 2 }) +
    circle(-3, -22, 21, "none", { stroke: INK, sw: 7 }) + circle(-3, -22, 21, "none", { stroke: c.wheel, sw: 3 }) +
    path("M-3,-41 V-3 M-22,-22 H16 M-16,-35 L10,-9 M10,-35 L-16,-9", { stroke: INK, sw: 1.6 }) + circle(-3, -22, 4, c.wheel, { sw: 1.8 }) +
    circle(31, -7, 6.5, c.wheel, { sw: 3 }),
    { anchor: [28, 66], points: { seat: [12, -18], top: [10, -66], center: [10, -33] },
      notes: "A wheelchair: paralysis, disability, a grave injury or illness. To seat someone, draw it first and then the person in pose 'sit' at the same y and 12 to the right, as with chair." });

  obj("paint-cans", "Paint cans and solvent drum", [70, 62], { main: "#c9ced6", paint: "#e0392b", drum: "#2e6db4" }, (o, c) =>
    rect(2, -60, 31, 60, c.drum, { rx: 3, sw: 2.4 }) + path("M2,-42 H33 M2,-18 H33", { sw: 2 }) + rect(8, -65 + 3, 8, 4, c.drum, { sw: 1.4 }) +
    poly([[17.5, -40], [28, -30], [17.5, -20], [7, -30]], "#ffd23f", { sw: 1.8 }) + path("M17.5,-36 V-29 M17.5,-24.5 V-24", { sw: 2.6 }) +
    rect(-35, -34, 40, 34, c.main, { rx: 2, sw: 2.4 }) + ellipse(-15, -34, 20, 5, c.paint, { sw: 2 }) +
    `<path d="M-30,-33 Q-31,-20 -27,-20 Q-24,-20 -24,-27 Q-21,-30 -17,-29 V-31 Z" fill="${c.paint}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>` +
    path("M-33,-34 Q-15,-56 3,-34", { sw: 2 }) + (o.text ? rect(-32, -18, 34, 13, "#ffffff", { sw: 1.4 }) + label(o.text, -15, -8.5, 30, 9) : ""),
    { options: { text: "text" }, defaults: { text: "PAINT" },
      notes: "Paint, thinner and solvents: exposure to chemicals at work, painting duties, hazardous substances. text is on the can label." });

  obj("ear", "Ear (hearing, or hearing loss)", [56, 64], { main: "#eabf96", mark: "#c62828" }, (o, c) =>
    `<path d="M-14,-30 C-24,-52 -8,-64 6,-61 C24,-57 26,-36 15,-25 C8,-18 12,-6 0,-3 C-10,-1 -15,-8 -14,-30 Z" fill="${c.main}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
    path("M-6,-32 C-12,-48 0,-54 8,-51 C18,-46 15,-36 8,-31 C2,-27 6,-20 -1,-17 M-4,-36 Q3,-42 6,-36", { sw: 2.6 }) +
    (o.state === "lost" ? `<g data-lost="1">${line2("M-24,-6 L24,-58", c.mark, 6)}</g>`
      : `<g data-sound="1">${path("M-20,-44 Q-26,-33 -20,-22 M-24,-52 Q-32,-33 -24,-14", { stroke: "#2e6db4", sw: 2.6 })}</g>`),
    { anchor: [30, 64], options: { state: ["hearing", "lost"] }, defaults: { state: "hearing" },
      notes: "An ear: hearing, something overheard, a hearing test. state lost (red slash) for hearing loss or deafness." });

  obj("gold-bars", "Gold bars (a stack)", [70, 46], { main: "#f2c230", shine: "#ffe680" }, (o, c) =>
    [[-33, -14], [1, -14], [-16, -29]].map(([x, y]) => poly([[x, y + 14], [x + 6, y], [x + 26, y], [x + 32, y + 14]], c.main, { sw: 2.2 }) +
      path(`M${x + 8},${y + 4} H${x + 19}`, { stroke: c.shine, sw: 3 })).join("") +
    path("M20,-45 V-35 M15,-40 H25", { stroke: c.main, sw: 2.6 }),
    { notes: "Gold bars or bullion: gold bought, sold or invested in, a gold trading scheme, buried treasure, great wealth." });

  obj("news-camera", "News camera with microphone", [80, 66], { main: "#3a3f47", flag: "#c62828" }, (o, c) =>
    line2("M-6,-26 L-18,-2 M-6,-26 V-2 M-6,-26 L8,-2", "#9aa3ad", 3) +
    rect(-26, -52, 40, 27, c.main, { rx: 4, sw: 2.4 }) + poly([[14, -46], [28, -53], [28, -25], [14, -32]], c.main, { sw: 2.2 }) + ellipse(28, -39, 4, 14, "#9fd3ff", { sw: 2 }) +
    path("M-20,-52 V-60 H4 V-52", { sw: 3.4 }) + circle(-18, -44, 3, "#ff4d4d", { sw: 1.2 }) + rect(-37, -48, 11, 12, c.main, { rx: 2, sw: 2 }) +
    (o.text ? rect(-23, -40, 34, 12, c.flag, { rx: 2, sw: 1.4 }) + label(o.text, -6, -31, 30, 9, "#ffffff") : "") +
    line2("M28,-2 V-14", "#9aa3ad", 3) + rect(22, -16, 12, 8, c.flag, { sw: 1.6 }) + ellipse(28, -21, 7, 8, "#4b5563", { sw: 2 }),
    { options: { text: "text" }, defaults: { text: "NEWS" },
      notes: "The press or a TV station: a news bureau, a reporter's work, media coverage, a broadcast. text is the label on the camera." });

  obj("birthday-cake", "Birthday cake (with an age on top)", [70, 66], { main: "#f6d7b8", icing: "#f4a6c0", candle: "#3e8ed0" }, (o, c) => {
    const flame = (x, y) => `<path d="M${x},${y - 9} Q${x + 5},${y - 2} ${x},${y} Q${x - 5},${y - 2} ${x},${y - 9} Z" fill="#ffb020" stroke="${INK}" stroke-width="1.3"/>`;
    return rect(-33, -5, 66, 5, "#d9dde3", { rx: 2, sw: 1.8 }) + rect(-29, -32, 58, 27, c.main, { rx: 3, sw: 2.4 }) +
      `<path d="M-29,-30 Q-29,-36 -23,-36 H23 Q29,-36 29,-30 V-24 Q24,-18 19,-24 Q14,-30 9,-24 Q4,-16 -2,-24 Q-8,-30 -13,-23 Q-19,-17 -23,-24 L-29,-24 Z" fill="${c.icing}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` +
      (o.text ? rect(-15, -57, 30, 21, "#ffffff", { rx: 4, sw: 2 }) + label(o.text, 0, -41, 26, 17) + flame(0, -57)
        : [-16, 0, 16].map((x) => rect(x - 2.5, -52, 5, 16, c.candle, { sw: 1.4 }) + flame(x, -52)).join(""));
  }, { options: { text: "text" }, defaults: { text: "" },
    notes: "A birthday: reaching the retirement age, the age of majority, a minor turning 18. text puts that age on a topper (for example 60); leave it empty for plain candles." });

  obj("gold-watch", "Gold watch (retirement gift)", [44, 70], { main: "#f2c230", face: "#ffffff" }, (o, c) =>
    poly([[-9, -48], [-11, -68], [11, -68], [9, -48]], c.main, { sw: 2.2 }) + poly([[-9, -22], [-11, -2], [11, -2], [9, -22]], c.main, { sw: 2.2 }) +
    path("M-10,-62 H10 M-10,-55 H10 M-10,-15 H10 M-10,-8 H10", { sw: 1.4 }) + rect(17, -39, 5, 8, c.main, { rx: 1.5, sw: 1.6 }) +
    circle(0, -35, 19, c.main, { sw: 2.4 }) + circle(0, -35, 13, c.face, { sw: 1.8 }) + path("M0,-44 V-35 L7,-31", { sw: 2.4 }) + circle(0, -35, 1.8, INK, { sw: 0 }),
    { notes: "A watch given at retirement: retirement, long service, a farewell. Also a watch as a valuable item. A person can hold it." });

  obj("rope", "Rope (a coil, or pulled tight)", [62, 40], { main: "#d9b36c", ribbon: "#c62828" }, (o, c) => {
    const twist = (x0, x1, y) => { let d = ""; for (let x = x0; x < x1; x += 9) d += `M${x},${y + 3} l5,-6 `; return path(d, { stroke: "#8a6a35", sw: 1.5 }); };
    if (o.kind === "coil") return `<g data-coil="1">` + [[-8, 26], [-15, 24], [-22, 22], [-29, 19]].map(([y, rx]) =>
      ellipse(0, y + 0, rx, 8, "none", { stroke: INK, sw: 8 }) + ellipse(0, y, rx, 8, "none", { stroke: c.main, sw: 5 })).join("") + line2("M19,-29 Q34,-24 30,-4", c.main, 5) + "</g>";
    const h = ropeLen(o) / 2;
    return `<g data-taut="1">` + line2(`M${-h + 5},-12 H${h - 5}`, c.main, 5) + twist(-h + 8, h - 12, -12) +
      poly([[-7, -13], [7, -13], [10, 0], [0, -5], [-10, 0]], c.ribbon, { sw: 1.8 }) + rect(-5, -18, 10, 11, c.ribbon, { sw: 1.8 }) + "</g>";
  }, { options: { kind: ["coil", "taut"], length: "number" }, defaults: { kind: "coil", length: 160 },
    sizeFor: (o) => (o.kind === "coil" ? [62, 40] : [ropeLen(o), 24]), anchorFor: (o) => (o.kind === "coil" ? [31, 40] : [ropeLen(o) / 2, 24]),
    pointsFor: (o) => (o.kind === "coil" ? { top: [0, -40], center: [0, -18] } : { left: [-ropeLen(o) / 2 + 5, -12], right: [ropeLen(o) / 2 - 5, -12], center: [0, -12] }),
    anchor: [31, 40], notes: "Rope. kind taut is a tug of war (a fight over a child or property): length is 60 to 500; set its y about 34 above the people's feet so it runs through the hands of two people in pose 'pull'. kind coil is a rope lying ready: restraint, tying up. To tie a person up use the person accessory 'rope'." });

  obj("ice-pack", "Ice pack (cooling off)", [58, 58], { main: "#6fb8ee", cap: "#2e6db4" }, (o, c) =>
    `<path d="M-9,-42 Q-30,-36 -27,-18 Q-26,0 0,-1 Q26,0 27,-18 Q30,-36 9,-42 Z" fill="${c.main}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
    rect(-9, -47, 18, 7, c.main, { sw: 2 }) + rect(-13, -56, 26, 10, c.cap, { rx: 3, sw: 2 }) + path("M-6,-56 V-46 M0,-56 V-46 M6,-56 V-46", { sw: 1.2 }) +
    [0, 60, 120].map((d) => { const a = (d * Math.PI) / 180, dx = CC.r2(12 * Math.cos(a)), dy = CC.r2(12 * Math.sin(a));
      return path(`M${-dx},${-21 - dy} L${dx},${-21 + dy}`, { stroke: "#ffffff", sw: 3.4 }); }).join("") + path("M-19,-28 Q-16,-35 -10,-37", { stroke: "#ffffff", sw: 2.6 }),
    { notes: "Cooling off: a cooling-off period before a case goes on, calming a quarrel. Also first aid for an injury." });

  obj("school-bag", "School bag (backpack)", [52, 62], { main: "#e0392b", pocket: "#f2c230" }, (o, c) =>
    path("M-9,-50 V-59 H9 V-50", { sw: 4 }) + line2("M-19,-40 Q-28,-24 -20,-6 M19,-40 Q28,-24 20,-6", c.main, 3) +
    `<path d="M-21,0 V-34 Q-21,-53 0,-53 Q21,-53 21,-34 V0 Z" fill="${c.main}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
    rect(-15, -25, 30, 21, c.pocket, { rx: 5, sw: 2 }) + path("M-10,-18 H10 M-17,-35 Q0,-41 17,-35", { sw: 1.8 }) +
    poly([[9, -46], [9, -57], [17, -57], [17, -46]], "#3e8ed0", { sw: 1.6 }) + poly([[9, -57], [13, -62], [17, -57]], "#f6d7b8", { sw: 1.6 }) + path("M11.5,-60 L13,-61.5 L14.5,-60", { sw: 2 }),
    { notes: "A child's school bag: schooling, school needs, a child's support and education, a pupil. A person can hold it." });

  obj("sea-mine", "Sea mine (naval mine)", [76, 96], { main: "#3f4650", water: "#4f9ed9" }, (o, c) => {
    const horns = [-90, -45, 0, 45, 135, 180, 225].map((d) => { const a = (d * Math.PI) / 180, x = (r) => CC.r2(r * Math.cos(a)), y = (r) => CC.r2(-54 + r * Math.sin(a));
      return path(`M${x(22)},${y(22)} L${x(32)},${y(32)}`, { stroke: INK, sw: 8 }) + circle(x(33), y(33), 4.4, c.main, { sw: 2 }); }).join("");
    return path("M0,-30 V-4", { stroke: INK, sw: 3.6, dash: "5 3" }) + rect(-13, -7, 26, 7, c.main, { rx: 2, sw: 2 }) + horns +
      circle(0, -54, 25, c.main, { sw: 2.8 }) + path("M-25,-54 Q0,-46 25,-54", { stroke: "#9aa3ad", sw: 2 }) + path("M-15,-64 Q-10,-72 -2,-73", { stroke: "#ffffff", sw: 3 }) +
      path("M-34,-12 q6,-5 11,0 t11,0 M12,-12 q6,-5 11,0 t11,0", { stroke: c.water, sw: 3 });
  }, { notes: "A naval mine: mining of ports or waters, a minefield in a strait, a blockade. Put it on or just below the sea." });

  obj("wine-bottles", "Wine and liquor bottles", [62, 72], { main: "#2f6f3f", second: "#7a2e4a", third: "#c98a2e", label: "#fbf6e6" }, (o, c) => {
    const bottle = (x, h, col) => `<path d="M${x - 9},0 V${-h + 28} Q${x - 9},${-h + 20} ${x - 3.5},${-h + 17} V${-h} H${x + 3.5} V${-h + 17} Q${x + 9},${-h + 20} ${x + 9},${-h + 28} V0 Z" fill="${col}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
      rect(x - 3.5, -h, 7, 7, "#d4a017", { sw: 1.4 }) + rect(x - 9, -28, 18, 16, c.label, { sw: 1.6 }) + path(`M${x - 5},-22 H${x + 5} M${x - 5},-17 H${x + 3}`, { sw: 1.2 });
    return bottle(-19, 58, c.second) + bottle(19, 54, c.third) + bottle(0, 72, c.main);
  }, { notes: "Wine or liquor: imported bottles, a shipment of alcoholic drinks, a customs or tax case on liquor, drinking." });

  obj("baptism-font", "Baptism font", [56, 70], { main: "#d9d4c7", water: "#8fd0f0" }, (o, c) =>
    poly([[-18, 0], [-14, -8], [14, -8], [18, 0]], c.main, { sw: 2.2 }) + rect(-7, -38, 14, 30, c.main, { sw: 2.2 }) +
    `<path d="M-27,-52 H27 Q24,-36 8,-34 H-8 Q-24,-36 -27,-52 Z" fill="${c.main}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
    ellipse(0, -52, 27, 5.5, c.water, { sw: 2.4 }) + path("M0,-48 V-38 M-4,-45 H4", { sw: 2.4 }) +
    [[-9, -63], [1, -68], [10, -62]].map(([x, y]) => `<path d="M${x},${y - 5} Q${x + 4},${y + 1} ${x},${y + 2} Q${x - 4},${y + 1} ${x},${y - 5} Z" fill="${c.water}" stroke="${INK}" stroke-width="1.2"/>`).join(""),
    { notes: "A baptism: a christening, a baptismal record or certificate, a child's recognition. Stand a priest beside it and a parent carrying the baby." });
})(CC);

if (typeof module !== "undefined") module.exports = CC;
