/* Case Comics core: SVG helpers, the drawing registry, and placement math.
   Every drawing is registered with its size at scale 1, its anchor point, named
   points, color slots and options. draw() returns SVG in local units with the
   anchor at 0,0. */
var CC = (typeof window !== "undefined" ? window : globalThis).CC ||
  ((typeof window !== "undefined" ? window : globalThis).CC = {});

(function (CC) {
  CC.INK = "#1b1b1f";
  CC.FONT = "'Comic Neue','Comic Sans MS',sans-serif";
  CC.HEAD = "'Bangers','Impact',sans-serif";

  const r2 = (n) => Math.round(n * 100) / 100;
  CC.r2 = r2;

  // ------------------------------------------------------------ safety: anything from a JSON is checked before use
  // a finite number, or the fallback
  CC.num = (v, fb) => {
    const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
    return Number.isFinite(n) ? n : fb;
  };
  // a plain CSS colour (#hex, rgb()/hsl() with numbers, or a colour name), or the fallback
  // (a real colour is short, so anything over 40 characters is refused before any pattern runs;
  // the separator has one way to match, so even a long value can't slow the check down)
  const COLOR_RE = [/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i,
    /^(?:rgb|rgba|hsl|hsla)\(\s*-?[\d.]+%?(?:(?:\s*[,/]\s*|\s+)-?[\d.]+%?){2,3}\s*\)$/i, /^[a-z]{3,20}$/i];
  CC.safeColor = (v, fb) => (typeof v === "string" && v.length <= 40 && COLOR_RE.some((re) => re.test(v.trim())) ? v.trim() : fb);
  const n0 = (v, fb) => CC.num(v, fb);
  // a value the object holds itself; never one inherited from Object ("constructor", "__proto__")
  CC.own = (o, k) => (o !== null && typeof o === "object" && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined);
  // Caps on what a comic may ask for, so no upload can make a drawing loop for ever.
  // The checker reports anything past them; the renderer quietly holds to them.
  // `bytes` is a budget for the whole drawn page (a real comic uses about a tenth of it).
  CC.LIMITS = { optMax: 2000, list: 60, text: 300, holdsScale: 10, size: 20, coord: 4000, panels: 40, items: 200, cast: 60, bytes: 4000000, playSteps: 30, playMs: 15000 };
  CC.clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  // straight quote marks are drawn curly, so a page never mixes the two (the checker reads them alike).
  // A mark opens after a space, an opening bracket, a dash or another opening mark; bold's ** is looked past.
  function curly(s) {
    s = String(s == null ? "" : s);
    if (!/["']/.test(s)) return s;
    let out = "";
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch !== '"' && ch !== "'") { out += ch; continue; }
      let j = i - 1;
      while (j >= 0 && s[j] === "*") j--;
      const opens = j < 0 || /[\s(\[{\u2014\u2013\u201c\u2018]/.test(out[j]);
      out += ch === '"' ? (opens ? "\u201c" : "\u201d") : (opens ? "\u2018" : "\u2019");
    }
    return out;
  }
  CC.curly = curly;

  // ------------------------------------------------------------ SVG helpers
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

  // Rough text width, letter by letter (Comic Neue bold for body text, Bangers for headings).
  const wBody = (ch) => /[A-Z]/.test(ch) ? (/[MW]/.test(ch) ? 0.86 : ch === "I" ? 0.32 : 0.68)
    : /[a-z]/.test(ch) ? (/[mw]/.test(ch) ? 0.76 : /[ijl]/.test(ch) ? 0.26 : /[ft]/.test(ch) ? 0.38 : 0.52)
    : /[0-9]/.test(ch) ? 0.58 : ch === " " ? 0.28 : /[.,:;'!|]/.test(ch) ? 0.26 : 0.55;
  const wHead = (ch) => /[A-Z0-9]/.test(ch) ? (/[MW]/.test(ch) ? 0.58 : ch === "I" ? 0.22 : 0.46) : ch === " " ? 0.2 : /[a-z]/.test(ch) ? 0.42 : 0.3;
  function tw(s, size, font) {
    const f = font === "head" ? wHead : wBody;
    return Math.max(...String(s).split("\n").map((l) => [...l].reduce((a, ch) => a + f(ch), 0))) * size;
  }

  function txt(x, y, s, o = {}) {
    x = n0(x, 0); y = n0(y, 0);
    const size = n0(o.size, 13), lh = n0(o.lh, 1.2), rot = n0(o.rot, 0);
    const font = o.font === "head" ? CC.HEAD : CC.FONT;
    const weight = n0(o.weight, o.font === "head" ? 400 : 700);
    const anchor = ["start", "middle", "end"].includes(o.anchor) ? o.anchor : "middle";
    const extra = (o.italic ? ' font-style="italic"' : "") + (rot ? ` transform="rotate(${rot} ${x} ${y})"` : "");
    const lines = String(s).split("\n");
    // maxw: the room this text has on its drawing; the fit check measures it against that
    const maxw = o.maxw ? ` data-maxw="${r2(o.maxw)}"` : "";
    let out = `<text x="${r2(x)}" y="${r2(y)}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${CC.safeColor(o.fill, CC.INK)}" text-anchor="${anchor}"${extra}${maxw}>`;
    lines.forEach((line, i) => { out += `<tspan x="${r2(x)}" dy="${i === 0 ? 0 : r2(size * lh)}">${esc(curly(line))}</tspan>`; });
    return out + "</text>";
  }

  function rect(x, y, w, h, fill, o = {}) {
    const dash = o.dash ? ` stroke-dasharray="${o.dash}"` : "";
    return `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" rx="${o.rx || 0}" fill="${fill}" stroke="${o.stroke || CC.INK}" stroke-width="${o.sw ?? 2.5}"${dash}${o.extra || ""}/>`;
  }

  function circle(cx, cy, r, fill, o = {}) {
    return `<circle cx="${r2(cx)}" cy="${r2(cy)}" r="${r2(r)}" fill="${fill}" stroke="${o.stroke || CC.INK}" stroke-width="${o.sw ?? 2}"/>`;
  }

  function ellipse(cx, cy, rx, ry, fill, o = {}) {
    return `<ellipse cx="${r2(cx)}" cy="${r2(cy)}" rx="${r2(rx)}" ry="${r2(ry)}" fill="${fill}" stroke="${o.stroke || CC.INK}" stroke-width="${o.sw ?? 2}"/>`;
  }

  function path(d, o = {}) {
    const dash = o.dash ? ` stroke-dasharray="${o.dash}"` : "";
    return `<path d="${d}" fill="${o.fill || "none"}" stroke="${o.stroke || CC.INK}" stroke-width="${o.sw ?? 2.5}" stroke-linecap="${o.cap || "round"}" stroke-linejoin="${o.join || "round"}"${dash}/>`;
  }

  function poly(points, fill, o = {}) {
    const pts = points.map((p) => `${r2(p[0])},${r2(p[1])}`).join(" ");
    return `<polygon points="${pts}" fill="${fill}" stroke="${o.stroke || CC.INK}" stroke-width="${o.sw ?? 2.5}" stroke-linejoin="round"/>`;
  }

  function pill(x, y, s, o = {}) {
    x = n0(x, 0); y = n0(y, 0);
    const size = n0(o.size, 13), pad = n0(o.pad, 9);
    const w = tw(s, size) + pad * 2, h = size + 10;
    return rect(x - w / 2, y - h / 2, w, h, CC.safeColor(o.fill, CC.INK), { rx: h / 2, sw: 2 }) +
      txt(x, y + size * 0.36, s, { size, fill: CC.safeColor(o.fg, "#fff") });
  }

  function arrow(x1, y1, x2, y2, o = {}) {
    x1 = n0(x1, 0); y1 = n0(y1, 0); x2 = n0(x2, 0); y2 = n0(y2, 0);
    const color = CC.safeColor(o.color, CC.INK), width = n0(o.width, 3.5), bend = n0(o.bend, 0), head = n0(o.head, 12);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1;
    const L = Math.hypot(dx, dy) || 1;
    const cx = mx - (dy / L) * bend, cy = my + (dx / L) * bend;
    const tx = x2 - cx, ty = y2 - cy, tl = Math.hypot(tx, ty) || 1;
    const ux = tx / tl, uy = ty / tl, px = -uy, py = ux;
    const ex = x2 - ux * head * 0.7, ey = y2 - uy * head * 0.7;
    const h1 = [x2 - ux * head + px * head * 0.55, y2 - uy * head + py * head * 0.55];
    const h2 = [x2 - ux * head - px * head * 0.55, y2 - uy * head - py * head * 0.55];
    const dash = o.dash ? ' stroke-dasharray="8 6"' : "";
    return `<path d="M${r2(x1)},${r2(y1)} Q${r2(cx)},${r2(cy)} ${r2(ex)},${r2(ey)}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash}/>` +
      `<polygon points="${r2(x2)},${r2(y2)} ${r2(h1[0])},${r2(h1[1])} ${r2(h2[0])},${r2(h2[1])}" fill="${color}" stroke="${color}" stroke-width="1.5" stroke-linejoin="round"/>`;
  }

  function stamp(x, y, s, o = {}) {
    x = n0(x, 0); y = n0(y, 0);
    const color = CC.safeColor(o.color, "#c62828"), rot = n0(o.rot, -12), size = n0(o.size, 30);
    const w = tw(s, size, "head") + 28, h = size + 16;
    return `<g transform="rotate(${rot} ${x} ${y})">` +
      rect(x - w / 2, y - h / 2, w, h, "rgba(255,255,255,.88)", { rx: 6, sw: 4, stroke: color }) +
      rect(x - w / 2 + 5, y - h / 2 + 5, w - 10, h - 10, "none", { rx: 4, sw: 1.5, stroke: color }) +
      txt(x, y + size * 0.36, s, { size, fill: color, font: "head" }) + "</g>";
  }

  function burst(x, y, r, s, o = {}) {
    x = n0(x, 0); y = n0(y, 0); r = n0(r, 40);
    const n = n0(o.points, 11), size = n0(o.size, 26);
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const a = (Math.PI * i) / n - Math.PI / 2, rr = i % 2 === 0 ? r : r * 0.7;
      pts.push([x + rr * Math.cos(a), y + rr * Math.sin(a)]);
    }
    return poly(pts, CC.safeColor(o.fill, "#ffd23f")) + txt(x, y + size * 0.36, s, { size, font: "head", fill: CC.safeColor(o.fg, CC.INK) });
  }

  CC.svg = { esc, tw, txt, rect, circle, ellipse, path, poly, pill, arrow, stamp, burst };

  // ------------------------------------------------------------ registry
  const REG = Object.create(null);
  CC.register = function (name, def) {
    REG[name] = Object.assign({ options: {}, defaults: {}, colors: {}, points: {} }, def, { name });
    return REG[name];
  };
  CC.get = (name) => CC.own(REG, name);
  CC.names = () => Object.keys(REG);

  // A drawing only ever sees options it declares, in the shape it declares;
  // anything else falls back to the default (the checker reports it).
  const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
  const LIM = CC.LIMITS;
  CC.resolveOpts = function (def, opts) {
    const out = Object.assign({}, def.defaults);
    if (!isObj(opts)) return out;
    for (const [k, v] of Object.entries(opts)) {
      const spec = CC.own(def.options, k), dflt = CC.own(def.defaults, k);
      if (Array.isArray(spec)) {
        if (Array.isArray(v)) out[k] = [...new Set(v.filter((x) => spec.includes(x)))].slice(0, LIM.list);
        else if (spec.includes(v)) out[k] = v;
      } else if (spec === "number") out[k] = CC.clamp(CC.num(v, dflt), 0, LIM.optMax);
      else if (spec === "text") out[k] = v === null || v === undefined ? dflt : String(v).slice(0, LIM.text);
      else if (spec === "list") out[k] = Array.isArray(v) ? v.slice(0, LIM.list) : dflt;
      else if (k === "holds") out[k] = typeof v === "string" ? v : "none";
      else if (k === "holds_text") out[k] = String(v).slice(0, LIM.text);
      else if (k === "holds_scale") out[k] = CC.clamp(CC.num(v, 1), 0, LIM.holdsScale);
      else if (k === "holds_colors") out[k] = isObj(v) ? v : {};
    }
    return out;
  };
  CC.resolveColors = function (def, colors) {
    const out = Object.assign({}, def.colors);
    if (isObj(colors)) for (const [k, v] of Object.entries(colors)) if (CC.own(def.colors, k) !== undefined) out[k] = CC.safeColor(v, def.colors[k]);
    return out;
  };

  CC.catalog = function () {
    return Object.values(REG)
      .filter((d) => !d.hidden)
      .map((d) => ({
        name: d.name, category: d.category, label: d.label, size: d.size, anchor: d.anchor,
        points: d.points, colors: d.colors, options: d.options, defaults: d.defaults, notes: d.notes || "",
      }));
  };

  // ------------------------------------------------------------ placement
  function transformPoint(px, py, item) {
    const s = item.size ?? 1, sx = item.flip ? -s : s;
    const a = ((item.rotation || 0) * Math.PI) / 180;
    const lx = px * sx, ly = py * s;
    return [r2(item.x + lx * Math.cos(a) - ly * Math.sin(a)), r2(item.y + lx * Math.sin(a) + ly * Math.cos(a))];
  }
  CC.transformPoint = transformPoint;

  // Text inside a flipped drawing would read backwards: mirror each text
  // element back around its own x so it stays readable.
  CC.unflipText = function (svg) {
    const swap = { start: "end", end: "start" };
    return svg
      .replace(/<text x="(-?[\d.]+)"/g, (m, x) => `<text transform="scale(-1,1)" x="${r2(-x)}"`)
      .replace(/<tspan x="(-?[\d.]+)"/g, (m, x) => `<tspan x="${r2(-x)}"`)
      .replace(/text-anchor="(start|end)"/g, (m, a) => `text-anchor="${swap[a]}"`);
  };

  CC.place = function (raw, def, opts, colors) {
    const at = (v) => CC.clamp(n0(v, 0), -LIM.coord, LIM.coord);
    const item = { x: at(raw.x), y: at(raw.y), size: CC.clamp(n0(raw.size, 1), 0, LIM.size), flip: !!raw.flip,
      rotation: CC.clamp(n0(raw.rotation, 0), -360, 360), opts: raw.opts, colors: raw.colors };
    const s = item.size, sx = item.flip ? -s : s, rot = item.rotation;
    const o = opts || CC.resolveOpts(def, item.opts);
    const c = colors || CC.resolveColors(def, item.colors);
    const size = typeof def.sizeFor === "function" ? def.sizeFor(o) : def.size;
    const anchor = typeof def.anchorFor === "function" ? def.anchorFor(o) : def.anchor;
    const pts = typeof def.pointsFor === "function" ? def.pointsFor(o) : def.points;
    let inner = def.draw(o, c);
    if (item.flip) inner = CC.unflipText(inner);
    const svg = `<g transform="translate(${r2(item.x)},${r2(item.y)})${rot ? ` rotate(${rot})` : ""} scale(${r2(sx)},${r2(s)})">${inner}</g>`;
    const corners = [[-anchor[0], -anchor[1]], [size[0] - anchor[0], -anchor[1]],
                     [-anchor[0], size[1] - anchor[1]], [size[0] - anchor[0], size[1] - anchor[1]]]
      .map(([px, py]) => transformPoint(px, py, item));
    const xs = corners.map((p) => p[0]), ys = corners.map((p) => p[1]);
    const box = { x: r2(Math.min(...xs)), y: r2(Math.min(...ys)), w: r2(Math.max(...xs) - Math.min(...xs)), h: r2(Math.max(...ys) - Math.min(...ys)) };
    const points = {};
    for (const [k, [px, py]] of Object.entries(pts || {})) points[k] = transformPoint(px, py, item);
    return { svg, box, points };
  };
})(CC);

if (typeof module !== "undefined") module.exports = CC;
