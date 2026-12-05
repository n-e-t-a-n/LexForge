/* Checks. CC.check(data) works on the JSON alone (runs in Node and the browser).
   CC.checkFit(root) measures the rendered page (browser only).
   CC.runChecks() runs both after rendering and shows or saves the report. */
var CC = (typeof window !== "undefined" ? window : globalThis).CC ||
  ((typeof window !== "undefined" ? window : globalThis).CC = {});

(function (CC) {
  const ROLES = ["cast", "story", "issue", "ending"];
  const KINDS = ["asset", "cast", "bubble", "card", "text", "pill", "stamp", "burst", "arrow"];
  const NEEDS_TEXT = ["bubble", "card", "text", "pill", "stamp"];
  // options any drawing accepts (they describe a held object or the bubble font, not the drawing)
  const GLOBAL_FREE = ["holds", "holds_text", "holds_scale", "holds_colors", "fs"];
  // colour slots for items that are not drawings
  const KIND_COLORS = { text: ["main"], pill: ["main", "text"], stamp: ["main"], burst: ["main"], arrow: ["main"], bubble: ["fill"], card: ["main"] };
  const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
  const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);

  // ------------------------------------------------------------ text helpers
  CC.normQuote = function (s) {
    return String(s || "").normalize("NFC")
      .replace(/[“”„«»]/g, '"').replace(/[‘’]/g, "'").replace(/…/g, "...")
      .replace(/^[ \t]*>[ \t]?/gm, " ").replace(/[*_]/g, "").replace(/\\([\[\]().*_#>-])/g, "$1")
      .replace(/\s+/g, " ").trim();
  };

  CC.quotesIn = function (s) {
    const out = [];
    const re = /“([^“”]+)”|"([^"]+)"/g;
    let m;
    while ((m = re.exec(String(s || "")))) out.push(m[1] || m[2]);
    return out;
  };

  const stripQuotes = (s) => String(s || "").replace(/“[^“”]*”|"[^"]*"/g, " ");
  // Philippine digests write pesos as P800,000.00, PhP 800 or the peso sign; treat them alike
  const pesoNorm = (s) => String(s || "").normalize("NFC").replace(/\b(?:PHP|Php|PhP|P)(?=\d)/g, "₱");

  CC.numbersIn = function (s) {
    const out = [];
    const re = /(?<![\w.])\d[\d,]*(?:\.\d+)?/g;
    let m;
    const text = pesoNorm(s);
    while ((m = re.exec(text))) out.push(m[0].replace(/,/g, "").replace(/\.$/, "").replace(/\.0+$/, ""));
    return out;
  };

  function datesIn(s) {
    const out = [];
    const mon = "(january|february|march|april|may|june|july|august|september|october|november|december)";
    let m;
    const re1 = new RegExp(mon + "\\s+(\\d{1,2}),?\\s+(\\d{4})", "gi");
    while ((m = re1.exec(s))) out.push(`${MONTHS.indexOf(m[1].toLowerCase()) + 1}-${+m[2]}-${m[3]}`);
    const re2 = new RegExp("(\\d{1,2})\\s+" + mon + ",?\\s+(\\d{4})", "gi");
    while ((m = re2.exec(s))) out.push(`${MONTHS.indexOf(m[2].toLowerCase()) + 1}-${+m[1]}-${m[3]}`);
    return out;
  }

  CC.issueCount = function (text) {
    let inIssues = false, found = false, n = 0;
    for (const line of String(text || "").split(/\r?\n/)) {
      if (/^#{1,6}\s/.test(line)) {
        if (inIssues) break;
        if (/^#{1,6}\s*Issues?\b/i.test(line)) { inIssues = true; found = true; }
        continue;
      }
      if (inIssues && /^\s*\d+[.)]\s/.test(line)) n++;
    }
    return found && n > 0 ? n : null;
  };

  function piecesMatch(q, digestNorm) {
    let pos = 0;
    for (const piece of CC.normQuote(q).split(/\s*\.\.\.\s*/).map((p) => p.trim()).filter(Boolean)) {
      const at = digestNorm.indexOf(piece, pos);
      if (at < 0) return false;
      pos = at + piece.length;
    }
    return true;
  }

  // A quote may carry the court's own [brackets] when the digest has them too;
  // brackets the writer added are an error.
  function quoteProblem(q, digestNorm) {
    if (piecesMatch(q, digestNorm)) return null;
    return /[\[\]]/.test(q) ? "quote-bracket" : "quote-mismatch";
  }

  // strings inside a drawing's options (signs, titles, labels, dates, list items)
  function optStrings(def, opts, prefix) {
    const out = [];
    const walk = (v, path) => {
      if (typeof v === "string") out.push([path, v]);
      else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
      else if (isObj(v)) for (const [k, x] of Object.entries(v)) if (k !== "color") walk(x, `${path}.${k}`);
    };
    if (!isObj(opts)) return out;
    for (const [k, v] of Object.entries(opts)) {
      if (k === "holds" || k === "holds_colors" || k === "fs") continue;
      if (def && Array.isArray(CC.own(def.options, k))) continue;  // a chosen value, not writing
      walk(v, `${prefix}.${k}`);
    }
    return out;
  }

  function textFields(data) {
    const out = [];
    const push = (panel, item, field, text, computed) => { if (typeof text === "string" && text) out.push({ panel, item, field, text, computed: !!computed }); };
    const c = isObj(data.case) ? data.case : {};
    push(0, null, "short version", c.short_version);
    push(0, null, "citation", c.cite);
    push(0, null, "full title", c.full_title);
    if (Array.isArray(data.remember)) data.remember.forEach((r, i) => push(0, null, `remember line ${i + 1}`, r));
    const castDef = Object.create(null);
    if (Array.isArray(data.cast)) data.cast.forEach((m) => {
      if (!isObj(m)) return;
      const def = CC.get(m.asset);
      castDef[m.id] = def;
      for (const [path, s] of optStrings(def, m.opts, `cast "${m.id}" opts`)) push(0, null, path, s);
      if (isObj(m.looks)) for (const [name, look] of Object.entries(m.looks)) {
        for (const [path, s] of optStrings(def, isObj(look) ? look.opts : null, `cast "${m.id}" look "${name}" opts`)) push(0, null, path, s);
      }
    });
    (Array.isArray(data.panels) ? data.panels : []).forEach((p, idx) => {
      if (!isObj(p)) return;
      const pc = !!(p.computed && String(p.working || "").trim());
      push(idx + 1, null, "date", p.date, pc);
      push(idx + 1, null, "caption", p.caption, pc);
      push(idx + 1, null, "note", p.note, pc);
      push(idx + 1, null, "quote label", p.quote_label, pc);
      (Array.isArray(p.items) ? p.items : []).forEach((it, i) => {
        if (!isObj(it)) return;
        const ic = !!(it.computed && String(it.working || "").trim());
        push(idx + 1, i, "text", it.text, ic);
        push(idx + 1, i, "label", it.label, ic);
        const def = it.kind === "asset" ? CC.get(it.asset) : it.kind === "cast" ? castDef[it.who] : null;
        if (def) for (const [path, s] of optStrings(def, it.opts, "opts")) push(idx + 1, i, path, s, ic);
      });
    });
    return out;
  }

  function checkOpts(def, opts, report, where) {
    if (opts === undefined || opts === null) return;
    if (!isObj(opts)) { report("schema", `${where}: "opts" must be an object`); return; }
    for (const [k, v] of Object.entries(opts)) {
      if (k === "holds") {
        if (v !== "none" && !CC.get(v)) report("unknown-option", `${where}: holds "${v}" is not a drawing`);
        continue;
      }
      if (GLOBAL_FREE.includes(k)) continue;
      const allowed = CC.own(def.options, k);
      if (allowed === undefined) { report("unknown-option", `${where}: "${def.name}" has no option "${k}" (its options: ${Object.keys(def.options).join(", ") || "none"})`); continue; }
      if (!Array.isArray(allowed)) continue;  // free value (text, number, list)
      const vals = Array.isArray(v) ? v : [v];
      for (const val of vals) if (!allowed.includes(val)) report("unknown-option", `${where}: ${k} "${val}" is not one of ${allowed.join(", ")}`);
    }
  }

  function checkColorSlots(slots, colors, report, where, name) {
    if (colors === undefined || colors === null) return;
    if (!isObj(colors)) { report("schema", `${where}: "colors" must be an object`); return; }
    for (const [k, v] of Object.entries(colors)) {
      if (!slots.includes(k)) report("unknown-option", `${where}: ${name} has no colour slot "${k}" (its slots: ${slots.join(", ") || "none"})`);
      else checkColor(v, report, `${where} colour "${k}"`);
    }
  }

  // values the page will write into the drawing: colours and numbers must be plain
  function checkColor(v, report, where) {
    if (v !== null && CC.safeColor(v, null) === null) report("bad-color", `${where}: "${String(v).slice(0, 40)}" is not a plain colour (use #rrggbb or a colour name)`);
  }
  function checkNumber(v, report, where, range) {
    if (v === undefined) return;
    if (!(typeof v === "number" && Number.isFinite(v))) report("bad-number", `${where}: "${String(v).slice(0, 40)}" must be a number`);
    else if (range && (v < range[0] || v > range[1])) report("bad-number", `${where}: ${v} must be from ${range[0]} to ${range[1]}`);
  }
  const LIM = CC.LIMITS;
  const MIN_TEXT = 6;  // smallest readable writing, in panel units
  const OPT_RANGE = [0, LIM.optMax], AT_RANGE = [-LIM.coord, LIM.coord];
  // number options on text, pills, stamps, bursts, arrows and bubbles (the renderer clamps to these)
  const SIMPLE_RANGES = { size: [0, 200], r: [0, 400], width: [0, 50], bend: [-2000, 2000], head: [0, 200], fs: [0, 100],
    label_size: [0, 200], label_dx: [-2000, 2000], label_dy: [-2000, 2000], weight: [0, 1000] };
  // numbers and colours inside a drawing's options (including list entries such as chart segments)
  function checkOptValues(def, opts, report, where) {
    if (!isObj(opts)) return;
    for (const [k, v] of Object.entries(opts)) {
      const spec = def ? CC.own(def.options, k) : undefined;
      if (spec === "number") checkNumber(v, report, `${where} ${k}`, OPT_RANGE);
      if (k === "holds_scale") checkNumber(v, report, `${where} ${k}`, [0, LIM.holdsScale]);
      if (k === "fs") checkNumber(v, report, `${where} ${k}`);
      if ((spec === "list" || Array.isArray(spec)) && Array.isArray(v) && v.length > LIM.list) report("too-many", `${where} ${k}: ${v.length} entries; at most ${LIM.list}`);
      if ((spec === "text" || k === "holds_text") && typeof v === "string" && v.length > LIM.text) report("too-many", `${where} ${k}: ${v.length} characters; at most ${LIM.text}`);
      if (k === "holds_colors" && isObj(v)) for (const [ck, cv] of Object.entries(v)) checkColor(cv, report, `${where} holds_colors.${ck}`);
      if (spec === "list" && Array.isArray(v)) v.forEach((entry, n) => {
        if (!isObj(entry)) return;
        if ("value" in entry) checkNumber(entry.value, report, `${where} ${k}[${n}].value`);
        if ("color" in entry) checkColor(entry.color, report, `${where} ${k}[${n}].color`);
      });
    }
  }

  // ------------------------------------------------------------ JSON checks
  CC.check = function (data) {
    const errors = [], warnings = [];
    const err = (panel, item, code, msg) => errors.push({ panel, item, code, msg });
    const warn = (panel, item, code, msg) => warnings.push({ panel, item, code, msg });
    if (!isObj(data)) { err(0, null, "schema", "the file is not a JSON object"); return { errors, warnings }; }
    const c = data.case;
    if (!isObj(c)) err(0, null, "schema", 'missing "case"');
    else for (const f of ["short_title", "digest"]) if (!c[f]) err(0, null, "schema", `case.${f} is missing`);
    if (isObj(c) && c.source_url !== undefined && !(typeof c.source_url === "string" && CC.WEB_LINK.test(c.source_url.trim())))
      err(0, null, "schema", "case.source_url must be a web link (https://...) to the full text");
    if (!Array.isArray(data.cast)) err(0, null, "schema", '"cast" must be a list');
    else if (data.cast.length > LIM.cast) err(0, null, "too-many", `a comic can have at most ${LIM.cast} cast members (this one has ${data.cast.length})`);
    if (!Array.isArray(data.panels) || !data.panels.length) { err(0, null, "schema", '"panels" must be a non-empty list'); return { errors, warnings }; }
    if (typeof data.digest_text !== "string" || !data.digest_text) err(0, null, "schema", "digest_text is missing: run tools/pack.py on this file first");
    if (data.remember !== undefined && !(Array.isArray(data.remember) && data.remember.every((r) => typeof r === "string"))) err(0, null, "schema", '"remember" must be a list of lines');
    if (data.missing_drawings !== undefined && !(Array.isArray(data.missing_drawings) && data.missing_drawings.every((r) => typeof r === "string"))) err(0, null, "schema", '"missing_drawings" must be a list (use [] when nothing is missing)');

    const castById = Object.create(null);
    (Array.isArray(data.cast) ? data.cast : []).forEach((m, i) => {
      if (!isObj(m)) { err(0, null, "schema", `cast entry ${i + 1} must be an object`); return; }
      if (!m.id) err(0, null, "schema", `cast entry ${i + 1} has no id`);
      castById[m.id] = m;
      const def = CC.get(m.asset);
      if (!def) { err(0, null, "unknown-asset", `cast "${m.id}" uses unknown drawing "${m.asset}"`); return; }
      const rep = (code, msg) => err(0, null, code, msg);
      checkOpts(def, m.opts, rep, `cast "${m.id}"`);
      checkOptValues(def, m.opts, rep, `cast "${m.id}"`);
      checkColorSlots(Object.keys(def.colors), m.colors, rep, `cast "${m.id}"`, def.name);
      if (m.looks !== undefined && !isObj(m.looks)) rep("schema", `cast "${m.id}": "looks" must be an object`);
      else for (const [name, look] of Object.entries(m.looks || {})) {
        if (!isObj(look)) { rep("schema", `cast "${m.id}" look "${name}" must be an object`); continue; }
        checkOpts(def, look.opts, rep, `cast "${m.id}" look "${name}"`);
        checkColorSlots(Object.keys(def.colors), look.colors, rep, `cast "${m.id}" look "${name}"`, def.name);
      }
    });

    if (data.panels.length > LIM.panels) err(0, null, "too-many", `a comic can have at most ${LIM.panels} panels (this one has ${data.panels.length})`);
    data.panels.forEach((p, idx) => {
      const pn = idx + 1;
      if (!isObj(p)) { err(pn, null, "schema", "each panel must be an object"); return; }
      if (Array.isArray(p.items) && p.items.length > LIM.items) err(pn, null, "too-many", `a panel can have at most ${LIM.items} items (this one has ${p.items.length})`);
      if (!ROLES.includes(p.role)) err(pn, null, "schema", `role must be one of ${ROLES.join(", ")}`);
      if (!["half", "full"].includes(p.width)) err(pn, null, "schema", 'width must be "half" or "full"');
      if (typeof p.height !== "number" || p.height < 100 || p.height > 800) err(pn, null, "schema", "height must be a number from 100 to 800");
      if (!Array.isArray(p.items)) { err(pn, null, "schema", '"items" must be a list'); return; }
      p.items.forEach((it, i) => {
        const report = (code, msg) => err(pn, i, code, msg);
        if (!isObj(it)) { report("schema", "each item must be an object"); return; }
        if (!KINDS.includes(it.kind)) { report("schema", `kind must be one of ${KINDS.join(", ")}`); return; }
        if (it.kind !== "arrow" && (typeof it.x !== "number" || typeof it.y !== "number")) report("schema", "x and y must be numbers");
        if (NEEDS_TEXT.includes(it.kind) && (typeof it.text !== "string" || !it.text.trim())) report("schema", `a ${it.kind} needs text`);
        if ((it.kind === "bubble" || it.kind === "card") && typeof it.w !== "number") report("schema", `a ${it.kind} needs a width "w"`);
        if (it.kind === "arrow" && (!it.from || !it.to)) report("schema", 'an arrow needs "from" and "to"');
        if (KIND_COLORS[it.kind]) checkColorSlots(KIND_COLORS[it.kind], it.colors, report, `item ${i + 1}`, `a ${it.kind}`);
        checkNumber(it.size, report, `item ${i + 1} size`, [0, LIM.size]);
        checkNumber(it.rotation, report, `item ${i + 1} rotation`, [-360, 360]);
        checkNumber(it.w, report, `item ${i + 1} w`, [0, 800]);
        if (typeof it.x === "number") checkNumber(it.x, report, `item ${i + 1} x`, AT_RANGE);
        if (typeof it.y === "number") checkNumber(it.y, report, `item ${i + 1} y`, AT_RANGE);
        if (!["asset", "cast"].includes(it.kind) && isObj(it.opts)) {
          for (const [k, range] of Object.entries(SIMPLE_RANGES)) checkNumber(it.opts[k], report, `item ${i + 1} opts.${k}`, range);
        }
        if (it.kind === "arrow") for (const end of ["from", "to"]) if (Array.isArray(it[end])) it[end].forEach((v, n) => checkNumber(v, report, `item ${i + 1} ${end}[${n}]`, AT_RANGE));
        if (it.kind === "asset") {
          const def = CC.get(it.asset);
          if (!def) report("unknown-asset", `unknown drawing "${it.asset}"`);
          else {
            checkOpts(def, it.opts, report, `item ${i + 1}`);
            checkOptValues(def, it.opts, report, `item ${i + 1}`);
            checkColorSlots(Object.keys(def.colors), it.colors, report, `item ${i + 1}`, def.name);
          }
        }
        if (it.kind === "cast") {
          const m = castById[it.who];
          if (!m) { report("unknown-cast", `no cast member "${it.who}"`); return; }
          if (it.look && !(isObj(m.looks) && CC.own(m.looks, it.look))) report("unknown-look", `cast "${it.who}" has no look "${it.look}"`);
          const opts = isObj(it.opts) ? it.opts : {};
          const locked = Object.keys(opts).filter((k) => !CC.PANEL_FREE.includes(k));
          if (locked.length) report("look-override", `a panel can't change ${locked.join(", ")} for "${it.who}"; add a named look to the cast instead`);
          if (isObj(it.colors) && Object.keys(it.colors).length) report("look-override", `a panel can't change colors for "${it.who}"; add a named look to the cast instead`);
          const def = CC.get(m.asset);
          if (def) {
            const free = {};
            for (const k of Object.keys(opts)) if (CC.PANEL_FREE.includes(k)) free[k] = opts[k];
            checkOpts(def, free, report, `item ${i + 1}`);
            checkOptValues(def, free, report, `item ${i + 1}`);
          }
        }
      });
      // ids and the Play mode play list (moves.js)
      if (CC.checkPlay) {
        const castAssets = new Map(Object.keys(castById).map((id) => [id, isObj(castById[id]) ? castById[id].asset : undefined]));
        for (const e of CC.checkPlay(p, pn, castAssets)) errors.push(e);
        // the intro, every issue and the result are always directed
        if (["cast", "issue", "ending"].includes(p.role) && !(Array.isArray(p.play) && p.play.length))
          warn(pn, null, "play-missing", `the ${p.role} panel has no play list; direct its animation (see Moves)`);
      }
    });

    // refs, as the renderer sees them
    try {
      const out = CC.comicHTML(data);
      for (const e of out.errors) if (e.code === "unknown-ref" || e.code === "render" || e.code === "too-big") errors.push(e);
    } catch (e) { err(0, null, "render", e.message); }

    // text: em dashes, quotes, numbers
    const digest = typeof data.digest_text === "string" ? data.digest_text : "";
    const digestNorm = CC.normQuote(digest);
    const digestNums = new Set(CC.numbersIn(digest));
    const digestDates = new Set(datesIn(digest));
    data.panels.forEach((p, idx) => {
      if (!isObj(p) || typeof p.quote !== "string" || !p.quote) return;
      if (/—/.test(p.quote)) err(idx + 1, null, "em-dash", "the quote has an em dash");
      const prob = quoteProblem(p.quote, digestNorm);
      if (prob) err(idx + 1, null, prob, prob === "quote-bracket" ? "this quote has [brackets] that the digest doesn't have; quote it exactly or start after the bracketed word" : `quote not found word for word in the digest: "${p.quote.slice(0, 90)}"`);
    });
    for (const f of textFields(data)) {
      if (/—/.test(f.text)) err(f.panel, f.item, "em-dash", `${f.field} has an em dash`);
      for (const q of CC.quotesIn(f.text)) {
        const prob = quoteProblem(q, digestNorm);
        if (prob) err(f.panel, f.item, prob, prob === "quote-bracket" ? `${f.field}: this quote has [brackets] that the digest doesn't have` : `${f.field}: "${q.slice(0, 90)}" is in quotation marks but is not word for word in the digest`);
      }
      if (f.computed) continue;
      const plain = stripQuotes(f.text);
      for (const n of CC.numbersIn(plain)) if (!digestNums.has(n)) warn(f.panel, f.item, "number-not-in-digest", `${f.field}: ${n} does not appear in the digest (mark the item computed and give the working if you worked it out)`);
      for (const d of datesIn(plain)) if (!digestDates.has(d)) warn(f.panel, f.item, "number-not-in-digest", `${f.field}: the date ${d} does not appear in the digest`);
    }

    // frame
    const roles = data.panels.map((p) => (isObj(p) ? p.role : null));
    if (roles[0] !== "cast") err(1, null, "frame-first", 'the first panel must have role "cast"');
    if (roles[roles.length - 1] !== "ending") err(roles.length, null, "frame-last", 'the last panel must have role "ending"');
    if (roles.length < 8 || roles.length > 18) err(0, null, "frame-count", `a comic has 8 to 18 panels; this one has ${roles.length}`);
    const want = CC.issueCount(digest);
    const have = roles.filter((r) => r === "issue").length;
    if (want === null) warn(0, null, "issues-unknown", "the digest has no numbered Issues list, so the one-panel-per-issue rule was not checked");
    else if (want !== have) err(0, null, "frame-issues", `the digest lists ${want} issue(s) but the comic has ${have} issue panel(s)`);
    if (Array.isArray(data.missing_drawings) && data.missing_drawings.length) warn(0, null, "missing-drawings", `drawings wanted but not in the library: ${data.missing_drawings.join("; ")}`);
    return { errors, warnings };
  };

  // ------------------------------------------------------------ fit (measured on the rendered page)
  CC.checkFit = function (root) {
    const errors = [], warnings = [];
    const TOL = 2;
    const inter = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > TOL && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > TOL;
    const ownerIndex = (el) => { const o = el.closest("[data-i]"); return o ? +o.dataset.i : null; };
    // how many sample points of a text are under something drawn after `owner` (or under a bubble)
    const coverage = (t, owner, i) => {
      const r = t.getBoundingClientRect();
      let covered = 0, by = null;
      for (const fx of [0.15, 0.38, 0.62, 0.85]) for (const fy of [0.3, 0.7]) {
        const el = document.elementFromPoint(r.left + r.width * fx, r.top + r.height * fy);
        if (!el || owner.contains(el)) continue;
        const o = el.closest("[data-i]");
        if (!o || o === owner) continue;
        if (o.classList.contains("bub") || +o.dataset.i > i) { covered++; by = +o.dataset.i; }
      }
      return { covered, by };
    };
    root.querySelectorAll(".panel").forEach((panel) => {
      const pn = +panel.id.slice(1);
      const stage = panel.querySelector(".stage");
      if (!stage) return;
      const sr = stage.getBoundingClientRect();
      const scale = sr.width / (+stage.dataset.w || 400);
      const texts = [];
      stage.querySelectorAll(".bub").forEach((el) => {
        const i = +el.dataset.i;
        if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
          errors.push({ panel: pn, item: i, code: "text-overflow", msg: "text spills out of its bubble; make it wider or shorten the text" });
        texts.push({ i, r: el.getBoundingClientRect(), what: "bubble" });
      });
      stage.querySelectorAll("g.cc-text,g.cc-pill,g.cc-stamp,g.cc-burst,g.cc-arrow g.cc-pill").forEach((g) => {
        texts.push({ i: g.dataset.i !== undefined ? +g.dataset.i : ownerIndex(g), r: g.getBoundingClientRect(), what: g.classList.contains("cc-stamp") ? "stamp" : "label" });
      });
      const heads = [];
      stage.querySelectorAll("g.cc-item[data-head]").forEach((g) => {
        const [x, y, w, h] = g.dataset.head.split(",").map(Number);
        heads.push({ i: +g.dataset.i, r: { left: sr.left + x * scale, top: sr.top + y * scale, right: sr.left + (x + w) * scale, bottom: sr.top + (y + h) * scale } });
      });
      const seen = new Set();
      const outside = (i, r) => {
        if (seen.has(i)) return;
        if (r.left < sr.left - TOL || r.top < sr.top - TOL || r.right > sr.right + TOL || r.bottom > sr.bottom + TOL) {
          seen.add(i);
          errors.push({ panel: pn, item: i, code: "outside", msg: "this item sticks out of the panel; move it in or make the panel taller" });
        }
      };
      texts.forEach((t) => outside(t.i, t.r));
      stage.querySelectorAll("g.cc-item[data-box]").forEach((g) => {
        const [x, y, w, h] = g.dataset.box.split(",").map(Number);
        outside(+g.dataset.i, { left: sr.left + x * scale, top: sr.top + y * scale, right: sr.left + (x + w) * scale, bottom: sr.top + (y + h) * scale });
      });
      // a name tag still on the panel's top or bottom edge: the page moves a tag 4 units inside (render.js,
      // roomForPills), so one that is left there has other writing or a face right beside it
      const panelH = +stage.dataset.h;
      if (panelH) stage.querySelectorAll("svg.scene > g.cc-pill[data-i]").forEach((g) => {
        const r = g.querySelector("rect");
        if (!r) return;
        const top = +r.getAttribute("y"), bottom = top + +r.getAttribute("height");
        if (bottom > panelH - 4 + 0.05 || top < 4 - 0.05) warnings.push({ panel: pn, item: +g.dataset.i, code: "tag-at-edge",
          msg: "this name tag sits on the panel's edge and something right beside it keeps it there; leave 4 units to the edge and 2 between a tag and other writing (move the tag or what is next to it, or make the floor taller)" });
      });
      // text written on a drawing (a sign, a paper's title) that is too wide for its space
      stage.querySelectorAll("svg.scene text[data-maxw]").forEach((t) => {
        const maxw = +t.dataset.maxw, w = t.getBBox().width;
        if (w > maxw + 1) errors.push({ panel: pn, item: ownerIndex(t), code: "text-overflow",
          msg: `"${t.textContent.trim().slice(0, 40)}" is too long for its drawing (${Math.round(w)} wide, room for ${Math.round(maxw)}); shorten it` });
      });
      if (typeof document.elementFromPoint === "function") {
        // a label, pill, stamp or burst hidden under something drawn after it
        stage.querySelectorAll("g.cc-text,g.cc-pill,g.cc-stamp,g.cc-burst").forEach((g) => {
          const t = g.querySelector("text"), owner = g.closest("[data-i]");
          if (!t || !owner) return;
          const i = +owner.dataset.i, { covered, by } = coverage(t, owner, i);
          if (covered >= 2) errors.push({ panel: pn, item: i, code: "text-covered", msg: `this text is partly hidden by item ${by + 1}; move one of them, or list this item after it so it is drawn on top` });
        });
        // writing on a drawing hidden by a later item (often a stamp on purpose, so only a warning)
        stage.querySelectorAll("g.cc-item text").forEach((t) => {
          const owner = t.closest("g.cc-item");
          if (!t.textContent.trim()) return;
          const i = +owner.dataset.i, { covered, by } = coverage(t, owner, i);
          if (covered >= 2) warnings.push({ panel: pn, item: i, code: "text-hidden", msg: `"${t.textContent.trim().slice(0, 30)}" on this drawing is hidden by item ${by + 1}; move one of them if the words matter` });
        });
      }
      // text too small to read, measured in panel units so the answer is the same on a phone or a desktop
      // (6 units is about 8px on a laptop-width page)
      const scene = stage.querySelector("svg.scene"), sm = scene && scene.getScreenCTM && scene.getScreenCTM();
      const unit = sm ? Math.hypot(sm.a, sm.b) : 0;
      stage.querySelectorAll("svg.scene text").forEach((t) => {
        const fs = parseFloat(t.getAttribute("font-size")), m = t.getScreenCTM && t.getScreenCTM();
        if (!fs || !m || !unit || !t.textContent.trim()) return;
        const u = (fs * Math.hypot(m.a, m.b)) / unit;
        if (u < MIN_TEXT) warnings.push({ panel: pn, item: ownerIndex(t), code: "text-too-small", msg: `"${t.textContent.trim().slice(0, 30)}" is only about ${u.toFixed(1)} units tall; make it at least ${MIN_TEXT} (for text on a held object, raise holds_scale)` });
      });
      for (let a = 0; a < texts.length; a++) {
        for (let b = a + 1; b < texts.length; b++) {
          if (texts[a].i === texts[b].i) continue;
          if (inter(texts[a].r, texts[b].r))
            errors.push({ panel: pn, item: texts[b].i, code: "text-overlap", msg: `this ${texts[b].what} overlaps the ${texts[a].what} of item ${texts[a].i + 1}` });
        }
        for (const h of heads) {
          if (h.i !== texts[a].i && inter(texts[a].r, h.r))
            errors.push({ panel: pn, item: texts[a].i, code: "text-overlap", msg: `this ${texts[a].what} covers the face of item ${h.i + 1}` });
        }
      }
    });
    return { errors, warnings };
  };

  // ------------------------------------------------------------ report
  CC.reportHTML = function (res) {
    const line = (e) => `<li>${e.panel ? `panel ${e.panel}` : "comic"}${e.item !== null && e.item !== undefined ? ` item ${e.item + 1}` : ""} <b>${CC.svg.esc(e.code)}</b>: ${CC.svg.esc(e.msg)}</li>`;
    if (!res.errors.length && !res.warnings.length) return '<div class="report ok"><h2>All checks passed</h2></div>';
    return `<div class="report"><h2>Check report</h2>` +
      (res.errors.length ? `<div class="err"><b>${res.errors.length} error(s)</b><ul>${res.errors.map(line).join("")}</ul></div>` : "") +
      (res.warnings.length ? `<div class="warn"><b>${res.warnings.length} warning(s)</b><ul>${res.warnings.map(line).join("")}</ul></div>` : "") + "</div>";
  };

  // check mode: leave the result in the page for tools/check.py to read
  CC.writeReport = function (res, root) {
    const panels = root ? [...root.querySelectorAll(".panel")].map((p) => {
      const r = p.getBoundingClientRect();
      return { n: +p.id.slice(1), top: Math.round(r.top + window.scrollY), height: Math.round(r.height), left: Math.round(r.left), width: Math.round(r.width) };
    }) : [];
    const wrap = document.querySelector(".wrap");
    const el = document.createElement("script");
    el.type = "application/json"; el.id = "cc-report";
    el.textContent = JSON.stringify({ errors: res.errors, warnings: res.warnings, panels,
      pageHeight: wrap ? Math.ceil(wrap.getBoundingClientRect().bottom + window.scrollY) : 1000 }).replace(/</g, "\\u003c");
    document.body.appendChild(el);
  };

  CC.runChecks = function (data, root, out, reportEl) {
    const res = CC.check(data);
    if (CC.checkFit) {
      const fit = CC.checkFit(root);
      res.errors.push(...fit.errors); res.warnings.push(...fit.warnings);
    }
    if (res.errors.length) document.body.classList.add("has-errors");
    if (reportEl) reportEl.innerHTML = CC.reportHTML(res);
    if (typeof window !== "undefined" && window.CC_MODE === "check") CC.writeReport(res, root);
    return res;
  };
})(CC);

if (typeof module !== "undefined") module.exports = CC;
