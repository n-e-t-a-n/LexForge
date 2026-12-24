/* Tap to zoom: on a touch screen, a tap on a panel's picture zooms it inside its own frame, to be dragged
   around, and a tap again zooms it back out. Nothing around it moves. The size is set by the bubbles and
   cards, which are what people came to read: their words are readable, and where that allows, the widest of
   them fits the frame. Small words on a prop in the drawing don't push a card out of it.
   Loads harmlessly in Node (the tests load every script); it touches the page only when tapped. */
var CC = (typeof window !== "undefined" ? window : globalThis).CC ||
  ((typeof window !== "undefined" ? window : globalThis).CC = {});

(function (CC) {
  const READ = 13;      // px: words this big can be read
  const GROW = 1.6;     // how many times its size on the page a picture zooms to, where the cards allow it,
  const LEAST = 1.25;   // and the least it ever does
  const SIDE = 8;       // px a bubble or card slid into view stays clear of the frame's edge
  const SHADOW = 3;     // px: a card's shadow
  const KEEP = 24;      // px inside the frame's edges that the tapped spot stays, when the view slides
  const FINEST = 5;     // panel units: the library's smallest words. A still smaller speck doesn't get its own zoom
  const SLIP = 10;      // px a finger may move, and
  const HOLD = 500;     // ms it may rest, and still be a tap (longer is a long press, which selects text)
  const DOUBLE = 350;   // ms after zooming in or out in which a second tap there is the end of a double tap
  const PINCHED = 1.05; // a page pinched past this is being read already
  const GLIDE = { duration: 250, easing: "cubic-bezier(.3,0,.2,1)" };

  // How wide to draw a panel of W units. page: its width on the page, px. words and drawn: the smallest words
  // in its bubbles and cards, and in its drawing, in units. widest: its widest bubble or card, in units.
  // room: the frame's width for the picture, px. 13 px bubble words come first, then fitting the widest card.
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

  let Z = null;                       // the zoomed panel
  let last = { stage: null, t: 0 };   // the panel zoomed in or out most lately, and when
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const clamp01 = (v) => clamp(v, 0, 1);
  const frameOf = (stage) => stage.closest(".stage-scroll") || stage;

  // the part of the zoomed box that is on the screen: a panel can hang over the top or bottom edge
  function view(box) {
    const r = box.getBoundingClientRect();
    const top = Math.max(r.top, 0), bottom = Math.min(r.bottom, window.innerHeight);
    return { left: r.left, top, right: r.left + box.clientWidth, bottom: Math.max(top, bottom) };
  }

  // Lays the box over the panel's frame, draws the copy at its zoomed size, and puts the spot (fractions of
  // the picture) in the middle of what shows (seen), or of the whole box, or as near as the edges allow. The
  // copy keeps its size on the page and is magnified by a transform, so its lines break and its tails sit as
  // they did.
  function place(fx, fy, seen) {
    const { fig, stage, box, copy } = Z;
    const f = frameOf(stage).getBoundingClientRect(), g = fig.getBoundingClientRect(), r = stage.getBoundingClientRect();
    if (!f.width || !r.width) return;   // another tab is showing
    Z.at = geometry();
    Object.assign(box.style, { left: f.left - g.left - fig.clientLeft + "px", top: f.top - g.top - fig.clientTop + "px", width: f.width + "px", height: f.height + "px" });
    const wide = CC.zoomWidth(Object.assign({ page: r.width, room: f.width - SHADOW }, measure(stage)));
    const k = wide / r.width;
    copy.style.width = r.width + "px";
    copy.style.transform = `scale(${k})`;
    Object.assign(box.firstChild.style, { width: wide + "px", height: r.height * k + "px" });
    CC.drawTails(box);
    const b = box.getBoundingClientRect(), v = seen ? view(box) : b;
    box.scrollLeft = fx * wide - ((v.left + v.right) / 2 - b.left);
    box.scrollTop = fy * r.height * k - ((v.top + v.bottom) / 2 - b.top);
  }

  // where the frame is in its figure, and how big: the box is laid again only when this changes
  function geometry() {
    const f = frameOf(Z.stage).getBoundingClientRect(), g = Z.fig.getBoundingClientRect();
    return [f.left - g.left, f.top - g.top, f.width, f.height, Z.stage.getBoundingClientRect().width].map(Math.round).join();
  }

  // how far to slide along one side so that from..to is inside lo..hi, a little clear of the edge if there is room
  function into(from, to, lo, hi) {
    const edge = Math.min(SIDE, Math.max(0, hi - lo - (to - from)) / 2);
    return Math.min(0, from - lo - edge) || Math.max(0, to - hi + edge);
  }

  // slides so that all of the tapped bubble or card shows, along each side where it is small enough to
  function reveal(box, bub) {
    const b = bub.getBoundingClientRect(), v = view(box);
    if (b.width <= v.right - v.left) box.scrollLeft += into(b.left, b.right, v.left, v.right);
    if (b.height <= v.bottom - v.top) box.scrollTop += into(b.top, b.bottom, v.top, v.bottom);
  }

  // The first view can cut through a bubble or card next to the tapped spot (fractions of the picture).
  // It slides to show the nearest such one whole, but never so far that the spot itself nears the edge.
  function revealNearest(box, copy, fx, fy) {
    const s = copy.getBoundingClientRect(), x = s.left + fx * s.width, y = s.top + fy * s.height, v = view(box);
    // one side: how far to slide to show from..to whole, or null when the limits don't allow it
    const side = (from, to, lo, hi, spot, at, max) => {
      // how far the view may slide each way; a spot already near an edge may only move away from it
      const low = Math.max(-at, Math.min(0, spot - (hi - KEEP))), high = Math.min(max - at, Math.max(0, spot - (lo + KEEP)));
      const min = Math.ceil(Math.max(low, to - hi) - 0.01), most = Math.floor(Math.min(high, from - lo) + 0.01);
      return to - from > hi - lo || min > most ? null : clamp(into(from, to, lo, hi), min, most);
    };
    let slide = null, least = Infinity;
    copy.querySelectorAll(".bub").forEach((bub) => {
      const b = bub.getBoundingClientRect();
      const meets = b.left < v.right && b.right > v.left && b.top < v.bottom && b.bottom > v.top;
      if (!meets || (b.left >= v.left && b.right <= v.right && b.top >= v.top && b.bottom <= v.bottom)) return;
      const dx = side(b.left, b.right, v.left, v.right, x, box.scrollLeft, box.scrollWidth - box.clientWidth);
      const dy = side(b.top, b.bottom, v.top, v.bottom, y, box.scrollTop, box.scrollHeight - box.clientHeight);
      const d = Math.hypot(Math.max(b.left - x, 0, x - b.right), Math.max(b.top - y, 0, y - b.bottom));
      if (dx === null || dy === null || d >= least) return;
      least = d;
      slide = [dx, dy];
    });
    if (slide) { box.scrollLeft += slide[0]; box.scrollTop += slide[1]; }
  }

  // the copy's transform that lays it exactly over the picture on the page
  function onPage() {
    const r = Z.stage.getBoundingClientRect(), b = Z.box.getBoundingClientRect();
    return `translate(${r.left - b.left + Z.box.scrollLeft}px, ${r.top - b.top + Z.box.scrollTop}px) scale(1)`;
  }
  const moves = () => CC.motionOk() && !!Z.copy.animate;

  function open(stage, x, y, hit) {
    const tapped = [...stage.querySelectorAll(".bub")].indexOf(hit);
    const fig = stage.closest("figure.panel");
    fig.querySelectorAll(":scope > .cc-zoom").forEach((n) => n.remove());  // one still on its way out
    const box = document.createElement("div");
    box.className = "cc-zoom";
    box.setAttribute("aria-hidden", "true");  // a screen reader reads the picture on the page
    box.tabIndex = -1;
    const copy = stage.cloneNode(true);
    copy.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
    box.appendChild(document.createElement("div")).appendChild(copy);  // the div holds the zoomed size for scrolling
    fig.appendChild(box);
    const r = stage.getBoundingClientRect();
    const fx = clamp01((x - r.left) / r.width), fy = clamp01((y - r.top) / r.height);
    Z = { fig, stage, box, copy, fx, fy, since: Date.now() };
    last = { stage, t: Z.since };
    place(fx, fy, true);
    if (tapped >= 0) reveal(box, copy.querySelectorAll(".bub")[tapped]);
    else revealNearest(box, copy, fx, fy);
    if (moves()) copy.animate([{ transform: onPage() }, { transform: copy.style.transform }], GLIDE);
    box.addEventListener("mousedown", (e) => e.preventDefault());  // a tap here must not move focus
    // the middle of what is being looked at, for when the phone turns
    box.addEventListener("scroll", () => {
      const s = box.firstChild;
      if (!Z || Z.box !== box || !s.offsetWidth) return;
      Z.fx = clamp01((box.scrollLeft + box.clientWidth / 2) / s.offsetWidth);
      Z.fy = clamp01((box.scrollTop + box.clientHeight / 2) / s.offsetHeight);
    }, { passive: true });
    watchTaps(box, () => { if (Z && Z.box === box && Date.now() - Z.since > DOUBLE) shut(); });
    if (window.ResizeObserver) {
      Z.watch = new ResizeObserver(() => {
        if (!box.isConnected) drop();   // the comic was left
        else if (frameOf(stage).offsetWidth && geometry() !== Z.at) {
          if (copy.getAnimations) copy.getAnimations().forEach((a) => a.cancel());
          place(Z.fx, Z.fy);
        }
      });
      Z.watch.observe(fig);
      Z.watch.observe(frameOf(stage));
    }
  }

  // forgets the zoomed panel and hands back its box
  function release() {
    const { box, watch } = Z;
    if (watch) watch.disconnect();
    last = { stage: Z.stage, t: Date.now() };
    Z = null;
    return box;
  }
  function drop() { if (Z) release().remove(); }

  // zooms out, back the way it came
  function shut() {
    if (!Z) return;
    const { box, copy } = Z;
    if (!moves()) { drop(); return; }
    // from wherever it is, also part of the way in
    const from = getComputedStyle(copy).transform, to = onPage();
    copy.getAnimations().forEach((a) => a.cancel());
    release();
    box.classList.add("zm-leaving");  // deaf to taps on its way out
    const gone = () => box.remove();
    copy.animate([{ transform: from }, { transform: to }], Object.assign({ fill: "forwards" }, GLIDE)).finished.then(gone, gone);
    setTimeout(gone, 600);  // in case the animation never runs (a background tab)
  }

  // Play copies the panels, a tab hides them and an arrow moves one: each puts the zoom away first
  function onClick(e) {
    if (Z && (e.target.closest("[data-play],[data-tab]") || (e.target.closest(".swipe-arrow") && Z.fig.contains(e.target)))) drop();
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
      root.addEventListener("click", onClick, true);
      root.querySelectorAll("main.grid .stage").forEach((stage) => watchTaps(stage, (x, y, bub) => {
        const pinched = window.visualViewport && window.visualViewport.scale > PINCHED;
        if (pinched || (last.stage === stage && Date.now() - last.t <= DOUBLE)) return;
        if (Z && !Z.box.isConnected) drop();
        shut();
        open(stage, x, y, bub);
      }));
    },
  };
})(CC);

if (typeof module !== "undefined") module.exports = CC;
