/* Play mode, the player: a comic one panel per page over the page, with Back / Next, the arrow
   keys, a swipe, Esc and the browser's Back. Each page is a copy of the panel the comic already
   drew, so a finished page is the panel itself. The moves and timelines are in moves.js.
   Loads harmlessly in Node (the tests load every script); it touches the page only when opened. */
var CC = (typeof window !== "undefined" ? window : globalThis).CC ||
  ((typeof window !== "undefined" ? window : globalThis).CC = {});

(function (CC) {
  let P = null;  // the open player

  const SWIPE = 50;  // px a finger must travel to turn a page

  function open(data, root, opener) {
    if (P || typeof document === "undefined" || !root) return;
    const pages = [...root.querySelectorAll("figure.panel")].map((fig, index) => ({ kind: "panel", fig, index }));
    const remember = root.querySelector("#remember ol");
    if (remember) pages.push({ kind: "remember", ol: remember });
    if (!pages.length) return;
    const title = data && data.case && typeof data.case.short_title === "string" ? data.case.short_title : "the comic";
    const el = document.createElement("div");
    el.className = "cc-player";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", "Playing " + title);
    el.innerHTML = '<div class="pl-top"><button type="button" class="pl-close">✕ Close</button><span class="pl-count"></span></div>' +
      '<div class="pl-page"></div>' +
      '<div class="pl-bottom"><button type="button" class="pl-back">‹ Back</button><button type="button" class="pl-next">Next ›</button></div>' +
      '<div class="sr-only pl-say" aria-live="polite"></div>';
    document.body.appendChild(el);
    document.documentElement.classList.add("cc-playing");
    P = { data, root, opener, el, pages, page: 0, pushed: false, swipe: null };
    const q = (s) => el.querySelector(s);
    q(".pl-close").addEventListener("click", close);
    q(".pl-back").addEventListener("click", back);
    q(".pl-next").addEventListener("click", next);
    P.onKey = onKey; P.onPop = onPop; P.onResize = onResize;
    document.addEventListener("keydown", onKey);
    window.addEventListener("popstate", onPop);
    window.addEventListener("resize", onResize);
    el.addEventListener("pointerdown", (e) => { if (e.pointerType === "touch" || e.pointerType === "pen") P.swipe = [e.clientX, e.clientY]; });
    el.addEventListener("pointerup", onSwipeEnd);
    el.addEventListener("pointercancel", () => { if (P) P.swipe = null; });
    // the browser's (or phone's) Back closes the player and leaves the reader on the comic
    try { history.pushState({ ccPlay: true }, "", location.pathname + location.search + "#play"); P.pushed = true; } catch (e) { /* file pages may refuse */ }
    show(0);
    q(".pl-next").focus();
  }

  function show(i) {
    const page = P.pages[i], box = P.el.querySelector(".pl-page");
    P.page = i;
    box.innerHTML = "";
    if (page.kind === "panel") {
      const fig = page.fig.cloneNode(true);
      fig.removeAttribute("id");
      box.appendChild(fig);
    } else {
      const sec = document.createElement("section");
      sec.className = "pl-remember";
      sec.innerHTML = "<h2>Remember this</h2>";
      sec.appendChild(page.ol.cloneNode(true));
      box.appendChild(sec);
    }
    box.scrollTop = 0;
    const n = P.pages.length;
    P.el.querySelector(".pl-count").textContent = `Page ${i + 1} of ${n}`;
    P.el.querySelector(".pl-back").disabled = i === 0;
    P.el.querySelector(".pl-next").disabled = i === n - 1;
    layout();
    say();
  }

  // the stage as big as the window allows, keeping its shape; the words around it may scroll
  function layout() {
    const box = P.el.querySelector(".pl-page"), fig = box.querySelector("figure.panel");
    if (fig) {
      const stage = fig.querySelector(".stage");
      const W = +stage.dataset.w || 400, H = +stage.dataset.h || 280;
      const cs = getComputedStyle(box);
      const roomW = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 6;
      const roomH = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 6;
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

  function next() { if (P && P.page < P.pages.length - 1) show(P.page + 1); }
  function back() { if (P && P.page > 0) show(P.page - 1); }

  function close() {
    if (!P) return;
    if (P.pushed && location.hash === "#play") {
      history.back();  // popstate closes it
      const was = P;
      setTimeout(() => { if (P === was) teardown(); }, 500);
    } else teardown();
  }

  function teardown() {
    if (!P) return;
    const { el, opener } = P;
    document.removeEventListener("keydown", P.onKey);
    window.removeEventListener("popstate", P.onPop);
    window.removeEventListener("resize", P.onResize);
    el.remove();
    document.documentElement.classList.remove("cc-playing");
    P = null;
    if (opener && typeof opener.focus === "function") opener.focus();
  }

  function onPop() { if (P && location.hash !== "#play") teardown(); }
  function onResize() { if (P) layout(); }

  function onKey(e) {
    if (!P) return;
    if (e.key === "ArrowRight") { e.preventDefault(); next(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); back(); }
    else if (e.key === "Escape") { e.preventDefault(); close(); }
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

  CC.play = {
    open, close, next, back,
    state: () => (P ? { open: true, page: P.page + 1, pages: P.pages.length, playing: false, t: 0, total: 0 }
      : { open: false, page: 0, pages: 0, playing: false, t: 0, total: 0 }),
  };
})(CC);

if (typeof module !== "undefined") module.exports = CC;
