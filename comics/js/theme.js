/* Day or night, set before the page draws: the same saved choice as LexForge ("lexforge-theme"),
   or the system's when there is none. The header's button changes it (js/app.js). */
(function () {
  var theme = "light";
  try {
    var saved = localStorage.getItem("lexforge-theme");
    theme = saved === "dark" || saved === "light" ? saved
      : (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  } catch (e) { /* no storage: day */ }
  document.documentElement.dataset.theme = theme;
})();
