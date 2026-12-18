/* Runs before first paint: applies the cached theme so a Day-theme user never sees a dark flash. */
(function () {
  try {
    var o = JSON.parse(localStorage.getItem('gd_theme') || 'null'); if (!o) return;
    var mode = o.theme === 'system' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : o.theme;
    document.documentElement.dataset.theme = mode;
    var v = (o.vars || {})[mode] || {};
    for (var k in v) document.documentElement.style.setProperty(k, v[k]);
  } catch (e) {}
})();
