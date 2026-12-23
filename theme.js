// Light and dark mode. Your choice is remembered; until you choose, the page looks like the rest of your device.
(function () {
  var root = document.documentElement, KEY = 'loving-client-theme', device = window.matchMedia('(prefers-color-scheme: dark)');
  function saved() { try { var v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : null; } catch (e) { return null; } }
  function now() { return saved() || (device.matches ? 'dark' : 'light'); }
  function show(t) {
    root.setAttribute('data-theme', t);
    var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#171519' : '#f3eee6';
    document.querySelectorAll('.mode button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mode === t)); });
  }
  show(now());                                   // before anything is drawn, so nothing flashes
  device.addEventListener('change', function () { show(now()); });
  window.addEventListener('storage', function () { show(now()); });
  document.addEventListener('DOMContentLoaded', function () { show(now()); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.mode button'); if (!b) return;
    try { localStorage.setItem(KEY, b.dataset.mode); } catch (err) { /* private window: it still switches, it just isn't remembered */ }
    show(b.dataset.mode);
  });
})();
