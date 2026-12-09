/* SEVEN 3D — чек-лист «Что проверить на участке до проекта».
   Вопросы по одному, ответ — тапом. В конце ответы собираются в сообщение, человек сам отправляет его в WhatsApp.
   Сайт ничего не хранит и никуда не отправляет: ответы живут только в открытой вкладке. */
(function () {
  'use strict';
  var PHONE = '996223775776', PHONE_H = '+996 223 775 776';
  var REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Вариант: [значение, подпись, флаги, как написать в сообщении]. Флаги: x — пункт стоит проверить до проекта; only — снимает остальные галочки.
     m — как вопрос называется в сообщении; keep — не переводить ответ в строчные (названия мест). */
  var Q = [
    { id: 'place', tag: 'Участок', q: 'Где участок?', m: 'Где', keep: true,
      opts: [['ik', 'Иссык-Куль'], ['bish', 'Бишкек и пригород'], ['chui', 'Чуйская область'], ['mount', 'Горы, ущелье'], ['other', 'Другой регион']] },
    { id: 'area', tag: 'Участок', q: 'Какая площадь участка?', m: 'Площадь',
      opts: [['s10', 'До 10 соток'], ['s50', '10–50 соток'], ['ha1', '50 соток – 1 га'], ['ha5', '1–5 га'], ['big', 'Больше 5 га'], ['unk', 'Не знаю точно']] },
    { id: 'land', n: '01', tag: 'Назначение земли', q: 'Можно ли строить на этой земле то, что вы задумали?', m: 'Назначение земли',
      opts: [['ok', 'Да, назначение подходит'], ['change', 'Нужен перевод земли', 'x'], ['unk', 'Не знаю', 'x']],
      hint: 'Какая категория у земли и что на ней можно строить. Если назначение другое, перевод земли — отдельная процедура: заложите на неё время.' },
    { id: 'road', n: '02', tag: 'Дорога', q: 'Можно ли подъехать к участку круглый год?', m: 'Дорога',
      opts: [['year', 'Да, круглый год'], ['dry', 'Только в сухой сезон', 'x'], ['none', 'Дороги пока нет', 'x'], ['unk', 'Не знаю', 'x']],
      hint: 'И есть ли съезд с трассы. Без подъезда не будет ни стройки, ни гостей.' },
    { id: 'power', n: '03', tag: 'Электричество', q: 'Есть ли электричество?', m: 'Электричество',
      opts: [['site', 'Есть на участке'], ['near', 'Линия рядом'], ['none', 'Поблизости нет', 'x'], ['unk', 'Не знаю', 'x']],
      hint: 'Прикиньте, сколько мощности понадобится. Если линии нет, её прокладка — часть бюджета и сроков.' },
    { id: 'water', n: '04', tag: 'Вода', q: 'Откуда будет вода?', m: 'Вода',
      opts: [['net', 'Из сети'], ['well', 'Скважина'], ['spring', 'Источник'], ['tbd', 'Пока не решили', 'x']],
      hint: 'Хватит ли её в сезон, когда гостей больше всего.' },
    { id: 'sewer', n: '05', tag: 'Стоки и очистные', q: 'Куда будут уходить стоки?', m: 'Стоки',
      opts: [['net', 'Есть канализация'], ['plant', 'Планируем очистные'], ['tbd', 'Пока не решили', 'x'], ['unk', 'Не знаю', 'x']],
      hint: 'На Иссык-Куле объектам без очистных сооружений запрещено принимать туристов.' },
    { id: 'shore', n: '06', tag: 'Близость к воде', q: 'Участок рядом с водой?', m: 'Близость к воде',
      opts: [['shore', 'На берегу', 'x'], ['near', 'Рядом с водой', 'x'], ['far', 'Вода далеко'], ['unk', 'Не знаю', 'x']],
      hint: 'У воды действуют охранные зоны и ограничения — проверьте их до эскиза.' },
    { id: 'relief', n: '07', tag: 'Рельеф и грунт', q: 'Какой рельеф у участка?', m: 'Рельеф',
      opts: [['flat', 'Ровный'], ['slope', 'Небольшой склон'], ['steep', 'Крутой склон', 'x'], ['unk', 'Не знаю', 'x']],
      hint: 'Склон, сели, оползни, сейсмика. Изыскания лучше сделать до проекта, а не во время стройки.' },
    { id: 'season', n: '08', tag: 'Сезон', q: 'Когда к вам будут приезжать?', m: 'Сезон',
      opts: [['summer', 'Только летом'], ['year', 'Круглый год'], ['unk', 'Пока не знаю', 'x']],
      hint: 'От этого зависят дома, отопление и загрузка.' },
    { id: 'rivals', n: '09', tag: 'Соседи и конкуренты', q: 'Что уже есть рядом?', m: 'Рядом',
      opts: [['none', 'Похожих объектов нет'], ['few', 'Есть несколько похожих'], ['many', 'Много похожих', 'x'], ['unk', 'Не знаю', 'x']],
      hint: 'Подумайте, чем вы будете отличаться: похожих баз на Иссык-Куле за последние годы стало заметно больше.' },
    { id: 'goal', n: '10', tag: 'Цель', q: 'Что хотите сделать на участке?', m: 'Цель', type: 'many',
      opts: [['live', 'Жить самим'], ['rent', 'Сдавать: база отдыха, гостиница, коттеджи', '', 'сдавать (база отдыха, гостиница, коттеджи)'], ['sell', 'Построить и продать'], ['inv', 'Привлечь инвестора'], ['tbd', 'Пока не решили', 'only x']],
      hint: 'Можно выбрать несколько.' },
    { id: 'money', n: '10', tag: 'Деньги', q: 'На какие деньги планируете строить?', m: 'Деньги',
      opts: [['own', 'Свои средства'], ['mix', 'Свои и инвестора'], ['inv', 'Ищу инвестора'], ['loan', 'Кредит'], ['tbd', 'Пока не считали', 'x']],
      hint: 'Сколько готовы вложить сами и сколько ищете — от этого зависит, какой расчёт понадобится.' },
    { id: 'need', tag: 'Чем помочь', q: 'С чем нужна помощь?', m: 'Нужно', type: 'many',
      opts: [['idea', 'Идея: что построить', '', 'идея — что построить'], ['plan', 'Эскиз и генплан участка'], ['viz', '3D-визуализация'], ['biz', 'Бизнес-проект и расчёт'], ['deck', 'Презентация для инвестора'], ['unk', 'Пока не знаю', 'only']],
      hint: 'Можно выбрать несколько.' }
  ];
  /* Что показать в итоге по пункту, который стоит проверить */
  var CHECK = {
    land: 'Уточните категорию земли. Перевод — отдельная процедура со своими сроками.',
    road: 'Подъезд круглый год и съезд с трассы: без них не будет ни стройки, ни гостей.',
    power: 'Где ближайшая линия и сколько мощности нужно. Прокладка — часть бюджета и сроков.',
    water: 'Источник воды и хватит ли её в сезон, когда гостей больше всего.',
    sewer: 'Очистные. На Иссык-Куле без них объекту запрещено принимать туристов.',
    shore: 'Охранные зоны у воды: что и на каком расстоянии от берега можно строить.',
    relief: 'Изыскания: склон, сели, оползни, сейсмика — до проекта, а не во время стройки.',
    season: 'Когда и кто к вам поедет: от этого зависят дома, отопление и загрузка.',
    rivals: 'Что уже есть рядом и чем вы будете отличаться.',
    goal: 'Цель: жить, сдавать, продать или привлечь инвестора — от неё зависит весь проект.',
    money: 'Сколько готовы вложить сами и сколько нужно найти.'
  };

  var root = document.getElementById('ck');
  if (!root) return;
  var st = { i: 0, ans: {}, f: { name: '', spot: '' } };
  var N = Q.length;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function track(name, data) { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: name, source: 'uchastok' }, data || {})); } catch (e) { } }
  function plural(n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; }
  function has(o, flag) { return (' ' + (o[2] || '') + ' ').indexOf(' ' + flag + ' ') >= 0; }
  function opt(q, v) { for (var i = 0; i < q.opts.length; i++) if (q.opts[i][0] === v) return q.opts[i]; return null; }
  function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function answerText(q) {
    var a = st.ans[q.id];
    if (a == null) return '';
    return (Array.isArray(a) ? a : [a]).map(function (v) { var o = opt(q, v); return o ? (o[3] || (q.keep ? o[1] : low(o[1]))) : ''; }).filter(Boolean).join('; ');
  }
  function flagged() {
    return Q.filter(function (q) {
      var a = st.ans[q.id];
      return CHECK[q.id] && a != null && (Array.isArray(a) ? a : [a]).some(function (v) { var o = opt(q, v); return o && has(o, 'x'); });
    });
  }
  function message() {
    var L = ['Здравствуйте. Ответы по чек-листу «Что проверить на участке до проекта» с сайта SEVEN 3D.'];
    if (st.f.name.trim()) L.push('Меня зовут ' + st.f.name.trim() + '.');
    Q.forEach(function (q) {
      var t = answerText(q);
      if (q.id === 'place' && st.f.spot.trim()) t = (t ? t + ' — ' : '') + st.f.spot.trim();
      if (t) L.push(q.m + ': ' + t + '.');
    });
    L.push('Подскажите, что можно сделать на этом участке.');
    return L.join('\n');
  }
  function waHref() { return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(message()); }

  var ICO = {
    arrow: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>',
    wa: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4.1A8 8 0 1 1 20 11.5z"></path></svg>',
    check: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>'
  };
  function optsHTML(q) {
    var multi = q.type === 'many', cur = st.ans[q.id];
    return '<div class="bf-opts' + (multi ? ' is-multi' : '') + '">' + q.opts.map(function (o) {
      var on = multi ? (cur || []).indexOf(o[0]) >= 0 : cur === o[0];
      return '<button class="opt' + (multi ? ' opt-m' : '') + (on ? ' is-on' : '') + '" type="button" aria-pressed="' + on + '" data-act="' + (multi ? 'tog' : 'pick') + '" data-v="' + esc(o[0]) + '">' +
        (multi ? '<span class="opt-box" aria-hidden="true">' + ICO.check + '</span>' : '') + '<span class="opt-l">' + esc(o[1]) + '</span>' + (multi ? '' : ICO.arrow) + '</button>';
    }).join('') + '</div>';
  }

  function render(focus) {
    var fin = st.i >= N, h = '';
    var pct = Math.round(Math.min(st.i, N) / N * 100), left = N - st.i;
    var txt = fin ? 'Готово — проверьте сообщение' : left === 1 ? 'Последний вопрос' : 'Осталось ' + left + ' ' + plural(left, 'вопрос', 'вопроса', 'вопросов');
    h += '<div class="bf-prog"><div class="bf-track" role="progressbar" aria-label="Чек-лист пройден" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></div>' +
      '<p class="bf-left" aria-live="polite"><span>' + txt + '</span><span class="bf-num">' + (fin ? N : st.i + 1) + ' / ' + N + '</span></p></div>';
    h += '<div class="bf-step">';
    if (!fin) {
      var q = Q[st.i];
      h += '<p class="tag">' + (q.n ? q.n + ' · ' : '') + esc(q.tag) + '</p>';
      h += '<h2 class="bf-h" tabindex="-1">' + esc(q.q) + '</h2>' + optsHTML(q);
      if (q.type === 'many') {
        var cur = st.ans[q.id];
        h += '<div class="bf-next"><button class="btn btn-w" type="button" data-act="next"' + (cur && cur.length ? '' : ' disabled') + '>Дальше' + ICO.arrow + '</button><p class="small">' + esc(q.hint) + '</p></div>';
      } else if (q.hint) h += '<p class="small ck-why"><b>Зачем это знать.</b> ' + esc(q.hint) + '</p>';
    } else {
      var fl = flagged();
      h += '<h2 class="bf-h" tabindex="-1">Готово. Ответы собраны</h2>';
      if (fl.length) {
        h += '<div class="bf-reco"><p class="tag">Проверьте до проекта · ' + fl.length + '</p><ul class="ck-list">' + fl.map(function (q) {
          return '<li><b>' + esc(q.tag) + '.</b> ' + esc(CHECK[q.id]) + '</li>';
        }).join('') + '</ul></div>';
      } else {
        h += '<div class="bf-reco"><p class="bf-ok">Главное об участке вы уже знаете — с этим можно начинать эскиз.</p></div>';
      }
      h += '<div class="bf-fields">' +
        '<div class="bf-field"><label class="bf-label" for="ck-name">Как к вам обращаться</label><input class="bf-in" id="ck-name" data-f="name" type="text" autocomplete="name" placeholder="Например, Азамат" value="' + esc(st.f.name) + '"></div>' +
        '<div class="bf-field"><label class="bf-label" for="ck-spot">Где участок точнее</label><input class="bf-in" id="ck-spot" data-f="spot" type="text" autocomplete="off" placeholder="Село, район или ориентир" value="' + esc(st.f.spot) + '"></div>' +
        '</div>';
      h += '<div class="bf-preview"><p class="small">Уйдёт нам в WhatsApp — отправляете вы сами:</p><p class="bf-bubble" data-msg>' + esc(message()) + '</p></div>';
      h += '<div class="bf-send"><a class="btn btn-w" data-wa href="' + esc(waHref()) + '" target="_blank" rel="noopener" data-act="send">' + ICO.wa + 'Отправить в WhatsApp</a><button class="bf-link" type="button" data-act="copy">Скопировать текст</button></div>';
      h += '<p class="bf-call" data-note><span>Удобнее позвонить?</span><b>' + PHONE_H + '</b></p>';
    }
    h += '</div>';
    h += '<div class="bf-foot">' + (st.i > 0 ? '<button class="bf-link" type="button" data-act="back">← Назад</button>' : '') +
      (fin ? '<button class="bf-link" type="button" data-act="again">Пройти заново</button>' : '<p class="small">Около двух минут. Без регистрации.</p>') + '</div>';
    root.innerHTML = h;
    if (focus) {
      var hd = $('.bf-h', root);
      if (hd) { try { hd.focus({ preventScroll: true }); } catch (e) { hd.focus(); } }
      /* Держим вопрос в кадре: на телефоне после тапа он мог уехать под шапку */
      var r = root.getBoundingClientRect();
      if (r.top < 64 || r.top > window.innerHeight * 0.6) window.scrollBy({ top: r.top - 72, behavior: REDUCE ? 'auto' : 'smooth' });
    }
  }
  function go(i) { st.i = i; render(true); track('checklist_step', { step: i }); }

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

  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b || !root.contains(b)) return;
    var act = b.getAttribute('data-act'), v = b.getAttribute('data-v'), q = Q[st.i];
    if (act === 'pick') { st.ans[q.id] = v; go(st.i + 1); }
    else if (act === 'tog') {
      var cur = (st.ans[q.id] || []).slice(), o = opt(q, v), at = cur.indexOf(v);
      if (at >= 0) cur.splice(at, 1);
      else if (o && has(o, 'only')) cur = [v];
      else { cur = cur.filter(function (k) { var x = opt(q, k); return !(x && has(x, 'only')); }); cur.push(v); }
      st.ans[q.id] = cur;
      $$('.opt-m', root).forEach(function (x) { var on = cur.indexOf(x.getAttribute('data-v')) >= 0; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var nx = $('[data-act="next"]', root);
      if (nx) nx.disabled = !cur.length;
    }
    else if (act === 'next') { if ((st.ans[q.id] || []).length) go(st.i + 1); }
    else if (act === 'back') go(Math.max(0, st.i - 1));
    else if (act === 'again') { st = { i: 0, ans: {}, f: { name: '', spot: '' } }; go(0); }
    else if (act === 'send') {
      track('generate_lead', { flagged: flagged().length });
      var note = $('[data-note]', root);
      if (note) note.innerHTML = '<span>WhatsApp откроется в новой вкладке. Если не открылся — скопируйте текст и напишите на <b>' + PHONE_H + '</b>.</span>';
    }
    else if (act === 'copy') { copyText(message(), b); track('copy_message'); }
  });
  root.addEventListener('input', function (e) {
    var k = e.target.getAttribute('data-f');
    if (!k) return;
    st.f[k] = e.target.value;
    var m = $('[data-msg]', root), a = $('[data-wa]', root);
    if (m) m.textContent = message();
    if (a) a.setAttribute('href', waHref());
  });
  render(false);
})();
