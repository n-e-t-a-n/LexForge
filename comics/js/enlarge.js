/* Tap to enlarge: on a touch screen, a tap on a panel's picture opens a copy of it over the whole screen,
   big enough to read, to be dragged around. A tap, Close, Esc and the phone's Back close it.
   Loads harmlessly in Node (the tests load every script); it touches the page only when tapped. */
var CC = (typeof window !== "undefined" ? window : globalThis).CC ||
  ((typeof window !== "undefined" ? window : globalThis).CC = {});

(function (CC) {
  const READ = 13;      // px: the smallest words come out at least this big
  const GROW = 1.6;     // and the picture is never smaller than this many times its size on the page
  const FINEST = 5;     // panel units: the library's smallest words. A still smaller speck doesn't get its own zoom
  const SLIP = 10;      // px a finger may move, and
  const HOLD = 500;     // ms it may rest, and still be a tap (longer is a long press, which selects text)
  const DOUBLE = 350;   // ms after opening in which a second tap is the end of a double tap, not a close

  // how wide to draw a panel of W units that is pageWidth px on the page and whose smallest words are
  // `smallest` units tall
  CC.zoomWidth = function (pageWidth, W, smallest) {
    const need = smallest > 0 && Number.isFinite(smallest) ? (READ * W) / Math.max(FINEST, smallest) : 0;
    return Math.ceil(Math.max(GROW * pageWidth, need) - 1e-6);
  };

  // the size in panel units of the smallest words in a drawn panel, in its bubbles and in its drawing
  function smallestWords(stage) {
    const k = stage.getBoundingClientRect().width / (+stage.dataset.w || 400);
    let least = Infinity;
    stage.querySelectorAll(".bub").forEach((b) => { least = Math.min(least, parseFloat(getComputedStyle(b).fontSize) / k); });
    stage.querySelectorAll("svg.scene text").forEach((t) => {
      const m = /[\p{L}\p{N}]/u.test(t.textContent) && t.getScreenCTM();
      if (m) least = Math.min(least, (parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b)) / k);
    });
    return least;
  }

  let Z = null;  // the open view
  const reduced = () => !CC.motionOk();
  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  // draws the copy at the size the panel on the page asks for, and puts the spot (fractions of the
  // picture) in the middle of the screen, or as near as the edges allow
  function size(fx, fy) {
    const { stage, copy, box } = Z;
    const page = stage.getBoundingClientRect().width;
    if (!page) return;
    copy.style.width = CC.zoomWidth(page, +stage.dataset.w || 400, smallestWords(stage)) + "px";
    CC.drawTails(box);
    box.scrollLeft = copy.offsetLeft + fx * copy.offsetWidth - box.clientWidth / 2;
    box.scrollTop = copy.offsetTop + fy * copy.offsetHeight - box.clientHeight / 2;
  }

  function open(stage, x, y) {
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
    size(fx, fy);
    close.addEventListener("click", shut);
    watchTaps(box, () => { if (Z && Date.now() - Z.since > DOUBLE) shut(); });
    document.addEventListener("keydown", onKey);
    window.addEventListener("popstate", onPop);
    window.addEventListener("resize", onResize);
    // the browser's (or phone's) Back closes it and leaves the reader on the comic
    try { history.pushState({ ccZoom: true }, "", location.pathname + location.search + "#zoom"); Z.pushed = true; } catch (e) { /* file pages may refuse */ }
    close.focus({ preventScroll: true });
    if (!reduced() && el.animate) el.animate([{ opacity: 0, transform: "scale(.92)" }, { opacity: 1, transform: "none" }], { duration: 180, easing: "ease-out" });
  }

  function shut() {
    if (!Z || Z.closing) return;  // a second Esc while the Back is on its way would go back a page
    if (Z.pushed && location.hash === "#zoom") {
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

  function onPop() { if (Z && location.hash !== "#zoom") teardown(); }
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

  // calls tapped(x, y) for a finger's or pen's tap on el: not a swipe, not a long press, not two fingers,
  // not a mouse, and not the tap that puts a text selection away
  function watchTaps(el, tapped) {
    let down = null;
    el.addEventListener("pointerdown", (e) => {
      const selected = String(window.getSelection() || "");
      down = e.isPrimary && e.pointerType !== "mouse" && !selected ? { x: e.clientX, y: e.clientY, t: e.timeStamp } : null;
    });
    el.addEventListener("pointercancel", () => { down = null; });
    el.addEventListener("click", (e) => {
      const d = down;
      down = null;
      if (!d || e.target.closest("a,button")) return;
      if (e.timeStamp - d.t >= HOLD || Math.hypot(e.clientX - d.x, e.clientY - d.y) > SLIP) return;
      tapped(d.x, d.y);
    });
  }

  CC.enlarge = {
    // the comic page's pictures (Play's are its own: a tap there turns the page on)
    wire(root) {
      root.querySelectorAll("main.grid .stage").forEach((stage) => watchTaps(stage, (x, y) => { if (!Z) open(stage, x, y); }));
    },
  };
})(CC);

if (typeof module !== "undefined") module.exports = CC;
