/* Общее для вариантов v1…v4: данные меню, корзина, карточка блюда. index.html (вариант 0) живёт на своём app.js.
   Данные — открытое API «Обед есть» (boot.js кладёт ответ в window.ABA_MENU_PUB; нет ответа — снимок menu-pub.js),
   здесь переводятся во внутренний вид: sizes, days[].dishes с part SOUP/SOUP2/MAIN/MAIN2/SALAD/SALAD2/BREAD/DESSERT/DRINK, assortment. */
(function () {
  var A = window.ABA = {};
  var SET_KEY = { 'Лёгкий': 'light', 'Базовый': 'standard', 'Стандарт Хит': 'standard_hit', 'Комфорт': 'maxi', 'Максимум': 'maxi_plus' };
  var PART = { soup: 'SOUP', main: 'MAIN', salad: 'SALAD', side: 'SIDE', bake: 'BREAD', extra: 'DESSERT', drink: 'DRINK' };
  // данные API идут в разметку строками: id и дата — только безопасные символы, числа — числами (08.12)
  var sid = function (v) { return String(v == null ? '' : v).replace(/[^A-Za-z0-9_-]/g, ''); };
  var n0 = function (v) { return v == null || v === '' || isNaN(+v) ? null : +v; };
  function fromPublic(P) {
    P.days = (P.days || []).filter(function (d) { return /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(d.date); });
    var dish = function (x, day) {
      var p = PART[x.part] || 'DESSERT';
      if (day && x.line === 2 && /^(SOUP|MAIN|SALAD)$/.test(p)) p += '2';
      var k = x.kbju || {};
      return { id: sid(x.id), name: x.name, composition: x.composition, part: p, category: x.category, price: n0(x.price),
        weight: parseInt(x.weight, 10) || null, calories: n0(k.kcal), protein: n0(k.p), fat: n0(k.f), carbs: n0(k.c), photoUrl: x.photo || null };
    };
    var first = P.days.filter(function (d) { return d.workday && d.sets && d.sets.length; })[0] || { sets: [] };
    var sizes = first.sets.map(function (s, i) {
      var v2 = /·\s*вариант 2/.test(s.name), title = s.name.replace(/\s*·.*$/, ''), key = SET_KEY[title] || 'set' + i;
      return { key: key + (v2 ? '_v2' : ''), title: s.name, subtitle: s.description, price: n0(s.price),
        parts: s.parts.map(function (p) { var q = PART[p] || p.toUpperCase(); return v2 && /^(SOUP|MAIN|SALAD)$/.test(q) ? q + '2' : q; }) };
    });
    var dl = P.deadline || '15:00';
    return {
      snapshotAt: P.updatedAt, sizes: sizes, always: [],
      assortment: (P.always || []).map(function (x) { return dish(x); }),
      days: P.days.map(function (d) {
        var c = new Date(dt(d.date)); c.setDate(c.getDate() - 1); var cd = A.ymd(c);
        return { date: d.date, workday: d.workday && d.dishes.length > 0, cutoffDate: cd, cutoffTime: dl, cutoffAt: cd + 'T' + dl + ':00+03:00',
          dishes: d.dishes.map(function (x) { return dish(x, true); }) };
      })
    };
  }
  var dt = A.dt = function (s) { var a = s.split('-'); return new Date(+a[0], a[1] - 1, +a[2]); };
  A.ymd = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  var M = window.ABA_MENU_PUB ? fromPublic(window.ABA_MENU_PUB) : window.ABA_MENU;
  A.live = !!window.ABA_MENU_LIVE;
  var PHOTO_BASE = 'https://nikolay.search-api.ru';
  var CART_KEY = 'aba-obedy-cart';
  var $ = A.$ = function (s, r) { return (r || document).querySelector(s); };
  A.$$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  A.WD = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
  A.WD_ACC = ['воскресенье', 'понедельник', 'вторник', 'среду', 'четверг', 'пятницу', 'субботу'];
  A.WD_S = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  A.MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  A.MON_S = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  // разделы поштучно — по category открытого API (у старого снимка category нет — берётся по part)
  A.CATS = [['breakfast', 'Завтраки'], ['soup', 'Первое'], ['main', 'Второе'], ['salad', 'Салаты'], ['side', 'Гарниры'],
    ['sandwich', 'Сэндвичи и роллы'], ['bake', 'Выпечка'], ['bliny', 'Блины'], ['dessert', 'Десерты'], ['bread', 'Хлеб'],
    ['sauce', 'Соусы'], ['drink', 'Напитки']];
  var CAT1 = { breakfast: 'Завтрак', soup: 'Первое', main: 'Второе', salad: 'Салат', side: 'Гарнир', sandwich: 'Сэндвич или ролл',
    bake: 'Выпечка', bliny: 'Блины', dessert: 'Десерт', bread: 'Хлеб', sauce: 'Соус', drink: 'Напиток' };
  var PART_CAT = { SOUP: 'soup', MAIN: 'main', SALAD: 'salad', SIDE: 'side', BREAD: 'bake', DESSERT: 'dessert', DRINK: 'drink' };
  A.PART_T = { SOUP: 'Первое', MAIN: 'Второе', SALAD: 'Салат', SIDE: 'Гарнир', BREAD: 'Выпечка', DESSERT: 'Десерт', DRINK: 'Напиток' };
  var base = A.base = function (p) { return String(p).replace(/2$/, ''); };
  var catOf = A.catOf = function (x) { return x.category || PART_CAT[base(x.part)]; };
  A.label = function (x) { return CAT1[catOf(x)] || A.PART_T[base(x.part)] || ''; };

  /* данные */
  var DISH = A.DISH = {}, PIECE = A.PIECE = [];
  M.assortment.concat(M.always || []).forEach(function (x) { if (!DISH[x.id]) { DISH[x.id] = x; PIECE.push(x); } });
  M.days.forEach(function (d) { d.dishes.forEach(function (x) { if (!DISH[x.id]) DISH[x.id] = x; }); });
  var SETS = A.SETS = [];
  // порядок в комплексе как в обеде: первое → второе → салат → остальное (API шлёт «второе, суп, …»)
  var RANK = { SOUP: 0, MAIN: 1, SIDE: 2, SALAD: 3 }, rank = function (p) { var r = RANK[p.replace(/2$/, '')]; return r == null ? 9 : r; };
  var wRank = function (w) { return /^(суп|первое)/.test(w) ? 0 : /^второе/.test(w) ? 1 : /^салат/.test(w) ? 3 : 9; };
  var subSort = function (t) {
    var ws = (t || '').toLowerCase().split(/,\s*|\s+и\s+/); if (ws.length < 2) return t;
    ws = ws.map(function (w, i) { return { w: w, i: i }; }).sort(function (a, b) { return wRank(a.w) - wRank(b.w) || a.i - b.i; }).map(function (x) { return x.w; });
    var out = ws.slice(0, -1).join(', ') + ' и ' + ws[ws.length - 1];
    return out.charAt(0).toUpperCase() + out.slice(1);
  };
  M.sizes.forEach(function (s) {
    s.parts = s.parts.map(function (p, i) { return { p: p, i: i }; }).sort(function (a, b) { return rank(a.p) - rank(b.p) || a.i - b.i; }).map(function (x) { return x.p; });
    s.subtitle = subSort(s.subtitle);
    var k = s.key.replace(/_v2$/, '');
    var g = SETS.filter(function (x) { return x.key === k; })[0];
    if (!g) { g = { key: k, title: s.title.replace(/\s*·.*$/, ''), sub: s.subtitle, price: +s.price, v: [] }; SETS.push(g); }
    g.v[/_v2$/.test(s.key) ? 1 : 0] = s.parts;
  });
  var DAYS = A.DAYS = M.days.filter(function (d) { return d.workday; });
  A.cutTime = DAYS.length ? DAYS[0].cutoffTime : '15:00';
  A.M = M;

  /* утилиты */
  var money = A.money = function (n) { if (n == null || isNaN(n)) return 'цена по запросу'; return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽'; };
  var esc = A.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var num = A.num = function (v) { return v == null || v === '' ? null : +v; };
  var isOpen = A.isOpen = function (d) { return !!d && d.workday && Date.now() < Date.parse(d.cutoffAt); };
  var dayByDate = A.dayByDate = function (s) { return DAYS.filter(function (d) { return d.date === s; })[0]; };
  var partDish = A.partDish = function (d, p) { return d.dishes.filter(function (x) { return x.part === p; })[0]; };
  // новые фото в стиле ABA (foto/map.js: window.ABA_FOTO = {d: {<файл ABA FOOD без -studio.jpg>: путь}, s: {<комплекс>: путь}})
  var FOTO = window.ABA_FOTO || { d: {}, s: {} };
  var fkey = A.fkey = function (x) { return x && x.photoUrl ? x.photoUrl.split('/').pop().replace(/(-studio)?\.\w+$/, '') : x ? 'id-' + x.id : ''; };
  // свой кадр блюда (id-<id>) главнее общего: у ABA одно фото на 9 пирожков и на 2 блинчика (07.12)
  A.newPhoto = function (x) { return (x && FOTO.d['id-' + x.id]) || FOTO.d[fkey(x)] || null; };
  A.setCover = function (k) { return FOTO.s[k] || null; };
  var photo = A.photo = function (x, orig) {
    var ph = '<span class="noph"><img src="assets/title-pic.svg" alt=""></span>';
    var src = (orig !== true && A.newPhoto(x)) || (x && x.photoUrl ? (/^https?:/.test(x.photoUrl) ? x.photoUrl : PHOTO_BASE + x.photoUrl) : null);
    if (!src) return ph;
    return '<img src="' + esc(src) + '" alt="' + esc(x.name) + '" loading="lazy" onerror="this.outerHTML=\'' + ph.replace(/"/g, '&quot;') + '\'">';
  };
  var meta = A.meta = function (x) {
    var a = [];
    if (x.weight) a.push(x.weight + ' ' + (x.part === 'DRINK' ? 'мл' : 'г'));
    if (x.calories) a.push(x.calories + ' ккал');
    return a.join(' · ');
  };
  var plural = A.plural = function (n, a, b, c) { var m = n % 10, h = n % 100; return n + ' ' + (m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c); };
  var setDishes = A.setDishes = function (s, d, v) { return (s.v[v] || s.v[0]).map(function (p) { return partDish(d, p); }).filter(Boolean); };
  A.setAdds = function (s, d, v) {
    var xs = setDishes(s, d, v);
    return ['DRINK', 'DESSERT'].map(function (p) { return partDish(d, p); }).filter(Boolean)
      .filter(function (x) { return !xs.some(function (y) { return y.id === x.id; }); });
  };
  A.mainOf = function (xs) { return xs.filter(function (x) { return /^MAIN/.test(x.part); })[0] || xs[0]; };
  A.kcal = function (xs) { return xs.reduce(function (t, x) { return t + (x.calories || 0); }, 0); };
  A.dayDishes = function (d) { var seen = {}; return d.dishes.filter(function (x) { if (seen[x.id]) return false; seen[x.id] = 1; return true; }); };
  A.catList = function (c) { return PIECE.filter(function (x) { return catOf(x) === c; }); };
  A.dayShort = function (s) { var D = dt(s); return A.WD_S[D.getDay()] + ' ' + ('0' + D.getDate()).slice(-2) + '.' + ('0' + (D.getMonth() + 1)).slice(-2); };
  A.dayLong = function (s) { var D = dt(s); return A.WD[D.getDay()] + ', ' + D.getDate() + ' ' + A.MON[D.getMonth()]; };
  A.relDay = function (s) {
    var t = new Date(), tm = new Date(); tm.setDate(tm.getDate() + 1);
    return s === A.ymd(t) ? 'сегодня' : s === A.ymd(tm) ? 'завтра' : '';
  };
  A.qtyHtml = function (q, kind, dis, min) {
    min = min == null ? 1 : min;
    return '<div class="qty" data-qty="' + esc(kind) + '"><button type="button" data-step="-1"' + (dis || q <= min && kind.indexOf('|') < 0 ? ' disabled' : '') + ' aria-label="Меньше">−</button>' +
      '<input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" value="' + q + '"' + (dis ? ' disabled' : '') + ' aria-label="Количество"><button type="button" data-step="1"' + (dis ? ' disabled' : '') + ' aria-label="Больше">+</button></div>';
  };

  /* корзина (та же, что у варианта 0) */
  var cart = [];
  try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { cart = []; }
  cart = cart.filter(function (i) { var d = dayByDate(i.d); return d && isOpen(d) && i.q > 0; });
  function save() { localStorage.setItem(CART_KEY, JSON.stringify(cart)); }
  var lineKey = A.lineKey = function (i) { return i.t === 'set' ? ['set', i.d, i.k, i.v, (i.a || []).slice().sort().join('+')].join('|') : ['dish', i.d, i.id].join('|'); };
  var findLine = A.findLine = function (k) { return cart.filter(function (i) { return lineKey(i) === k; })[0]; };
  var setByKey = A.setByKey = function (k) { return SETS.filter(function (x) { return x.key === k; })[0]; };
  var linePrice = A.linePrice = function (i) {
    if (i.t === 'dish') return +DISH[i.id].price;
    return setByKey(i.k).price + (i.a || []).reduce(function (t, id) { return t + (+DISH[id].price); }, 0);
  };
  A.addLine = function (i) { var ex = findLine(lineKey(i)); if (ex) ex.q += i.q; else cart.push(i); save(); paint(); };
  var setQty = A.setQty = function (k, q) {
    var ex = findLine(k); if (!ex) return;
    if (q <= 0) cart.splice(cart.indexOf(ex), 1); else ex.q = q;
    save(); paint();
  };
  // количество комплекса k на день d (все варианты/добавки вместе) — для таблицы недели
  A.setCount = function (d, k, v) { return cart.filter(function (i) { return i.t === 'set' && i.d === d && i.k === k && (v == null || i.v === v); }).reduce(function (t, i) { return t + i.q; }, 0); };
  // поставить ровно q штук комплекса k (вариант v, без добавок) на день d
  A.setSetQty = function (d, k, v, q) {
    var key = lineKey({ t: 'set', d: d, k: k, v: v, a: [] }), ex = findLine(key);
    if (ex) { if (q <= 0) cart.splice(cart.indexOf(ex), 1); else ex.q = q; }
    else if (q > 0) cart.push({ t: 'set', d: d, k: k, v: v, a: [], q: q });
    save(); paint();
  };
  var totals = A.totals = function (filter) {
    return cart.filter(filter || function () { return true; }).reduce(function (t, i) { t.q += i.q; t.s += linePrice(i) * i.q; return t; }, { q: 0, s: 0 });
  };
  A.cart = function () { return cart; };
  var lineTitle = A.lineTitle = function (i) {
    if (i.t === 'dish') return { n: DISH[i.id].name, s: meta(DISH[i.id]) };
    var s = setByKey(i.k), d = dayByDate(i.d), xs = d ? setDishes(s, d, i.v) : [];
    var add = (i.a || []).map(function (id) { return '+ ' + DISH[id].name; });
    return { n: 'Комплекс «' + s.title + '»' + (s.v[1] ? ' № ' + (i.v + 1) : ''), s: xs.map(function (x) { return x.name; }).concat(add).join(', ') };
  };

  A.onChange = function () {};
  function paint() {
    var T = totals();
    var c = $('[data-cart-count]'); if (c) c.textContent = T.q;
    var bar = $('[data-bar]');
    if (bar) { bar.hidden = !T.q; document.body.classList.toggle('has-bar', !!T.q); $('[data-bar-t]').innerHTML = 'В заказе ' + plural(T.q, 'позиция', 'позиции', 'позиций') + ' · <b>' + money(T.s) + '</b>'; }
    var body = $('[data-cart-body]'), ft = $('[data-cart-ft]');
    if (!T.q) {
      if (!body.querySelector('.cart__ok')) { body.innerHTML = '<div class="empty" style="margin-top:20px">Корзина пуста — выберите обеды в меню</div>'; ft.innerHTML = ''; }
    } else {
      var dates = cart.map(function (i) { return i.d; }).filter(function (v, n, a) { return a.indexOf(v) === n; }).sort();
      body.innerHTML = dates.map(function (ds) {
        var sub = totals(function (i) { return i.d === ds; });
        return '<div class="cart__day">' + A.dayLong(ds) + ' · ' + money(sub.s) + '</div>' +
          cart.filter(function (i) { return i.d === ds; }).map(function (i) {
            var tt = lineTitle(i);
            return '<div class="ci"><div class="ci__i"><div class="ci__n">' + esc(tt.n) + '</div><div class="ci__s">' + esc(tt.s) + '</div></div>' +
              '<div class="ci__r"><b>' + money(linePrice(i) * i.q) + '</b>' + A.qtyHtml(i.q, lineKey(i)) + '</div></div>';
          }).join('');
      }).join('');
      if (!ft.querySelector('form')) {
        ft.innerHTML = '<div class="cart__sum"><span>Итого</span><b data-sum></b></div>' +
          '<a class="btn btn--red" style="width:100%;margin-bottom:10px" href="https://nikolay.search-api.ru/food/" target="_blank" rel="noopener">Заказать в приложении «Обед есть»</a>' +
          '<div class="cart__pd" style="margin:0 0 8px">или оставьте заявку — менеджер перезвонит и оформит заказ:</div>' +
          '<form data-order><input name="name" placeholder="Имя" autocomplete="name"><input name="phone" placeholder="Телефон" inputmode="tel" required autocomplete="tel">' +
          '<input name="addr" placeholder="Компания и адрес доставки"><textarea name="comment" placeholder="Комментарий: время, этаж, пропуск"></textarea>' +
          '<button class="btn btn--soft" type="submit">Отправить заявку менеджеру</button><span class="cart__pd">Нажимая кнопку, вы соглашаетесь с политикой конфиденциальности. Менеджер перезвонит и подтвердит заказ.</span></form>';
      }
      $('[data-sum]', ft).textContent = money(T.s);
    }
    A.onChange();
  }
  A.paint = paint;
  var openCart = A.openCart = function (v) {
    $('[data-cart]').classList.toggle('is-open', v);
    $('[data-ov]').hidden = !v;
    document.body.style.overflow = v ? 'hidden' : '';
    if (v && cart.length && $('.cart__ok')) paint();
  };

  /* карточка блюда; A.date — день, выбранный в варианте */
  A.date = null;
  var openModal = A.openModal = function (html) { $('[data-md-box]').style.minHeight = ''; $('[data-md-box]').classList.remove('is-dish'); $('[data-md-box]').innerHTML = '<button type="button" class="x" data-md-close aria-label="Закрыть"></button>' + html; $('[data-md]').hidden = false; $('[data-md-box]').scrollTop = 0; document.body.style.overflow = 'hidden'; };
  var closeModal = A.closeModal = function () { $('[data-md]').hidden = true; if (!$('[data-cart]').classList.contains('is-open')) document.body.style.overflow = ''; };
  A.kbju = function (x) {
    var kb = [['ккал', x.calories], ['белки, г', x.protein], ['жиры, г', x.fat], ['углеводы, г', x.carbs]];
    if (!kb.some(function (p) { return num(p[1]) != null; })) return '';
    return '<div class="kb">' + kb.map(function (p) { return '<div><b>' + (num(p[1]) == null ? '—' : String(num(p[1])).replace('.', ',')) + '</b><small>' + p[0] + '</small></div>'; }).join('') + '</div>';
  };
  A.openDish = function (id) {
    var x = DISH[id], d = dayByDate(A.date); if (!x) return;
    var line = d && findLine('dish|' + d.date + '|' + x.id), open = isOpen(d);
    openModal('<div class="md__pic">' + photo(x) + '</div><div class="md__b"><div class="dish__k">' + esc(A.label(x)) + '</div>' +
      '<h3>' + esc(x.name) + '</h3><div class="dish__m">' + meta(x) + '</div>' +
      (x.composition ? '<p class="md__c">' + esc(x.composition) + '</p>' : '<div style="height:14px"></div>') + A.kbju(x) +
      '<div class="md__ft"><span class="dish__p">' + money(x.price) + '</span>' +
      (!d ? '' : open ? (line ? '<span class="in-cart" style="flex:none;padding:0 16px">В корзине: ' + line.q + '</span>' : '<button type="button" class="btn btn--red" data-buy-dish="' + x.id + '" data-md-close>В корзину на ' + A.dayShort(d.date) + '</button>') : '<span class="dish__m">Приём на этот день закрыт</span>') +
      '</div></div>');
  };

  /* общие события; свои у варианта — в его файле */
  document.addEventListener('click', function (e) {
    var t = e.target, el;
    if ((el = t.closest('[data-step]')) && (el = el.closest('[data-qty]')) && el.dataset.qty.indexOf('|') > 0) {
      var inp = el.querySelector('input'); setQty(el.dataset.qty, (+inp.value || 0) + (+t.closest('[data-step]').dataset.step)); return;
    }
    if ((el = t.closest('[data-buy-dish]'))) { A.addLine({ t: 'dish', d: A.date, id: el.dataset.buyDish, q: 1 }); if (el.hasAttribute('data-md-close')) closeModal(); return; }
    if ((el = t.closest('[data-dish]'))) { A.openDish(el.dataset.dish); return; }
    if (t.closest('[data-md-close]') || t === $('[data-md]')) { closeModal(); return; }
    if (t.closest('[data-cart-open]')) { openCart(true); return; }
    if (t.closest('[data-cart-close]') || t === $('[data-ov]')) { openCart(false); return; }
    if ((el = t.closest('[data-scroll]'))) { $(el.dataset.scroll).scrollIntoView({ behavior: 'smooth' }); }
  });
  document.addEventListener('change', function (e) {
    var q = e.target.closest('[data-qty]');
    if (q && e.target.tagName === 'INPUT' && q.dataset.qty.indexOf('|') > 0) setQty(q.dataset.qty, Math.max(0, parseInt(e.target.value, 10) || 0));
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeModal(); openCart(false); } });
  // телефон в заявке: 10–11 цифр, иначе подсказка у поля и не отправляем (08.12)
  function phoneOk(f) {
    var i = f.querySelector('[name=phone]'); if (!i) return true;
    var n = (i.value.match(/\d/g) || []).length, ok = n >= 10 && n <= 11;
    i.setCustomValidity(ok ? '' : 'Введите телефон полностью: например, +7 999 123-45-67');
    if (!ok) i.reportValidity();
    return ok;
  }
  document.addEventListener('input', function (e) { if (e.target.name === 'phone') e.target.setCustomValidity(''); });
  // заявки: на aba-catering.ru — в ajax/obedy_order.php (очередь CRM, как корзина сайта); на показе (Pages) — только в консоль
  var ORDER_URL = /(^|\.)aba-catering\.ru$/.test(location.hostname) ? '/ajax/obedy_order.php' : '';
  function send(f, extra, done) {
    var btn = f.querySelector('[type=submit]'), fd = new FormData(f);
    Object.keys(extra).forEach(function (k) { fd.append(k, extra[k]); });
    if (!ORDER_URL) { console.log('Заявка (на показе не отправляется):', Object.fromEntries(fd)); done(); return; }
    if (btn.disabled) return;
    btn.disabled = true;
    fetch(ORDER_URL, { method: 'POST', body: fd, credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ok) throw new Error(j && j.error || 'ошибка');
        if (window.ym) try { ym(98404055, 'reachGoal', 'okno-spasibo', { URL: location.href }); } catch (x) {}
        done();
      })
      .catch(function (x) {
        alert('Не получилось отправить заявку' + (x && x.message && x.message !== 'ошибка' ? ': ' + x.message : '') + '. Позвоните нам: +7 (499) 372-12-22');
      })
      .then(function () { btn.disabled = false; });
  }
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if ((f.matches('[data-order]') || f.matches('[data-lead]')) && !phoneOk(f)) { e.preventDefault(); return; }
    if (f.matches('[data-order]')) {
      e.preventDefault();
      var items = cart.map(function (i) { var tt = lineTitle(i); return { date: i.d, day: A.dayLong(i.d), name: tt.n, dishes: tt.s, qty: i.q, sum: linePrice(i) * i.q }; });
      send(f, { kind: 'order', items: JSON.stringify(items), total: totals().s }, function () {
        cart = []; save();
        $('[data-cart-ft]').innerHTML = '';
        $('[data-cart-body]').innerHTML = '<div class="cart__ok"><b>Заказ принят</b>Менеджер перезвонит и подтвердит состав и время доставки.</div>';
        paint();
      });
    }
    if (f.matches('[data-lead]')) {
      e.preventDefault();
      send(f, { kind: 'lead' }, function () { f.querySelector('.lead__ok').hidden = false; f.reset(); });
    }
  });

  A.start = function () {
    A.$$('[data-cut-time]').forEach(function (el) { el.textContent = A.cutTime; });
    if (M.snapshotAt && $('[data-src]')) {
      var S = new Date(M.snapshotAt);
      $('[data-src]').textContent = (A.live ? 'Меню «Обед есть» (открытое API), ответ от ' : 'Меню «Обед есть» — сохранённый снимок от ') + S.getDate() + ' ' + A.MON[S.getMonth()] + ' в ' + ('0' + S.getHours()).slice(-2) + ':' + ('0' + S.getMinutes()).slice(-2);
    }
    paint();
  };
  var first = DAYS.filter(isOpen)[0] || DAYS[0];
  A.date = first ? first.date : null;
})();
