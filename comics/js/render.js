/* Renderer: case JSON -> comic page. comicHTML() is pure (runs in Node for tests);
   renderComic() puts it in the page and then fixes what needs real text sizes
   (pill and stamp widths, bubble tails). */
var CC = (typeof window !== "undefined" ? window : globalThis).CC ||
  ((typeof window !== "undefined" ? window : globalThis).CC = {});

(function (CC) {
  const esc = CC.svg.esc;
  const r2 = CC.r2;
  const WIDTH = { half: 400, full: 800 };
  const PERSON_LOCKED = ["body", "skin", "hair", "outfit", "headwear", "accessories"];
  const PANEL_FREE = ["pose", "face", "holds", "holds_text", "holds_scale", "holds_colors", "text"];
  CC.WIDTH = WIDTH;
  CC.PERSON_LOCKED = PERSON_LOCKED;
  CC.PANEL_FREE = PANEL_FREE;

  const curly = CC.curly;
  // text for the page: curly quote marks, then escaped
  const tx = (s) => esc(curly(s));

  // **bold**, *italic*, line breaks; everything else escaped
  function md(s) {
    return tx(s || "")
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/(^|[^*])\*(?!\*)(.+?)\*(?!\*)/g, "$1<i>$2</i>")
      .replace(/\n/g, "<br>");
  }
  CC.md = md;
  const BUBBLE_STYLES = ["say", "shout", "think", "box"];
  CC.BUBBLE_STYLES = BUBBLE_STYLES;
  const num = CC.num, color = CC.safeColor;

  // The digest is drawn from its markdown text by this small renderer, which
  // escapes everything first (an uploaded file can never put HTML in the page).
  CC.renderMarkdown = function (text, depth = 0) {
    const lines = String(text || "").replace(/\r\n?/g, "\n").split("\n");
    const inline = (s) => tx(s)
      // link text may not hold a bracket, so each "[" is tried once (no quadratic scan)
      .replace(/\[([^\[\]\n]+)\]\((?:[^()\n]|\([^()\n]*\))*\)/g, "$1")
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/(^|[^*])\*(?!\*)(.+?)\*(?!\*)/g, "$1<i>$2</i>");
    let html = "", para = [], list = null, quote = [], table = [];
    const flushPara = () => { if (para.length) { html += `<p>${para.map(inline).join("<br>")}</p>`; para = []; } };
    const flushList = () => { if (list) { html += `<${list.type}>${list.items.map((i) => `<li>${inline(i)}</li>`).join("")}</${list.type}>`; list = null; } };
    const flushQuote = () => { if (quote.length) { html += `<blockquote>${CC.renderMarkdown(quote.join("\n"), depth + 1)}</blockquote>`; quote = []; } };
    const flushTable = () => {
      if (!table.length) return;
      const cells = (row) => row.replace(/^\s*\|/, "").replace(/\|\s*$/, "").split("|").map((c) => c.trim());
      const isRule = (row) => /^[\s:|-]+$/.test(row) && row.includes("-");
      let rows = table, head = null;
      if (rows.length > 1 && isRule(rows[1])) { head = cells(rows[0]); rows = rows.slice(2); }
      html += "<table>" + (head ? `<thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead>` : "") +
        `<tbody>${rows.filter((r) => !isRule(r)).map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
      table = [];
    };
    const flush = () => { flushPara(); flushList(); flushQuote(); flushTable(); };
    for (const line of lines) {
      let m;
      if (depth < 8 && /^\s*>/.test(line)) { flushPara(); flushList(); flushTable(); quote.push(line.replace(/^\s*>\s?/, "")); continue; }
      flushQuote();
      if (/^\s*\|/.test(line)) { flushPara(); flushList(); table.push(line); continue; }
      flushTable();
      if (!line.trim()) { flushPara(); flushList(); continue; }
      // the digest sits under the page's title (h1) and "The full digest" (h2), so its own headings start at h3
      if ((m = /^(#{1,6})\s+(.*)$/.exec(line))) { const lv = Math.min(6, m[1].length + 2); flush(); html += `<h${lv}>${inline(m[2])}</h${lv}>`; continue; }
      if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) { flush(); html += "<hr>"; continue; }
      if ((m = /^\s*[-*+]\s+(.*)$/.exec(line))) { flushPara(); if (!list || list.type !== "ul") { flushList(); list = { type: "ul", items: [] }; } list.items.push(m[1]); continue; }
      if ((m = /^\s*\d+[.)]\s+(.*)$/.exec(line))) { flushPara(); if (!list || list.type !== "ol") { flushList(); list = { type: "ol", items: [] }; } list.items.push(m[1]); continue; }
      if (list) { list.items[list.items.length - 1] += " " + line.trim(); continue; }
      para.push(line);
    }
    flush();
    return html;
  };

  // a number from the JSON, kept in a sane range (see CC.LIMITS)
  const cn = (v, d, lo, hi) => CC.clamp(num(v, d), lo, hi);
  const at = (v) => cn(v, 0, -CC.LIMITS.coord, CC.LIMITS.coord);

  class CCRefError extends Error { constructor(msg) { super(msg); this.name = "CCRefError"; } }
  CC.CCRefError = CCRefError;

  CC.resolveRef = function (ref, placed) {
    if (Array.isArray(ref)) return [at(ref[0]), at(ref[1])];
    if (!ref || typeof ref !== "object") throw new CCRefError("a position must be [x, y] or {item, point}");
    const p = placed[ref.item];
    if (!p) throw new CCRefError(`no item with id or cast id "${ref.item}" in this panel`);
    const point = ref.point || "center";
    if (point === "center") return [r2(p.box.x + p.box.w / 2), r2(p.box.y + p.box.h / 2)];
    const pt = CC.own(p.points, point);
    if (!pt) throw new CCRefError(`item "${ref.item}" has no point "${point}" (has: ${Object.keys(p.points).join(", ") || "none"})`);
    const [x, y] = pt;
    return [x + at(ref.dx), y + at(ref.dy)];
  };

  CC.bubbleStyle = function (item, panel) {
    const x = at(item.x), y = at(item.y), w = cn(item.w, 120, 1, 800);
    let st = `left:${r2((x / panel.W) * 100)}%;top:${r2((y / panel.H) * 100)}%;width:${r2((w / panel.W) * 100)}%`;
    const fs = item.opts ? num(item.opts.fs, null) : null;
    if (fs) st += `;--fs:${CC.clamp(fs, 1, 100)}`;
    const fill = item.colors ? color(item.colors.fill, null) : null;
    if (fill) st += `;background:${fill}`;
    return st;
  };

  CC.tailGeometry = function (b, t) {
    const cx = b.x + b.w / 2;
    let side;
    if (t[1] >= b.y + b.h) side = "bottom";
    else if (t[1] <= b.y) side = "top";
    else side = t[0] < cx ? "left" : "right";
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    let base1, base2;
    if (side === "bottom" || side === "top") {
      const half = Math.min(8, b.w / 6);
      const ex = clamp(t[0], b.x + 12 + half, b.x + b.w - 12 - half);
      const ey = side === "bottom" ? b.y + b.h : b.y;
      base1 = [ex - half, ey]; base2 = [ex + half, ey];
    } else {
      const half = Math.min(8, b.h / 4);
      const ey = clamp(t[1], b.y + 10 + half, b.y + b.h - 10 - half);
      const ex = side === "left" ? b.x : b.x + b.w;
      base1 = [ex, ey - half]; base2 = [ex, ey + half];
    }
    return { side, base1, base2, tip: t };
  };

  // ------------------------------------------------------------ items
  const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
  const objOr = (v) => (isObj(v) ? v : {});
  // the cast as a map (first entry wins, at most LIMITS.cast), built once per page
  function castMap(data) {
    const m = new Map();
    for (const c of (Array.isArray(data.cast) ? data.cast : []).slice(0, CC.LIMITS.cast)) if (isObj(c) && !m.has(c.id)) m.set(c.id, c);
    return m;
  }

  function castOpts(entry, item, def) {
    const look = item.look ? CC.own(objOr(entry.looks), item.look) : null;
    if (item.look && !isObj(look)) throw new CCRefError(`cast "${entry.id}" has no look "${item.look}"`);
    const free = {};
    for (const [k, v] of Object.entries(objOr(item.opts))) if (PANEL_FREE.includes(k)) free[k] = v;
    const opts = CC.resolveOpts(def, Object.assign({}, objOr(entry.opts), look && objOr(look.opts), free));
    const colors = CC.resolveColors(def, Object.assign({}, objOr(entry.colors), look && objOr(look.colors)));
    return { opts, colors };
  }

  // the drawing an asset or cast item uses, with its options and colours worked out
  // ({ error } when the cast member or drawing is unknown)
  function drawingFor(ctx, item) {
    if ((item.kind || "asset") === "cast") {
      const entry = ctx.cast.get(item.who);
      if (!entry) return { error: { code: "unknown-cast", msg: `no cast member "${item.who}"` } };
      const def = CC.get(entry.asset);
      if (!def) return { error: { code: "unknown-asset", msg: `cast "${entry.id}" uses unknown drawing "${entry.asset}"` } };
      return Object.assign({ def }, castOpts(entry, item, def));
    }
    const def = CC.get(item.asset);
    if (!def) return { error: { code: "unknown-asset", msg: `unknown drawing "${item.asset}"` } };
    return { def, opts: CC.resolveOpts(def, item.opts), colors: CC.resolveColors(def, item.colors) };
  }

  function drawItem(ctx, item, i, placed, errors, pn) {
    const kind = item.kind || "asset";
    const box = (b) => `data-box="${r2(b.x)},${r2(b.y)},${r2(b.w)},${r2(b.h)}"`;
    if (kind === "asset" || kind === "cast") {
      const found = drawingFor(ctx, item);
      if (found.error) { errors.push(Object.assign({ panel: pn, item: i }, found.error)); return ""; }
      const { def, opts, colors } = found;
      const p = CC.place(item, def, opts, colors);
      const key = item.id || (kind === "cast" ? item.who : null);
      if (key) placed[key] = placed[key] && !item.id ? placed[key] : p;
      if (item.id && kind === "cast" && !placed[item.who]) placed[item.who] = p;
      let head = "";
      if (p.points.head) {
        const s = CC.clamp(num(item.size, 1), 0, CC.LIMITS.size) * (def.name === "person" && opts.body === "child" ? 0.7 : def.name === "person" && opts.body === "elderly" ? 0.95 : 1);
        const r = 18 * s;
        head = ` data-head="${r2(p.points.head[0] - r)},${r2(p.points.head[1] - r)},${r2(2 * r)},${r2(2 * r)}"`;
      }
      return `<g class="cc-item" data-i="${i}" data-kind="${kind}" ${box(p.box)}${head}>${p.svg}</g>`;
    }
    const o = item.opts || {}, c = item.colors || {};
    if (kind === "text") {
      const svg = CC.svg.txt(at(item.x), at(item.y), item.text || "", { size: cn(o.size || 14, 14, 1, 200), anchor: o.anchor || "middle",
        fill: c.main || CC.INK, font: o.font === "head" ? "head" : undefined, weight: o.weight === undefined ? undefined : cn(o.weight, 700, 100, 900),
        rot: cn(item.rotation, 0, -360, 360) });
      if (item.id) placed[item.id] = { box: { x: item.x, y: item.y, w: 0, h: 0 }, points: {} };
      return `<g class="cc-text" data-i="${i}">${svg}</g>`;
    }
    if (kind === "pill") {
      const svg = CC.svg.pill(at(item.x), at(item.y), item.text || "", { fill: c.main || CC.INK, fg: c.text || "#fff", size: cn(o.size || 13, 13, 1, 200) });
      return `<g class="cc-pill" data-i="${i}" data-pad="9">${svg}</g>`;
    }
    if (kind === "stamp") {
      const svg = CC.svg.stamp(at(item.x), at(item.y), item.text || "", { color: c.main || "#c62828", rot: cn(item.rotation ?? -12, -12, -360, 360), size: cn(o.size || 30, 30, 1, 200) });
      return `<g class="cc-stamp" data-i="${i}">${svg}</g>`;
    }
    if (kind === "burst") {
      const r = cn(o.r || 40, 40, 1, 400);
      const svg = CC.svg.burst(at(item.x), at(item.y), r, item.text || "", { fill: c.main || "#ffd23f", size: cn(o.size || 26, 26, 1, 200) });
      if (item.id) placed[item.id] = { box: { x: item.x - r, y: item.y - r, w: 2 * r, h: 2 * r }, points: {} };
      return `<g class="cc-burst" data-i="${i}" data-box="${r2(item.x - r)},${r2(item.y - r)},${2 * r},${2 * r}">${svg}</g>`;
    }
    if (kind === "arrow") {
      const from = CC.resolveRef(item.from, placed), to = CC.resolveRef(item.to, placed);
      let svg = CC.svg.arrow(from[0], from[1], to[0], to[1], { color: c.main || CC.INK, width: cn(o.width, 3.5, 0, 50), bend: cn(o.bend, 0, -2000, 2000), dash: o.dash, head: cn(o.head, 12, 0, 200) });
      if (item.label) {
        const mx = (from[0] + to[0]) / 2, my = (from[1] + to[1]) / 2;
        svg += `<g class="cc-pill" data-pad="9">${CC.svg.pill(mx + cn(o.label_dx, 0, -2000, 2000), my + cn(o.label_dy, 0, -2000, 2000), item.label, { fill: c.main || CC.INK, size: cn(o.label_size || 12, 12, 1, 200) })}</g>`;
      }
      return `<g class="cc-arrow" data-i="${i}">${svg}</g>`;
    }
    throw new CCRefError(`unknown item kind "${kind}"`);
  }

  function overlayItem(item, i, panel, placed) {
    const kind = item.kind;
    const style = kind === "card" ? "card" : (BUBBLE_STYLES.includes(item.style) ? item.style : "say");
    let tail = "";
    if (kind === "bubble" && item.tail) {
      const t = CC.resolveRef(item.tail.to || item.tail, placed);
      tail = ` data-tx="${r2(t[0])}" data-ty="${r2(t[1])}"`;
    }
    const badge = item.colors ? color(item.colors.main, null) : null;
    const n = kind === "card" ? `<span class="n"${badge ? ` style="background:${badge}"` : ""}>${esc(item.n ?? "")}</span>` : "";
    return `<div class="bub ${style}" data-i="${i}" style="${CC.bubbleStyle(item, panel)}"${tail}>${n}${md(item.text)}</div>`;
  }

  function panelHTML(ctx, panel, pn, errors) {
    if (!isObj(panel)) return `<figure class="panel half" id="p${pn}"><span class="pnum">${pn}</span><div class="panel-error">This panel is not an object.</div></figure>`;
    const W = CC.own(WIDTH, panel.width) || 400, H = Math.min(800, Math.max(100, num(panel.height, 280)));
    const placed = Object.create(null);
    const svgParts = [], overlays = [], panelErrors = [];
    // every drawn piece is charged to the page budget; past it, nothing more is drawn
    const spend = (s) => { ctx.budget.left -= s.length; return s; };
    const broke = (i) => {
      if (ctx.budget.left >= 0) return false;
      if (!ctx.budget.told) {
        ctx.budget.told = true;
        panelErrors.push({ panel: pn, item: i, code: "too-big", msg: "this comic draws more than a page can hold, so drawing stopped here; use fewer or smaller drawings" });
      }
      return true;
    };
    // a non-object item is skipped here; the checker reports it
    const items = (Array.isArray(panel.items) ? panel.items.slice(0, CC.LIMITS.items) : []).map((it) => (isObj(it) ? it : { kind: "skip" }));
    // pass 1: drawings, so refs can point at items that come later in the list
    const drawn = items.map((item, i) => {
      if (["bubble", "card", "arrow", "skip"].includes(item.kind)) return null;
      if (broke(i)) return "";
      try { return spend(drawItem(ctx, item, i, placed, panelErrors, pn)); }
      catch (e) { panelErrors.push({ panel: pn, item: i, code: e.name === "CCRefError" ? "unknown-ref" : "render", msg: e.message }); return ""; }
    });
    items.forEach((item, i) => {
      if (item.kind === "skip") return;
      try {
        if (item.kind === "bubble" || item.kind === "card") { if (!broke(i)) overlays.push(spend(overlayItem(item, i, { W, H }, placed))); }
        else if (item.kind === "arrow") { if (!broke(i)) svgParts.push(spend(drawItem(ctx, item, i, placed, panelErrors, pn))); }
        else svgParts.push(drawn[i]);
      } catch (e) {
        panelErrors.push({ panel: pn, item: i, code: e.name === "CCRefError" ? "unknown-ref" : "render", msg: e.message });
      }
    });
    errors.push(...panelErrors);
    const date = panel.date ? `<span class="date">${tx(panel.date)}</span>` : "";
    const cap = panel.caption || panel.date ? `<figcaption class="cap">${date}${md(panel.caption)}</figcaption>` : "";
    const errBox = panelErrors.length ? `<div class="panel-error">${panelErrors.map((e) => `item ${e.item + 1}: ${esc(e.msg)}`).join("<br>")}</div>` : "";
    const quote = panel.quote ? `<blockquote class="court"><span class="lbl">${tx(panel.quote_label || "In the Court's words")}</span>“${tx(panel.quote)}”</blockquote>` : "";
    const note = panel.note ? `<div class="note">${md(panel.note)}</div>` : "";
    const wide = panel.width === "full";
    // the widest bubble or card (plus a margin), so a narrow screen never draws one wider than itself
    const fit = wide ? Math.max(0, ...items.filter((it) => isObj(it) && (it.kind === "bubble" || it.kind === "card")).map((it) => cn(it.w, 120, 1, 800))) : 0;
    // a narrow screen opens every frame at its left edge, where the caption starts; only the comic's last
    // panel opens on its punchline (stamps and bursts)
    const focus = wide && pn === ctx.last ? items.filter((it) => it.kind === "stamp" || it.kind === "burst").map((it) => r2(at(it.x))) : [];
    // a wide panel's stage sits in a frame: on a narrow screen it is drawn at a square panel's scale and
    // swiped sideways (CSS), with a row of arrows under it (edgeFades)
    return `<figure class="panel ${wide ? "full" : "half"}" id="p${pn}" data-role="${["cast", "story", "issue", "ending"].includes(panel.role) ? panel.role : "story"}">` +
      `<span class="pnum">${pn}</span>${cap}${errBox}` +
      (wide ? `<div class="stage-scroll"${fit ? ` style="--fit:${fit + 20}"` : ""}${focus.length ? ` data-focus="${focus.join(",")}"` : ""}>` : "") +
      `<div class="stage" style="--W:${W}" data-w="${W}" data-h="${H}">` +
      `<svg class="scene" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${svgParts.join("")}</svg>` +
      overlays.join("") +
      `<svg class="tails" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"></svg></div>` +
      (wide ? `</div>` : "") + `${quote}${note}</figure>`;
  }

  // where the full text was read: case.source_url, or the digest's "**Source:** <link>" line.
  // Only plain web links, with nothing that could leave the href attribute.
  CC.WEB_LINK = /^https?:\/\/[^\s"'<>`\\]{1,500}$/;
  CC.sourceUrl = function (data) {
    const c = isObj(data) && isObj(data.case) ? data.case : {};
    if (typeof c.source_url === "string" && CC.WEB_LINK.test(c.source_url.trim())) return c.source_url.trim();
    const m = /^\*\*Source:\*\*[ \t]*(\S+)/m.exec(typeof data.digest_text === "string" ? data.digest_text.slice(0, 5000) : "");
    return m && CC.WEB_LINK.test(m[1]) ? m[1] : null;
  };
  CC.siteName = function (url) {
    try { return new URL(url).hostname.replace(/^www\./, ""); } catch (e) { return "the source"; }
  };

  CC.comicHTML = function (data) {
    const errors = [];
    if (!isObj(data)) data = {};
    const c = objOr(data.case);
    const ctx = { cast: castMap(data), budget: { left: CC.LIMITS.bytes, told: false } };
    const panelList = Array.isArray(data.panels) ? data.panels.slice(0, CC.LIMITS.panels) : [];
    ctx.last = panelList.length;
    const panels = panelList.map((p, i) => panelHTML(ctx, p, i + 1, errors)).join("");
    // Play mode's button stays hidden until play.js is there to answer it (CC.renderComic shows it)
    // Play gets a big button of its own, between the short version and the tabs
    const play = panelList.length ? '<button type="button" class="play-btn" data-play hidden>▶ Play the comic</button>' : "";
    // CSS shows each sentence where it is true: wide panels swipe on an upright phone, and a tap on a panel
    // zooms it on a touch screen (enlarge.js)
    const swipes = panelList.some((p) => isObj(p) && p.width === "full");
    const turnTip = !panelList.length ? "" : `<div class="turn-tip${swipes ? " wide" : ""}">` +
      (swipes ? '<span class="swipe-tip">Tip: swipe the wide panels sideways, or tap the arrows under them.</span> <span class="tap-tip">Tap a panel to zoom in. Tap again to zoom out.</span>'
        : '<span class="tap-tip">Tip: tap a panel to zoom in. Tap again to zoom out.</span>') + "</div>";
    const rememberLines = Array.isArray(data.remember) ? data.remember.filter((r) => typeof r === "string") : [];
    const remember = rememberLines.length
      ? `<section class="remember cc-off" id="remember" data-section="remember"><h2>Remember this</h2><ol>${rememberLines.map((r) => `<li>${md(r)}</li>`).join("")}</ol></section>` : "";
    // drawn from digest_text only; any digest_html in the file is ignored
    const digest = typeof data.digest_text === "string" && data.digest_text.trim()
      ? `<section class="digest cc-off" id="digest" data-section="digest"><h2 class="top">The full digest</h2>${CC.renderMarkdown(data.digest_text)}</section>` : "";
    // the cover's links are tabs: each shows one section (the comic, Remember this, or the digest)
    const tab = (key, label) => `<a href="#${key}" data-tab="${key}"${key === "comic" ? ' class="on" aria-current="true"' : ""}>${label}</a>`;
    const src = CC.sourceUrl(data);
    const source = src ? `<div class="source"><a href="${esc(src)}" target="_blank" rel="noopener noreferrer">Full text on ${esc(CC.siteName(src))}</a></div>` : "";
    const html = `<header class="cover" id="top"><h1>${tx(c.short_title || "")}</h1>` +
      `<div class="cite">${tx([c.full_title, c.cite].filter(Boolean).join(" · ")).replace(/[^\s&;]+-[^\s&;]+/g, '<span class="nw">$&</span>').replace(/ · /g, "&nbsp;· ")}</div>${source}` +
      (c.short_version ? `<div class="short"><b>The short version:</b> ${md(c.short_version)}</div>` : "") +
      `${play}<nav class="tabs">${tab("comic", "Comic")}${remember ? tab("remember", "Remember this") : ""}${digest ? tab("digest", "Full digest") : ""}</nav>${turnTip}</header>` +
      `<main class="grid" data-section="comic">${panels}</main>${remember}${digest}`;
    return { html, errors };
  };

  // ------------------------------------------------------------ Play mode hooks
  // An asset or cast item's own drawing options in its panel (its pose, face and so on); null when it has none
  CC.itemOpts = function (data, item) {
    if (!isObj(item) || !["asset", "cast"].includes(item.kind || "asset")) return null;
    try {
      const found = drawingFor({ cast: castMap(objOr(data)) }, item);
      return found.error ? null : Object.assign({}, found.opts);
    } catch (e) { return null; }
  };

  // One asset or cast item drawn exactly as the page draws it (the markup inside its g.cc-item),
  // with a change on top: another pose or face the drawing has, flipped, or a person's arms
  // set point by point (the arm swing). null for other kinds and unknown drawings.
  CC.itemSVG = function (data, item, change = {}) {
    if (!isObj(item) || !["asset", "cast"].includes(item.kind || "asset")) return null;
    let found;
    try { found = drawingFor({ cast: castMap(objOr(data)) }, item); } catch (e) { return null; }
    if (found.error) return null;
    const ch = objOr(change), opts = Object.assign({}, found.opts);
    for (const k of ["pose", "face"]) {
      const allowed = CC.own(found.def.options, k);
      if (Array.isArray(allowed) && allowed.includes(ch[k])) opts[k] = ch[k];
    }
    if (Array.isArray(ch.arms)) opts.__arms = ch.arms;
    const raw = ch.flip === undefined ? item : Object.assign({}, item, { flip: !!ch.flip });
    return CC.place(raw, found.def, opts, found.colors).svg;
  };

  // each item's box in one panel (0-based), the numbers in its data-box; null where it has none
  CC.panelBoxes = function (data, panelIndex) {
    const panels = isObj(data) && Array.isArray(data.panels) ? data.panels.slice(0, CC.LIMITS.panels) : [];
    const panel = panels[panelIndex];
    if (!isObj(panel) || !Array.isArray(panel.items)) return [];
    const html = panelHTML({ cast: castMap(data), budget: { left: CC.LIMITS.bytes, told: false } }, panel, panelIndex + 1, []);
    const boxes = panel.items.slice(0, CC.LIMITS.items).map(() => null);
    const re = /<g class="cc-[a-z]+" data-i="(\d+)"[^>]*? data-box="([^"]+)"/g;
    let m;
    while ((m = re.exec(html))) {
      const [x, y, w, h] = m[2].split(",").map(Number);
      if (boxes[+m[1]] === null) boxes[+m[1]] = { x, y, w, h };
    }
    return boxes;
  };

  CC.parseCase = function (text) {
    try { return { data: JSON.parse(text) }; }
    catch (e) { return { error: "This file is not valid JSON: " + e.message }; }
  };
  CC.errorBoxHTML = (msg) => `<div class="report viewer-error"><h2 class="err">Can't read this file</h2><p class="err">${esc(msg)}</p></div>`;

  // ------------------------------------------------------------ DOM-only layout fixes
  function fixPills(root) {
    root.querySelectorAll("g.cc-pill").forEach((g) => {
      const t = g.querySelector("text"), r = g.querySelector("rect");
      if (!t || !r) return;
      const bb = t.getBBox(), pad = +g.dataset.pad || 9, w = bb.width + pad * 2;
      r.setAttribute("x", r2(bb.x + bb.width / 2 - w / 2));
      r.setAttribute("width", r2(w));
    });
    root.querySelectorAll("g.cc-stamp").forEach((g) => {
      const t = g.querySelector("text"), rs = g.querySelectorAll("rect");
      if (!t || rs.length < 2) return;
      const bb = t.getBBox(), w = bb.width + 28, cx = bb.x + bb.width / 2;
      rs[0].setAttribute("x", r2(cx - w / 2)); rs[0].setAttribute("width", r2(w));
      rs[1].setAttribute("x", r2(cx - w / 2 + 5)); rs[1].setAttribute("width", r2(w - 10));
    });
  }

  // A name tag (a pill) keeps a little room from the top and bottom edges of its panel. Many tags sit on the
  // floor strip under a person, written so the tag's bottom lands exactly on the panel's bottom edge.
  // pillShift says how far a tag moves (+ up, - down) to get PILL_ROOM units from the edge. It stops short,
  // or stays put, rather than come within PILL_GAP of other writing or a face, so no tag is pushed into its
  // neighbour. Boxes are {x, y, w, h} in panel units.
  const PILL_ROOM = 4, PILL_GAP = 1;
  CC.pillShift = function (box, H, others) {
    if (!(H > 0) || H < box.h + 2 * PILL_ROOM) return 0;   // a tag as tall as its panel has nowhere to go
    const want = box.y + box.h > H - PILL_ROOM ? box.y + box.h - (H - PILL_ROOM) : box.y < PILL_ROOM ? box.y - PILL_ROOM : 0;
    if (!want) return 0;
    const beside = (o) => box.x < o.x + o.w + PILL_GAP && o.x < box.x + box.w + PILL_GAP;        // close enough sideways to meet
    const apart = (y, o) => Math.max(o.y - (y + box.h), y - (o.y + o.h));                        // the gap up and down; negative when they overlap
    const clear = (dy) => (others || []).every((o) => !beside(o) || apart(box.y - dy, o) >= PILL_GAP || apart(box.y - dy, o) >= apart(box.y, o));
    for (let d = Math.abs(want); d > 0.01; d -= 0.5) {
      const dy = Math.sign(want) * d;
      if (clear(dy)) return r2(dy);
    }
    return 0;
  };

  function roomForPills(root) {
    root.querySelectorAll(".stage").forEach((stage) => {
      const sr = stage.getBoundingClientRect(), W = +stage.dataset.w, H = +stage.dataset.h;
      if (!sr.width || !W || !H) return;   // not on screen (another tab is showing): measured the next time it is
      const k = sr.width / W;
      const unit = (el) => { const r = el.getBoundingClientRect(); return { x: (r.left - sr.left) / k, y: (r.top - sr.top) / k, w: r.width / k, h: r.height / k }; };
      const heads = [...stage.querySelectorAll("g.cc-item[data-head]")].map((g) => { const [x, y, w, h] = g.dataset.head.split(",").map(Number); return { x, y, w, h }; });
      const writing = [...stage.querySelectorAll(".bub, g.cc-text, g.cc-pill, g.cc-stamp, g.cc-burst")];
      stage.querySelectorAll("svg.scene > g.cc-pill[data-i]").forEach((g) => {
        const r = g.querySelector("rect"), tx = g.querySelector("text");
        if (!r || !tx) return;
        const box = { x: +r.getAttribute("x"), y: +r.getAttribute("y"), w: +r.getAttribute("width"), h: +r.getAttribute("height") };
        if (box.y >= PILL_ROOM && box.y + box.h <= H - PILL_ROOM) return;
        // the others are measured now, so a tag moved a moment ago counts where it is
        const dy = CC.pillShift(box, H, writing.filter((el) => el !== g).map(unit).concat(heads));
        if (!dy) return;
        r.setAttribute("y", r2(box.y - dy));
        tx.setAttribute("y", r2(+tx.getAttribute("y") - dy));
      });
    });
  }

  // where a tap on a frame's arrow goes: one screenful along (dir 1 right, -1 left), and all the way to
  // the end when less than a quarter of a screenful would be left over. A panel about two screens wide
  // so goes from one half to the other in one tap.
  CC.arrowStop = function (at, seen, max, dir) {
    max = Math.max(0, +max || 0);
    seen = Math.max(1, +seen || 1);
    at = Math.min(max, Math.max(0, +at || 0));
    const to = at + (dir < 0 ? -1 : 1) * seen;
    if (to > max - seen / 4) return max;
    if (to < seen / 4) return 0;
    return to;
  };

  // a wide panel's frame has a row under it with an arrow at each end that has more to see (a tap shows
  // the next screenful that way) and a bar for how far along it is; on a computer it never scrolls, so no row.
  function edgeFades(root) {
    root.querySelectorAll(".stage-scroll").forEach((f) => {
      const fig = f.parentNode;
      const update = () => {
        const max = f.scrollWidth - f.clientWidth;
        const left = max > 1 && f.scrollLeft > 1, right = max > 1 && f.scrollLeft < max - 1;
        f.classList.toggle("more-left", left);
        f.classList.toggle("more-right", right);
        // the row under the drawing: an arrow at each end, and a bar that shows how far along the drawing is
        let row = fig.querySelector(":scope > .swipe-row");
        if (!row && max > 1) {
          f.insertAdjacentHTML("afterend", '<div class="swipe-row"><button type="button" class="swipe-arrow go-left" aria-label="Show more of the panel to the left" hidden>‹</button>' +
            '<span class="swipe-track" aria-hidden="true"><i></i></span>' +
            '<button type="button" class="swipe-arrow go-right" aria-label="Show more of the panel to the right" hidden>›</button></div>');
          row = fig.querySelector(":scope > .swipe-row");
        }
        if (!row) return;
        row.hidden = max <= 1;
        [row.querySelector(".go-left"), row.querySelector(".go-right")].forEach((a, k) => {
          if (!a._wired) {
            a._wired = true;
            a.addEventListener("click", () => f.scrollTo({ left: CC.arrowStop(f.scrollLeft, f.clientWidth, f.scrollWidth - f.clientWidth, k ? 1 : -1), behavior: "smooth" }));
          }
          a.hidden = !(k ? right : left);
        });
        const bar = row.querySelector(".swipe-track i");
        if (bar && f.scrollWidth) {
          bar.style.width = r2((100 * f.clientWidth) / f.scrollWidth) + "%";
          bar.style.marginLeft = r2((100 * f.scrollLeft) / f.scrollWidth) + "%";
        }
      };
      if (!f._fades) { f._fades = true; f.addEventListener("scroll", update, { passive: true }); }
      // the first time it can scroll, the last panel's frame opens on its stamps and bursts (both, when they
      // fit; else the first); every other frame stays at its left edge
      if (!f._placed && f.scrollWidth > f.clientWidth + 1) {
        f._placed = true;
        const stage = f.querySelector(".stage"), W = +(stage && stage.dataset.w) || 800;
        const xs = String(f.dataset.focus || "").split(",").filter(Boolean).map(Number).filter(Number.isFinite);
        if (stage && xs.length) {
          const scale = stage.getBoundingClientRect().width / W, seen = f.clientWidth / scale;
          const lo = Math.min(...xs), hi = Math.max(...xs);
          const x = hi - lo <= seen - 80 ? (lo + hi) / 2 : xs[0];
          f.scrollLeft = Math.max(0, x * scale - f.clientWidth / 2);
        }
      }
      update();
    });
  }
  CC.edgeFades = edgeFades;

  function drawTails(root) {
    root.querySelectorAll(".stage").forEach((stage) => {
      const W = +stage.dataset.w, svg = stage.querySelector("svg.tails");
      const sr = stage.getBoundingClientRect();
      if (!svg || !sr.width) return;
      const scale = sr.width / W;
      // positions are measured on screen and a zoom on the way (Play opening) cancels out of them, but
      // the outline is in CSS px, so it takes the stage's unzoomed size
      const px = Math.abs(sr.width - stage.offsetWidth) < 1 ? scale : stage.offsetWidth / W;
      let out = "";
      stage.querySelectorAll(".bub[data-tx]").forEach((b) => {
        const br = b.getBoundingClientRect();
        const box = { x: (br.left - sr.left) / scale, y: (br.top - sr.top) / scale, w: br.width / scale, h: br.height / scale };
        const g = CC.tailGeometry(box, [+b.dataset.tx, +b.dataset.ty]);
        const cs = getComputedStyle(b), bw = parseFloat(cs.borderTopWidth) || 2.5;
        const fill = cs.backgroundColor, stroke = bw / px, inset = (bw + 1.5) / px;
        const inward = { bottom: [0, -inset], top: [0, inset], left: [inset, 0], right: [-inset, 0] }[g.side];
        let one = "";
        if (b.classList.contains("think")) {
          const [x1, y1] = [(g.base1[0] + g.base2[0]) / 2, (g.base1[1] + g.base2[1]) / 2];
          [0.35, 0.65, 0.9].forEach((f, k) => {
            const x = x1 + (g.tip[0] - x1) * f, y = y1 + (g.tip[1] - y1) * f;
            one += `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(5 - k * 1.5)}" fill="#fff" stroke="#1b1b1f" stroke-width="${r2(stroke)}"/>`;
          });
        } else {
          const pts = [[g.base1[0] + inward[0], g.base1[1] + inward[1]], g.base1, g.tip, g.base2, [g.base2[0] + inward[0], g.base2[1] + inward[1]]];
          one = `<polygon points="${pts.map((p) => `${r2(p[0])},${r2(p[1])}`).join(" ")}" fill="${fill}" stroke="none"/>` +
            `<path d="M${r2(g.base1[0])},${r2(g.base1[1])} L${r2(g.tip[0])},${r2(g.tip[1])} L${r2(g.base2[0])},${r2(g.base2[1])}" fill="none" stroke="#1b1b1f" stroke-width="${r2(stroke)}" stroke-linejoin="round"/>`;
        }
        // each bubble's tail in its own group, so Play mode can show it with its bubble
        out += `<g data-for="${+b.dataset.i}">${one}</g>`;
      });
      svg.innerHTML = out;
    });
  }
  CC.drawTails = drawTails;

  // Transition motion: adds a class whose CSS animation plays once (comic.css), and takes it off, with
  // any delay, when that animation ends. Does nothing when the reader prefers reduced motion.
  const MOTION = { "cc-pop": "ccPop", "cc-rise": "ccRise", "cc-fadein": "ccFadeIn" };
  CC.motionOk = () => typeof window !== "undefined" && !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  CC.animateIn = function (el, cls, delayMs) {
    if (!el || !CC.motionOk()) return;
    if (el._ccDone) { el._ccDone(); void el.offsetWidth; }  // the same class starts over
    if (delayMs) el.style.animationDelay = delayMs + "ms";
    el.classList.add(cls);
    const onEnd = (e) => { if (e.target === el && e.animationName === MOTION[cls]) done(); };
    const done = () => {
      el.removeEventListener("animationend", onEnd);
      el.classList.remove(cls);
      el.style.animationDelay = "";
      if (!el.getAttribute("style")) el.removeAttribute("style");
      el._ccDone = null;
    };
    el.addEventListener("animationend", onEnd);
    el._ccDone = done;
  };

  // The Full digest's main headings (Parties, Facts, Case Background, Issues, Ruling, Doctrine) fold. Each
  // becomes a button that hides or shows what is under it, down to the next main heading, and one button
  // above them folds or opens them all. Everything starts open, so the digest reads as it always has. The
  // case's own title and the headings under Ruling are left as they are. A digest with one main heading,
  // or none, has nothing to fold.
  const FOLD_MARK = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6l5 5 5-5"/></svg>';
  CC.foldDigest = function (root) {
    const digest = root && root.querySelector("section.digest");
    if (!digest || digest.querySelector(".dg-head")) return;
    const heads = [...digest.children].filter((el) => el.tagName === "H4");
    if (heads.length < 2) return;
    heads.forEach((h, i) => {
      const body = document.createElement("div"), inner = document.createElement("div");
      body.className = "dg-body";
      body.id = `dg-${i + 1}`;
      inner.className = "dg-in";
      for (let n = h.nextElementSibling; n && n.tagName !== "H4" && n.tagName !== "H3"; n = h.nextElementSibling) inner.appendChild(n);
      body.appendChild(inner);
      h.after(body);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dg-head";
      btn.setAttribute("aria-expanded", "true");
      btn.setAttribute("aria-controls", body.id);
      const words = document.createElement("span");
      while (h.firstChild) words.appendChild(h.firstChild);
      btn.appendChild(words);
      btn.insertAdjacentHTML("beforeend", FOLD_MARK);
      h.appendChild(btn);
    });
    const all = document.createElement("button");
    all.type = "button";
    all.className = "dg-all";
    // a double arrow (up: the sections will close; turned over: they will open), then the words
    all.innerHTML = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8l5-5 5 5M3 14l5-5 5 5"/></svg><span>Collapse all</span>';
    heads[0].before(all);
    const shut = (h) => h.classList.contains("shut");
    const fold = (h, on) => { h.classList.toggle("shut", on); h.firstElementChild.setAttribute("aria-expanded", String(!on)); };
    digest.addEventListener("click", (e) => {
      const btn = e.target.closest && e.target.closest(".dg-head, .dg-all");
      if (!btn) return;
      if (btn === all) { const on = !heads.every(shut); heads.forEach((h) => fold(h, on)); }
      else fold(btn.parentNode, !shut(btn.parentNode));
      all.classList.toggle("shut", heads.every(shut));
      all.lastElementChild.textContent = heads.every(shut) ? "Open all" : "Collapse all";
    });
  };

  const SECTIONS = ["comic", "remember", "digest"];
  CC.showSection = function (root, key) {
    if (!SECTIONS.includes(key) || !root.querySelector(`[data-section="${key}"]`)) key = "comic";
    root.querySelectorAll("[data-section]").forEach((el) => el.classList.toggle("cc-off", el.dataset.section !== key));
    root.querySelectorAll("[data-tab]").forEach((a) => {
      const on = a.dataset.tab === key;
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    if (key === "comic") { fixPills(root); roomForPills(root); drawTails(root); edgeFades(root); }
    return key;
  };

  CC.renderComic = function (data, root) {
    const out = CC.comicHTML(data);
    root.innerHTML = out.html;
    const ready = (typeof document !== "undefined" && document.fonts) ? document.fonts.ready : Promise.resolve();
    // tabs: a click shows that section (and puts it in the address, so a link can open it)
    root.querySelectorAll("[data-tab]").forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault();
      const was = root.querySelector("[data-tab].on");
      const key = CC.showSection(root, a.dataset.tab);
      // the section a tab click brings up rises in (not on the first render, nor the tab already shown)
      if (!was || was.dataset.tab !== key) CC.animateIn(root.querySelector(`[data-section="${key}"]`), "cc-rise");
      try { history.replaceState(null, "", key === "comic" ? location.pathname + location.search : `#${key}`); } catch (err) { /* file pages may refuse */ }
    }));
    CC.foldDigest(root);
    if (CC.enlarge) CC.enlarge.wire(root);
    // Play mode (play.js), where the page has it
    const play = root.querySelector("[data-play]");
    if (play && CC.play) {
      play.hidden = false;
      play.addEventListener("click", () => CC.play.open(data, root, play));
    }
    return ready.then(() => {
      fixPills(root);
      roomForPills(root);
      drawTails(root);
      edgeFades(root);
      const start = typeof location !== "undefined" ? location.hash.slice(1) : "";
      if (start === "remember" || start === "digest") CC.showSection(root, start);
      if (!CC._resizeHooked && typeof window !== "undefined") {
        CC._resizeHooked = true;
        window.addEventListener("resize", () => { drawTails(document); edgeFades(document); });
      }
      return out;
    });
  };

  // Standalone pages (saved comics and check mode) call this on load.
  CC.boot = function () {
    const root = document.getElementById("cc-root");
    const data = window.CC_DATA;
    if (!root || !data) return;
    const checking = window.CC_MODE === "check";
    if (checking) document.body.classList.add("check-mode");
    // whatever goes wrong, show it; in check mode always leave a report for check.py
    const fail = (e) => {
      const msg = "This JSON is not a case comic the page can draw: " + (e && e.message ? e.message : String(e));
      if (checking && CC.writeReport) {
        const res = CC.check ? CC.check(data) : { errors: [], warnings: [] };
        res.errors.push({ panel: 0, item: null, code: "render", msg });
        CC.writeReport(res, root);
      } else root.innerHTML = CC.errorBoxHTML(msg);
    };
    let pending;
    try { pending = CC.renderComic(data, root); } catch (e) { fail(e); return; }
    pending.then((out) => {
      if (window.CC_ONLY) {
        document.body.classList.add("only-panel");
        root.querySelectorAll(".panel").forEach((p) => { if (p.id !== "p" + window.CC_ONLY) p.style.display = "none"; });
        root.querySelectorAll("header.cover,section.remember,section.digest").forEach((el) => { el.style.display = "none"; });
      }
      if (checking && CC.runChecks) CC.runChecks(data, root, out);
    }).catch(fail);
  };
})(CC);

if (typeof module !== "undefined") module.exports = CC;
