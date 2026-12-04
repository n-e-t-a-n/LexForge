/* Case Comics online app: the library (by subject) and the single comic view.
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
      subjects: async () => rows(await rpc("list_subjects")),
      get: async (id) => rows(await rpc("get_comic", { p_id: id }))[0] || null,
      adminCheck: (secret) => rpc("admin_check", { p_secret: secret }),
      adminRename: (secret, id, name) => rpc("admin_rename_comic", { p_secret: secret, p_id: id, p_name: name }),
      adminDelete: (secret, id) => rpc("admin_delete_comic", { p_secret: secret, p_id: id }),
    };
  };

  if (typeof window === "undefined") return;  // the rest needs a browser

  // ------------------------------------------------------------ page
  const esc = (s) => CC.svg.esc(s ?? "");
  let root = null, adminSecret = null, rowsById = new Map();
  const $ = (sel) => root.querySelector(sel);
  const api = () => window.CC_API || (app._api = app._api || CC.makeApi(CC.config.url, CC.config.key));

  app.shareLink = function (id) {
    const live = (CC.config && CC.config.liveBase) || "https://lex-forge.vercel.app/comics/";
    const base = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : live;
    return `${base}?id=${encodeURIComponent(id)}`;
  };

  const errorBox = (msg, title = "Something went wrong") =>
    `<div class="report app-error"><h2 class="err">${esc(title)}</h2><p class="err">${esc(msg)}</p></div>`;

  // the page header lives in loading.js, which draws it before this file has loaded
  const header = (active) => CC.page.header(active);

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
    }
    setTimeout(() => app.applyTheme(document.documentElement.dataset.theme || "light"), 0);
    if (p.get("id")) return showComic(p.get("id"));
    // the site only opens what is in its library: the old upload address lands there
    if (p.has("upload") && window.history && history.replaceState) history.replaceState(null, "", location.pathname);
    return showLibrary(p.get("subject"));
  };

  // ------------------------------------------------------------ library
  // The library is grouped by subject. The front page lists the subjects that hold comics; a subject opens
  // to one list (its own comics by number, then the ones whose ruling also belongs to it); search looks
  // across every comic. A comic's `subjects` maps each subject it sits under to its place in that list.
  const NOT_FILED = { id: "none", name: "Not yet filed", description: "Comics that have not been placed under a subject yet." };
  let libSubjects = [], openSubject = null;
  const subjectIds = (r) => Object.keys((r && r.subjects) || {});
  const subjectOf = (id) => (id === "none" ? NOT_FILED : libSubjects.find((s) => s.id === id) || null);
  const subjectNames = (r) => subjectIds(r).map(subjectOf).filter(Boolean).map((s) => s.name).sort((a, b) => a.localeCompare(b));
  const comicsOf = (rows, id) => (id === "none" ? rows.filter((r) => !subjectIds(r).length)
    : rows.filter((r) => subjectIds(r).includes(id)).sort((a, b) => a.subjects[id] - b.subjects[id]));
  const plural = (n, one, many) => (n === 1 ? `1 ${one}` : `${n} ${many}`);

  async function showLibrary(subjectId) {
    root.innerHTML = header("library") + `<div id="lib-body">${CC.page.libraryShapes()}</div>`;
    let rows, subjects = [];
    // a library that has no subjects yet (or can't list them) still shows every comic in one list
    const listSubjects = () => (api().subjects ? api().subjects() : Promise.resolve([])).catch(() => []);
    try { [rows, subjects] = await Promise.all([api().list(), listSubjects()]); }
    catch (e) { $("#lib-body").innerHTML = errorBox(e.message, "Can't load the library"); return; }
    renderLibrary(Array.isArray(rows) ? rows : [], Array.isArray(subjects) ? subjects : [], subjectId);
  }

  // the comic's short title; before the library sent one, it was cut out of "Subject: NN Title"
  const cardTitle = (r) => {
    if (typeof r.title === "string" && r.title.trim()) return r.title.trim();
    let t = String(r.name || "");
    if (r.subject && t.startsWith(r.subject + ": ")) t = t.slice(r.subject.length + 2);
    if (r.case_no && t.startsWith(String(r.case_no) + " ")) t = t.slice(String(r.case_no).length + 1);
    return t || r.name;
  };
  // withSubjects: the card also names the comic's subjects (search across the whole library)
  const cardHTML = (r, withSubjects) => `<div class="lib-card" data-id="${esc(r.id)}" data-text="${esc(app.searchIndex(r) + (withSubjects ? " " + subjectNames(r).join(" ") : ""))}">` +
    `<a href="?id=${encodeURIComponent(r.id)}"><div class="t" data-name="${esc(r.name)}" title="${esc(cardTitle(r))}">${esc(cardTitle(r))}</div>` +
    `<div class="gr">${esc(app.caseNumber(r.cite))}</div>${withSubjects && subjectIds(r).length ? `<div class="sub">${esc(subjectNames(r).join(", "))}</div>` : ""}</a><div class="card-admin"></div></div>`;

  const subjectCardHTML = (s, n) => `<div class="subj-card"><h2 class="subj-name"><a class="subj-link" href="?subject=${encodeURIComponent(s.id)}">${esc(s.name)}</a></h2>` +
    (s.description ? `<p class="subj-desc">${esc(s.description)}</p>` : "") +
    `<div class="subj-meta"><span class="subj-count">${plural(n, "comic", "comics")}</span>` +
    (s.set_count ? ` &middot; <a class="subj-sets" href="../?subject=${encodeURIComponent(s.id)}">${plural(s.set_count, "Q&amp;A set", "Q&amp;A sets")}</a>` : "") + "</div></div>";

  function renderLibrary(rows, subjects, subjectId) {
    const body = $("#lib-body");
    rowsById = new Map(rows.map((r) => [String(r.id), r]));
    if (!rows.length) {
      body.innerHTML = '<div class="report">No comics yet.</div>';
      return;
    }
    libSubjects = subjects.filter((s) => s && typeof s.id === "string").sort((a, b) => String(a.name).localeCompare(String(b.name)));
    const grouped = libSubjects.length > 0;
    openSubject = grouped && subjectId && subjectOf(subjectId) && comicsOf(rows, subjectId).length ? subjectOf(subjectId) : null;
    // a subject that is unknown or holds nothing goes to the front page
    if (subjectId && !openSubject && window.history && history.replaceState) history.replaceState(null, "", location.pathname);
    const tools = `<div class="lib-tools"><input id="lib-search" type="search" placeholder="${openSubject ? "Search this subject" : "Search by name or G.R. no."}">` +
      '<button id="manage-btn" type="button" class="btn">Manage</button></div><div id="admin-bar"></div>';
    const none = '<div id="lib-none" class="report" style="display:none">No case matches that search.</div>';
    if (openSubject) {
      const s = openSubject;
      document.title = `${s.name} \u00b7 Case Comics`;
      body.innerHTML = `<div class="subj-head"><a class="subj-back" href="./">&larr; All subjects</a><h2 class="subj-title">${esc(s.name)}</h2>` +
        (s.description ? `<p class="subj-desc">${esc(s.description)}</p>` : "") +
        (s.set_count ? `<a class="subj-sets" href="../?subject=${encodeURIComponent(s.id)}">${plural(s.set_count, "Q&amp;A set", "Q&amp;A sets")} for this subject &rarr;</a>` : "") + "</div>" +
        tools + `<div class="cards">${comicsOf(rows, s.id).map((r) => cardHTML(r)).join("")}</div>` + none;
    } else if (grouped) {
      // the front page: the subjects; every comic's card waits out of sight for a search
      const shown = libSubjects.map((s) => [s, comicsOf(rows, s.id).length]).filter(([, n]) => n > 0);
      const loose = comicsOf(rows, "none").length;
      if (loose) shown.push([NOT_FILED, loose]);
      body.innerHTML = tools + `<div class="subjects">${shown.map(([s, n]) => subjectCardHTML(s, n)).join("")}</div>` +
        `<div class="cards" hidden>${app.groupRows(rows).flatMap((g) => g.items).map((r) => cardHTML(r, true)).join("")}</div>` + none;
    } else {
      body.innerHTML = tools + `<div class="cards">${app.groupRows(rows).flatMap((g) => g.items).map((r) => cardHTML(r)).join("")}</div>` + none;
    }
    $("#lib-search").addEventListener("input", (e) => filterLibrary(e.target.value));
    $("#manage-btn").addEventListener("click", showAdminLogin);
    // the cards pop in, in a quick ripple (25ms apart, the 12th and later together)
    root.querySelectorAll(".subjects .subj-card, .cards:not([hidden]) .lib-card").forEach((c, i) => CC.animateIn(c, "cc-pop", Math.min(i, 11) * 25));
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
    // on the front page the subjects give way to the comics a search finds, and come back when it is cleared
    const subjects = $(".subjects"), cards = $(".cards");
    const searching = !!app.searchMatch && String(q || "").trim() !== "";
    if (subjects) { subjects.hidden = searching; cards.hidden = !searching; }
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
    if (none) none.style.display = shown || (subjects && !searching) ? "none" : "";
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
      bar.innerHTML = `<div class="admin-on">Manage mode: ${$(".subjects") ? "open a subject, or search, to rename or delete a comic" : "rename or delete comics below"}. Deleting can't be undone.</div>`;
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

})(CC);

if (typeof module !== "undefined") module.exports = CC;
