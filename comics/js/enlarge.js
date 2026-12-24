/* Tap to enlarge: on a touch screen, a tap on a panel's picture opens a copy of it over the whole screen,
   larger, to be dragged around. A tap, Close, Esc and the phone's Back close it. The size is set by the
   bubbles and cards, which are what people came to read: their words are readable, and where that allows,
   the widest of them fits the screen. Small words on a prop in the drawing don't push a card off it.
   Loads harmlessly in Node (the tests load every script); it touches the page only when tapped. */
var CC = (typeof window !== "undefined" ? window : globalThis).CC ||
  ((typeof window !== "undefined" ? window : globalThis).CC = {});

(function (CC) {
  const READ = 13;      // px: words this big can be read
  const GROW = 1.6;     // how many times its size on the page a picture opens at, where the cards allow it,
  const LEAST = 1.25;   // and the least it ever does
  const SIDE = 8;       // px: the box's padding at each side (comic.css .zm-scroll),
  const SHADOW = 3;     // and a card's shadow
  const KEEP = 24;      // px inside the screen's sides that the tapped spot stays, when the view slides
  const FINEST = 5;     // panel units: the library's smallest words. A still smaller speck doesn't get its own zoom
  const SLIP = 10;      // px a finger may move, and
  const HOLD = 500;     // ms it may rest, and still be a tap (longer is a long press, which selects text)
  const DOUBLE = 350;   // ms after opening or closing in which a second tap is the end of a double tap
  const PINCHED = 1.05; // a page zoomed past this is being read already, and Close could be off the screen

  // How wide to draw a panel of W units. page: its width on the page, px. words and drawn: the smallest words
  // in its bubbles and cards, and in its drawing, in units. widest: its widest bubble or card, in units.
  // room: the screen's width for the picture, px. 13 px bubble words come first, then fitting the widest card.
  CC.zoomWidth = function ({ page, W, words, drawn, widest, room }) {
    const reads = (units) => (units > 0 && Number.isFinite(units) ? (READ * W) / Math.max(FINEST, units) : 0);
    const need = reads(words) || reads(drawn);
    const want = Math.max(need, GROW * page, reads(drawn));
    const fit = widest > 0 ? Math.floor((room * W) / widest) : Infinity;
    return Math.ceil(Math.max(Math.min(want, fit), need, LEAST * page) - 1e-6);
  };

  // what the size depends on, read off a drawn panel, in panel units
  function measure(stage) {
    const W = +stage.dataset.w || 400, k = stage.getBoundingClientRect().width / W;
    let words = Infinity, drawn = Infinity, widest = 0;
    stage.querySelectorAll(".bub").forEach((b) => {
      words = Math.min(words, parseFloat(getComputedStyle(b).fontSize) / k);
      widest = Math.max(widest, (b.offsetWidth * W) / stage.offsetWidth);
    });
    stage.querySelectorAll("svg.scene text").forEach((t) => {
      const m = /[\p{L}\p{N}]/u.test(t.textContent) && t.getScreenCTM();
      if (m) drawn = Math.min(drawn, (parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b)) / k);
    });
    return { W, words, drawn, widest };
  }

  let Z = null;  // the open view
  let closedAt = 0;
  const reduced = () => !CC.motionOk();
  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  // draws the copy at the size the panel on the page asks for, and puts the spot (fractions of the
  // picture) in the middle of the screen, or as near as the edges allow
  function size(fx, fy) {
    const { stage, copy, box } = Z;
    const page = stage.getBoundingClientRect().width;
    if (!page) return;
    const panel = Object.assign({ page }, measure(stage));
    // twice: a computer's scroll bar, once the picture brings one, takes some of the screen's width
    for (let i = 0; i < 2; i++) copy.style.width = CC.zoomWidth(Object.assign(panel, { room: box.clientWidth - 2 * SIDE - SHADOW })) + "px";
    CC.drawTails(box);
    box.scrollLeft = copy.offsetLeft + fx * copy.offsetWidth - box.clientWidth / 2;
    box.scrollTop = copy.offsetTop + fy * copy.offsetHeight - box.clientHeight / 2;
  }

  // slides sideways so that all of a bubble or card is on the screen, when it is narrow enough to be
  function reveal(box, bub) {
    const b = bub.getBoundingClientRect(), left = box.getBoundingClientRect().left;
    const spare = box.clientWidth - b.width;
    if (spare < 0) return;
    const edge = Math.min(SIDE, spare / 2);
    box.scrollLeft += Math.min(0, b.left - left - edge) || Math.max(0, b.right - left - box.clientWidth + edge);
  }

  // The first view can cut through a bubble or card next to the tapped spot (fractions of the picture).
  // It slides to show the nearest such one whole, but never so far that the spot itself nears the edge.
  function revealNearest(box, copy, fx, fy) {
    const s = copy.getBoundingClientRect(), x = s.left + fx * s.width, y = s.top + fy * s.height;
    const left = box.getBoundingClientRect().left, width = box.clientWidth, right = left + width;
    // how far the view may slide each way; a spot already near an edge may only move away from it
    const low = Math.max(-box.scrollLeft, Math.min(0, x - (right - KEEP)));
    const high = Math.min(box.scrollWidth - width - box.scrollLeft, Math.max(0, x - (left + KEEP)));
    let slide = 0, least = Infinity;
    copy.querySelectorAll(".bub").forEach((bub) => {
      const b = bub.getBoundingClientRect(), spare = width - b.width;
      if (spare < 0 || !(b.left < right && b.right > left && (b.left < left || b.right > right))) return;
      const from = Math.ceil(Math.max(low, b.right - right) - 0.01), to = Math.floor(Math.min(high, b.left - left) + 0.01);
      const d = Math.hypot(Math.max(b.left - x, 0, x - b.right), Math.max(b.top - y, 0, y - b.bottom));
      if (from > to || d >= least) return;
      // a little clear of the edge where the limits leave room for that
      const edge = Math.min(SIDE, spare / 2);
      const want = Math.min(0, b.left - left - edge) || Math.max(0, b.right - right + edge);
      least = d;
      slide = Math.max(from, Math.min(to, want));
    });
    box.scrollLeft += slide;
  }

  function open(stage, x, y, hit) {
    const tapped = [...stage.querySelectorAll(".bub")].indexOf(hit);
    document.querySelectorAll(".cc-zoom").forEach((n) => n.remove());  // one still fading away
    const fig = stage.closest("figure.panel"), num = fig && fig.querySelector(".pnum");
    const el = document.createElement("div");
    el.className = "cc-zoom";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", (num ? "Panel " + num.textContent : "Panel") + ", larger");
    el.innerHTML = '<div class="zm-scroll"></div><button type="button" class="zm-close"><span aria-hidden="true">✕</span> Close</button>';
    const box = el.firstChild, close = el.lastChild;
    const r = stage.getBoundingClientRect();
    const fx = clamp01((x - r.left) / r.width), fy = clamp01((y - r.top) / r.height);
    const copy = stage.cloneNode(true);
    copy.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
    copy.removeAttribute("id");
    box.appendChild(copy);
    // a tap leaves focus on the page's body; the panel then takes it back, so a screen reader stays there
    const from = document.activeElement && document.activeElement !== document.body ? document.activeElement : fig;
    document.body.appendChild(el);
    document.documentElement.classList.add("cc-zoomed");
    Z = { el, box, stage, copy, from, pushed: false, since: Date.now() };
    Z.id = Z.since;  // marks this opening's own history entry
    size(fx, fy);
    if (tapped >= 0) reveal(box, copy.querySelectorAll(".bub")[tapped]);
    else revealNearest(box, copy, fx, fy);
    close.addEventListener("click", shut);
    watchTaps(box, () => { if (Z && Date.now() - Z.since > DOUBLE) shut(); });
    document.addEventListener("keydown", onKey);
    window.addEventListener("popstate", onPop);
    window.addEventListener("resize", onResize);
    // the browser's (or phone's) Back closes it and leaves the reader on the comic
    try { history.pushState({ ccZoom: Z.id }, "", location.pathname + location.search + "#zoom"); Z.pushed = true; } catch (e) { /* file pages may refuse */ }
    close.focus({ preventScroll: true });
    if (!reduced() && el.animate) el.animate([{ opacity: 0, transform: "scale(.92)" }, { opacity: 1, transform: "none" }], { duration: 180, easing: "ease-out" });
  }

  // whether the browser is on the entry this opening made (the address alone can be an older one's)
  const onOwnEntry = () => !!history.state && history.state.ccZoom === Z.id;

  function shut() {
    if (!Z || Z.closing) return;  // a second Esc while the Back is on its way would go back a page
    if (Z.pushed && onOwnEntry()) {
      Z.closing = true;
      history.back();  // popstate closes it
      const was = Z;
      setTimeout(() => { if (Z === was) teardown(); }, 500);
    } else teardown();
  }

  function teardown() {
    if (!Z) return;
    const { el, from } = Z;
    document.removeEventListener("keydown", onKey);
    window.removeEventListener("popstate", onPop);
    window.removeEventListener("resize", onResize);
    document.documentElement.classList.remove("cc-zoomed");
    Z = null;
    closedAt = Date.now();
    if (from && from.isConnected) {
      if (from.matches("figure.panel")) from.tabIndex = -1;
      from.focus({ preventScroll: true });
    }
    if (reduced() || !el.animate) { el.remove(); return; }
    el.classList.add("zm-leaving");  // deaf to taps while it fades
    el.setAttribute("aria-hidden", "true");
    el.inert = true;
    const gone = () => el.remove();
    el.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.96)" }], { duration: 140, easing: "ease-in", fill: "forwards" }).finished.then(gone, gone);
    setTimeout(gone, 400);  // in case the animation never runs (a background tab)
  }

  function onPop() { if (Z && !onOwnEntry()) teardown(); }
  // after a reload, or Forward, the address can still say #zoom with nothing open
  function tidy() {
    if (Z || location.hash !== "#zoom") return;
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* file pages may refuse */ }
  }
  if (typeof window !== "undefined" && window.addEventListener) {
    tidy();
    window.addEventListener("popstate", tidy);
  }
  // the phone turned: the same spot stays in the middle at the new size
  function onResize() {
    if (!Z) return;
    const { box, copy } = Z;
    size(clamp01((box.scrollLeft + box.clientWidth / 2 - copy.offsetLeft) / copy.offsetWidth),
      clamp01((box.scrollTop + box.clientHeight / 2 - copy.offsetTop) / copy.offsetHeight));
  }
  function onKey(e) {
    if (e.key === "Escape") { e.preventDefault(); shut(); }
    else if (e.key === "Tab") { e.preventDefault(); Z.el.querySelector(".zm-close").focus(); }  // Close is the only stop
  }

  // calls tapped(x, y, the bubble or card under it) for a finger's or pen's tap on el: not a swipe, not a long press, not two fingers,
  // not a mouse, and not the tap that puts a text selection away
  function watchTaps(el, tapped) {
    let down = null;
    el.addEventListener("pointerdown", (e) => {
      const selected = String(window.getSelection() || "");
      down = e.isPrimary && e.pointerType !== "mouse" && !selected ? { x: e.clientX, y: e.clientY, t: e.timeStamp } : null;
    });
    // where the finger left: the browser may move the click itself onto nearby words, further than a finger slipped
    el.addEventListener("pointerup", (e) => { if (down && e.isPrimary) down.up = { x: e.clientX, y: e.clientY }; });
    el.addEventListener("pointercancel", () => { down = null; });
    el.addEventListener("click", (e) => {
      const d = down;
      down = null;
      if (!d || e.target.closest("a,button")) return;
      const up = d.up || { x: e.clientX, y: e.clientY };
      if (e.timeStamp - d.t >= HOLD || Math.hypot(up.x - d.x, up.y - d.y) > SLIP) return;
      tapped(d.x, d.y, e.target.closest(".bub"));
    });
  }

  CC.enlarge = {
    // the comic page's pictures (Play's are its own: a tap there turns the page on)
    wire(root) {
      root.querySelectorAll("main.grid .stage").forEach((stage) => watchTaps(stage, (x, y, bub) => {
        const zoomed = window.visualViewport && window.visualViewport.scale > PINCHED;
        if (!Z && !zoomed && Date.now() - closedAt > DOUBLE) open(stage, x, y, bub);
      }));
    },
  };
})(CC);

if (typeof module !== "undefined") module.exports = CC;
