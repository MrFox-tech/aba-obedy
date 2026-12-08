/* Вариант 4 «Сборный» */
(function () {
  var A = window.ABA, $ = A.$, esc = A.esc, money = A.money;
  var st = { tab: 'all', v: 0, sm: null, k: { ppl: 20, days: 21, set: 'maxi' } };
  var qd = new URLSearchParams(location.search).get('date');
  if (qd && A.dayByDate(qd)) A.date = qd;
  var FULL = A.SETS[A.SETS.length - 1];
  var ICON = {};
  // иконка раздела — первое блюдо с фото; наш кадр тоже считается (у хлеба и десертов фото ABA нет, 07.12)
  A.CATS.forEach(function (c) { ICON[c[0]] = A.catList(c[0]).filter(function (x) { return A.newPhoto(x) || x.photoUrl; })[0]; });
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function idx() { return A.DAYS.findIndex(function (d) { return d.date === A.date; }); }
  function day() { return A.dayByDate(A.date); }
  function grams(xs) { return xs.reduce(function (t, x) { return t + (+x.weight || 0); }, 0); }

  /* первый экран */
  function hero() {
    var d = day(), rel = A.relDay(d.date), xs = A.setDishes(FULL, d, st.v);
    $('[data-h-rel]').textContent = 'Меню на ' + (rel || A.WD_ACC[A.dt(d.date).getDay()]);
    $('[data-h-date]').textContent = cap(A.dayLong(d.date));
    $('[data-shift="-1"]').disabled = idx() <= 0;
    $('[data-shift="1"]').disabled = idx() >= A.DAYS.length - 1;
    var main = A.mainOf(xs), other = xs.filter(function (x) { return x !== main; }).slice(0, 2);
    $('[data-vis]').innerHTML = (main ? '<button type="button" class="h4__ph h4__ph--1" data-dish="' + main.id + '">' + A.photo(main) +
      '<span class="h4__cap"><small>Второе · меню № ' + (st.v + 1) + '</small><b>' + esc(main.name) + '</b><span>' + A.meta(main) + '</span></span></button>' : '') +
      other.map(function (x, i) { return '<button type="button" class="h4__ph h4__ph--' + (i + 2) + '" data-dish="' + x.id + '" title="' + esc(x.name) + '">' + A.photo(x) + '</button>'; }).join('');
    tick();
  }
  function tick() {
    var d = day(), el = $('[data-cd]'), ms = Date.parse(d.cutoffAt) - Date.now();
    if (ms <= 0) { el.className = 'h4__cd off'; el.textContent = 'Приём заказов на этот день закрыт — выберите следующий'; return; }
    var h = Math.floor(ms / 36e5), m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60, p = function (n) { return ('0' + n).slice(-2); };
    el.className = 'h4__cd';
    el.innerHTML = 'Заказ до ' + esc(d.cutoffTime) + ', ' + A.dayShort(d.cutoffDate) + ' · осталось<b>' + (h >= 48 ? A.plural(Math.floor(h / 24), 'день', 'дня', 'дней') : p(h) + ':' + p(m) + ':' + p(s)) + '</b>';
  }

  /* шапка меню, дни, разделы */
  function head() {
    var d = day(), D = A.dt(d.date);
    $('[data-mn-title]').textContent = 'Меню на ' + A.WD_ACC[D.getDay()] + ', ' + D.getDate() + ' ' + A.MON[D.getMonth()];
    $('[data-mn-dl]').innerHTML = A.isOpen(d) ? 'Приём заказов на этот день — до <b>' + esc(d.cutoffTime) + ', ' + A.dayShort(d.cutoffDate) + '</b>' : 'Приём заказов на этот день закрыт';
    $('[data-closed]').hidden = A.isOpen(d);
    $('[data-closed]').textContent = 'Заказы на ' + D.getDate() + ' ' + A.MON[D.getMonth()] + ' уже не принимаем — меню можно посмотреть, заказать — на следующие дни.';
  }
  function days() {
    var prev = null;
    $('[data-days]').innerHTML = A.DAYS.map(function (d) {
      var D = A.dt(d.date), mon = new Date(D); mon.setDate(D.getDate() - (D.getDay() + 6) % 7);
      var sep = prev && A.ymd(mon) !== prev ? '<span class="wk">след. неделя</span>' : '';
      prev = A.ymd(mon);
      return sep + '<button type="button" data-day="' + d.date + '" class="' + (d.date === A.date ? 'is-on' : '') + (A.isOpen(d) ? '' : ' is-off') + '"><small>' + A.relDay(d.date) + '</small><b>' + A.WD_S[D.getDay()] + '</b> ' + ('0' + D.getDate()).slice(-2) + '.' + ('0' + (D.getMonth() + 1)).slice(-2) + '</button>';
    }).join('');
    // выбранный день — в центр ленты; только по горизонтали: scrollIntoView двигал и страницу, она «дёргалась» (07.12)
    var on = $('[data-days] .is-on'), sc = $('[data-days]');
    if (sc.scrollWidth <= sc.clientWidth) sc = sc.parentNode;
    if (on) { var a = on.getBoundingClientRect(), b = sc.getBoundingClientRect(); sc.scrollLeft += a.left + a.width / 2 - b.left - b.width / 2; }
  }
  function tabs() {
    var t = [['all', 'Всё меню', '<i class="ic"><img src="assets/title-pic.svg" alt=""></i>'], ['sets', 'Комплексные обеды', '<i>' + A.photo(A.partDish(day(), 'MAIN')) + '</i>'], ['day', 'Блюда дня', '<i>' + A.photo(A.partDish(day(), 'SOUP')) + '</i>']]
      .concat(A.CATS.filter(function (c) { return A.catList(c[0]).length; }).map(function (c) { return [c[0], c[1], '<i>' + A.photo(ICON[c[0]]) + '</i>']; }));
    $('[data-tabs]').innerHTML = t.map(function (x) { return '<button type="button" data-tab="' + x[0] + '" class="' + (st.tab === x[0] ? 'is-on' : '') + '">' + x[2] + x[1] + '</button>'; }).join('');
  }

  /* комплексы */
  var MAXG = 1;
  function setTile(s, d) {
    var v = s.v[st.v] ? st.v : 0, xs = A.setDishes(s, d, v), open = A.isOpen(d), g = grams(xs);
    var cover = A.setCover(s.key);
    var pic = cover ? '<img src="' + esc(cover) + '" alt="' + esc(s.title) + '" loading="lazy">' : '<div class="k1__m n' + Math.min(xs.length, 4) + '">' + xs.slice(0, 4).map(function (x) { return A.photo(x); }).join('') + '</div>' +
      (xs.length > 1 ? '<span class="k4t__dots">' + xs.slice(0, 4).map(function (x, i) { return '<i' + (i ? '' : ' class="is-on"') + '></i>'; }).join('') + '</span>' : '');
    return '<article class="k4t" data-open-set="' + s.key + '">' +
      '<div class="k4t__p">' + pic + (s.v[1] ? '<span class="k1__n">Меню № ' + (v + 1) + '</span>' : '') + (/хит/i.test(s.title) ? '<span class="k1__hit">Хит</span>' : '') + '</div>' +
      '<div class="k4t__b"><div class="k4t__t">' + esc(s.title) + '</div><div class="k4t__s">' + esc(s.sub) + '</div>' +
      '<div class="sat"><div class="sat__l"><span>Сытость: <b>' + g + ' г</b></span><span>' + A.kcal(xs) + ' ккал</span></div><div class="sat__m"><i style="width:' + Math.round(g / MAXG * 100) + '%"></i></div></div>' +
      '<div class="tgs">' + xs.map(function (x) { return '<span class="tg">' + esc(x.name) + '</span>'; }).join('') + '</div>' +
      '<div class="k4t__f"><span class="pr"><b>' + money(s.price) + '</b> <span>/ за персону</span></span>' +
      '<button type="button" class="btn btn--red" data-buy-set="' + s.key + '"' + (open ? '' : ' disabled') + '>' + (open ? 'В корзину' : 'Закрыто') + '</button></div></div></article>';
  }
  // телефон: фото комплекса листаются по одному (08.12) — точки за листанием
  document.addEventListener('scroll', function (e) {
    var m = e.target;
    if (!m.classList || !m.classList.contains('k1__m')) return;
    var i = Math.round(m.scrollLeft / m.clientWidth), ds = m.parentNode.querySelectorAll('.k4t__dots i');
    for (var j = 0; j < ds.length; j++) ds[j].classList.toggle('is-on', j === i);
  }, true);
  function dishTile(x, d, label) {
    var open = A.isOpen(d), k = 'dish|' + d.date + '|' + x.id, line = A.findLine(k);
    var b = !open ? '<button type="button" class="btn btn--out" disabled>Закрыто</button>' : line ? A.qtyHtml(line.q, k) : '<button type="button" class="btn btn--out" data-buy-dish="' + x.id + '">В корзину</button>';
    return '<article><div class="d1__p" data-dish="' + x.id + '">' + A.photo(x) + '</div><div class="d1__b">' +
      (label ? '<div class="d1__k">' + esc(label) + '</div>' : '') +
      '<button type="button" class="dish__n" data-dish="' + x.id + '">' + esc(x.name) + '</button><div class="dish__m">' + A.meta(x) + '</div>' +
      (x.composition ? '<div class="dish__c">' + esc(x.composition) + '</div>' : '') +
      '<div class="d1__f"><span class="pr"><b>' + money(x.price) + '</b></span>' + b + '</div></div></article>';
  }
  function seg() {
    var d = day();
    return '<div class="seg">' + [0, 1].map(function (v) { var m = A.mainOf(A.setDishes(FULL, d, v)); return '<button type="button" data-v="' + v + '" class="' + (st.v === v ? 'is-on' : '') + '"><i>' + A.photo(m) + '</i>Меню № ' + (v + 1) + '</button>'; }).join('') + '</div>';
  }
  function grp(t, sub, html, right) { return '<div class="grp"><div class="gh"><div class="gh__t"><h3>' + t + '</h3>' + (sub ? '<span>' + sub + '</span>' : '') + '</div>' + (right || '') + '</div>' + html + '</div>'; }
  function body() {
    var d = day(), t = st.tab, out = '';
    MAXG = Math.max.apply(null, A.SETS.map(function (s) { return grams(A.setDishes(s, d, s.v[st.v] ? st.v : 0)); }));
    if (t === 'all' || t === 'sets') out += grp('Комплексные обеды', 'цена за персону · два меню на выбор', '<div class="k4g">' + A.SETS.map(function (s) { return setTile(s, d); }).join('') + '</div>', seg());
    // «Всё меню» — каждый раздел одной лентой с прокруткой вбок и кнопкой «Все N»; вкладка раздела — сеткой целиком
    var row = t === 'all';
    var right = function (key, n) { return row ? '<div class="gh__r"><button type="button" class="rn" data-rn="-1" aria-label="Назад"></button><button type="button" class="rn rn--r" data-rn="1" aria-label="Дальше"></button><button type="button" class="gh__all" data-tab="' + key + '">Все ' + n + ' →</button></div>' : ''; };
    if (t === 'all' || t === 'day') {
      var dd = A.dayDishes(d);
      out += grp('Блюда дня', 'можно взять поштучно', '<div class="d1' + (row ? ' row' : '') + '">' + dd.map(function (x) {
        var n = /2$/.test(x.part) ? ' · меню № 2' : /^(MAIN|SOUP|SALAD)$/.test(x.part) ? ' · меню № 1' : '';
        return dishTile(x, d, A.label(x) + n);
      }).join('') + '</div>', right('day', dd.length));
    }
    A.CATS.forEach(function (c) {
      if (t !== 'all' && t !== c[0]) return;
      var xs = A.catList(c[0]); if (!xs.length) return;
      out += grp(c[1], A.plural(xs.length, 'позиция', 'позиции', 'позиций') + ' · каждый день', '<div class="d1' + (row ? ' row' : '') + '">' + xs.map(function (x) { return dishTile(x, d); }).join('') + '</div>', right(c[0], xs.length));
    });
    $('[data-body]').innerHTML = out;
  }

  /* неделя */
  // на телефоне недели — вкладками (data-wk у дней), дни списком; на ПК видны все недели сразу
  var WK_T = ['Эта неделя', 'Следующая неделя', 'Через две недели'], WK_S = ['Эта неделя', 'Следующая', 'Через две'];
  function week() {
    var prev = null, h = '', wn = 0, tabs = [], cur = 0;
    A.DAYS.forEach(function (d) {
      var D = A.dt(d.date), mon = new Date(D); mon.setDate(D.getDate() - (D.getDay() + 6) % 7);
      if (A.ymd(mon) !== prev) { h += '<div class="wk4__sep">' + WK_T[wn] + '</div>'; tabs.push({ t: WK_S[wn], a: D, b: D }); wn++; prev = A.ymd(mon); }
      tabs[wn - 1].b = D; if (d.date === A.date) cur = wn - 1;
      h += '<button type="button" data-wk="' + (wn - 1) + '" class="wd' + (d.date === A.date ? ' is-on' : '') + (A.isOpen(d) ? '' : ' is-off') + '" data-go="' + d.date + '"><div class="wd__d"><b>' + A.WD[D.getDay()] + '</b>' + (A.relDay(d.date) ? '<span class="is-rel">' + A.relDay(d.date) + '</span>' : '') + '<span class="wd__dt' + (A.relDay(d.date) ? ' is-hid' : '') + '">' + D.getDate() + ' ' + A.MON_S[D.getMonth()] + '</span></div>' +
        [0, 1].map(function (v) { var xs = A.setDishes(FULL, d, v), x = A.mainOf(xs); return x ? '<div class="wd__m"><i>' + A.photo(x) + '</i><span><u>№' + (v + 1) + '</u> ' + esc(x.name) + '</span></div>' : ''; }).join('') + '</button>';
    });
    $('[data-week]').innerHTML = h;
    $('[data-week]').dataset.wkOn = cur;
    $('[data-wk-tabs]').innerHTML = tabs.map(function (t, i) {
      var r = t.a.getDate() + (t.a.getMonth() !== t.b.getMonth() ? ' ' + A.MON_S[t.a.getMonth()] : '') + (t.b > t.a ? '–' + t.b.getDate() : '') + ' ' + A.MON_S[t.b.getMonth()];
      return '<button type="button" data-wk-tab="' + i + '" class="' + (i === cur ? 'is-on' : '') + '">' + t.t + '<small>' + r + '</small></button>';
    }).join('');
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-wk-tab]'); if (!el) return;
    $('[data-week]').dataset.wkOn = el.dataset.wkTab;
    A.$$('[data-wk-tab]').forEach(function (b) { b.classList.toggle('is-on', b === el); });
  });
  function weekText() {
    return A.DAYS.map(function (d) {
      return A.dayShort(d.date) + '\n' + [0, 1].map(function (v) { return '  Меню № ' + (v + 1) + ': ' + A.setDishes(FULL, d, v).map(function (x) { return x.name; }).join(', '); }).join('\n');
    }).join('\n') + '\n\nЗаказ на день — до ' + A.cutTime + ' накануне. ' + location.href.split('?')[0];
  }

  /* калькулятор */
  // окно дня из «Меню на две недели»: меню № 1 и № 2, добавки дня, состав комплексов; страница остаётся на месте
  // под кнопкой «+ № N» — «в корзине: 2» (07.12: «+ № 2 · 3» на кнопке и общая строка над кнопками путали)
  // 08.12 (пользователь): количество комплекса — и руками: поле под «+ № N», 30 обедов вписать сразу
  function dkQ(ds, k, v) {
    var n = A.setCount(ds, k, v);
    return '<label class="dk__n' + (n ? ' is-on' : '') + '"><input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" placeholder="0" data-dkq="' + k + ':' + v + '" value="' + (n || '') + '" aria-label="Количество, Меню № ' + (v + 1) + '"> шт.</label>';
  }
  // вписали число: ставим ровно столько (строки с добавками не трогаем — их вычитаем из итога)
  function dkSet(inp, fin) {
    var pk = inp.dataset.dkq.split(':'), v = +pk[1], raw = inp.value.replace(/\D/g, '');
    if (raw !== inp.value) inp.value = raw;
    if (raw === '' && !fin) return;
    var want = Math.min(999, +raw || 0), all = A.setCount(modalDay, pk[0], v);
    var plain = A.findLine(A.lineKey({ t: 'set', d: modalDay, k: pk[0], v: v, a: [] }));
    var other = all - (plain ? plain.q : 0);
    A.setSetQty(modalDay, pk[0], v, Math.max(0, want - other));
    var n = A.setCount(modalDay, pk[0], v);
    if (fin) inp.value = n || '';
    inp.parentNode.classList.toggle('is-on', n > 0);
  }
  document.addEventListener('input', function (e) { if (e.target.matches && e.target.matches('[data-dkq]')) dkSet(e.target, false); });
  document.addEventListener('change', function (e) { if (e.target.matches && e.target.matches('[data-dkq]')) dkSet(e.target, true); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches && e.target.matches('[data-dkq]')) e.target.blur(); });
  document.addEventListener('focusin', function (e) { if (e.target.matches && e.target.matches('[data-dkq]')) e.target.select(); });
  // клик по комплексу: его блюда в «Меню № 1/№ 2» яркие, остальные бледнеют; «+ № N» — только колонка N.
  // 07.12 сперва было по наведению — пользователь: «лучше по клику». card = null — снять подсветку.
  // телефон: в окне дня одно меню за раз — переключатель «Меню № 1 | № 2» (08.12, пользователь: компактнее)
  var dmV = 0;
  function dmSwitch(v) {
    var box = $('.dm4'); if (!box) return;
    dmV = +v; box.dataset.v = dmV;
    [].forEach.call(box.querySelectorAll('[data-dmv]'), function (b) { b.classList.toggle('is-on', +b.dataset.dmv === dmV); });
  }
  function dkLight(card, btn) {
    var box = $('.dm4'); if (!box) return;
    var parts = card ? card.dataset.dkp.split(' ') : [], v = btn ? btn.dataset.dk.split(':')[1] : null;
    if (v != null) dmSwitch(v);
    box.classList.toggle('is-hl', !!card);
    [].forEach.call(box.querySelectorAll('.dk'), function (c) { c.classList.toggle('is-sel', c === card); });
    [].forEach.call(box.querySelectorAll('.dm4__i'), function (i) {
      i.classList.toggle('is-in', !!card && parts.indexOf(i.dataset.pt) >= 0 && (v == null || i.closest('[data-col]').dataset.col === v));
    });
  }
  function dayModal(ds) {
    var d = A.dayByDate(ds), open = A.isOpen(d), rel = A.relDay(ds);
    modalDay = ds;
    var col = function (v) {
      var xs = A.setDishes(FULL, d, v);
      return '<div class="dm4__c" data-col="' + v + '"><div class="dm4__h">Меню № ' + (v + 1) + '<span>' + grams(xs) + ' г · ' + A.kcal(xs) + ' ккал</span></div>' + xs.map(function (x) {
        return '<button type="button" class="dm4__i" data-pt="' + A.base(x.part) + '" data-dish-day="' + x.id + '"><i>' + A.photo(x) + '</i><span><small>' + esc(A.label(x)) + '</small><b>' + esc(x.name) + '</b><em>' + A.meta(x) + '</em></span></button>';
      }).join('') + '</div>';
    };
    var ex = ['DESSERT', 'DRINK'].map(function (p) { return A.partDish(d, p); }).filter(Boolean);
    var T = { MAIN: 'второе', SOUP: 'суп', SALAD: 'салат', BREAD: 'пирожок' };
    A.openModal('<div class="dm4" data-v="' + dmV + '"><div class="dm4__top"><h3>' + cap(A.dayLong(ds)) + (rel ? ' <em>' + rel + '</em>' : '') + '</h3>' +
      '<div class="dish__m">' + (open ? 'Заказ на этот день — до ' + esc(d.cutoffTime) + ', ' + A.dayShort(d.cutoffDate) : 'Приём заказов на этот день закрыт') + '</div></div>' +
      '<div class="seg dm4__seg">' + [0, 1].map(function (v) { return '<button type="button" data-dmv="' + v + '" class="' + (dmV === v ? 'is-on' : '') + '">Меню № ' + (v + 1) + '</button>'; }).join('') + '</div>' +
      '<div class="dm4__g">' + col(0) + col(1) + '</div>' +
      (ex.length ? '<div class="dm4__x"><b>К обеду в этот день</b>' + ex.map(function (x) {
        return '<button type="button" class="dm4__xi" data-dish-day="' + x.id + '"><i>' + A.photo(x) + '</i><span>' + esc(x.name) + '</span><em>' + money(x.price) + '</em></button>';
      }).join('') + '</div>' : '') +
      '<div class="dm4__s"><div class="dm4__sh">Комплексы на этот день<span>цена за персону · в корзину сразу на ' + A.dayShort(ds) + ' · нажмите на комплекс — покажем состав</span></div><div class="dk-g">' + A.SETS.map(function (s) {
        var xs = A.setDishes(s, d, 0);
        return '<div class="dk' + (/хит/i.test(s.title) ? ' dk--hit' : '') + '" data-dkp="' + s.v[0].map(A.base).join(' ') + '"><div class="dk__t"><b>' + esc(s.title) + '</b><em>' + money(s.price) + '</em></div>' +
          '<div class="dk__ph">' + xs.map(function (x) { return '<i title="' + esc(x.name) + '">' + A.photo(x) + '</i>'; }).join('') + '</div>' +
          '<div class="dk__s">' + s.v[0].map(function (p) { return T[A.base(p)] || ''; }).filter(Boolean).join(' + ') + '</div>' +
          '<div class="dk__k">' + grams(xs) + ' г · ' + A.kcal(xs) + ' ккал</div>' +
          (open ? '<div class="dk__b">' + (s.v[1] ? [0, 1] : [0]).map(function (v) {
            return '<div class="dk__bv"><button type="button" data-dk="' + s.key + ':' + v + '">+ № ' + (v + 1) + '</button>' + dkQ(ds, s.key, v) + '</div>';
          }).join('') + '</div>' : '') + '</div>';
      }).join('') + '</div></div>' +
      '<div class="dm4__ft">' + (open ? '<button type="button" class="btn btn--red" data-day-order="' + ds + '">Заказать на этот день</button>' : '<button type="button" class="btn btn--out" disabled>Приём закрыт</button>') + '</div></div>');
    $('[data-md-box]').classList.add('is-wide');
  }
  // блюдо из окна дня: карточка блюда — «в корзину» на день этого окна, меню страницы не трогаем
  var modalDay = null, backTo = null;
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-dish-day]'); if (!el) return;
    var keep = A.date; A.date = modalDay;
    A.openDish(el.dataset.dishDay);
    A.date = keep; backTo = modalDay;
  });
  // карточка блюда, открытая из окна дня: закрытие и «в корзину» возвращают в окно дня
  document.addEventListener('click', function (e) {
    if (!backTo) return;
    var t = e.target, buy = t.closest('[data-md-box] [data-buy-dish]');
    if (buy) { A.addLine({ t: 'dish', d: backTo, id: buy.dataset.buyDish, q: 1 }); }
    else if (!(t.closest('[data-md-close]') || t === $('[data-md]'))) return;
    e.stopPropagation(); e.preventDefault();
    var d = backTo; backTo = null; dayModal(d);
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !backTo || $('[data-md]').hidden) return;
    e.stopPropagation(); var d = backTo; backTo = null; dayModal(d);
  }, true);

  // что входит в комплекс: части (✓/—) и пример на выбранный день — фото и названия блюд меню № 1
  function kcomp(s) {
    var d = day(), xs = A.setDishes(s, d, 0), has = s.v[0].map(A.base);
    var parts = [['MAIN', 'Второе'], ['SOUP', 'Суп'], ['SALAD', 'Салат'], ['BREAD', 'Пирожок']];
    return '<div class="kc"><div class="kc__p">' + parts.map(function (p) { var on = has.indexOf(p[0]) >= 0; return '<span class="' + (on ? 'on' : '') + '">' + (on ? '✓ ' : '') + p[1] + '</span>'; }).join('') + '</div>' +
      '<div class="kc__l">Например, на ' + A.dayShort(d.date) + ' (меню № 1) · ' + grams(xs) + ' г · ' + A.kcal(xs) + ' ккал:</div>' +
      '<div class="kc__d">' + xs.map(function (x) { return '<button type="button" data-dish="' + x.id + '"><i>' + A.photo(x) + '</i><span>' + esc(x.name) + '</span></button>'; }).join('') + '</div></div>';
  }
  function calc() {
    var k = st.k, s = A.setByKey(k.set), sum = k.ppl * k.days * s.price;
    $('[data-k]').innerHTML = '<div>' +
      '<div class="kr"><div class="kr__l">Сколько человек обедает<b>' + k.ppl + '</b></div><input type="range" min="5" max="200" step="5" value="' + k.ppl + '" data-k-ppl></div>' +
      '<div class="kr"><div class="kr__l">Период</div><div class="pills">' + [[5, 'Неделя'], [10, 'Две недели'], [21, 'Месяц<small> (21 раб. день)</small>']].map(function (p) { return '<button type="button" data-k-days="' + p[0] + '" class="' + (k.days === p[0] ? 'is-on' : '') + '">' + p[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="kr"><div class="kr__l">Комплекс</div><div class="pills">' + A.SETS.map(function (x) { return '<button type="button" data-k-set="' + x.key + '" class="' + (k.set === x.key ? 'is-on' : '') + '"><span>' + esc(x.title) + '</span><small>' + x.price + ' ₽</small></button>'; }).join('') + '</div>' +
      kcomp(s) + '</div>' +
      '</div><div class="kres"><small>' + k.ppl + ' чел. × ' + k.days + ' дн. × ' + money(s.price) + '</small><b>' + money(sum) + '</b><span>«' + esc(s.title) + '»: ' + esc(s.sub.toLowerCase()) + '. ' + (k.ppl * s.price >= 4500 ? 'Доставка бесплатно.' : 'Доставка бесплатно при заказе на день от 4 500 ₽.') + '</span>' +
      '<button type="button" class="btn" data-scroll="#zayavka">Обсудить с менеджером</button></div>';
  }

  /* окно комплекса — как карточка товара ABA (из варианта 1) */
  function setModal(big) {
    var s = A.setByKey(st.sm.k), d = st.sm.d ? A.dayByDate(st.sm.d) : day(), v = st.sm.v, xs = A.setDishes(s, d, v), adds = A.setAdds(s, d, v), open = A.isOpen(d);
    var sum = s.price + adds.reduce(function (t, x) { return t + (st.sm.a[x.id] ? +x.price : 0); }, 0);
    var cover = A.setCover(s.key);
    big = big || (cover ? 'cover' : xs[0]);
    var alt = esc('Комплексный обед «' + s.title + '»'), bigHtml = big === 'cover' ? '<img src="' + esc(cover) + '" alt="' + alt + '">' : A.photo(big);
    // переключение меню/фото внутри открытого окна: высота не уменьшается и прокрутка остаётся — окно не прыгает
    var box = $('[data-md-box]'), re = !$('[data-md]').hidden && box.querySelector('.sm'), h = box.offsetHeight, sc = box.scrollTop;
    var tot = {}; ['calories', 'protein', 'fat', 'carbs'].forEach(function (f) { var n = 0, has = false; xs.forEach(function (x) { if (x[f] != null && !isNaN(+x[f])) { n += +x[f]; has = true; } }); tot[f] = has ? Math.round(n) : null; });
    var kb = A.kbju(tot);
    A.openModal('<div class="sm"><div class="sm__g"><div class="sm__th">' + (cover ? '<button type="button" data-sm-th="cover" class="' + (big === 'cover' ? 'is-on' : '') + '"><img src="' + esc(cover) + '" alt="' + alt + '"></button>' : '') +
      xs.map(function (x) { return '<button type="button" data-sm-th="' + x.id + '" class="' + (x === big ? 'is-on' : '') + '">' + A.photo(x) + '</button>'; }).join('') + '</div>' +
      '<div class="sm__big">' + bigHtml + '</div>' + (kb ? '<div class="sm__kb"><b>КБЖУ комплекса · Меню № ' + (v + 1) + '</b>' + kb + '</div>' : '') + '</div>' +
      '<div><h3>' + esc(s.title) + '</h3><div class="sm__lbl">Состав на ' + A.dayShort(d.date) + '</div>' +
      (s.v[1] ? '<div class="seg" style="background:var(--gray);margin-bottom:10px">' + [0, 1].map(function (i) { return '<button type="button" data-sm-v="' + i + '" class="' + (v === i ? 'is-on' : '') + '">Меню № ' + (i + 1) + '</button>'; }).join('') + '</div>' : '') +
      '<div class="sm__box"><b class="n">' + esc(s.sub) + ' · ' + grams(xs) + ' г · ' + A.kcal(xs) + ' ккал</b><div class="tgs">' + xs.map(function (x) { return '<span class="tg">' + esc(x.name) + '</span>'; }).join('') + '</div>' +
      (adds.length ? '<div class="adds">' + adds.map(function (x) { return '<label class="add"><input type="checkbox" data-sm-add="' + x.id + '"' + (st.sm.a[x.id] ? ' checked' : '') + '>' + esc(x.name) + '<em>+' + money(x.price) + '</em></label>'; }).join('') + '</div>' : '') +
      '<div class="sm__row"><span class="pr"><b>' + money(sum) + '</b> <span>/ за персону</span>' + '</span>' + (open ? A.qtyHtml(st.sm.q, 'sm') + '<button type="button" class="btn btn--red" data-sm-buy>В корзину</button>' : '<span class="dish__m">Приём закрыт</span>') + '</div>' + (st.sm.q > 1 ? '<div class="sm__tot">' + A.plural(st.sm.q, 'персона', 'персоны', 'персон') + ' × ' + money(sum) + ' = <b>' + money(sum * st.sm.q) + '</b></div>' : '') + '</div>' +
      '<ul class="sm__list">' + xs.map(function (x) { return '<li><button type="button" data-dish="' + x.id + '">' + esc(x.name) + '</button><small>' + A.meta(x) + '</small></li>'; }).join('') + '</ul></div></div>');
    box.classList.add('is-wide');
    // телефон: цена и «В корзину» — последним в окне, чтобы прилипали к низу шторки (08.12)
    if (matchMedia('(max-width:760px)').matches) { var row = box.querySelector('.sm__row'); if (row) box.querySelector('.sm').appendChild(row); }
    box.style.minHeight = re ? h + 'px' : ''; if (re) box.scrollTop = sc;
  }

  function all() {
    hero(); head(); days(); tabs(); week();
    var b = $('[data-body]'); b.classList.add('is-out');
    setTimeout(function () { body(); b.classList.remove('is-out'); }, 120);
    history.replaceState(null, '', '?date=' + A.date);
  }

  document.addEventListener('click', function (e) {
    var t = e.target, el;
    if ((el = t.closest('[data-shift]'))) { var i = idx() + (+el.dataset.shift); if (A.DAYS[i]) { A.date = A.DAYS[i].date; all(); } return; }
    if ((el = t.closest('[data-day]'))) { A.date = el.dataset.day; all(); return; }
    if ((el = t.closest('[data-go]'))) { dayModal(el.dataset.go); return; }
    if ((el = t.closest('[data-dmv]'))) { dmSwitch(el.dataset.dmv); return; }
    if ((el = t.closest('[data-dk]'))) {
      var pk = el.dataset.dk.split(':'); A.addLine({ t: 'set', d: modalDay, k: pk[0], v: +pk[1], a: [], q: 1 });
      dkLight(el.closest('.dk'), el);
      var qn = A.setCount(modalDay, pk[0], +pk[1]), qi = el.parentNode.querySelector('[data-dkq]');
      if (qi) { qi.value = qn || ''; qi.parentNode.classList.toggle('is-on', qn > 0); }
      // подпись — из данных, не из текста: при быстром повторном клике запоминалось «✓ добавлено» (07.12)
      el.textContent = '✓ +1'; el.classList.add('is-ok'); clearTimeout(el._t);
      el._t = setTimeout(function () { if (el.isConnected) { el.textContent = '+ № ' + (+pk[1] + 1); el.classList.remove('is-ok'); } }, 1000); return;
    }
    if (t.closest('.dk__n')) return;  // поле количества — не подсветка комплекса
    if ((el = t.closest('.dm4 .dk'))) { dkLight(el.classList.contains('is-sel') ? null : el, null); return; }
    if ((el = t.closest('[data-day-order]'))) { A.date = el.dataset.dayOrder; A.closeModal(); $('[data-md-box]').classList.remove('is-wide'); all(); $('#menu').scrollIntoView({ behavior: 'smooth' }); return; }
    if ((el = t.closest('[data-rn]'))) { var r = el.closest('.grp').querySelector('.d1.row'); r.scrollBy({ left: el.dataset.rn * r.clientWidth * 0.75, behavior: 'smooth' }); return; }
    if ((el = t.closest('[data-tab]'))) {
      st.tab = el.dataset.tab; tabs(); body();
      var top = $('#menu .dt-w').getBoundingClientRect().top + scrollY - 80; if (scrollY > top) scrollTo({ top: top, behavior: 'smooth' });
      return;
    }
    if ((el = t.closest('[data-v]'))) { st.v = +el.dataset.v; body(); hero(); return; }
    if ((el = t.closest('[data-buy-set]'))) {
      var k = el.dataset.buySet, s = A.setByKey(k); A.addLine({ t: 'set', d: A.date, k: k, v: s.v[st.v] ? st.v : 0, a: [], q: 1 });
      var b = $('[data-buy-set="' + k + '"]'); if (b) { b.textContent = 'Добавлено ✓'; setTimeout(function () { if (b.isConnected) b.textContent = 'В корзину'; }, 1300); }
      e.stopPropagation(); return;
    }
    // плашка «входит в комплексы» в окне блюда — окно этого комплекса на день блюда
    if ((el = t.closest('[data-open-set-day]'))) { var ps = el.dataset.openSetDay.split('|'); backTo = null; st.sm = { k: ps[0], v: +ps[1], q: 1, a: {}, d: ps[2] }; setModal(); return; }
    if ((el = t.closest('[data-open-set]'))) { st.sm = { k: el.dataset.openSet, v: st.v, q: 1, a: {} }; setModal(); return; }
    if ((el = t.closest('[data-sm-th]'))) { setModal(el.dataset.smTh === 'cover' ? 'cover' : A.DISH[el.dataset.smTh]); return; }
    if ((el = t.closest('[data-sm-v]'))) { st.sm.v = +el.dataset.smV; st.sm.a = {}; setModal(); return; }
    if ((el = t.closest('[data-qty="sm"] [data-step]'))) { st.sm.q = Math.max(1, st.sm.q + (+el.dataset.step)); setModal(); return; }
    if (t.closest('[data-sm-buy]')) {
      A.addLine({ t: 'set', d: st.sm.d || A.date, k: st.sm.k, v: st.sm.v, a: Object.keys(st.sm.a).filter(function (id) { return st.sm.a[id]; }), q: st.sm.q });
      A.closeModal(); $('[data-md-box]').classList.remove('is-wide'); A.openCart(true); return;
    }
    if ((el = t.closest('[data-k-days]'))) { st.k.days = +el.dataset.kDays; calc(); return; }
    if ((el = t.closest('[data-k-set]'))) { st.k.set = el.dataset.kSet; calc(); return; }
    if (t.closest('[data-print]')) { print(); return; }
    if (t.closest('[data-copy-week]')) {
      var txt = weekText(), ok = function () { $('[data-copy-ok]').hidden = false; setTimeout(function () { $('[data-copy-ok]').hidden = true; }, 2000); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(ok);
      else { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); ok(); }
    }
  }, true);
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.matches('[data-sm-add]')) { st.sm.a[t.dataset.smAdd] = t.checked; setModal(); return; }
    if (t.closest('[data-qty="sm"]')) { st.sm.q = Math.max(1, parseInt(t.value, 10) || 1); setModal(); return; }
    if (t.matches('[data-k-ppl]')) calc();
  });
  // FAQ: плавное раскрытие там, где нет ::details-content (Safari/iPhone — 08.12, пользователь). Открыт один вопрос:
  // name="faq" снимаем, иначе браузер сам мгновенно закрывает соседа и анимация ломается
  if (!(window.CSS && CSS.supports && CSS.supports('selector(::details-content)'))) {
    var faqAnim = function (d, open) {
      var from = d.offsetHeight, to;
      if (open) { d.classList.remove('is-closing'); d.open = true; to = d.offsetHeight; }
      else { d.open = false; to = d.offsetHeight; d.open = true; d.classList.add('is-closing'); }
      clearTimeout(d._ft);
      d.style.overflow = 'hidden'; d.style.transition = 'none'; d.style.height = from + 'px';
      d.offsetHeight;  // зафиксировать начальную высоту
      d.style.transition = 'height .28s ease'; d.style.height = to + 'px';
      d._ft = setTimeout(function () { if (!open) d.open = false; d.classList.remove('is-closing'); d.style.height = d.style.overflow = d.style.transition = ''; }, 300);
    };
    [].forEach.call(document.querySelectorAll('.faq details[name]'), function (d) { d.dataset.grp = d.getAttribute('name'); d.removeAttribute('name'); });
    document.addEventListener('click', function (e) {
      var sm = e.target.closest('.faq summary'); if (!sm) return;
      e.preventDefault();
      var d = sm.parentNode, open = !d.open || d.classList.contains('is-closing');
      if (open) [].forEach.call(document.querySelectorAll('.faq details[open]'), function (o) { if (o !== d && !o.classList.contains('is-closing')) faqAnim(o, false); });
      faqAnim(d, open);
    });
  }
  document.addEventListener('input', function (e) { if (e.target.matches('[data-k-ppl]')) { st.k.ppl = +e.target.value; e.target.closest('.kr').querySelector('b').textContent = st.k.ppl; } });
  // окно блюда как окно комплекса: фото слева квадратом, справа описание и «входит в комплексы» на этот день
  var od = A.openDish; A.openDish = function (id) {
    var box = $('[data-md-box]'), x = A.DISH[id], d = A.dayByDate(A.date);
    box.classList.remove('is-wide'); od(id); box.classList.add('is-dish');
    var b = box.querySelector('.md__b'); if (!b || !x || !d) return;
    var inSets = []; A.SETS.forEach(function (s) { [0, 1].forEach(function (v) {
      if (s.v[v] && A.setDishes(s, d, v).some(function (y) { return y.id === x.id; })) inSets.push('<button type="button" class="tg" data-open-set-day="' + s.key + '|' + v + '|' + d.date + '">' + esc(s.title) + (s.v[1] ? ' · № ' + (v + 1) : '') + ' <b>' + A.money(s.price) + '</b></button>');
    }); });
    if (inSets.length) b.querySelector('.md__ft').insertAdjacentHTML('beforebegin', '<div class="md__in"><b>Входит в комплексы на ' + A.dayShort(d.date) + '</b><div class="tgs">' + inSets.join('') + '</div></div>');
  };

  // стрелки рядов дней и разделов — видны, только когда есть куда листать
  function swNav() {
    A.$$('.sw').forEach(function (w) {
      var sc = w.querySelector('.dt,.cl');
      w.classList.toggle('can-l', sc.scrollLeft > 4);
      w.classList.toggle('can-r', sc.scrollLeft + sc.clientWidth < sc.scrollWidth - 4);
    });
  }
  A.$$('.sw .dt,.sw .cl').forEach(function (sc) { sc.addEventListener('scroll', swNav, { passive: true }); });
  window.addEventListener('resize', swNav);
  setInterval(swNav, 700);
  // перетаскивание мышью и колесо — ряды дней, разделов и ленты блюд; после перетаскивания клик не срабатывает
  var drag = null, moved = false;
  document.addEventListener('mousedown', function (e) {
    var sc = e.button === 0 && e.target.closest('.sw .dt, .sw .cl, .mn4 .d1.row');
    if (!sc || e.target.closest('input, .qty')) return;
    drag = { sc: sc, x: e.clientX, left: sc.scrollLeft }; moved = false;
  });
  document.addEventListener('mousemove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x;
    if (!moved && Math.abs(dx) > 5) { moved = true; drag.sc.classList.add('is-drag'); }
    if (moved) { drag.sc.scrollLeft = drag.left - dx; e.preventDefault(); }
  });
  document.addEventListener('mouseup', function () { if (drag) drag.sc.classList.remove('is-drag'); drag = null; });
  document.addEventListener('click', function (e) { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  document.addEventListener('wheel', function (e) {
    var sc = e.target.closest('.sw .dt, .sw .cl'); // ленты блюд колесо не перехватывают — над ними листается страница
    if (!sc || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    var max = sc.scrollWidth - sc.clientWidth;
    if (max <= 0 || (e.deltaY < 0 && sc.scrollLeft <= 0) || (e.deltaY > 0 && sc.scrollLeft >= max - 1)) return; // в конце ряда — страница листается как обычно
    sc.scrollLeft += e.deltaY; e.preventDefault();
  }, { passive: false });
  A.onChange = function () { if (A.date) body(); };
  $('[data-fact-cnt]').textContent = A.PIECE.length;
  $('[data-fact-sets]').textContent = A.SETS.length;
  $('[data-fact-cnt-w]').textContent = A.plural(A.PIECE.length, 'блюдо', 'блюда', 'блюд').split(' ')[1];
  $('[data-fact-sets-w]').textContent = A.plural(A.SETS.length, 'комплекс', 'комплекса', 'комплексов').split(' ')[1];
  // разметка для поиска: комплексные обеды с ценой «от–до» (цены — из того же меню, что и на странице)
  (function () {
    var ps = A.SETS.map(function (s) { return +s.price; }).filter(function (n) { return n > 0; }); if (!ps.length) return;
    var j = document.createElement('script'); j.type = 'application/ld+json';
    j.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: 'Комплексные обеды в офис с доставкой',
      description: 'Комплексные обеды с доставкой в офис по Москве: ' + A.SETS.map(function (s) { return s.title; }).join(', ') + '. Два варианта меню на каждый день.',
      brand: { '@type': 'Brand', name: 'ABA-Catering' },
      offers: { '@type': 'AggregateOffer', priceCurrency: 'RUB', lowPrice: Math.min.apply(null, ps), highPrice: Math.max.apply(null, ps), offerCount: ps.length } });
    document.head.appendChild(j);
  })();
  $('[data-fact-min]').textContent = 'от ' + money(Math.min.apply(null, A.SETS.map(function (s) { return s.price; })));
  // цифры первого экрана ведут к своему месту: цена — к расчёту бюджета, комплексы и блюда — в меню, «2 меню» — окно дня
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-fact]'); if (!el) return;
    var f = el.dataset.fact;
    if (f === 'price') { st.k.set = A.SETS.reduce(function (m, s) { return s.price < m.price ? s : m; }).key; calc(); scrollTo({ top: $('.k4').getBoundingClientRect().top + scrollY - 72, behavior: 'smooth' }); return; }
    if (f === 'day') { dayModal(A.date); return; }
    st.tab = f === 'sets' ? 'sets' : 'all'; tabs(); body();
    var g = A.$$('#menu .grp')[f === 'sets' ? 0 : 1] || $('#menu');
    scrollTo({ top: g.getBoundingClientRect().top + scrollY - 150, behavior: 'smooth' });
  });
  if (A.date) { all(); calc(); setInterval(tick, 1000); }
  // заглушки первого экрана снимаются в ту же отрисовку, что и данные; меню ниже — когда дорисуется
  document.documentElement.classList.remove('aba-hw');
  // заготовка страницы спрятана, пока меню не отрисовано (all() дорисовывает тело через 120 мс)
  setTimeout(function () { document.documentElement.classList.remove('aba-wait'); }, 160);
  A.start();
})();
