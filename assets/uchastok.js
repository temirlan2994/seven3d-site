/* SEVEN 3D — опрос «Что построить на вашем участке».
   Сначала человек выбирает, что хочет построить, и вопросы подстраиваются под объект:
   гостиница — этажи и номера, база отдыха — что будет на территории и сколько штук (+ / −), и т. д.
   Потом — участок, что на нём уже есть, деньги и сроки. В конце — итог, чек-лист «что проверить до проекта»
   и готовое сообщение, которое человек сам отправляет в WhatsApp студии.
   Сайт ничего не отправляет и не хранит на сервере: ответы живут в браузере (localStorage — чтобы не потерять при перезагрузке). */
(function () {
  'use strict';
  var PHONE = '996223775776', PHONE_H = '+996 223 775 776', KEY = 'seven3d-uchastok-v2';
  var REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.getElementById('ck');
  if (!root) return;

  /* ---------- Иконки (линия, 24×24) ---------- */
  var IC = {
    hotel: 'M4 21V4h11v17M15 9h5v12M2 21h20M7.5 7.5h2M11 7.5h1.5M7.5 11h2M11 11h1.5M7.5 14.5h2M11 14.5h1.5M17.5 12.5h.5M17.5 16h.5',
    rest: 'M2 21h20M4 21v-6l4.5-3.5L13 15v6M7 21v-3h3v3M18 21v-4M14.5 17h7L18 9.5z',
    houses: 'M2 21h20M3 21v-7l4-3.2 4 3.2v7M13 21v-9l4-3.2 4 3.2v9M6 21v-3h2v3M16 21v-3h2v3',
    rc: 'M2 21h20M4 21V8h7v13M13 21V3h7v18M6.5 11h2M6.5 14.5h2M6.5 18h2M15.5 6.5h2M15.5 10h2M15.5 13.5h2M15.5 17h2',
    food: 'M4 9h12v4.5A5.5 5.5 0 0 1 10.5 19h-1A5.5 5.5 0 0 1 4 13.5zM16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M7.5 3v3M10 3v3M12.5 3v3M3 21h14',
    unk: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.8 10.6c.6.6.8 1.4.8 2.4h6c0-1 .2-1.8.8-2.4A6 6 0 0 0 12 3z',
    aframe: 'M2 21L12 3l10 18zM10 21v-5h4v5M9.3 12h5.4',
    cottage: 'M3 21h18M5 21V11l7-6 7 6v10M10 21v-5h4v5',
    yurt: 'M3 20h18M4.5 20v-5h15v5M4.5 15c1.2-4 4-6.5 7.5-6.5s6.3 2.5 7.5 6.5M12 8.5V5.5M10.5 20v-3.5h3V20',
    dome: 'M3 20h18M4 20a8 8 0 0 1 16 0M6.2 15h11.6M12 12v8M8 12.6c1.2-.5 2.6-.8 4-.8s2.8.3 4 .8',
    gazebo: 'M2.5 9.5L12 4l9.5 5.5zM5 9.5V21M19 9.5V21M2 21h20M8 16h8',
    sauna: 'M3 21h18M5 21v-8h14v8M3 13l9-5 9 5M10 21v-4h4v4M8.5 2.5c-.8.8.8 1.7 0 2.5M12 2.5c-.8.8.8 1.7 0 2.5M15.5 2.5c-.8.8.8 1.7 0 2.5',
    pool: 'M2 18c1.7 1.2 3.3 1.2 5 0s3.3-1.2 5 0 3.3 1.2 5 0 3.3-1.2 5 0M8 15V5.5a2 2 0 0 1 4 0M16 15V5.5a2 2 0 0 0-4 0M8 8.5h8M8 12h8',
    kids: 'M3 21L7 4h10l4 17M6.5 6h11M10 6v8M14 6v8M9 14h6',
    beach: 'M12 4a8 8 0 0 1 8 7H4a8 8 0 0 1 8-7zM12 11v7M2 20c1.7 1.2 3.3 1.2 5 0s3.3-1.2 5 0 3.3 1.2 5 0 3.3-1.2 5 0'
  };
  function icon(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + IC[k] + '"></path></svg>'; }
  var ICO = {
    arrow: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>',
    wa: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4.1A8 8 0 1 1 20 11.5z"></path></svg>',
    check: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>'
  };

  /* ---------- Варианты ответов ---------- */
  /* Объекты: [ключ, подпись, иконка, флаги] — only: снимает остальные */
  var TYPES = [
    ['hotel', 'Гостиница или отель', 'hotel'],
    ['rest', 'База или зона отдыха', 'rest'],
    ['houses', 'Коттеджи или дома', 'houses'],
    ['rc', 'Жилой комплекс', 'rc'],
    ['food', 'Кафе или ресторан', 'food'],
    ['unk', 'Пока не знаю — посоветуйте', 'unk', 'only']
  ];
  /* Что будет на базе отдыха: [ключ, подпись, иконка, сколько по умолчанию (если считаем штуки), как написать в сообщении] */
  var REST = [
    ['aframe', 'A-frame домики', 'aframe', 10, 'A-frame домики'],
    ['cottage', 'Домики и коттеджи', 'cottage', 10, 'домики и коттеджи'],
    ['yurt', 'Юрты', 'yurt', 5, 'юрты'],
    ['dome', 'Глэмпинг-купола', 'dome', 5, 'глэмпинг-купола'],
    ['gazebo', 'Беседки и топчаны', 'gazebo', 6, 'беседки и топчаны'],
    ['sauna', 'Баня или сауна', 'sauna', 0, 'баня или сауна'],
    ['pool', 'Бассейн', 'pool', 0, 'бассейн'],
    ['cafe', 'Кафе или столовая', 'food', 0, 'кафе или столовая'],
    ['kids', 'Детская площадка', 'kids', 0, 'детская площадка'],
    ['beach', 'Пляж или пирс', 'beach', 0, 'пляж или пирс'],
    ['unk', 'Пока не знаю — посоветуйте', 'unk', 0, '', 'only']
  ];
  var HOTEL_CLS = [['eco', 'Эконом'], ['comfort', 'Комфорт'], ['premium', 'Премиум'], ['unk', 'Не знаю']];
  var HOUSE_AREA = [['s', 'До 100 м²'], ['m', '100–200 м²'], ['l', 'Больше 200 м²'], ['unk', 'Не знаю']];
  var HOUSE_GOAL = [['sell', 'Продавать'], ['rent', 'Сдавать'], ['self', 'Для себя']];
  var RC_EXTRA = [['retail', 'Коммерция на первых этажах'], ['parking', 'Паркинг'], ['yard', 'Свой двор и площадки']];
  var FOOD_FMT = [['cafe', 'Кафе'], ['rest', 'Ресторан'], ['terrace', 'Летняя терраса'], ['canteen', 'Столовая']];
  var REGION = [['ik', 'Иссык-Куль'], ['bish', 'Бишкек и пригород'], ['chui', 'Чуйская область'], ['mount', 'Горы или ущелье'], ['other', 'Другой регион']];
  var AREA = [['s10', 'До 10 соток'], ['s50', '10–50 соток'], ['ha1', '0,5–1 га'], ['ha5', '1–5 га'], ['big', 'Больше 5 га'], ['unk', 'Не знаю']];
  var HAVE = [['road', 'Дорога круглый год'], ['power', 'Электричество'], ['water', 'Вода'], ['sewer', 'Канализация или очистные'], ['docs', 'Документы: на земле можно строить'], ['none', 'Пока ничего или не знаю', 'only']];
  var SEASON = [['summer', 'Только летом'], ['year', 'Круглый год'], ['unk', 'Пока не знаю']];
  var MONEY = [['own', 'Свои средства'], ['mix', 'Свои и инвестора'], ['inv', 'Ищу инвестора'], ['loan', 'Кредит банка'], ['tbd', 'Пока не считали']];
  var WHEN = [['soon', 'В ближайшие 3 месяца'], ['year', 'В течение года'], ['look', 'Пока изучаю']];
  var NEEDS = [['idea', 'Идея и концепция'], ['plan', 'Генплан участка'], ['viz', '3D-визуализация'], ['biz', 'Бизнес-проект и расчёт'], ['deck', 'Презентация для инвестора']];
  /* Счётчики: [мин, макс, шаг, по умолчанию] */
  var CNT = {
    'hotel.floors': [1, 30, 1, 3], 'hotel.rooms': [5, 500, 5, 30],
    'houses.n': [1, 500, 1, 10],
    'rc.floors': [1, 40, 1, 9], 'rc.blocks': [1, 30, 1, 1],
    'food.seats': [10, 500, 10, 40]
  };
  REST.forEach(function (r) { if (r[3]) CNT['rest.' + r[0]] = [1, 300, 1, r[3]]; });

  /* ---------- Состояние ---------- */
  function fresh() {
    return { i: 0, types: [], rest: [], n: {}, adv: {}, hotel: { cls: '' }, houses: { area: '', goal: '' }, rc: { extra: [] }, food: { fmt: '' },
      region: '', area: '', have: [], season: '', money: '', when: '', needs: [], name: '', spot: '' };
  }
  var st = fresh();
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && saved.v === 2 && Date.now() - saved.t < 14 * 864e5) st = Object.assign(fresh(), saved.s);
  } catch (e) { }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ v: 2, t: Date.now(), s: st })); } catch (e) { } }

  /* ---------- Помощники ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function track(name, data) { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: name, source: 'uchastok' }, data || {})); } catch (e) { } }
  function plural(n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; }
  function label(list, k) { for (var i = 0; i < list.length; i++) if (list[i][0] === k) return list[i][1]; return ''; }
  function isOnly(list, k) { for (var i = 0; i < list.length; i++) if (list[i][0] === k) return list[i][list[i].length - 1] === 'only'; return false; }
  function has(a, k) { return a.indexOf(k) >= 0; }
  function num(k) { var c = CNT[k], v = st.n[k]; return typeof v === 'number' && !isNaN(v) ? v : c[3]; }
  function clamp(k, v) { var c = CNT[k]; v = Math.round(v / c[2]) * c[2]; return Math.max(c[0], Math.min(c[1], v)); }
  function get(path) { var p = path.split('.'); return p.length === 1 ? st[p[0]] : st[p[0]][p[1]]; }
  function set(path, v) { var p = path.split('.'); if (p.length === 1) st[p[0]] = v; else st[p[0]][p[1]] = v; }
  function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function restCountable() { return REST.filter(function (r) { return r[3] && has(st.rest, r[0]); }); }
  function resort() { return has(st.types, 'hotel') || has(st.types, 'rest'); }

  /* ---------- Шаги: зависят от того, что человек хочет построить ---------- */
  function steps() {
    var s = ['types'];
    if (has(st.types, 'hotel')) s.push('hotel');
    if (has(st.types, 'rest')) { s.push('rest'); if (restCountable().length) s.push('restN'); }
    if (has(st.types, 'houses')) s.push('houses');
    if (has(st.types, 'rc')) s.push('rc');
    if (has(st.types, 'food')) s.push('food');
    s.push('site', 'have', 'money', 'when', 'final');
    return s;
  }
  function valid(id) {
    if (id === 'types') return st.types.length > 0;
    if (id === 'rest') return st.rest.length > 0;
    if (id === 'site') return !!(st.region && st.area);
    if (id === 'have') return st.have.length > 0;
    return true;
  }

  /* ---------- Кусочки разметки ---------- */
  function tiles(path, list, cls) {
    var cur = get(path);
    return '<div class="ck-tiles' + (cls ? ' ' + cls : '') + '" role="group">' + list.map(function (o) {
      var on = has(cur, o[0]), only = o[o.length - 1] === 'only';
      return '<button class="ck-tile' + (only ? ' ck-wide' : '') + (on ? ' is-on' : '') + '" type="button" aria-pressed="' + on + '" data-act="tog" data-g="' + path + '" data-v="' + o[0] + '" data-key="tog|' + path + '|' + o[0] + '">' +
        '<span class="ck-tile-i">' + icon(o[2]) + '</span><span class="ck-tile-l">' + esc(o[1]) + '</span><span class="ck-tick" aria-hidden="true">' + ICO.check + '</span></button>';
    }).join('') + '</div>';
  }
  function chips(path, list, multi, title) {
    var cur = get(path);
    return '<div class="ck-group">' + (title ? '<p class="ck-glabel">' + esc(title) + '</p>' : '') + '<div class="ck-chips" role="group"' + (title ? ' aria-label="' + esc(title) + '"' : '') + '>' + list.map(function (o) {
      var on = multi ? has(cur, o[0]) : cur === o[0];
      return '<button class="ck-chip' + (on ? ' is-on' : '') + '" type="button" aria-pressed="' + on + '" data-act="' + (multi ? 'tog' : 'chip') + '" data-g="' + path + '" data-v="' + o[0] + '" data-key="chip|' + path + '|' + o[0] + '">' + esc(o[1]) + '</button>';
    }).join('') + '</div></div>';
  }
  function checks(path, list) {
    var cur = get(path);
    return '<div class="bf-opts is-multi">' + list.map(function (o) {
      var on = has(cur, o[0]);
      return '<button class="opt opt-m' + (on ? ' is-on' : '') + '" type="button" aria-pressed="' + on + '" data-act="tog" data-g="' + path + '" data-v="' + o[0] + '" data-key="tog|' + path + '|' + o[0] + '"><span class="opt-box" aria-hidden="true">' + ICO.check + '</span><span class="opt-l">' + esc(o[1]) + '</span></button>';
    }).join('') + '</div>';
  }
  function picks(path, list) {
    var cur = get(path);
    return '<div class="bf-opts">' + list.map(function (o) {
      var on = cur === o[0];
      return '<button class="opt' + (on ? ' is-on' : '') + '" type="button" aria-pressed="' + on + '" data-act="pick" data-g="' + path + '" data-v="' + o[0] + '" data-key="pick|' + path + '|' + o[0] + '"><span class="opt-l">' + esc(o[1]) + '</span>' + ICO.arrow + '</button>';
    }).join('') + '</div>';
  }
  function counter(k, title, unit, advText) {
    var c = CNT[k], v = num(k), adv = !!st.adv[k], id = 'ck-' + k.replace('.', '-');
    return '<div class="ck-cnt' + (adv ? ' is-adv' : '') + '">' +
      '<div class="ck-cnt-top"><label class="ck-cnt-l" for="' + id + '">' + esc(title) + '</label>' +
      '<div class="ck-step"><button type="button" data-act="dec" data-k="' + k + '" data-key="dec|' + k + '" aria-label="Меньше"' + (v <= c[0] || adv ? ' disabled' : '') + '>−</button>' +
      '<input id="' + id + '" type="number" inputmode="numeric" min="' + c[0] + '" max="' + c[1] + '" step="' + c[2] + '" value="' + v + '" data-num="' + k + '"' + (adv ? ' disabled' : '') + '>' +
      '<button type="button" data-act="inc" data-k="' + k + '" data-key="inc|' + k + '" aria-label="Больше"' + (v >= c[1] || adv ? ' disabled' : '') + '>+</button></div></div>' +
      '<div class="ck-cnt-bot">' + (unit ? '<span class="ck-unit">' + esc(unit) + '</span>' : '') + '<button class="ck-adv' + (adv ? ' is-on' : '') + '" type="button" aria-pressed="' + adv + '" data-act="adv" data-k="' + k + '" data-key="adv|' + k + '">' + esc(advText || 'Не знаю — посоветуйте') + '</button></div></div>';
  }
  function nextBtn(id, note) {
    return '<div class="bf-next"><button class="btn btn-w" type="button" data-act="next" data-key="next"' + (valid(id) ? '' : ' disabled') + '>Дальше' + ICO.arrow + '</button>' + (note ? '<p class="small">' + esc(note) + '</p>' : '') + '</div>';
  }
  function q(tag, title) { return '<p class="tag">' + esc(tag) + '</p><h2 class="bf-h" tabindex="-1">' + esc(title) + '</h2>'; }

  /* ---------- Тексты итога ---------- */
  function cntText(k, one, few, many) { return st.adv[k] ? null : num(k) + ' ' + plural(num(k), one, few, many); }
  /* Объекты для итога и сообщения: [название, подробности] */
  function objects() {
    var out = [];
    if (has(st.types, 'hotel')) {
      var h = [cntText('hotel.floors', 'этаж', 'этажа', 'этажей') || 'этажность — посоветуйте', cntText('hotel.rooms', 'номер', 'номера', 'номеров') || 'число номеров — посоветуйте'];
      if (st.hotel.cls) h.push(st.hotel.cls === 'unk' ? 'класс пока не знаю' : low(label(HOTEL_CLS, st.hotel.cls)));
      out.push(['Гостиница', h.join(', ')]);
    }
    if (has(st.types, 'rest')) {
      if (has(st.rest, 'unk')) out.push(['База отдыха', 'что на ней будет — посоветуйте']);
      else out.push(['База отдыха', REST.filter(function (r) { return has(st.rest, r[0]); }).map(function (r) {
        if (!r[3]) return r[4];
        return st.adv['rest.' + r[0]] ? r[4] + ' (сколько — посоветуйте)' : r[4] + ' — ' + num('rest.' + r[0]) + ' шт.';
      }).join(', ')]);
    }
    if (has(st.types, 'houses')) {
      var c = [cntText('houses.n', 'дом', 'дома', 'домов') || 'сколько домов — посоветуйте'];
      if (st.houses.area) c.push(st.houses.area === 'unk' ? 'площадь дома пока не знаю' : low(label(HOUSE_AREA, st.houses.area)));
      if (st.houses.goal) c.push(low(label(HOUSE_GOAL, st.houses.goal)));
      out.push(['Коттеджи или дома', c.join(', ')]);
    }
    if (has(st.types, 'rc')) {
      var r = [cntText('rc.floors', 'этаж', 'этажа', 'этажей') || 'этажность — посоветуйте', cntText('rc.blocks', 'дом', 'дома', 'домов') || 'сколько домов — посоветуйте'];
      st.rc.extra.forEach(function (x) { r.push(low(label(RC_EXTRA, x))); });
      out.push(['Жилой комплекс', r.join(', ')]);
    }
    if (has(st.types, 'food')) {
      var f = [cntText('food.seats', 'место', 'места', 'мест') || 'сколько мест — посоветуйте'];
      if (st.food.fmt) f.push(low(label(FOOD_FMT, st.food.fmt)));
      out.push(['Кафе или ресторан', f.join(', ')]);
    }
    if (has(st.types, 'unk')) out.push(['Пока не знаю', 'посоветуйте, что построить']);
    return out;
  }
  function haveText() {
    if (!st.have.length) return '';
    if (has(st.have, 'none')) return 'пока ничего или не знаю';
    return st.have.map(function (k) { return low(label(HAVE, k)); }).join(', ');
  }
  function missing() { return has(st.have, 'none') ? ['road', 'power', 'water', 'sewer', 'docs'] : ['road', 'power', 'water', 'sewer', 'docs'].filter(function (k) { return !has(st.have, k); }); }
  function checklist() {
    var T = {
      docs: ['Назначение земли', 'Что на ней можно строить. Если назначение другое, перевод земли — отдельная процедура: заложите на неё время.'],
      road: ['Дорога', 'Подъезд круглый год и съезд с трассы. Без них не будет ни стройки, ни гостей.'],
      power: ['Электричество', 'Где ближайшая линия и сколько мощности понадобится. Прокладка — часть бюджета и сроков.'],
      water: ['Вода', 'Откуда брать: сеть, скважина или источник. И хватит ли её в сезон, когда гостей больше всего.'],
      sewer: st.region === 'ik' ? ['Стоки и очистные', 'На Иссык-Куле объектам без очистных сооружений запрещено принимать туристов.'] : ['Стоки и очистные', 'Куда уйдут стоки: сеть, септик или очистные сооружения.']
    };
    var L = missing().map(function (k) { return T[k]; });
    if (st.region === 'ik') L.push(['Близость к воде', 'У воды действуют охранные зоны и ограничения — проверьте их до эскиза.']);
    if (resort() && st.season === 'unk') L.push(['Сезон', 'Летом или круглый год — от этого зависят дома, отопление и загрузка.']);
    if (st.money === 'tbd') L.push(['Деньги', 'Сколько готовы вложить сами и сколько нужно найти — с этого начинается бизнес-проект.']);
    return L;
  }
  function message() {
    var L = ['Здравствуйте. Хочу обсудить проект — ответы из опроса на сайте SEVEN 3D.'];
    if (st.name.trim()) L.push('Меня зовут ' + st.name.trim() + '.');
    var ob = objects();
    if (ob.length) L.push('Хочу построить:\n' + ob.map(function (o, i) { return '— ' + low(o[0]) + ': ' + o[1] + (i < ob.length - 1 ? ';' : '.'); }).join('\n'));
    var site = [label(REGION, st.region), st.spot.trim(), st.area ? (st.area === 'unk' ? 'площадь не знаю' : low(label(AREA, st.area))) : ''].filter(Boolean);
    if (site.length) L.push('Участок: ' + site.join(', ') + '.');
    if (st.have.length) L.push('На участке есть: ' + haveText() + '.');
    if (resort() && st.season) L.push('Принимать гостей: ' + low(label(SEASON, st.season)) + '.');
    if (st.money) L.push('Деньги: ' + low(label(MONEY, st.money)) + '.');
    if (st.when) L.push('Начать: ' + low(label(WHEN, st.when)) + '.');
    if (st.needs.length) L.push('Нужно: ' + st.needs.map(function (k) { return low(label(NEEDS, k)).replace('3d', '3D'); }).join(', ') + '.');
    L.push('Подскажите, что можно построить, и сколько будет стоить проект.');
    return L.join('\n');
  }
  function waHref() { return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(message()); }

  /* ---------- Отрисовка шага ---------- */
  function stepHTML(id) {
    var h = '';
    if (id === 'types') {
      h += q('Объект', 'Что хотите построить?') + tiles('types', TYPES) + nextBtn(id, 'Можно выбрать несколько — вопросы подстроятся под ваш объект.');
    } else if (id === 'hotel') {
      h += q('Гостиница', 'Какой будет гостиница?') + counter('hotel.floors', 'Этажей', '') + counter('hotel.rooms', 'Номеров', '') + chips('hotel.cls', HOTEL_CLS, false, 'Класс') + nextBtn(id);
    } else if (id === 'rest') {
      h += q('База отдыха', 'Что будет на территории?') + tiles('rest', REST, 'ck-tiles-s') + nextBtn(id, 'Отметьте всё, что хотите. Сколько штук — спросим на следующем шаге.');
    } else if (id === 'restN') {
      h += q('База отдыха', 'Сколько примерно?') + restCountable().map(function (r) { return counter('rest.' + r[0], r[1], '') ; }).join('') + nextBtn(id, 'Точное число посчитаем по участку — сейчас хватит прикидки.');
    } else if (id === 'houses') {
      h += q('Коттеджи и дома', 'Сколько домов и для чего?') + counter('houses.n', 'Домов', '') + chips('houses.area', HOUSE_AREA, false, 'Площадь одного дома') + chips('houses.goal', HOUSE_GOAL, false, 'Для чего') + nextBtn(id);
    } else if (id === 'rc') {
      h += q('Жилой комплекс', 'Какой будет жилой комплекс?') + counter('rc.floors', 'Этажей', '') + counter('rc.blocks', 'Домов в комплексе', '') + chips('rc.extra', RC_EXTRA, true, 'Что ещё будет — можно несколько') + nextBtn(id);
    } else if (id === 'food') {
      h += q('Кафе или ресторан', 'На сколько гостей?') + counter('food.seats', 'Посадочных мест', '') + chips('food.fmt', FOOD_FMT, false, 'Формат') + nextBtn(id);
    } else if (id === 'site') {
      h += q('Участок', 'Где участок и какой он площади?') + chips('region', REGION, false, 'Где') + chips('area', AREA, false, 'Площадь') + (resort() ? chips('season', SEASON, false, 'Когда будете принимать гостей') : '') + nextBtn(id);
    } else if (id === 'have') {
      h += q('Участок', 'Что уже есть на участке?') + checks('have', HAVE) + nextBtn(id, 'Отметьте всё, что есть. Чего нет — подскажем, что проверить.');
    } else if (id === 'money') {
      h += q('Деньги', 'На какие деньги планируете строить?') + picks('money', MONEY) + '<p class="small ck-why"><b>Зачем это знать.</b> Если нужен инвестор или банк, понадобятся бизнес-проект и презентация с расчётом.</p>';
    } else if (id === 'when') {
      h += q('Сроки', 'Когда хотите начать?') + picks('when', WHEN);
    } else {
      var cl = checklist(), ob = objects();
      h += '<h2 class="bf-h" tabindex="-1">Готово. Ваш проект в двух словах</h2>';
      var rows = ob.map(function (o) { return [o[0], o[1].charAt(0).toUpperCase() + o[1].slice(1)]; });
      rows.push(['Участок', [label(REGION, st.region), st.spot.trim(), st.area === 'unk' ? 'площадь не знаю' : label(AREA, st.area)].filter(Boolean).join(', ')]);
      if (resort() && st.season) rows.push(['Принимать гостей', label(SEASON, st.season)]);
      if (st.have.length) rows.push(['На участке есть', haveText().charAt(0).toUpperCase() + haveText().slice(1)]);
      if (st.money) rows.push(['Деньги', label(MONEY, st.money)]);
      if (st.when) rows.push(['Начать', label(WHEN, st.when)]);
      h += '<ul class="ck-sum">' + rows.map(function (r) { return '<li><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></li>'; }).join('') + '</ul>';
      if (cl.length) h += '<div class="bf-reco"><p class="tag">Чек-лист · проверьте до проекта</p><ul class="ck-list">' + cl.map(function (x) { return '<li><b>' + esc(x[0]) + '.</b> ' + esc(x[1]) + '</li>'; }).join('') + '</ul></div>';
      else h += '<div class="bf-reco"><p class="bf-ok">Главное об участке вы уже знаете — с этим можно начинать эскиз.</p></div>';
      h += chips('needs', NEEDS, true, 'Что нужно от нас — можно несколько');
      h += '<div class="bf-fields">' +
        '<div class="bf-field"><label class="bf-label" for="ck-name">Как к вам обращаться</label><input class="bf-in" id="ck-name" data-f="name" type="text" autocomplete="name" placeholder="Например, Азамат" value="' + esc(st.name) + '"></div>' +
        '<div class="bf-field"><label class="bf-label" for="ck-spot">Где участок точнее</label><input class="bf-in" id="ck-spot" data-f="spot" type="text" autocomplete="off" placeholder="Село, район или ориентир" value="' + esc(st.spot) + '"></div></div>';
      h += '<div class="bf-preview"><p class="small">Уйдёт нам в WhatsApp — отправляете вы сами:</p><p class="bf-bubble" data-msg>' + esc(message()) + '</p></div>';
      h += '<div class="bf-send"><a class="btn btn-w" data-wa href="' + esc(waHref()) + '" target="_blank" rel="noopener" data-act="send">' + ICO.wa + 'Отправить в WhatsApp</a><button class="bf-link" type="button" data-act="copy">Скопировать текст</button></div>';
      h += '<p class="small" data-note>Ответим в WhatsApp с 10:00 до 19:00: предложим, что можно построить на участке, и посчитаем стоимость проекта. Удобнее позвонить — <b>' + PHONE_H + '</b>.</p>';
    }
    return h;
  }

  function render(focus) {
    var S = steps(), n = S.length - 1;
    if (st.i > n) st.i = n;
    var id = S[st.i], fin = id === 'final', left = n - st.i;
    var act = document.activeElement, key = act && root.contains(act) ? act.getAttribute('data-key') : null;
    var pct = Math.round(Math.min(st.i, n) / n * 100);
    var txt = fin ? 'Готово — проверьте сообщение' : left === 1 ? 'Последний вопрос' : 'Осталось ' + left + ' ' + plural(left, 'вопрос', 'вопроса', 'вопросов');
    var h = '<div class="bf-prog"><div class="bf-track" role="progressbar" aria-label="Опрос пройден" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></div>' +
      '<p class="bf-left" aria-live="polite"><span>' + txt + '</span><span class="bf-num">' + (fin ? n : st.i + 1) + ' / ' + n + '</span></p></div>';
    h += '<div class="bf-step" data-step="' + id + '">' + stepHTML(id) + '</div>';
    h += '<div class="bf-foot">' + (st.i > 0 ? '<button class="bf-link" type="button" data-act="back" data-key="back">← Назад</button>' : '') +
      (fin || st.i > 0 ? '<button class="bf-link" type="button" data-act="again">Начать заново</button>' : '<p class="small">Около двух минут. Без регистрации.</p>') + '</div>';
    root.innerHTML = h;
    if (focus) {
      var hd = $('.bf-h', root);
      if (hd) { try { hd.focus({ preventScroll: true }); } catch (e) { hd.focus(); } }
      var r = root.getBoundingClientRect();
      if (r.top < 64 || r.top > window.innerHeight * 0.6) window.scrollBy({ top: r.top - 72, behavior: REDUCE ? 'auto' : 'smooth' });
    } else if (key) {
      var el = root.querySelector('[data-key="' + key + '"]');
      if (el && !el.disabled) { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }
    }
    save();
  }
  function go(i) { st.i = i; render(true); track('quiz_step', { step: steps()[i] }); }

  function copyText(text, btn) {
    function done(ok) { var t = btn.textContent; btn.textContent = ok ? 'Текст скопирован' : 'Выделили текст — скопируйте его'; setTimeout(function () { btn.textContent = t; }, 2200); }
    function select() {
      var m = $('[data-msg]', root);
      if (!m) return done(false);
      var rg = document.createRange(); rg.selectNodeContents(m);
      var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(rg);
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { }
      done(ok);
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { done(true); }, select);
    else select();
  }
  function listFor(path) {
    return { types: TYPES, rest: REST, have: HAVE, needs: NEEDS, 'rc.extra': RC_EXTRA }[path] || [];
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b || !root.contains(b) || b.disabled) return;
    var act = b.getAttribute('data-act'), g = b.getAttribute('data-g'), v = b.getAttribute('data-v'), k = b.getAttribute('data-k');
    if (act === 'tog') {
      var cur = get(g).slice(), list = listFor(g), at = cur.indexOf(v);
      if (at >= 0) cur.splice(at, 1);
      else if (isOnly(list, v)) cur = [v];
      else { cur = cur.filter(function (x) { return !isOnly(list, x); }); cur.push(v); }
      set(g, cur); render(false);
    } else if (act === 'chip') { set(g, get(g) === v ? '' : v); render(false); }
    else if (act === 'pick') { set(g, v); go(st.i + 1); }
    else if (act === 'inc' || act === 'dec') { st.n[k] = clamp(k, num(k) + (act === 'inc' ? 1 : -1) * CNT[k][2]); render(false); }
    else if (act === 'adv') { st.adv[k] = !st.adv[k]; render(false); }
    else if (act === 'next') { if (valid(steps()[st.i])) go(st.i + 1); }
    else if (act === 'back') go(Math.max(0, st.i - 1));
    else if (act === 'again') { st = fresh(); go(0); }
    else if (act === 'send') {
      track('generate_lead', { types: st.types.join(','), region: st.region });
      var note = $('[data-note]', root);
      if (note) note.innerHTML = 'WhatsApp откроется в новой вкладке. Если не открылся — скопируйте текст и напишите на <b>' + PHONE_H + '</b>.';
    } else if (act === 'copy') { copyText(message(), b); track('copy_message'); }
  });
  root.addEventListener('input', function (e) {
    var t = e.target, f = t.getAttribute('data-f'), k = t.getAttribute('data-num');
    if (k) { var v = parseInt(t.value, 10); if (!isNaN(v)) st.n[k] = v; save(); return; }
    if (!f) return;
    st[f] = t.value; save();
    var m = $('[data-msg]', root), a = $('[data-wa]', root);
    if (m) m.textContent = message();
    if (a) a.setAttribute('href', waHref());
  });
  root.addEventListener('change', function (e) {
    var k = e.target.getAttribute('data-num');
    if (!k) return;
    var v = parseInt(e.target.value, 10);
    st.n[k] = clamp(k, isNaN(v) ? CNT[k][3] : v);
    render(false);
  });
  render(false);
})();
