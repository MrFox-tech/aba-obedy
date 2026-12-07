/* Загрузка вариантов 1–4: свежее меню из открытого API «Обед есть», не ответило за 5 с — снимок menu-pub.js.
   Потом по очереди скрипты из data-run. */
(function () {
  var me = document.currentScript, run = (me.getAttribute('data-run') || '').split(/\s+/).filter(Boolean);
  var API = 'https://nikolay.search-api.ru/food/api/public/menu';
  var done = false;
  function load(i) {
    if (i >= run.length) return;
    var s = document.createElement('script'); s.src = run[i]; s.onload = function () { load(i + 1); };
    document.body.appendChild(s);
  }
  function go(m) {
    if (done) return; done = true;
    if (m && m.days && m.days.length) { window.ABA_MENU_PUB = m; window.ABA_MENU_LIVE = true; }
    load(0);
  }
  var t = setTimeout(function () { go(null); }, 5000);
  fetch(API, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; })
    .then(function (m) { clearTimeout(t); go(m); }, function () { clearTimeout(t); go(null); });
})();
