/* What shows while the library or a comic loads: the page header and shimmering shapes of what's coming.
   It runs before the other scripts, so the shapes are up the moment the page opens;
   app.js keeps the same shapes on screen while it fetches and draws. Needs no other script. */
var CC = (typeof window !== "undefined" ? window : globalThis).CC ||
  ((typeof window !== "undefined" ? window : globalThis).CC = {});

(function (CC) {
  // the page header (a comic sits inside the library, so Library stays lit on a comic's page)
  function header(active, showUploadLinks) {
    const lit = (key) => active === key || (key === "library" && active === "comic");
    const link = (href, label, key) => `<a href="${href}"${lit(key) ? ' class="on"' : ""}>${label}</a>`;
    // the site's name is the page's top heading, except on a comic's page, where the case's name is
    const title = '<a class="app-title" href="./">Case Comics</a>';
    return `<header class="app-head">${active === "comic" ? title : `<h1 class="app-h1">${title}</h1>`}<nav class="app-nav">` +
      link("./", "Library", "library") +
      (showUploadLinks ? link("?upload=1", "Upload a comic", "upload") + link("gallery.html", "Drawings", "") + link("INSTRUCTIONS.md", "Instructions for your AI", "") : "") +
      link("../index.html", "LexForge", "") + `<button type="button" class="theme-toggle" id="theme-toggle" aria-label="Switch to dark mode" title="Switch to dark mode"><svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"></path></svg><svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg></button></nav></header>`;
  }

  // screen readers hear the status line; the shapes themselves are hidden from them
  const wrap = (kind, said, shapes) =>
    `<div class="sk-wrap sk-${kind}" role="status" aria-live="polite"><span class="sr-only">${said}</span><div aria-hidden="true">${shapes}</div></div>`;

  // bar widths vary a little from card to card, like real case names
  const TITLE_W = [82, 68, 90, 74, 60, 86, 72, 78, 64, 88, 70, 80];
  const GR_W = [46, 52, 40, 55, 48, 44, 50, 42, 54, 47, 51, 45];

  function libraryShapes() {
    const cards = TITLE_W.map((w, i) =>
      `<div class="sk-card"><div class="sk sk-line" style="width:${w}%"></div><div class="sk sk-line sk-gr" style="width:${GR_W[i]}%"></div></div>`).join("");
    return wrap("library", "Loading the library", `<div class="sk sk-search"></div><div class="sk-cards">${cards}</div>`);
  }

  function comicShapes() {
    const panel = (cls) => `<div class="${cls}"><div class="sk sk-cap"></div><div class="sk sk-art"></div></div>`;
    return wrap("comic", "Loading the comic",
      `<div class="sk sk-share"></div>` +
      `<div class="sk-cover"><div class="sk sk-line sk-title"></div><div class="sk sk-line sk-cite"></div><div class="sk sk-line sk-src"></div><div class="sk sk-short"></div><div class="sk sk-play"></div>` +
      `<div class="sk-nav"><div class="sk sk-tab"></div><div class="sk sk-tab"></div><div class="sk sk-tab"></div></div></div>` +
      `<div class="sk-grid">${panel("sk-panel sk-full")}${panel("sk-panel")}${panel("sk-panel")}</div>`);
  }

  // what the page shows before the app has loaded, by address (the same choice app.start makes)
  function early(search) {
    const p = new URLSearchParams(search || "");
    if (p.get("id")) return header("comic", false) + comicShapes();
    if (p.has("upload")) return header("upload", false);
    return header("library", false) + libraryShapes();
  }

  CC.page = { header, libraryShapes, comicShapes, early };

  // fill the page at once, if nothing has drawn it yet (index.html's <noscript> note doesn't count)
  if (typeof document !== "undefined") {
    const el = document.getElementById("app");
    if (el && ![...el.children].some((c) => c.tagName !== "NOSCRIPT")) el.innerHTML = early(location.search);
  }
})(CC);
