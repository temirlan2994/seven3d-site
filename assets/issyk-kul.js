/* SEVEN 3D — опрос «Участок на Иссык-Куле».
   Для людей из рекламы с роликом «Есть участок? Что построить?».
   Сначала про участок: берег, как далеко от воды, площадь. Потом про объект и сезон.
   Один вопрос — один экран: выбрал — перешёл дальше.
   В конце одна кнопка: ответы уходят готовым сообщением в WhatsApp студии, следом человек присылает геолокацию.
   Сайт ничего не отправляет на сервер: ответы хранятся только в браузере, чтобы не потеряться при перезагрузке. */
(function () {
  'use strict';
  var PHONE = '996223775776', KEY = 'seven3d-issyk-kul-v1', SRC = 'issyk-kul';
  var REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var body = document.getElementById('body'), foot = document.getElementById('foot'), prog = document.getElementById('prog'), numEl = document.getElementById('num');
  if (!body || !foot) return;

  /* ---------- Иконки (линия, 24×24) ---------- */
  var IC = {
    hotel: 'M4 21V4h11v17M15 9h5v12M2 21h20M7.5 7.5h2M11 7.5h1.5M7.5 11h2M11 11h1.5M7.5 14.5h2M11 14.5h1.5M17.5 12.5h.5M17.5 16h.5',
    rest: 'M2 21h20M4 21v-6l4.5-3.5L13 15v6M7 21v-3h3v3M18 21v-4M14.5 17h7L18 9.5z',
    houses: 'M2 21h20M3 21v-7l4-3.2 4 3.2v7M13 21v-9l4-3.2 4 3.2v9M6 21v-3h2v3M16 21v-3h2v3',
    rc: 'M2 21h20M4 21V8h7v13M13 21V3h7v18M6.5 11h2M6.5 14.5h2M6.5 18h2M15.5 6.5h2M15.5 10h2M15.5 13.5h2M15.5 17h2',
    food: 'M4 9h12v4.5A5.5 5.5 0 0 1 10.5 19h-1A5.5 5.5 0 0 1 4 13.5zM16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M7.5 3v3M10 3v3M12.5 3v3M3 21h14',
    unk: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.8 10.6c.6.6.8 1.4.8 2.4h6c0-1 .2-1.8.8-2.4A6 6 0 0 0 12 3z',
    aframe: 'M2 21L12 3l10 18zM10 21v-5h4v5M9.3 12h5.4',
    barn: 'M3 21V10l9-6 9 6v11zM3 21h18M8 21v-6h8v6M8 15l8 0',
    cottage: 'M3 21h18M5 21V11l7-6 7 6v10M10 21v-5h4v5',
    yurt: 'M3 20h18M4.5 20v-5h15v5M4.5 15c1.2-4 4-6.5 7.5-6.5s6.3 2.5 7.5 6.5M12 8.5V5.5M10.5 20v-3.5h3V20',
    dome: 'M3 20h18M4 20a8 8 0 0 1 16 0M6.2 15h11.6M12 12v8M8 12.6c1.2-.5 2.6-.8 4-.8s2.8.3 4 .8',
    gazebo: 'M2.5 9.5L12 4l9.5 5.5zM5 9.5V21M19 9.5V21M2 21h20M8 16h8',
    sauna: 'M3 21h18M5 21v-8h14v8M3 13l9-5 9 5M10 21v-4h4v4M8.5 2.5c-.8.8.8 1.7 0 2.5M12 2.5c-.8.8.8 1.7 0 2.5M15.5 2.5c-.8.8.8 1.7 0 2.5',
    pool: 'M2 18c1.7 1.2 3.3 1.2 5 0s3.3-1.2 5 0 3.3 1.2 5 0 3.3-1.2 5 0M8 15V5.5a2 2 0 0 1 4 0M16 15V5.5a2 2 0 0 0-4 0M8 8.5h8M8 12h8',
    kids: 'M3 21L7 4h10l4 17M6.5 6h11M10 6v8M14 6v8M9 14h6',
    beach: 'M12 4a8 8 0 0 1 8 7H4a8 8 0 0 1 8-7zM12 11v7M2 20c1.7 1.2 3.3 1.2 5 0s3.3-1.2 5 0 3.3 1.2 5 0 3.3-1.2 5 0',
    sport: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3.3 10.5c3.2.8 6.4.1 9.2-2.2M20.7 13.5c-3.2-.8-6.4-.1-9.2 2.2M9 3.6c1.9 2.6 2.7 5.8 2.2 9.1M15 20.4c-1.9-2.6-2.7-5.8-2.2-9.1',
    pin: 'M12 21.5s-7-6-7-11.5a7 7 0 0 1 14 0c0 5.5-7 11.5-7 11.5zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    arrow: 'M5 12h14M13 6l6 6-6 6',
    wa: 'M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4.1A8 8 0 1 1 20 11.5z'
  };
  function svg(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + IC[k] + '"></path></svg>'; }

  /* ---------- Варианты ---------- */
  /* Где участок: [ключ, подпись, подсказка, как в сообщении] */
  var SHORE = [['north', 'Северный берег', 'Чолпон-Ата · Бостери · Кара-Ой', 'северный берег Иссык-Куля'],
    ['south', 'Южный берег', 'Тамга · Каджи-Сай · Бокомбаево', 'южный берег Иссык-Куля'],
    ['east', 'Каракол и восток', 'Каракол · Тюп · Ак-Суу', 'Каракол и восток Иссык-Куля'],
    ['west', 'Балыкчы и запад', 'Балыкчы и окрестности', 'Балыкчы и запад Иссык-Куля'],
    ['gorge', 'Ущелье или горы', 'Григорьевское · Семёновское · Джети-Огуз', 'ущелье или горы у Иссык-Куля'],
    ['other', 'Другое место', 'Не на Иссык-Куле', 'не на Иссык-Куле']];
  /* Вода: [ключ, подпись, как в сообщении] — для ущелья и других мест не спрашиваем */
  var WATER = [['line1', 'Первая линия', 'первая линия'], ['m500', 'До 500 м', 'не дальше 500 м от воды'], ['km2', 'От 500 м до 2 км', '0,5–2 км от воды'],
    ['far', 'Дальше 2 км', 'дальше 2 км от воды'], ['unk', 'Не знаю', '']];
  var AREA = [['s10', 'До 10 соток'], ['s50', '10–50 соток'], ['ha1', '0,5–1 га'], ['ha5', '1–5 га'], ['big', 'Больше 5 га'], ['unk', 'Не знаю']];
  var TYPES = [['rest', 'База отдыха', 'rest'], ['houses', 'Коттеджи', 'houses'], ['hotel', 'Гостиница или пансионат', 'hotel'],
    ['rc', 'Апартаменты', 'rc'], ['food', 'Кафе или ресторан', 'food'], ['unk', 'Пока не знаю', 'unk']];
  /* [ключ, подпись, иконка, сколько по умолчанию (0 — не считаем), как в сообщении] */
  var REST = [['aframe', 'A-frame', 'aframe', 10, 'A-frame домики'], ['barn', 'Барнхаусы', 'barn', 6, 'барнхаусы'], ['cottage', 'Домики', 'cottage', 10, 'домики'],
    ['yurt', 'Юрты', 'yurt', 5, 'юрты'], ['dome', 'Купола', 'dome', 5, 'глэмпинг-купола'], ['gazebo', 'Беседки', 'gazebo', 6, 'беседки'],
    ['sauna', 'Баня', 'sauna', 0, 'баня'], ['pool', 'Бассейн', 'pool', 0, 'бассейн'], ['cafe', 'Кафе', 'food', 0, 'кафе'],
    ['kids', 'Детям', 'kids', 0, 'детская площадка'], ['beach', 'Пляж', 'beach', 0, 'пляж'], ['sport', 'Спорт', 'sport', 0, 'спортплощадка']];
  var HOTEL_CLS = [['eco', 'Эконом'], ['comfort', 'Комфорт'], ['premium', 'Премиум']];
  var HOUSE_GOAL = [['sell', 'Продавать'], ['rent', 'Сдавать'], ['self', 'Для себя']];
  var SEASON = [['summer', 'Только летом', 'только летом'], ['year', 'Круглый год', 'круглый год'], ['tbd', 'Пока не решили', 'пока не решили']];
  var HAVE = [['road', 'Дорога'], ['power', 'Электричество'], ['water', 'Вода'], ['sewer', 'Канализация'], ['docs', 'Документы на землю'], ['none', 'Пока ничего', 'only']];
  var MONEY = [['own', 'Свои средства'], ['mix', 'Свои и инвестора'], ['fund', 'Фонды и гранты'], ['inv', 'Ищу инвестора'], ['loan', 'Кредит банка'], ['tbd', 'Пока не считали']];
  /* Счётчики: [мин, макс, шаг, по умолчанию] */
  var CNT = { 'hotel.floors': [1, 30, 1, 3], 'hotel.rooms': [5, 500, 5, 30], 'houses.n': [1, 500, 1, 10], 'rc.floors': [1, 30, 1, 5], 'rc.blocks': [1, 30, 1, 1], 'food.seats': [10, 500, 10, 40] };
  REST.forEach(function (r) { if (r[3]) CNT['rest.' + r[0]] = [1, 300, 1, r[3]]; });

  /* ---------- Состояние ---------- */
  function fresh() { return { i: 0, shore: '', water: '', area: '', type: '', rest: [], n: {}, adv: {}, cls: '', goal: '', season: '', have: [], money: '' }; }
  var st = fresh();
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && Date.now() - saved.t < 3 * 864e5) st = Object.assign(fresh(), saved.s);
  } catch (e) { }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), s: st })); } catch (e) { } }

  /* ---------- Помощники ---------- */
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function track(name, data) { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: name, source: SRC }, data || {})); } catch (e) { } }
  function plural(n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; }
  function find(list, k) { for (var i = 0; i < list.length; i++) if (list[i][0] === k) return list[i]; return null; }
  function label(list, k) { var o = find(list, k); return o ? o[1] : ''; }
  function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function has(a, k) { return a.indexOf(k) >= 0; }
  function num(k) { var v = st.n[k]; return typeof v === 'number' && !isNaN(v) ? v : CNT[k][3]; }
  function clamp(k, v) { var c = CNT[k]; v = Math.round(v / c[2]) * c[2]; return Math.max(c[0], Math.min(c[1], v)); }
  function countable() { return REST.filter(function (r) { return r[3] && has(st.rest, r[0]); }); }
  function askWater() { return st.shore !== 'gorge' && st.shore !== 'other'; }

  /* ---------- Шаги ---------- */
  function steps() {
    var s = ['shore'];
    if (askWater()) s.push('water');
    s.push('area', 'type');
    if (st.type === 'hotel') s.push('hotel');
    if (st.type === 'rest') { s.push('rest'); if (countable().length) s.push('restN'); }
    if (st.type === 'houses') s.push('houses');
    if (st.type === 'rc') s.push('rc');
    if (st.type === 'food') s.push('food');
    return s.concat(['season', 'have', 'money', 'final']);
  }
  var NEXT = { rest: function () { return st.rest.length > 0; }, have: function () { return st.have.length > 0; }, hotel: 1, restN: 1, houses: 1, rc: 1, food: 1 };

  /* ---------- Сообщение ---------- */
  function cnt(k, a, b, c) { return num(k) + ' ' + plural(num(k), a, b, c); }
  function objectText() {
    var t = st.type, x = [];
    if (t === 'hotel') {
      x.push(st.adv.hotel ? 'этажи и номера посоветуйте' : cnt('hotel.floors', 'этаж', 'этажа', 'этажей') + ', ' + cnt('hotel.rooms', 'номер', 'номера', 'номеров'));
      if (st.cls) x.push(low(label(HOTEL_CLS, st.cls)));
      return 'гостиница или пансионат — ' + x.join(', ');
    }
    if (t === 'rest') {
      var items = REST.filter(function (r) { return has(st.rest, r[0]); });
      if (st.adv.restN) return 'база отдыха — ' + items.map(function (r) { return r[4]; }).join(', ') + ' (сколько — посоветуйте)';
      return 'база отдыха — ' + items.map(function (r) { return r[3] ? r[4] + ': ' + num('rest.' + r[0]) + ' шт.' : r[4]; }).join(', ');
    }
    if (t === 'houses') {
      x.push(st.adv.houses ? 'число домов посоветуйте' : cnt('houses.n', 'дом', 'дома', 'домов'));
      if (st.goal) x.push(low(label(HOUSE_GOAL, st.goal)));
      return 'коттеджи — ' + x.join(', ');
    }
    if (t === 'rc') return 'апартаменты — ' + (st.adv.rc ? 'этажи и число домов посоветуйте' : cnt('rc.floors', 'этаж', 'этажа', 'этажей') + ', ' + cnt('rc.blocks', 'дом', 'дома', 'домов'));
    if (t === 'food') return 'кафе или ресторан — ' + (st.adv.food ? 'число мест посоветуйте' : cnt('food.seats', 'место', 'места', 'мест'));
    return 'пока не знаю — посоветуйте';
  }
  function message() {
    var L = ['Здравствуйте. Ответы из опроса «Участок на Иссык-Куле» на сайте SEVEN 3D.'];
    var sh = find(SHORE, st.shore), w = askWater() ? find(WATER, st.water) : null;
    var site = [sh ? sh[3] : '', w ? w[2] : '', st.area === 'unk' ? 'площадь не знаю' : low(label(AREA, st.area))].filter(Boolean);
    if (site.length) L.push('Участок: ' + site.join(', ') + '.');
    L.push('Хочу построить: ' + objectText() + '.');
    var se = find(SEASON, st.season);
    if (se) L.push('Сезон: ' + se[2] + '.');
    if (st.have.length) L.push('На участке есть: ' + (has(st.have, 'none') ? 'пока ничего' : st.have.map(function (k) { return low(label(HAVE, k)); }).join(', ')) + '.');
    if (st.money) L.push('Деньги: ' + low(label(MONEY, st.money)) + '.');
    L.push('Подскажите, что можно построить, и сколько будет стоить проект. Геолокацию участка пришлю следующим сообщением.');
    return L.join('\n');
  }

  /* ---------- Разметка ---------- */
  function tiles(g, list, multi, cls) {
    var cur = st[g];
    return '<div class="' + cls + '">' + list.map(function (o) {
      var on = multi ? has(cur, o[0]) : cur === o[0];
      return '<button class="tile' + (on ? ' on' : '') + '" type="button" aria-pressed="' + on + '" data-act="' + (multi ? 'tog' : 'pick') + '" data-g="' + g + '" data-v="' + o[0] + '">' +
        svg(o[2]) + '<span>' + esc(o[1]) + '</span>' + (multi ? '<span class="tick" aria-hidden="true">' + svg('check') + '</span>' : '') + '</button>';
    }).join('') + '</div>';
  }
  function opts(g, list, multi, cls) {
    var cur = st[g];
    return '<div class="' + (cls || 'list') + '">' + list.map(function (o) {
      var on = multi ? has(cur, o[0]) : cur === o[0];
      return '<button class="opt' + (on ? ' on' : '') + '" type="button" aria-pressed="' + on + '" data-act="' + (multi ? 'tog' : 'pick') + '" data-g="' + g + '" data-v="' + o[0] + '"><span>' + esc(o[1]) + '</span>' + (multi ? '<span class="box" aria-hidden="true">' + svg('check') + '</span>' : svg('arrow')) + '</button>';
    }).join('') + '</div>';
  }
  /* Список с подсказкой второй строкой (берега и места) */
  function places(g, list) {
    var cur = st[g];
    return '<div class="list">' + list.map(function (o) {
      var on = cur === o[0];
      return '<button class="opt two' + (on ? ' on' : '') + '" type="button" aria-pressed="' + on + '" data-act="pick" data-g="' + g + '" data-v="' + o[0] + '"><span>' + esc(o[1]) + '<small>' + o[2].split(' · ').map(function (x) { return '<i>' + esc(x) + '</i>'; }).join(' · ') + '</small></span>' + svg('arrow') + '</button>';
    }).join('') + '</div>';
  }
  function chips(g, list, title) {
    return (title ? '<p class="gl">' + esc(title) + '</p>' : '') + '<div class="chips">' + list.map(function (o) {
      var on = st[g] === o[0];
      return '<button class="chip' + (on ? ' on' : '') + '" type="button" aria-pressed="' + on + '" data-act="chip" data-g="' + g + '" data-v="' + o[0] + '">' + esc(o[1]) + '</button>';
    }).join('') + '</div>';
  }
  function counter(k, title) {
    var c = CNT[k], v = num(k), id = 'n-' + k.replace('.', '-');
    return '<div class="cr"><label for="' + id + '">' + esc(title) + '</label><div class="st">' +
      '<button type="button" data-act="dec" data-k="' + k + '" aria-label="Меньше"' + (v <= c[0] ? ' disabled' : '') + '>−</button>' +
      '<input id="' + id + '" type="number" inputmode="numeric" min="' + c[0] + '" max="' + c[1] + '" step="' + c[2] + '" value="' + v + '" data-num="' + k + '">' +
      '<button type="button" data-act="inc" data-k="' + k + '" aria-label="Больше"' + (v >= c[1] ? ' disabled' : '') + '>+</button></div></div>';
  }
  function adv() { return '<button class="adv" type="button" data-act="adv">Не знаю — посоветуйте</button>'; }
  function h1(t) { return '<h1 tabindex="-1">' + esc(t) + '</h1>'; }

  function view(id) {
    switch (id) {
      case 'shore': return h1('Где ваш участок на Иссык-Куле?') + '<p class="sub">Пара минут — и предложим, что на нём построить.</p>' + places('shore', SHORE);
      case 'water': return h1('Как далеко от воды?') + opts('water', WATER);
      case 'area': return h1('Какая площадь участка?') + opts('area', AREA, false, 'g2');
      case 'type': return h1('Что хотите построить?') + tiles('type', TYPES, false, 'g2');
      case 'hotel': return h1('Какая будет гостиница?') + counter('hotel.floors', 'Этажей') + counter('hotel.rooms', 'Номеров') + chips('cls', HOTEL_CLS, 'Класс') + adv();
      case 'rest': return h1('Что будет на базе?') + '<p class="sub">Отметьте всё, что хотите.</p>' + tiles('rest', REST, true, 'g3');
      case 'restN': return h1('Сколько примерно?') + countable().map(function (r) { return counter('rest.' + r[0], r[1]); }).join('') + adv();
      case 'houses': return h1('Сколько домов?') + counter('houses.n', 'Домов') + chips('goal', HOUSE_GOAL, 'Для чего') + adv();
      case 'rc': return h1('Какой будет комплекс?') + counter('rc.floors', 'Этажей') + counter('rc.blocks', 'Домов') + adv();
      case 'food': return h1('На сколько гостей?') + counter('food.seats', 'Посадочных мест') + adv();
      case 'season': return h1('Только летом или круглый год?') + '<p class="sub">От этого зависят утепление, отопление и смета.</p>' + opts('season', SEASON);
      case 'have': return h1('Что уже есть на участке?') + opts('have', HAVE, true, 'g2');
      case 'money': return h1('На какие деньги строить?') + opts('money', MONEY);
      default:
        return '<div class="fin"><span class="mark">' + svg('check') + '</span>' + h1('Готово') +
          '<p>Нажмите кнопку — ответы уйдут нам в WhatsApp. Предложим, что построить, и посчитаем стоимость проекта.</p>' +
          '<a class="wa" data-act="send" href="https://wa.me/' + PHONE + '?text=' + encodeURIComponent(message()) + '" target="_blank" rel="noopener">' + svg('wa') + 'Отправить в WhatsApp</a>' +
          '<p class="note">' + svg('pin') + '<span>Следом пришлите геолокацию участка — точку на карте. Так мы сразу увидим место.</span></p>' +
          '<p class="small">Отвечаем с 10:00 до 19:00.</p></div>';
    }
  }

  function render(anim) {
    var S = steps(), n = S.length - 1;
    if (st.i > n) st.i = n;
    var id = S[st.i], fin = id === 'final';
    numEl.textContent = fin ? 'Готово' : (st.i + 1) + ' из ' + n;
    var p = '';
    for (var k = 0; k < n; k++) p += '<i class="' + (fin || k < st.i ? 'done' : k === st.i ? 'now' : '') + '"></i>';
    prog.innerHTML = p;
    body.innerHTML = view(id);
    body.setAttribute('data-step', id);
    body.classList.remove('in');
    if (anim && !REDUCE) { void body.offsetWidth; body.classList.add('in'); }
    var nx = NEXT[id];
    foot.innerHTML = '<button class="back" type="button" data-act="back"' + (st.i === 0 ? ' hidden' : '') + '>← Назад</button>' +
      (nx ? '<button class="next" type="button" data-act="next"' + (nx === 1 || nx() ? '' : ' disabled') + '>Дальше' + svg('arrow') + '</button>' : '');
    save();
  }
  function go(i) {
    st.i = Math.max(0, i);
    render(true);
    var t = body.querySelector('h1');
    if (t) { try { t.focus({ preventScroll: true }); } catch (e) { t.focus(); } }
    body.scrollTop = 0;
    track('quiz_step', { step: steps()[st.i] });
  }
  function refresh() {
    var top = body.scrollTop, key = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-k');
    var act = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-act');
    render(false);
    body.scrollTop = top;
    if (key && act) { var el = document.querySelector('[data-act="' + act + '"][data-k="' + key + '"]'); if (el && !el.disabled) el.focus({ preventScroll: true }); }
  }

  function onClick(e) {
    var b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    var act = b.getAttribute('data-act'), g = b.getAttribute('data-g'), v = b.getAttribute('data-v'), k = b.getAttribute('data-k'), id = steps()[st.i];
    if (act === 'pick') {
      if (g === 'type' && st.type !== v) { st.rest = []; st.adv = {}; }
      st[g] = v;
      $$on(b);
      setTimeout(function () { go(st.i + 1); }, REDUCE ? 0 : 160);
    } else if (act === 'tog') {
      var cur = st[g].slice(), list = g === 'rest' ? REST : HAVE, only = function (x) { var o = find(list, x); return o && o[o.length - 1] === 'only'; };
      var at = cur.indexOf(v);
      if (at >= 0) cur.splice(at, 1); else if (only(v)) cur = [v]; else { cur = cur.filter(function (x) { return !only(x); }); cur.push(v); }
      st[g] = cur; refresh();
    } else if (act === 'chip') { st[g] = st[g] === v ? '' : v; refresh(); }
    else if (act === 'inc' || act === 'dec') { st.n[k] = clamp(k, num(k) + (act === 'inc' ? 1 : -1) * CNT[k][2]); st.adv[id] = false; refresh(); }
    else if (act === 'adv') { st.adv[id] = true; go(st.i + 1); }
    else if (act === 'next') { st.adv[id] = false; go(st.i + 1); }
    else if (act === 'back') go(st.i - 1);
    else if (act === 'send') { track('generate_lead', { type: st.type, shore: st.shore }); b.setAttribute('href', 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(message())); }
  }
  function $$on(b) {
    var sib = b.parentNode.children;
    for (var i = 0; i < sib.length; i++) { sib[i].classList.remove('on'); sib[i].setAttribute('aria-pressed', 'false'); }
    b.classList.add('on'); b.setAttribute('aria-pressed', 'true');
  }
  document.getElementById('app').addEventListener('click', onClick);
  body.addEventListener('input', function (e) {
    var k = e.target.getAttribute('data-num');
    if (!k) return;
    var v = parseInt(e.target.value, 10);
    if (!isNaN(v)) { st.n[k] = v; st.adv[steps()[st.i]] = false; save(); }
  });
  body.addEventListener('change', function (e) {
    var k = e.target.getAttribute('data-num');
    if (!k) return;
    var v = parseInt(e.target.value, 10);
    st.n[k] = clamp(k, isNaN(v) ? CNT[k][3] : v);
    refresh();
  });
  render(false);
})();
