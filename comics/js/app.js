/* Case Comics online app: library, single comic view and upload page.
   The pure helpers at the top also run in Node (tools/comic_id.js and tests). */
var CC = (typeof window !== "undefined" ? window : globalThis).CC ||
  ((typeof window !== "undefined" ? window : globalThis).CC = {});

(function (CC) {
  const app = (CC.app = CC.app || {});
  const MAX_NAME = 100;
  // the database allows 1 MB as it stores the JSON (with extra spaces), so the page stops a little sooner
  app.MAX_BYTES = 900000;
  app.TIMEOUT_MS = 20000;

  // ------------------------------------------------------------ pure helpers
  // "Subject: NN Short title", at most 100 characters
  app.comicName = function (data) {
    const c = data && typeof data.case === "object" && data.case ? data.case : {};
    const title = [c.no, c.short_title].filter((v) => v !== undefined && v !== null && String(v).trim()).join(" ");
    const name = c.subject ? `${c.subject}: ${title}` : title;
    return String(name || "Untitled comic").replace(/\s+/g, " ").trim().slice(0, MAX_NAME);
  };

  // what actually goes to the library: the comic without stored HTML, with only the digest's
  // file name (not the folders on the uploader's computer) and plain line ends, so the same
  // comic saved on Windows or a Mac counts as the same comic
  app.prepareForUpload = function (data) {
    const copy = Object.assign({}, data);
    delete copy.digest_html;
    if (copy.case && typeof copy.case === "object" && typeof copy.case.digest === "string")
      copy.case = Object.assign({}, copy.case, { digest: copy.case.digest.split(/[\\/]/).pop() });
    if (typeof copy.digest_text === "string") copy.digest_text = copy.digest_text.replace(/\r\n?/g, "\n");
    return copy;
  };

  // bytes the upload sends
  app.uploadSize = (data) => new TextEncoder().encode(JSON.stringify(app.prepareForUpload(data))).length;

  // the database can't store a NUL character; returns where the first one is, or null
  app.findNul = function (v, where = "the comic") {
    if (typeof v === "string") return v.includes("\u0000") ? where : null;
    if (!v || typeof v !== "object") return null;
    for (const [k, x] of Object.entries(v)) {
      const here = Array.isArray(v) ? `${where}[${k}]` : `${where}.${k}`;
      if (k.includes("\u0000")) return where;
      const found = app.findNul(x, here);
      if (found) return found;
    }
    return null;
  };

  // the library answers an upload with {id, existed}; anything else is an error
  app.readUploadAnswer = function (res) {
    if (!res || typeof res !== "object" || Array.isArray(res) || typeof res.id !== "string" || !/^[0-9a-f]{8}$/.test(res.id))
      throw new Error("The comics library gave an answer this page doesn't understand. Try again later.");
    return { id: res.id, existed: res.existed === true };
  };

  // the case number from a citation ("G.R. No. 178842 · January 30, 2017 · ..." -> "G.R. No. 178842"),
  // or the citation's first part when it has none
  app.caseNumber = function (cite) {
    const s = String(cite || "").slice(0, 300);
    const m = /\b(?:G\.\s?R\.|A\.\s?M\.|A\.\s?C\.|B\.\s?M\.|UDK)\s*Nos?\.\s*[\w-]+(?:\s*(?:,|&|and)\s*\d[\w-]*)*/i.exec(s);
    return m ? m[0].trim() : s.split(" · ")[0].trim().slice(0, 80);
  };

  // library rows grouped by subject (A to Z), each group by case number
  app.groupRows = function (rows) {
    const groups = new Map();
    for (const r of rows || []) {
      const key = String(r.subject || "").trim() || "Other";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(r);
    }
    const num = (r) => { const n = parseFloat(r.case_no); return Number.isFinite(n) ? n : 1e9; };
    return [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0]))
      .map(([subject, items]) => ({ subject, items: items.sort((a, b) => num(a) - num(b) || String(a.name).localeCompare(String(b.name))) }));
  };

  // ---- library search: forgiving about accents (ñ = n), punctuation (v. = vs, G.R. = GR),
  // word order, common abbreviations (CA = Court of Appeals) and a small typo in a longer word.
  app.searchKey = (s) => String(s == null ? "" : s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[.'’]/g, "").replace(/[^a-z0-9]+/g, " ").replace(/\b(vs|versus)\b/g, "v").trim();
  const ALIASES = [["ca", "court of appeals"], ["sec", "securities and exchange commission"],
    ["cir", "commissioner of internal revenue"], ["rtc", "regional trial court"]];
  // what a card can be found by: its name (with its case number), full title (every party's name),
  // subject, topic and G.R. number
  app.searchIndex = function (r) {
    let key = app.searchKey([r.name, r.full_title, r.subject, r.topic, r.cite].join(" "));
    const padded = ` ${key} `;
    for (const [short, long] of ALIASES) {
      if (padded.includes(` ${short} `)) key += " " + long;
      else if (padded.includes(` ${long} `)) key += " " + short;
    }
    return key;
  };
  function editDistance(a, b, max) {  // stops early once the distance passes max
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      let best = i;
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        best = Math.min(best, cur[j]);
      }
      if (best > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }
  function wordMatches(q, t) {
    if (t.startsWith(q)) return true;  // whole word or its start ("citi", "1800")
    if (/^\d+$/.test(q)) return false;  // a number is never a typo for another number
    const max = q.length >= 8 ? 2 : q.length >= 4 ? 1 : 0;
    return max > 0 && (editDistance(q, t, max) <= max || (t.length > q.length && editDistance(q, t.slice(0, q.length), max) <= max));
  }
  // every word typed has to match some word of the card, in any order
  app.searchMatch = function (query, index) {
    const words = app.searchKey(query).split(" ").filter(Boolean);
    const tokens = String(index || "").split(" ");
    return words.every((q) => tokens.some((t) => wordMatches(q, t)));
  };

  // ------------------------------------------------------------ the library API (Supabase functions over fetch)
  CC.makeApi = function (url, key, fetchImpl, opts) {
    const f = fetchImpl || (typeof fetch !== "undefined" ? fetch.bind(globalThis) : null);
    const timeoutMs = (opts && opts.timeoutMs) || app.TIMEOUT_MS;
    async function rpc(fn, payload) {
      const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = ctl ? setTimeout(() => ctl.abort(), timeoutMs) : null;
      let res, text;
      try {
        res = await f(`${url}/rest/v1/rpc/${fn}`, { method: "POST", body: JSON.stringify(payload || {}), signal: ctl ? ctl.signal : undefined,
          headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" } });
        text = await res.text();
      } catch (e) {
        if (ctl && ctl.signal.aborted) throw new Error("The comics library took too long to answer. Check your connection and try again.");
        throw new Error("Can't reach the comics library. Check your connection and try again.");
      } finally {
        if (timer) clearTimeout(timer);
      }
      let body = null, readable = true;
      try { body = text ? JSON.parse(text) : null; } catch (e) { readable = false; }
      if (!res.ok) throw new Error((readable && body && typeof body.message === "string" && body.message) || `The comics library answered with an error (${res.status}).`);
      if (!readable) throw new Error("The comics library gave an answer this page can't read. Try again later.");
      return body;
    }
    const rows = (r) => { if (!Array.isArray(r)) throw new Error("The comics library gave an answer this page can't read. Try again later."); return r; };
    return {
      list: async () => rows(await rpc("list_comics")),
      get: async (id) => rows(await rpc("get_comic", { p_id: id }))[0] || null,
      upload: (name, data) => rpc("upload_comic", { p_name: name, p_data: data }),
      adminCheck: (secret) => rpc("admin_check", { p_secret: secret }),
      adminRename: (secret, id, name) => rpc("admin_rename_comic", { p_secret: secret, p_id: id, p_name: name }),
      adminDelete: (secret, id) => rpc("admin_delete_comic", { p_secret: secret, p_id: id }),
    };
  };

  if (typeof window === "undefined") return;  // the rest needs a browser

  // ------------------------------------------------------------ page
  const esc = (s) => CC.svg.esc(s ?? "");
  let root = null, adminSecret = null, pending = null, rowsById = new Map();
  const $ = (sel) => root.querySelector(sel);
  const api = () => window.CC_API || (app._api = app._api || CC.makeApi(CC.config.url, CC.config.key));

  app.shareLink = function (id) {
    const live = (CC.config && CC.config.liveBase) || "https://lex-forge.vercel.app/comics/";
    const base = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : live;
    return `${base}?id=${encodeURIComponent(id)}`;
  };

  const uploadLinks = () => !!(CC.config && CC.config.uploadLinks);
  // people may upload their own comics (closed for now: the page still draws and checks a dropped comic)
  const uploadsOpen = () => !!(CC.config && CC.config.uploads);
  const CLOSED = "Uploading your own comics is closed for now.";
  const errorBox = (msg, title = "Something went wrong") =>
    `<div class="report app-error"><h2 class="err">${esc(title)}</h2><p class="err">${esc(msg)}</p></div>`;

  // the page header lives in loading.js, which draws it before this file has loaded
  const header = (active) => CC.page.header(active, uploadLinks());

  function wireCopy(scope) {
    scope.querySelectorAll(".copy-btn").forEach((b) => b.addEventListener("click", () => {
      const text = b.dataset.copy;
      const label = b.dataset.label || (b.dataset.label = b.textContent);
      const done = () => { b.textContent = "Copied"; setTimeout(() => { b.textContent = label; }, 1500); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => {});
    }));
  }

  // day/night: the same saved setting as LexForge ("lexforge-theme"), so the two sites switch together
  const THEME_KEY = "lexforge-theme";
  app.applyTheme = function (theme) {
    document.documentElement.dataset.theme = theme;
    const next = theme === "dark" ? "light" : "dark";
    document.querySelectorAll(".theme-toggle").forEach((b) => { b.setAttribute("aria-label", `Switch to ${next} mode`); b.setAttribute("title", `Switch to ${next} mode`); });
  };

  app.start = function (el, search) {
    root = el;
    const p = new URLSearchParams(search || "");
    if (!app._dropHooked) {
      app._dropHooked = true;
      document.addEventListener("click", (e) => {
        if (!e.target.closest || !e.target.closest(".theme-toggle")) return;
        const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        try { localStorage.setItem(THEME_KEY, next); } catch (err) { /* private window: the switch still works for this page */ }
        app.applyTheme(next);
      });
      if (window.matchMedia) window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
        let stored = null;
        try { stored = localStorage.getItem(THEME_KEY); } catch (err) { /* no storage */ }
        if (!stored) app.applyTheme(e.matches ? "dark" : "light");
      });
      // a file dropped anywhere on the page goes to the upload page (one handler: the drop zones stop propagation)
      document.addEventListener("dragover", (e) => e.preventDefault());
      document.addEventListener("drop", (e) => {
        e.preventDefault();
        const file = e.dataTransfer && e.dataTransfer.files[0];
        if (!file) return;
        readFile(file, (text) => (/\.(md|txt)$/i.test(file.name) && pending ? app.loadDigestText(text) : app.loadComicText(text)));
      });
    }
    setTimeout(() => app.applyTheme(document.documentElement.dataset.theme || "light"), 0);
    if (p.get("id")) return showComic(p.get("id"));
    if (p.has("upload")) return showUpload();
    return showLibrary();
  };

  function readFile(file, then) {
    const fr = new FileReader();
    fr.onload = () => then(String(fr.result));
    fr.readAsText(file, "utf-8");
  }

  // ------------------------------------------------------------ library
  async function showLibrary() {
    root.innerHTML = header("library") + `<div id="lib-body">${CC.page.libraryShapes()}</div>`;
    let rows;
    try { rows = await api().list(); } catch (e) { $("#lib-body").innerHTML = errorBox(e.message, "Can't load the library"); return; }
    renderLibrary(Array.isArray(rows) ? rows : []);
  }

  // the card sits under its subject's heading, so drop "Subject: " and the case number from the title
  const cardTitle = (r) => {
    let t = String(r.name || "");
    if (r.subject && t.startsWith(r.subject + ": ")) t = t.slice(r.subject.length + 2);
    if (r.case_no && t.startsWith(String(r.case_no) + " ")) t = t.slice(String(r.case_no).length + 1);
    return t || r.name;
  };
  const cardHTML = (r) => `<div class="lib-card" data-id="${esc(r.id)}" data-text="${esc(app.searchIndex(r))}">` +
    `<a href="?id=${encodeURIComponent(r.id)}"><div class="t" data-name="${esc(r.name)}" title="${esc(cardTitle(r))}">${esc(cardTitle(r))}</div>` +
    `<div class="gr">${esc(app.caseNumber(r.cite))}</div></a><div class="card-admin"></div></div>`;

  function renderLibrary(rows) {
    const body = $("#lib-body");
    rowsById = new Map(rows.map((r) => [String(r.id), r]));
    if (!rows.length) {
      body.innerHTML = `<div class="report">No comics yet.${uploadLinks() ? ' <a href="?upload=1">Upload the first one</a>.' : ""}</div>`;
      return;
    }
    body.innerHTML = '<div class="lib-tools"><input id="lib-search" type="search" placeholder="Search by name or G.R. no.">' +
      '<button id="manage-btn" type="button" class="btn">Manage</button></div><div id="admin-bar"></div>' +
      `<div class="cards">${app.groupRows(rows).flatMap((g) => g.items).map(cardHTML).join("")}</div>` +
      '<div id="lib-none" class="report" style="display:none">No case matches that search.</div>';
    $("#lib-search").addEventListener("input", (e) => filterLibrary(e.target.value));
    $("#manage-btn").addEventListener("click", showAdminLogin);
    // the cards pop in, in a quick ripple (25ms apart, the 12th and later together)
    root.querySelectorAll(".lib-card").forEach((c, i) => CC.animateIn(c, "cc-pop", Math.min(i, 11) * 25));
    // opening a comic: its card takes the name the comic page's cover shapes carry, so the browser
    // grows one into the other (a plain click only; a new tab or window keeps the page as it is)
    body.querySelector(".cards").addEventListener("click", (e) => {
      const a = e.target.closest && e.target.closest(".lib-card a");
      if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      clearCoverNames();
      a.closest(".lib-card").style.viewTransitionName = "comic-cover";
    });
    // Back to the library (from the browser's page cache): no card keeps the name
    if (!app._pageshowHooked) { app._pageshowHooked = true; window.addEventListener("pageshow", clearCoverNames); }
  }

  function clearCoverNames() {
    root.querySelectorAll(".lib-card").forEach((c) => {
      c.style.viewTransitionName = "";
      if (!c.getAttribute("style")) c.removeAttribute("style");
    });
  }

  function filterLibrary(q) {
    let shown = 0;
    root.querySelectorAll(".lib-card").forEach((c) => {
      const hit = app.searchMatch(q, c.dataset.text);
      const back = hit && c.style.display === "none";
      c.style.display = hit ? "" : "none";
      if (!c.getAttribute("style")) c.removeAttribute("style");
      if (back) CC.animateIn(c, "cc-fadein");  // a card a search brings back fades in
      shown += hit;
    });
    const none = $("#lib-none");
    if (none) none.style.display = shown ? "none" : "";
  }

  // ------------------------------------------------------------ admin (rename, delete)
  function showAdminLogin() {
    const bar = $("#admin-bar");
    bar.innerHTML = '<div class="admin-login"><input id="admin-secret" type="password" placeholder="Admin passphrase">' +
      '<button id="admin-go" type="button" class="btn">Unlock</button><span class="admin-msg"></span></div>';
    $("#admin-go").addEventListener("click", async () => {
      const secret = $("#admin-secret").value;
      const msg = bar.querySelector(".admin-msg");
      try {
        if (!(await api().adminCheck(secret))) { msg.textContent = "Wrong passphrase."; return; }
      } catch (e) { msg.textContent = e.message; return; }
      adminSecret = secret;
      bar.innerHTML = '<div class="admin-on">Manage mode: rename or delete comics below. Deleting can\'t be undone.</div>';
      root.querySelectorAll(".lib-card").forEach(addAdminButtons);
    });
  }

  function addAdminButtons(card) {
    const box = card.querySelector(".card-admin"), id = card.dataset.id;
    box.innerHTML = '<button type="button" class="btn card-rename">Rename</button><button type="button" class="btn card-delete">Delete</button><span class="card-msg"></span>';
    const del = box.querySelector(".card-delete"), msg = box.querySelector(".card-msg");
    del.addEventListener("click", async () => {
      if (!del.dataset.armed) { del.dataset.armed = "1"; del.textContent = "Really delete?"; return; }
      try {
        await api().adminDelete(adminSecret, id);
        card.remove();
      } catch (e) { msg.textContent = e.message; }
    });
    box.querySelector(".card-rename").addEventListener("click", () => {
      const t = card.querySelector(".t");
      box.innerHTML = `<input class="rename-input" maxlength="100" value="${esc(t.dataset.name || t.textContent)}"><button type="button" class="btn rename-save">Save</button><span class="card-msg"></span>`;
      box.querySelector(".rename-save").addEventListener("click", async () => {
        const name = box.querySelector(".rename-input").value.trim();
        try {
          await api().adminRename(adminSecret, id, name);
          const row = Object.assign({}, rowsById.get(id) || {}, { name });
          rowsById.set(id, row);
          t.dataset.name = name; t.textContent = t.title = cardTitle(row); card.dataset.text = app.searchIndex(row);
          addAdminButtons(card);
        }
        catch (e) { box.querySelector(".card-msg").textContent = e.message; }
      });
    });
  }

  // ------------------------------------------------------------ one comic
  async function showComic(id) {
    root.innerHTML = header("comic") + `<div id="comic-body">${CC.page.comicShapes()}</div>`;
    const body = $("#comic-body");
    let row;
    try { row = await api().get(id); } catch (e) { body.innerHTML = errorBox(e.message, "Can't load this comic"); return; }
    if (!row) {
      body.innerHTML = '<div class="report app-error"><h2 class="err">Comic not found</h2><p>This share link doesn\'t match any comic in the library; it may have been removed. <a href="./">Back to the library</a></p></div>';
      return;
    }
    // the comic draws out of sight while the shapes stay up, then takes their place in one go
    let failure = null;
    try {
      const link = app.shareLink(id);
      body.insertAdjacentHTML("beforeend", `<div id="comic-ready" class="cc-drawing"><div class="share-bar">Share link: <input readonly class="share-link" value="${esc(link)}"> <button type="button" class="btn copy-btn" data-copy="${esc(link)}">Copy link</button></div><div id="comic-root"></div></div>`);
      wireCopy(body);
      await CC.renderComic(row.data, $("#comic-root"));
      const c = row.data && row.data.case;
      document.title = (c && typeof c.short_title === "string" && c.short_title.trim() ? c.short_title.trim() : String(row.name || "Comic")) + " · Case Comics";
      addEndCard($("#comic-root"));
    } catch (e) { failure = e; }
    const shapes = body.querySelector(".sk-wrap");
    if (shapes) shapes.remove();
    const ready = $("#comic-ready");
    if (ready) ready.classList.remove("cc-drawing");
    if (failure) body.insertAdjacentHTML("beforeend", errorBox(failure.message, "This comic could not be drawn"));
  }

  // the comic's last item: where to go next, so it doesn't just stop
  function addEndCard(root) {
    const grid = root && root.querySelector("main.grid");
    if (!grid) return;
    const remember = root.querySelector('nav.tabs [data-tab="remember"]');
    grid.insertAdjacentHTML("beforeend", '<div class="the-end"><div class="end-title">The end</div><div class="end-links">' +
      (remember ? '<a href="#remember" data-end="remember">Remember this</a>' : "") +
      '<a href="#top" data-end="top">Back to top</a><a href="./">Library</a></div></div>');
    const end = grid.lastElementChild;
    const toRemember = end.querySelector('[data-end="remember"]');
    if (toRemember) toRemember.addEventListener("click", (e) => { e.preventDefault(); remember.click(); window.scrollTo(0, 0); });
    end.querySelector('[data-end="top"]').addEventListener("click", (e) => { e.preventDefault(); window.scrollTo(0, 0); });
  }

  // ------------------------------------------------------------ upload
  function showUpload() {
    pending = null;
    root.innerHTML = header("upload") +
      (uploadsOpen()
        ? '<div class="report upload-intro"><h2>Upload a comic</h2><p>Make a comic JSON with your AI using the <a href="INSTRUCTIONS.md">instructions for your AI</a>, then drop it below. ' +
          'The page draws it and checks it. If the check finds errors, paste the report back to your AI, then drop the fixed file. A comic with errors can\'t be uploaded.</p></div>'
        : `<div class="report upload-intro"><h2>Check a comic</h2><p>${CLOSED} You can still drop a comic JSON here to see it drawn and checked.</p></div>`) +
      '<div class="drop" id="comic-zone"><h3>Drop your comic JSON here</h3><label class="btn">Choose a file<input type="file" id="comic-file" accept=".json,application/json"></label></div>' +
      '<div class="drop" id="digest-zone" style="display:none"><h3>This comic has no digest yet</h3><p>Drop the digest file (.md) the comic was made from, or paste its text below.</p>' +
      '<label class="btn">Choose a file<input type="file" id="digest-file" accept=".md,.txt,text/markdown,text/plain"></label>' +
      '<textarea id="digest-paste" rows="6" placeholder="...or paste the digest text here"></textarea><button type="button" id="digest-use" class="btn">Use this digest</button></div>' +
      '<div id="upload-msg"></div><div id="upload-actions"></div><div id="upload-report"></div><div id="upload-preview"></div>';
    const zone = (id, onText) => {
      const z = $(id);
      ["dragenter", "dragover"].forEach((ev) => z.addEventListener(ev, (e) => { e.preventDefault(); e.stopPropagation(); z.classList.add("over"); }));
      ["dragleave", "drop"].forEach((ev) => z.addEventListener(ev, (e) => { e.preventDefault(); z.classList.remove("over"); }));
      z.addEventListener("drop", (e) => { e.stopPropagation(); const f = e.dataTransfer.files[0]; if (f) readFile(f, onText); });
    };
    zone("#comic-zone", app.loadComicText);
    zone("#digest-zone", app.loadDigestText);
    $("#comic-file").addEventListener("change", (e) => { if (e.target.files[0]) readFile(e.target.files[0], app.loadComicText); });
    $("#digest-file").addEventListener("change", (e) => { if (e.target.files[0]) readFile(e.target.files[0], app.loadDigestText); });
    $("#digest-use").addEventListener("click", () => { const t = $("#digest-paste").value; if (t.trim()) app.loadDigestText(t); });
  }

  app.loadComicText = function (text) {
    if (!root || !root.querySelector("#comic-zone")) showUpload();
    document.body.classList.remove("has-errors");
    ["#upload-msg", "#upload-actions", "#upload-report", "#upload-preview"].forEach((s) => { $(s).innerHTML = ""; });
    $("#digest-zone").style.display = "none";
    const res = CC.parseCase(text);
    if (res.error) { $("#upload-msg").innerHTML = errorBox(res.error, "Can't read this file"); return; }
    const data = res.data;
    if (!data || typeof data !== "object" || Array.isArray(data)) { $("#upload-msg").innerHTML = errorBox("This JSON is not a case comic.", "Can't read this file"); return; }
    pending = data;
    if (typeof pending.digest_text !== "string" || !pending.digest_text.trim()) {
      $("#digest-zone").style.display = "";
      $("#upload-msg").innerHTML = '<div class="report"><p>Your comic is loaded. Now add the digest it was made from.</p></div>';
      return;
    }
    preview();
  };

  app.loadDigestText = function (text) {
    if (!pending) return;
    pending.digest_text = String(text);
    $("#digest-zone").style.display = "none";
    $("#upload-msg").innerHTML = "";
    preview();
  };

  async function preview() {
    const msg = $("#upload-msg"), actions = $("#upload-actions"), report = $("#upload-report"), prev = $("#upload-preview");
    let bytes, nul;
    try { bytes = app.uploadSize(pending); nul = app.findNul(pending); }
    catch (e) {
      msg.innerHTML = errorBox("This file is nested too deeply to be a comic. Ask your AI for a plain comic JSON, then drop the fixed file.", "Can't upload this file");
      return;
    }
    if (bytes > app.MAX_BYTES) {
      msg.innerHTML = errorBox(`This comic is ${Math.round(bytes / 1000)} KB with its digest; the library takes comics up to 900 KB.`, "Too big to upload");
      return;
    }
    if (nul) {
      msg.innerHTML = errorBox(`There is a hidden NUL character in ${nul}. Ask your AI to remove it, then drop the fixed file.`, "Can't upload this file");
      return;
    }
    actions.innerHTML = uploadsOpen()
      ? `<div class="upload-form"><label>Name in the library <input id="upload-name" maxlength="100" value="${esc(app.comicName(pending))}"></label>` +
        '<button type="button" id="upload-btn" class="btn" disabled>Upload</button><span class="upload-note">Checking...</span></div>'
      : '<div class="upload-form"><span class="upload-note">Checking...</span></div>';
    let res;
    try {
      const out = await CC.renderComic(pending, prev);
      res = CC.runChecks(pending, prev, out, report);
    } catch (e) {
      actions.innerHTML = "";
      msg.innerHTML = errorBox(e.message, "This JSON is not a case comic the page can draw");
      return;
    }
    const btn = $("#upload-btn"), note = actions.querySelector(".upload-note");
    if (!uploadsOpen()) {
      const found = res.errors.length ? `${res.errors.length} error(s) in the report.`
        : res.warnings.length ? `${res.warnings.length} warning(s) in the report.` : "All checks passed.";
      note.textContent = `${found} ${CLOSED}`;
      return;
    }
    if (res.errors.length) {
      note.textContent = `Fix the ${res.errors.length} error(s) in the report first: paste the report to your AI, then drop the fixed file here.`;
    } else {
      btn.disabled = false;
      note.textContent = res.warnings.length ? `${res.warnings.length} warning(s) in the report. You can still upload.` : "All checks passed.";
      btn.addEventListener("click", () => upload(btn, note));
    }
  }

  async function upload(btn, note) {
    btn.disabled = true;
    note.textContent = "Uploading...";
    const name = ($("#upload-name").value || "").trim().slice(0, MAX_NAME) || app.comicName(pending);
    $("#upload-msg").innerHTML = "";
    try {
      const { id, existed } = app.readUploadAnswer(await api().upload(name, app.prepareForUpload(pending)));
      const link = app.shareLink(id);
      $("#upload-actions").innerHTML = `<div class="report ok"><h2>${existed ? "Already in the library" : "Uploaded"}</h2>` +
        `<p>Share link: <a class="upload-link" href="${esc(link)}">${esc(link)}</a> <button type="button" class="btn copy-btn" data-copy="${esc(link)}">Copy</button></p></div>`;
      wireCopy($("#upload-actions"));
    } catch (e) {
      btn.disabled = false;
      note.textContent = "Not uploaded.";
      $("#upload-msg").innerHTML = errorBox(e.message, "Upload failed");
    }
  }
})(CC);

if (typeof module !== "undefined") module.exports = CC;
