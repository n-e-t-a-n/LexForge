/* Play mode, the player: a comic one panel per page over the page, with Back / Next, the arrow
   keys, a swipe, Esc and the browser's Back. Each page is a copy of the panel the comic already
   drew, so a finished page is the panel itself; while a page plays, the engine below moves that
   copy from where each thing starts to where the panel has it. The moves and timelines are in
   moves.js. Loads harmlessly in Node (the tests load every script); it touches the page only when opened. */
var CC = (typeof window !== "undefined" ? window : globalThis).CC ||
  ((typeof window !== "undefined" ? window : globalThis).CC = {});

(function (CC) {
  let P = null;  // the open player

  const SWIPE = 50;   // px a finger must travel to turn a page
  const LEAD = 400;   // ms: the caption fades in first, then the stage plays
  const FADE = 300;   // ms: the caption's fade, and the court quote's and note's after the stage
  const SPEED = 1.35;  // pages play quicker than their written times (1.35x)
  // a wide panel on a phone: its frame glides to each bubble, card, stamp or burst, starting AHEAD ms
  // before it appears and taking GLIDE ms
  const AHEAD = 300, GLIDE = 500;
  // the height of the row of arrows under a wide panel's frame (comic.css .swipe-row)
  const SIDE_ROW = 34;
  const SVGNS = "http://www.w3.org/2000/svg";

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);  // in and out; ease(0.5) = 0.5
  const backOut = (p) => 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2);
  const r2 = (v) => Math.round(v * 100) / 100;
  const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const BOUNCE = "cubic-bezier(.34,1.4,.64,1)";  // the comics' little overshoot

  // Play zooms out of its button, and back into it on close: the point the zoom grows from. The
  // window's centre when the button is missing, has no size, or is off screen.
  function zoomOrigin(opener) {
    const r = opener && opener.isConnected && typeof opener.getBoundingClientRect === "function" ? opener.getBoundingClientRect() : null;
    const seen = r && r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < window.innerHeight && r.left < window.innerWidth;
    const [x, y] = seen ? [r.left + r.width / 2, r.top + r.height / 2] : [window.innerWidth / 2, window.innerHeight / 2];
    return `${r2(x)}px ${r2(y)}px`;
  }

  // ------------------------------------------------------------ the player
  function open(data, root, opener) {
    if (P || typeof document === "undefined" || !root) return;
    const pages = [...root.querySelectorAll("figure.panel")].map((fig, index) => ({ kind: "panel", fig, index }));
    const remember = root.querySelector("#remember ol");
    if (remember) pages.push({ kind: "remember", ol: remember });
    if (!pages.length) return;
    document.querySelectorAll(".cc-player.pl-leaving").forEach((n) => n.remove());  // one still shrinking away
    const origin = zoomOrigin(opener);  // measured before the page loses its scrollbar
    const title = data && data.case && typeof data.case.short_title === "string" ? data.case.short_title : "the comic";
    const el = document.createElement("div");
    el.className = "cc-player";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", "Playing " + title);
    // Close and Full screen: an icon and a word (phones show only the icon; the name stays for screen readers)
    el.innerHTML = '<div class="pl-top"><button type="button" class="pl-close" aria-label="Close" title="Close"><span class="ico" aria-hidden="true">✕</span><span class="lbl">Close</span></button>' +
      '<span class="pl-count"></span>' +
      '<button type="button" class="pl-full" aria-label="Full screen" title="Full screen" hidden>' +
      '<svg class="ico ico-in" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>' +
      '<svg class="ico ico-out" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>' +
      '<span class="lbl">Full screen</span></button></div>' +
      '<div class="pl-page"></div>' +
      '<div class="pl-bottom"><button type="button" class="pl-back">‹ Back</button><button type="button" class="pl-next">Next ›</button></div>' +
      '<div class="sr-only pl-say" aria-live="polite"></div>';
    document.body.appendChild(el);
    document.documentElement.classList.add("cc-playing");
    P = { data, root, opener, el, pages, page: 0, pushed: false, swipe: null, cur: null, playing: false, paused: false, t: 0, raf: 0 };
    const q = (s) => el.querySelector(s);
    q(".pl-close").addEventListener("click", close);
    q(".pl-back").addEventListener("click", back);
    q(".pl-next").addEventListener("click", next);
    // full screen hides the browser's own bars; iPhones don't allow it for web pages, so no button there
    if (document.fullscreenEnabled || document.webkitFullscreenEnabled) {
      q(".pl-full").hidden = false;
      q(".pl-full").addEventListener("click", toggleFull);
    }
    P.onFull = syncFull;
    document.addEventListener("fullscreenchange", syncFull);
    document.addEventListener("webkitfullscreenchange", syncFull);
    P.onKey = onKey; P.onPop = onPop; P.onResize = onResize;
    document.addEventListener("keydown", onKey);
    window.addEventListener("popstate", onPop);
    window.addEventListener("resize", onResize);
    el.addEventListener("pointerdown", (e) => { if (P && (e.pointerType === "touch" || e.pointerType === "pen")) P.swipe = [e.clientX, e.clientY]; });
    el.addEventListener("pointerup", onSwipeEnd);
    el.addEventListener("pointercancel", () => { if (P) P.swipe = null; });
    // the browser's (or phone's) Back closes the player and leaves the reader on the comic
    try { history.pushState({ ccPlay: true }, "", location.pathname + location.search + "#play"); P.pushed = true; } catch (e) { /* file pages may refuse */ }
    show(0, true);
    q(".pl-next").focus();
    // it zooms up out of the button with a little overshoot; nothing waits for it
    if (!reduced() && typeof el.animate === "function") {
      el.animate([{ transform: "scale(.15)", opacity: 0, transformOrigin: origin }, { transform: "none", opacity: 1, transformOrigin: origin }],
        { duration: 300, easing: BOUNCE });
    }
  }

  // page i, fresh from the comic: finished, or (play) starting its animation.
  // same: the page that is already showing finishes in place (the reader stays where they
  // scrolled, and screen readers aren't told the page again)
  function show(i, play, same) {
    stop();
    const page = P.pages[i], box = P.el.querySelector(".pl-page");
    const scrolled = same ? box.scrollTop : 0;
    const oldText = same && box.querySelector(".pl-side-text"), textScrolled = oldText ? oldText.scrollTop : 0;
    const oldFrame = same && box.querySelector(".stage-scroll"), frameScrolled = oldFrame ? oldFrame.scrollLeft : null;
    const dir = same ? 0 : Math.sign(i - P.page);  // a page turn: +1 Next, -1 Back
    P.page = i;
    P.cur = null;
    P.t = 0;
    const top = P.el.querySelector(".pl-top"), bottom = P.el.querySelector(".pl-bottom");
    if (top.parentNode !== P.el) P.el.insertBefore(top, P.el.firstChild);
    if (bottom.parentNode !== P.el) P.el.insertBefore(bottom, box.nextSibling);
    box.innerHTML = "";
    P.side = sideways();
    P.el.classList.toggle("pl-side", P.side);
    if (page.kind === "panel") {
      const fig = page.fig.cloneNode(true);
      fig.removeAttribute("id");
      // sideways, the words (caption, the Court's words, the note) go in a column beside the panel
      if (P.side) {
        const text = document.createElement("div");
        text.className = "pl-side-text";
        fig.querySelectorAll(":scope > .cap, :scope > .panel-error, :scope > blockquote.court, :scope > .note").forEach((n) => text.appendChild(n));
        // before the stage, or before the frame a wide panel's stage sits in
        fig.insertBefore(text, fig.querySelector(":scope > .stage-scroll, :scope > .stage"));
        // the controls join the words, so the panel gets the whole height of the screen
        text.insertBefore(top, text.firstChild);
        text.appendChild(bottom);
      }
      box.appendChild(fig);
    } else {
      const sec = document.createElement("section");
      sec.className = "pl-remember";
      sec.innerHTML = "<h2>Remember this</h2>";
      sec.appendChild(page.ol.cloneNode(true));
      box.appendChild(sec);
    }
    const n = P.pages.length;
    // panels are counted as pages; the last page is named (it is not a panel)
    const panels = P.pages.filter((p) => p.kind === "panel").length;
    P.el.querySelector(".pl-count").textContent = page.kind === "panel" ? `Page ${i + 1} of ${panels}` : "Remember this";
    P.el.querySelector(".pl-back").disabled = i === 0;
    P.el.querySelector(".pl-next").disabled = i === n - 1;
    layout();
    // a wide panel's frame (upright phone): a finished page stays where its play ended; a fresh one opens on
    // its stamp or burst, as in the reading view
    const frameEl = box.querySelector(".stage-scroll");
    if (frameEl && frameScrolled !== null) { frameEl._placed = true; frameEl.scrollLeft = frameScrolled; }
    if (CC.edgeFades) {
      // the row of arrows under a wide panel takes a little height: when it first appears, fit the page again
      const row = () => !!box.querySelector(".swipe-row:not([hidden])");
      const had = row();
      CC.edgeFades(box);
      if (!had && row()) { layout(); CC.edgeFades(box); }
    }
    box.scrollTop = scrolled;
    const newText = box.querySelector(".pl-side-text");
    if (newText && textScrolled) newText.scrollTop = textScrolled;
    if (!same) say();
    // a turned page slides in from its side and settles; the stage's own animation runs inside it
    const content = box.firstElementChild;
    if (dir && !reduced() && content && typeof content.animate === "function") {
      content.animate([{ transform: `translateX(${dir * 40}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, easing: BOUNCE });
    }
    if (play && page.kind === "panel" && !reduced()) begin(page);
  }

  // a phone turned sideways (or any wide, short window): too little height to stack the caption over the panel
  const sideways = () => window.innerWidth >= 1.3 * window.innerHeight && window.innerHeight <= 560;

  // the stage as big as the window allows, keeping its shape; the words around it may scroll
  function layout() {
    if (P.cur) P.cur.room = null;  // the frame is measured again
    const box = P.el.querySelector(".pl-page"), fig = box.querySelector("figure.panel");
    if (fig) {
      const stage = fig.querySelector(".stage");
      const W = +stage.dataset.w || 400, H = +stage.dataset.h || 280;
      const cs = getComputedStyle(box);
      const roomW = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 6;
      const turn = box.querySelector(".pl-turn");
      const turnH = turn && getComputedStyle(turn).display !== "none" ? turn.offsetHeight + 10 : 0;
      const roomH = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 6 - turnH;
      const text = fig.querySelector(".pl-side-text");
      if (text) {
        // sideways: the panel takes the full height; its words take a column beside it and scroll there
        const textW = Math.max(170, Math.min(300, Math.round(roomW * 0.3)));
        const avail = roomW - textW - 3;
        // a wide panel shown whole would be a thin strip, so it is drawn as tall as the screen allows (less the
        // row of arrows under it, SIDE_ROW) and pans sideways in its frame, as on an upright phone
        const frame = fig.querySelector(":scope > .stage-scroll");
        const tall = ((roomH - SIDE_ROW) * W) / H;
        const pan = !!frame && tall > avail * 1.05;
        fig.classList.toggle("pl-pan", pan);
        const w = pan ? tall : Math.max(80, Math.min(avail, (roomH * W) / H));
        const shown = pan ? avail : w;
        stage.style.width = Math.floor(w) + "px";
        if (frame) frame.style.width = pan ? Math.floor(shown) + "px" : "";
        text.style.width = textW + "px";
        text.style.height = Math.floor(roomH) + "px";  // the column (with the controls) runs the whole height
        fig.style.width = Math.floor(shown) + textW + 6 + "px";  // and the figure's own two 3px lines
        CC.drawTails(P.el);
        return;
      }
      let w = roomW;
      // twice: the caption wraps differently once the width changes
      for (let k = 0; k < 2; k++) {
        fig.style.width = Math.floor(w) + "px";
        const around = fig.offsetHeight - stage.offsetHeight;
        const fitH = ((roomH - around) * W) / H;
        const floor = Math.min(roomW, (0.4 * window.innerHeight * W) / H);
        w = Math.max(Math.min(roomW, fitH), floor);
      }
      fig.style.width = Math.floor(w) + "px";
    }
    CC.drawTails(P.el);
  }

  // screen readers hear the page's words once it has arrived
  function say() {
    const box = P.el.querySelector(".pl-page");
    const parts = [...box.querySelectorAll(".cap, .bub, blockquote.court, .note, .pl-remember h2, .pl-remember li")].map((n) => n.textContent.trim()).filter(Boolean);
    P.el.querySelector(".pl-say").textContent = parts.join(" ");
  }

  // Next finishes a playing page; once it is finished, Next turns the page (and the new page plays)
  function next() {
    if (!P) return;
    if (P.playing) finish();
    else if (P.page < P.pages.length - 1) show(P.page + 1, true);
  }
  // Back shows the page before, already finished
  function back() { if (P && P.page > 0) show(P.page - 1, false); }

  function close() {
    if (!P || P.closing) return;  // a second Esc while the Back is on its way would go back a page
    stop();
    if (P.pushed && location.hash === "#play") {
      P.closing = true;
      history.back();  // popstate closes it
      const was = P;
      setTimeout(() => { if (P === was) teardown(); }, 500);
    } else teardown();
  }

  function teardown() {
    if (!P) return;
    stop();
    const { el, opener } = P;
    const origin = zoomOrigin(opener);
    exitFull();
    document.removeEventListener("fullscreenchange", P.onFull);
    document.removeEventListener("webkitfullscreenchange", P.onFull);
    document.removeEventListener("keydown", P.onKey);
    window.removeEventListener("popstate", P.onPop);
    window.removeEventListener("resize", P.onResize);
    document.documentElement.classList.remove("cc-playing");
    P = null;
    // closed at once; the player itself shrinks back into the button (deaf to clicks), then goes
    if (reduced() || typeof el.animate !== "function") el.remove();
    else {
      el.classList.add("pl-leaving");
      el.setAttribute("aria-hidden", "true");
      el.inert = true;
      const gone = () => el.remove();
      // closed mid-zoom: it shrinks from wherever the zoom had got to
      const cs = getComputedStyle(el), from = { transform: cs.transform, opacity: cs.opacity, transformOrigin: origin };
      el.getAnimations().forEach((a) => a.cancel());
      el.animate([from, { transform: "scale(.15)", opacity: 0, transformOrigin: origin }],
        { duration: 200, easing: "ease-in", fill: "forwards" }).finished.then(gone, gone);
      setTimeout(gone, 400);  // in case the animation never runs (a background tab)
    }
    if (opener && typeof opener.focus === "function") opener.focus();
  }

  // ------------------------------------------------------------ full screen (the player fills the screen)
  const fsEl = () => (typeof document !== "undefined" && (document.fullscreenElement || document.webkitFullscreenElement)) || null;
  function toggleFull() {
    if (!P) return;
    if (fsEl()) { exitFull(); return; }
    const el = P.el, req = el.requestFullscreen || el.webkitRequestFullscreen;
    const got = req ? req.call(el) : null;
    if (got && typeof got.catch === "function") got.catch(() => {});
  }
  function exitFull() {
    const leave = document.exitFullscreen || document.webkitExitFullscreen;
    if (!fsEl() || !leave) return;
    const got = leave.call(document);
    if (got && typeof got.catch === "function") got.catch(() => {});
  }
  function syncFull() {
    const b = P && P.el.querySelector(".pl-full");
    if (!b) return;
    const on = !!fsEl(), name = on ? "Exit full screen" : "Full screen";
    b.classList.toggle("on", on);
    b.setAttribute("aria-label", name);
    b.title = name;
    b.querySelector(".lbl").textContent = name;
  }

  function onPop() { if (P && location.hash !== "#play") teardown(); }
  // a resize redraws the tails, so a page mid-play draws its moment again
  function onResize() {
    if (!P) return;
    // turned between upright and sideways: rebuild the page in the other layout (it shows finished)
    if (sideways() !== P.side) { show(P.page, false, true); return; }
    layout();
    if (CC.edgeFades) CC.edgeFades(P.el);
    if (P.cur && P.playing) frame(P.t);
  }

  function onKey(e) {
    if (!P) return;
    if (e.key === "ArrowRight") { e.preventDefault(); next(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); back(); }
    else if (e.key === "Escape") { e.preventDefault(); if (fsEl()) exitFull(); else close(); }
    else if (e.key === "Tab") {
      // focus stays inside the player
      const stops = [...P.el.querySelectorAll("button:not([disabled])")];
      if (!stops.length) return;
      const at = stops.indexOf(document.activeElement);
      const to = e.shiftKey ? (at <= 0 ? stops.length - 1 : at - 1) : (at === -1 || at === stops.length - 1 ? 0 : at + 1);
      e.preventDefault();
      stops[to].focus();
    }
  }

  function onSwipeEnd(e) {
    if (!P || !P.swipe) return;
    const dx = e.clientX - P.swipe[0], dy = e.clientY - P.swipe[1];
    P.swipe = null;
    if (Math.abs(dx) < SWIPE || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) next(); else back();
  }

  // ------------------------------------------------------------ the engine
  function begin(page) {
    const fig = P.el.querySelector(".pl-page figure.panel");
    const panels = Array.isArray(P.data.panels) ? P.data.panels : [];
    const panel = panels[page.index];
    const scene = fig && fig.querySelector("svg.scene");
    if (!scene || !panel || !Array.isArray(panel.items)) return;
    const tl = CC.playTimeline(P.data, page.index);
    const steps = tl.steps.map((s) => Object.assign({}, s, { start: s.start + LEAD }));
    const stageEnd = steps.reduce((m, s) => Math.max(m, s.start + s.dur), LEAD);
    const extras = [...fig.querySelectorAll("blockquote.court, .note")];
    const total = Math.min(stageEnd, LEAD + CC.LIMITS.playMs) + (extras.length ? FADE : 0);
    const items = panel.items.slice(0, CC.LIMITS.items);
    const castAssets = new Map((Array.isArray(P.data.cast) ? P.data.cast : []).filter((c) => c && typeof c === "object").map((c) => [c.id, c.asset]));
    const vb = (scene.getAttribute("viewBox") || "0 0 400 280").split(/\s+/).map(Number);
    // each item's pieces on the page: its drawing (g), or its bubble and tail
    const els = {};
    items.forEach((item, i) => {
      const g = scene.querySelector(`[data-i="${i}"]`), bub = fig.querySelector(`.bub[data-i="${i}"]`);
      if (!g && !bub) return;
      const e = { g, bub };
      if (g) {
        e.inner = g.innerHTML;
        let b = g.dataset.box ? g.dataset.box.split(",").map(Number) : null;
        if (!b) { try { const bb = g.getBBox(); b = [bb.x, bb.y, bb.width, bb.height]; } catch (err) { b = [0, 0, 0, 0]; } }
        e.box = b;
        // drawings turn and squash about their feet; labels about their middle
        e.pivot = g.classList.contains("cc-item") ? [b[0] + b[2] / 2, b[1] + b[3]] : [b[0] + b[2] / 2, b[1] + b[3] / 2];
        e.side = b[0] + b[2] / 2 < vb[2] / 2 ? -1 : 1;
        if (CC.playItemSort(item, castAssets) === "person") {
          e.person = true;
          const own = CC.itemOpts(P.data, item) || {};
          e.own = { pose: own.pose, face: own.face, flip: !!item.flip };
        }
        if (item.kind === "arrow") {
          e.path = g.querySelector("path");
          e.head = g.querySelector("polygon");
          try { e.len = e.path ? e.path.getTotalLength() : 0; } catch (err) { e.len = 0; }
        }
        // the answer (a YES/NO burst or a stamp) lands with a shockwave ring behind it
        if (item.kind === "burst" || item.kind === "stamp") {
          e.answer = true;
          e.ring = document.createElementNS(SVGNS, "circle");
          e.ring.setAttribute("class", "pl-flash");
          e.ring.setAttribute("cx", r2(e.pivot[0]));
          e.ring.setAttribute("cy", r2(e.pivot[1]));
          e.ring.setAttribute("fill", "none");
          e.ring.setAttribute("stroke", "#f0922b");
          e.ring.style.opacity = "0";
          e.ringR = Math.max(b[2], b[3]) / 2 || 30;
          g.insertAdjacentElement("beforebegin", e.ring);
        }
      }
      els[i] = e;
    });
    // the tails svg is kept; its contents are redrawn on every resize, so each tail is looked up as it is drawn
    // a page with a camera move keeps its drawing as a layer of its own, to be moved and scaled as it is (CSS)
    fig.classList.toggle("pl-cam", steps.some((s) => s.move === "focus"));
    P.cur = { tl, steps, total, stageEnd, items, els, scene, vb, stage: fig.querySelector(".stage"), tails: fig.querySelector("svg.tails"), cap: fig.querySelector(".cap"), extras };
    // a wide panel in a frame (upright phone): the frame follows the words and the answer as they appear
    const frameEl = fig.querySelector(".stage-scroll");
    if (frameEl && frameEl.scrollWidth > frameEl.clientWidth + 1) {
      const looks = [];
      for (const s of steps) {
        if (s.target === null) continue;
        const item = items[s.target], e = els[s.target];
        if (!item || !e) continue;
        const said = s.move === "appear" && ["bubble", "card", "stamp", "burst"].includes(item.kind);
        if (!said && s.move !== "focus") continue;
        const x = item.kind === "bubble" || item.kind === "card" ? (Number(item.x) || 0) + (Number(item.w) || 120) / 2
          : e.box ? e.box[0] + e.box[2] / 2 : NaN;
        if (Number.isFinite(x)) looks.push({ at: s.start - AHEAD, x });
      }
      looks.sort((a, b) => a.at - b.at);
      if (looks.length) { P.cur.frame = frameEl; P.cur.looks = looks; frameEl.scrollLeft = 0; }
    }
    P.el.classList.add("pl-auto");
    P.playing = true;
    P.paused = false;
    P.t0 = performance.now();
    frame(0);
    P.raf = requestAnimationFrame(tick);
  }

  function tick(now) {
    if (!P || !P.playing || P.paused || !P.cur) return;
    const t = (now - P.t0) * SPEED;
    if (t >= P.cur.total) { finish(); return; }
    P.t = t;
    frame(t);
    P.raf = requestAnimationFrame(tick);
  }

  function stop() {
    if (!P) return;
    if (P.raf) cancelAnimationFrame(P.raf);
    P.raf = 0;
    P.playing = false;
    P.paused = false;
    P.el.classList.remove("pl-auto");
    // the glide moved the picture inside its frame; from here on the frame is scrolled to that place instead
    const c = P.cur;
    if (c && c.frame) { css(c.stage, "transform", ""); c.frame.scrollLeft = c.at || 0; }
  }

  // the finished page: a fresh copy of the panel
  function finish() { if (P) show(P.page, false, true); }

  // What each move does at progress p (0..1, e = eased) to its item's state x.
  // A state: { hidden, op, dx, dy, s, sy, rot, pose, face, flip, arms, ghost, gop, draw, walk }.
  const cyc = (p, n) => { const q = p * (n || 1); return q - Math.floor(q) || (p >= 1 ? 0 : q); };
  const FX = {
    appear(x, step, p, e, t, c, el) {
      x.hidden = false;
      if (el.answer && (step.set.style === "pop" || step.set.style === "slam")) { drama(x, step, p, t, c); return; }
      switch (step.set.style) {
        case "pop": x.op = clamp01(p * 2); x.s *= p < 1 ? 0.6 + 0.4 * backOut(p) : 1; break;
        case "slide": x.op = e; x.dx += (el.side || -1) * 40 * (1 - e); break;
        case "slam":
          x.op = 1;
          if (p < 0.6) x.s *= 1.8 - 0.8 * ease(p / 0.6);
          else if (p < 1) x.dx += 3 * Math.sin(((p - 0.6) / 0.4) * Math.PI * 4) * (1 - p);
          break;
        case "draw": x.op = 1; x.draw = p; break;
        default: x.op = e;
      }
    },
    enter(x, step, p, e, t, c, el, st) { move(x, step, e, st, c); },
    walk(x, step, p, e, t, c, el, st) {
      move(x, step, e, st, c);
      if (p < 1) x.walk = Math.floor((t - step.start) / 250) % 2 === 0;
    },
    pose(x, step, p, e, t, c, el) {
      if (!el.person) return;
      const from = step.set.from, to = el.own.pose;
      x.pose = to;
      if (p >= 1) return;
      if (CC.personPose.sameBody(from, to)) x.arms = CC.personPose.lerp(CC.personPose.arms(from), CC.personPose.arms(to), e);
      else { x.ghost = Object.assign(x.ghost || {}, { pose: from }); x.gop = Math.max(x.gop, 1 - e); }
    },
    face(x, step, p, e, t, c, el) {
      if (!el.person) return;
      x.face = el.own.face;
      if (p < 1) { x.ghost = Object.assign(x.ghost || {}, { face: step.set.from }); x.gop = Math.max(x.gop, 1 - e); }
    },
    nod(x, step, p) { x.sy *= 1 - 0.04 * Math.sin(Math.PI * cyc(p, step.set.times)); },
    talk(x, step, p) { x.sy *= 1 + 0.04 * Math.sin(Math.PI * cyc(p, step.set.times)); },
    shake(x, step, p) { x.rot += 4 * Math.sin(2 * Math.PI * cyc(p, step.set.times)); },
    jump(x, step, p) { x.dy -= 20 * Math.sin(Math.PI * cyc(p, step.set.times)); },
    tremble(x, step, p, e, t) { if (p < 1) x.dx += 2 * Math.sin((2 * Math.PI * 12 * (t - step.start)) / 1000); },
    look(x, step, p, e, t, c, el) { if (el.person && p > 0.2 && p < 0.8) x.flip = !el.own.flip; },
    focus(x, step, p, e, t, c, el) {
      const since = t - step.start, ramp = Math.min(600, step.dur / 2);
      const z = p >= 1 ? 0 : since < ramp ? ease(since / ramp) : since > step.dur - ramp ? ease((step.dur - since) / ramp) : 1;
      if (z > c.cam.z) c.cam = { z, box: el.box, zoom: step.set.zoom || 1.8 };
    },
    wait() {},
  };
  // The answer lands hard: a stamp crashes down from three times its size with a spin and squashes on impact;
  // a burst blows up past full size and wobbles as it settles. On impact the whole panel shakes and a
  // shockwave ring bursts out behind it. At p = 1 it is the panel's own picture again.
  function drama(x, step, p, t, c) {
    const slam = step.set.style === "slam", hit = slam ? 0.4 : 0.45;
    if (p >= 1) return;
    if (p < hit) {
      const a = p / hit;
      x.op = Math.min(1, p / 0.08);
      if (slam) { x.s *= 3.2 - 2.2 * a * a; x.rot += -15 * (1 - a); }
      else { x.s *= 0.1 + 1.5 * (1 - Math.pow(1 - a, 3)); x.rot += -20 * (1 - a); }
      return;
    }
    const q = (p - hit) / (1 - hit);
    x.op = 1;
    if (slam) x.s *= 1 - 0.1 * Math.exp(-6 * q) * Math.cos(q * 2 * Math.PI);
    else {
      x.s *= 1 + 0.6 * Math.exp(-5 * q) * Math.cos(q * 3 * Math.PI);
      x.rot += 12 * Math.exp(-4 * q) * Math.sin(q * 4 * Math.PI);
    }
    const amp = (slam ? 9 : 5) * Math.max(0, 1 - q / 0.5);
    if (amp > 0) {
      const k = (t - step.start) / 18;
      c.shake.x += amp * Math.sin(k * 2.1);
      c.shake.y += amp * Math.cos(k * 2.9);
    }
    if (q < 0.6) x.flash = q / 0.6;
  }

  // a drawing coming in from where it starts; the labels tied to it come along
  function move(x, step, e, st, c) {
    const init = c.tl.initial[step.target] || {};
    x.dx += (init.dx || 0) * (1 - e) - (init.dx || 0);
    x.dy += (init.dy || 0) * (1 - e) - (init.dy || 0);
    for (const l of step.tied || []) {
      if (!st[l]) continue;
      const li = c.tl.initial[l] || {};
      st[l].dx += (li.dx || 0) * (1 - e) - (li.dx || 0);
      st[l].dy += (li.dy || 0) * (1 - e) - (li.dy || 0);
    }
  }

  // draws the page at time t (ms since the page started)
  function frame(t) {
    const c = P.cur;
    if (!c) return;
    const st = {};
    for (const i of Object.keys(c.els)) {
      const init = c.tl.initial[i] || {};
      st[i] = { hidden: !!init.hidden, op: 1, dx: init.dx || 0, dy: init.dy || 0, s: 1, sy: 1, rot: 0,
        pose: init.pose, face: init.face, flip: undefined, arms: null, ghost: null, gop: 0, draw: null, walk: false, flash: null };
    }
    c.cam = { z: 0 };
    c.shake = { x: 0, y: 0 };
    for (const step of c.steps) {
      if (t < step.start) continue;
      const fx = FX[step.move];
      const x = step.target === null ? null : st[step.target];
      if (!fx || (step.target !== null && !x)) continue;
      const p = clamp01((t - step.start) / step.dur);
      fx(x, step, p, ease(p), t, c, step.target === null ? {} : c.els[step.target], st);
    }
    write(st, t);
  }

  // What was last written to each element. A frame writes only what changed: writing a value again is not
  // free (the same view box makes the browser lay out, repaint and redraw the whole drawing, every frame).
  const wrote = new WeakMap();
  function changed(el, key, v) {
    let m = wrote.get(el);
    if (!m) wrote.set(el, (m = {}));
    if (m[key] === v) return false;
    m[key] = v;
    return true;
  }
  const attr = (el, name, v) => { if (changed(el, "@" + name, v)) { if (v === null) el.removeAttribute(name); else el.setAttribute(name, v); } };
  const css = (el, prop, v) => { if (changed(el, prop, v)) el.style[prop] = v; };

  function write(st, t) {
    const c = P.cur;
    const text = 1 - c.cam.z;  // bubbles fade out while the camera is in close
    for (const [i, x] of Object.entries(st)) {
      const el = c.els[i];
      if (el.g) {
        if (el.person) drawPerson(el, c.items[i], x);
        const tf = transformOf(x, el);
        attr(el.g, "transform", tf || null);
        css(el.g, "opacity", x.hidden ? "0" : x.op < 1 ? String(r2(x.op)) : "");
        if (el.ghostG) attr(el.ghostG, "transform", tf || null);
        if (el.path) {
          if (x.draw !== null && x.draw < 1 && el.len) {
            css(el.path, "strokeDasharray", String(el.len));
            css(el.path, "strokeDashoffset", String(r2(el.len * (1 - x.draw))));
            if (el.head) css(el.head, "opacity", String(r2(clamp01((x.draw - 0.8) / 0.2))));
          } else {
            css(el.path, "strokeDasharray", ""); css(el.path, "strokeDashoffset", "");
            if (el.head) css(el.head, "opacity", "");
          }
        }
        if (el.ring) {
          // the shockwave: grows out from the answer and fades
          const k = x.flash;
          if (k === null || x.hidden) css(el.ring, "opacity", "0");
          else {
            attr(el.ring, "r", r2(el.ringR * (0.7 + 1.3 * k)));
            attr(el.ring, "stroke-width", r2(14 * (1 - k) + 3));
            css(el.ring, "opacity", String(r2(1 - k)));
          }
        }
      }
      if (el.bub) {
        const o = x.hidden ? 0 : x.op * text;
        css(el.bub, "opacity", o < 1 ? String(r2(o)) : "");
        css(el.bub, "transform", x.s !== 1 ? `scale(${r2(x.s)})` : "");
        const tail = c.tails && c.tails.querySelector(`g[data-for="${i}"]`);
        if (tail) css(tail, "opacity", o < 1 ? String(r2(o)) : "");
      }
    }
    // the camera, from the whole panel toward the target's box. While it moves, the picture already drawn is
    // moved and scaled, which costs next to nothing; a new view box means drawing it all again, so that is
    // kept for when the camera holds still, to make the closer view sharp.
    const [X, Y, W, H] = c.vb, z = c.cam.box ? c.cam.z : 0;
    let view = c.vb.join(" "), moved = "";
    if (z > 0) {
      const b = c.cam.box, zw = W / c.cam.zoom, zh = H / c.cam.zoom;
      const tx = Math.min(Math.max(b[0] + b[2] / 2 - zw / 2, X), X + W - zw), ty = Math.min(Math.max(b[1] + b[3] / 2 - zh / 2, Y), Y + H - zh);
      if (z >= 1) view = [tx, ty, zw, zh].map(r2).join(" ");
      else {
        const shift = (from, to, size) => (((from - to) * z * 100) / size).toFixed(3);
        moved = `scale(${(W / (W + (zw - W) * z)).toFixed(5)}) translate(${shift(X, tx, W)}%, ${shift(Y, ty, H)}%)`;
      }
    }
    attr(c.scene, "viewBox", view);
    css(c.scene, "transform", moved);
    // a wide panel in its frame: from the left edge, gliding to each look in turn. The picture is moved inside
    // the frame, to a whole screen pixel; scrolling would be rounded to steps the eye can see (iPhones).
    if (c.frame) {
      const m = c.room || (c.room = { view: c.frame.clientWidth, stage: c.stage.offsetWidth, scale: c.stage.offsetWidth / (+c.stage.dataset.w || W) });
      let x = m.view / 2 / m.scale;
      for (const k of c.looks) {
        if (t < k.at) break;
        x += (k.x - x) * ease(clamp01((t - k.at) / GLIDE));
      }
      const dpr = window.devicePixelRatio || 1;
      c.at = Math.round(Math.min(Math.max(x * m.scale - m.view / 2, 0), Math.max(m.stage - m.view, 0)) * dpr) / dpr;
    }
    // the stage: the glide, and the shake as an answer lands
    if (c.stage) {
      const sx = c.shake.x - (c.at || 0), sy = c.shake.y;
      css(c.stage, "transform", Math.abs(sx) + Math.abs(sy) > 0.05 ? `translate(${+sx.toFixed(3)}px, ${r2(sy)}px)` : "");
    }
    // the caption first; the court's words and the note once the stage has played
    if (c.cap) css(c.cap, "opacity", t < FADE ? String(r2(ease(t / FADE))) : "");
    const after = t < c.stageEnd ? 0 : clamp01((t - c.stageEnd) / FADE);
    for (const x of c.extras) css(x, "opacity", after < 1 ? String(r2(ease(after))) : "");
  }

  function transformOf(x, el) {
    const parts = [];
    if (x.dx || x.dy) parts.push(`translate(${r2(x.dx)} ${r2(x.dy)})`);
    if (x.s !== 1 || x.sy !== 1 || x.rot) {
      const [px, py] = el.pivot;
      parts.push(`translate(${r2(px)} ${r2(py)})`);
      if (x.rot) parts.push(`rotate(${r2(x.rot)})`);
      if (x.s !== 1 || x.sy !== 1) parts.push(`scale(${r2(x.s)} ${r2(x.s * x.sy)})`);
      parts.push(`translate(${r2(-px)} ${r2(-py)})`);
    }
    return parts.join(" ");
  }

  // a person drawn in its pose of the moment (walking legs, swinging arms, another face or way round),
  // with a fading copy of how it was over it while it changes
  function drawPerson(el, item, x) {
    const change = {};
    const pose = x.walk ? "walk" : x.pose;
    if (pose !== undefined && pose !== el.own.pose) change.pose = pose;
    if (x.face !== undefined && x.face !== el.own.face) change.face = x.face;
    if (x.flip !== undefined && x.flip !== el.own.flip) change.flip = x.flip;
    if (x.arms && !x.walk) { change.pose = el.own.pose; change.arms = x.arms.map((arm) => arm.map((pt) => pt.map(r2))); }
    const key = JSON.stringify(change);
    if (key !== el.key) { el.key = key; el.g.innerHTML = key === "{}" ? el.inner : CC.itemSVG(P.data, item, change) || el.inner; }
    if (x.ghost && x.gop > 0) {
      const ghost = Object.assign({}, change, x.ghost);
      if (x.ghost.pose) delete ghost.arms;
      const gkey = JSON.stringify(ghost);
      if (!el.ghostG) {
        el.ghostG = document.createElementNS(SVGNS, "g");
        el.ghostG.setAttribute("class", "pl-ghost");
        el.ghostG.setAttribute("pointer-events", "none");
        el.g.insertAdjacentElement("afterend", el.ghostG);
      }
      if (gkey !== el.gkey) { el.gkey = gkey; el.ghostG.innerHTML = CC.itemSVG(P.data, item, ghost) || ""; }
      css(el.ghostG, "opacity", String(r2(x.hidden ? 0 : x.gop * x.op)));
    } else if (el.ghostG) { el.ghostG.remove(); el.ghostG = null; el.gkey = null; }
  }

  // ------------------------------------------------------------ for tests: stop the clock at a moment
  function seek(ms) {
    if (!P || !P.cur || !P.playing) return;
    if (P.raf) cancelAnimationFrame(P.raf);
    P.raf = 0;
    P.paused = true;
    if (ms >= P.cur.total) { finish(); return; }
    P.t = Math.max(0, ms);
    frame(P.t);
  }

  CC.play = {
    open, close, next, back, seek,
    state: () => (P ? { open: true, page: P.page + 1, pages: P.pages.length, playing: P.playing, t: P.t, total: P.cur ? P.cur.total : 0 }
      : { open: false, page: 0, pages: 0, playing: false, t: 0, total: 0 }),
    timeline: () => (P && P.cur ? { steps: P.cur.steps, initial: P.cur.tl.initial, total: P.cur.total, directed: P.cur.tl.directed } : null),
  };
})(CC);

if (typeof module !== "undefined") module.exports = CC;
