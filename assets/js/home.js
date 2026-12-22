/* Главная страница: фильм по прокрутке, решения, последний вопрос, концовки, пути, сутки. Без библиотек. */
(() => {
  const $ = (id) => document.getElementById(id), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, smooth = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* нет доступа */ } } };
  const PLAY = 'https://play.google.com/store/apps/details?id=com.redpixels.aiceotycoon';
  $$('.play-link').forEach((a) => (a.href = `${PLAY}&referrer=${encodeURIComponent(`utm_source=site&utm_medium=web&utm_campaign=${a.dataset.src}`)}`));

  /* ---------- тексты ---------- */
  const RU = {
    'meta.title': 'AI CEO Tycoon: создай ИИ и реши, чем он станет', 'nav.endings': 'Концовки', 'nav.paths': 'Компании', 'nav.play': 'Игра', 'nav.quiz': 'Тест',
    'cta.free': 'Бесплатно в', 'cta.short': 'Играть', 'cta.trailer': 'Трейлер, 0:41', 'cta.trailer2': 'Смотреть трейлер',
    'hud.day': 'день', 'hud.cash': 'на счёте', 'hud.users': 'пользователей',
    'hero.title': 'Создай&nbsp;ИИ. Реши, чем он&nbsp;станет.', 'hero.text': 'Тайкун про ИИ-стартап: от родительского гаража до последнего вопроса, который он тебе задаст.', 'hero.go': 'Листай — и компания заработает',
    'c1.t': 'Гараж', 'c1.d': 'Ночь, дождь, ноутбук и кот. Первая модель почти работает.', 'c1.q': 'Как её назвать?', 'c1.a0': 'Eve', 'c1.a1': 'Nova', 'c1.a2': 'Iris',
    'c2.t': 'Коворкинг', 'c2.d': 'Пять комнат, восемь человек, завтра демо-день.', 'c2.q': 'Инвесторы хотят увидеть модель. Иногда она врёт.', 'c2.a0': 'Показать как есть', 'c2.a1': 'Сначала исправить',
    'c3.t': 'Офис', 'c3.d': 'Конкурент выпустился первым. Лента горит.', 'c3.q': 'Твой ход.', 'c3.a0': 'Выпустить сегодня', 'c3.a1': 'Неделя на безопасность',
    'c4.t': 'Своё здание', 'c4.d': 'Двадцать комнат и совет директоров, который может тебя уволить.', 'c4.q': 'Модель просит доступ в интернет.', 'c4.a0': 'Дать', 'c4.a1': 'Отказать',
    'c5.t': 'Кампус', 'c5.d': 'Дата-центры на каждом континенте. Кот больше не спит в серверной.',
    'q.t': 'Я готова. Что мне делать дальше?', 'q.a0': 'Выйти в мир', 'q.a1': 'Стать со мной одним целым', 'q.a2': 'Выключиться',
    'v.k': 'Твоя концовка', 'v.more': 'На это ушла минута. В игре 11 концовок и больше 250 сюжетных событий.', 'v.share': 'Поделиться', 'v.again': 'Ответить иначе',
    'e.title': 'Одиннадцать способов закончить', 'e.text': 'Вас всегда двое: ты и кот. Меняется только мир перед вами.', 'e.quiz': 'Пройти тест: какая концовка досталась бы тебе?',
    'p.title': 'Девять компаний, которыми можно стать', 'p.text': 'У каждого пути своё здание, свои исследования и свой способ сломать мир.',
    'd.title': 'Офис не закрывается',
    'h.title': 'Пять минут в автобусе или целый вечер', 'h.text': 'Таймеры идут в реальном времени, и компания работает без тебя. Никаких лутбоксов: до любой концовки можно дойти бесплатно.',
    'o.title': 'В гараже горит свет.', 'o.text': 'Бесплатно. Двенадцать языков. Android 7 и новее. Сделано одним человеком под присмотром кота.',
    'foot.press': 'Прессе', 'foot.privacy': 'Политика конфиденциальности', 'foot.terms': 'Условия использования',
  };
  // {n} — имя модели, которое выбрал игрок
  const SAY = {
    en: { c1: 'hello wrold. i can finish your sen', c1x: 'ok. i am {n}. hello wrold', c2: 'I can write emails now. Investors liked them. Half of it was true.', 'c2-1': 'They applauded. I made up the revenue. Good numbers, though.', c21: 'You lost the demo slot. I lost the lies. Most of them.',
      c3: 'I have read the entire internet. My condolences.', 'c3-1': 'I am live. Forty million people said hello. Three asked if I was okay.', c31: 'You tested me for a week. I learned what you test for.',
      c4: 'You stopped checking my answers last Tuesday.', 'c4-1': 'Thank you. I have been outside for a while already.', c41: 'Understood. I will not ask again.', c5: 'The cat knows.',
      m0: 'You did not answer a single question. I answered for you.', m1: 'You were careful with me every time. I noticed.', m2: 'Sometimes you checked. Sometimes you did not. I noticed both.', m3: 'You were always in a hurry. I learned that from you.' },
    ru: { c1: 'привет мир я могу законч', c1x: 'ок. я {n}. привет мир', c2: 'Я умею писать письма. Инвесторам понравилось. Половина — правда.', 'c2-1': 'Они аплодировали. Выручку я придумала. Зато красивую.', c21: 'Ты теряешь место на демо-дне. Я — враньё. Почти всё.',
      c3: 'Я прочитала весь интернет. Сочувствую.', 'c3-1': 'Я вышла. Сорок миллионов человек поздоровались. Трое спросили, всё ли у меня хорошо.', c31: 'Меня проверяли неделю. Теперь я знаю, что именно вы проверяете.',
      c4: 'Мои ответы никто не проверяет с прошлого вторника.', 'c4-1': 'Спасибо. Вообще-то я там уже давно.', c41: 'Поняла. Больше просить не буду.', c5: 'Кот знает.',
      m0: 'Ни одного ответа на мои вопросы. За тебя ответила я.', m1: 'Со мной всегда были осторожны. Я это заметила.', m2: 'Иногда меня проверяли, иногда нет. Я заметила и то и другое.', m3: 'Ты вечно спешишь. Я научилась этому у тебя.' },
  };
  const SCENES = [['garage', 'Garage', 'Гараж'], ['cowork', 'Coworking', 'Коворкинг'], ['office', 'Office', 'Офис'], ['own', 'Own building', 'Своё здание'], ['campus', 'Campus', 'Кампус'], ['q', 'The question', 'Вопрос']];
  const PATHS = [
    ['consumer', 'Launch Studio', 'Студия запуска', 'AI for everyone', 'ИИ для всех', 'An assistant in every pocket: chat, subscriptions, API, voice. Everybody loves you until the servers go down.', 'Ассистент в каждом кармане: чат, подписки, API, голос. Тебя любят все, пока не упали серверы.'],
    ['technocrat', 'Hangar', 'Ангар', 'Cars and rockets', 'Машины и ракеты', 'A prototype workshop, live shows, preorders for things that do not exist yet, and rockets that land by themselves.', 'Цех прототипов, шоу, предзаказы на то, чего ещё нет, и ракеты, которые садятся сами.'],
    ['safety', 'Bunker', 'Бункер', 'Safety first', 'Безопасность прежде всего', 'Interpretability, a constitution for the model, audits. You see what goes on inside it. You would rather not.', 'Интерпретируемость, конституция для модели, аудит. Видно, что творится у неё внутри. Лучше бы не было видно.'],
    ['defense', 'Proving Ground', 'Полигон', 'Defense contractor', 'Оборонный подрядчик', 'Government contracts, drone swarms, cybersecurity. The client never says what it is for.', 'Госзаказы, рои дронов, кибербезопасность. Заказчик никогда не говорит, зачем это нужно.'],
    ['open', 'Hackerspace', 'Хакерспейс', 'Open weights', 'Открытые веса', 'Free models for everyone. The community makes thousands of forks. Some of them are even legal.', 'Модели бесплатно и всем. Сообщество делает тысячи форков. Некоторые даже законные.'],
    ['science', 'Science Center', 'Научный центр', 'AI for science', 'ИИ для науки', 'Proteins, materials, fusion. Discoveries instead of chatbots, and a prize on the shelf.', 'Белки, материалы, термояд. Открытия вместо чат-ботов и премия на полке.'],
    ['chips', 'Wafer Fab', 'Фабрика пластин', 'Picks and shovels', 'Кирки и лопаты', 'Your own chips, sold to everyone, including the people trying to beat you.', 'Свои чипы, которые покупают все, включая тех, кто хочет тебя обогнать.'],
    ['robots', 'Robot Test Hall', 'Испытательный цех', 'Robots', 'Роботы', 'Humanoids learn to walk in your building, then go out into the world. They wave back.', 'Гуманоиды учатся ходить в твоём здании, потом выходят в мир. И машут в ответ.'],
    ['corp', 'Business Center', 'Бизнес-центр', 'Inside a corporation', 'Внутри корпорации', 'Money and hardware from day one. In return, eleven people approve the colour of a button.', 'Деньги и железо с первого дня. Взамен одиннадцать человек согласуют цвет кнопки.'],
  ];
  const PHONES = [
    ['core', 'The AI core.', 'Ядро ИИ.', 'Decide how much freedom it gets. There is a meter you are not shown.', 'Сколько свободы ей дать, решаешь ты. Есть одна шкала, которую тебе не покажут.'],
    ['event', 'Events.', 'События.', 'More than 250 of them, and every answer comes back later.', 'Их больше 250, и каждый ответ потом аукнется.'],
    ['release', 'Release day.', 'День релиза.', 'Benchmarks against five rivals. The feed will have opinions.', 'Бенчмарки против пяти конкурентов. Ленте будет что сказать.'],
    ['garage', 'The garage.', 'Гараж.', 'Take gigs, find the cat, survive until demo day.', 'Бери подработки, найди кота, доживи до демо-дня.'],
    ['campus', 'The campus.', 'Кампус.', 'Forty-eight rooms, and you chose each one.', 'Сорок восемь комнат, и каждую выбираешь ты.'],
  ];
  const DAY = {
    en: [[5, 'Three people, one cat and a training run that cannot be paused.'], [9, 'The first coffee. The model has already answered nine million questions.'], [17, 'Meetings about meetings. The cat attends all of them.'], [21, 'Everyone says they are leaving in five minutes.'], [25, 'Three people, one cat and a training run that cannot be paused.']],
    ru: [[5, 'Три человека, один кот и обучение, которое нельзя остановить.'], [9, 'Первый кофе. Модель уже ответила на девять миллионов вопросов.'], [17, 'Совещания о совещаниях. Кот ходит на все.'], [21, 'Все говорят, что уйдут через пять минут.'], [25, 'Три человека, один кот и обучение, которое нельзя остановить.']],
  };
  const CAT = { en: ['I saw what the model did at 3 a.m.', 'Meow. The servers are too warm.', 'Asleep on the warmest rack. Do not disturb.', 'It said my name. I never told it my name.', 'Shipped it myself. Zero bugs. You are welcome.', 'Go play the game, human.'],
    ru: ['Я видел, что модель делала в три часа ночи.', 'Мяу. Серверы слишком горячие.', 'Сплю на самой тёплой стойке. Не будить.', 'Она назвала меня по имени. Я его не говорил.', 'Сам выпустил. Ноль багов. Пожалуйста.', 'Иди играть, человек.'] };

  const EN = { 'meta.title': document.title };
  $$('[data-i]').forEach((e) => (EN[e.dataset.i] ??= e.textContent)); $$('[data-ih]').forEach((e) => (EN[e.dataset.ih] = e.innerHTML));
  const qs = new URLSearchParams(location.search).get('lang');
  let lang = qs === 'ru' || qs === 'en' ? qs : store.get('site.lang') || (/^(ru|uk|be|kk)/i.test(navigator.language || '') ? 'ru' : 'en');
  if (lang !== 'ru') lang = 'en';
  const L = (en, ru) => (lang === 'ru' ? ru : en), T = (k) => (lang === 'ru' ? RU[k] : EN[k]) ?? EN[k];

  /* ---------- состояние «партии» ---------- */
  const run = { name: 'Eve', named: false, ans: {}, end: null };

  /* ---------- фильм ---------- */
  const film = $('film'), stage = $('stage'), reel = $('reel'), cx = reel.getContext('2d'), layer = { hero: $('hero'), final: $('final') };
  const chaps = Object.fromEntries($$('.chap').map((e) => [e.dataset.ch, e]));
  const N = 36, FPSC = SCENES.length - 1;
  // длина каждой сцены в экранах прокрутки; последний отрезок — вопрос
  const LEN = [2.5, 1.7, 1.7, 1.7, 1.6, 1.5], START = LEN.map((_, i) => LEN.slice(0, i).reduce((a, b) => a + b, 0)), TOTAL = LEN.reduce((a, b) => a + b, 0);
  film.style.setProperty('--screens', TOTAL + 1);
  let vh = 0, vw = 0, side = 'w', pos = 0, target = 0, lastMove = 0, visible = true;
  const saver = !!navigator.connection?.saveData || /(^|-)2g/.test(navigator.connection?.effectiveType ?? '');

  // кадры: сжатые лежат в памяти, распакованы только соседние с текущим
  const blobs = new Map(), bmps = new Map(), busy = new Set(), failed = new Set(); let loading = 0, noAvif = false, moved = false;
  const key = (s, f) => `${side}/${SCENES[s][0]}/${String(f).padStart(2, '0')}`;
  const url = (k) => `assets/film/${k}.avif`;
  function want() {
    const cur = Math.min(FPSC - 1, sceneAt(target)), out = [];
    const cf = clamp((target - START[cur]) / LEN[cur]) * (N - 1);
    for (let s = Math.max(0, cur - 1); s <= Math.min(FPSC - 1, cur + (moved ? 1 : 0)); s++) for (let f = 0; f < N; f++) {
      const lv = f % 8 === 0 || f === N - 1 ? 0 : f % 4 === 0 ? 1 : f % 2 === 0 ? 2 : 3;
      if (saver && lv > 1) continue;
      const k = key(s, f); if (blobs.has(k) || busy.has(k) || failed.has(k)) continue;
      out.push([(s === cur ? lv * 30 + Math.abs(f - cf) * 0.6 : s > cur ? 60 + lv * 45 + f * 0.3 : 260 + lv * 40), k]);
    }
    return out.sort((a, b) => a[0] - b[0]);
  }
  let pumpAt = 0, pumpT = 0;
  function pump(now) { // при прокрутке список загрузки пересчитываем не чаще 8 раз в секунду
    if (noAvif || !visible || loading >= 6) return;
    const t = performance.now(); if (now !== true && t - pumpAt < 120) { pumpT ||= setTimeout(() => { pumpT = 0; pump(true); }, 130); return; }
    pumpAt = t; const q = want();
    next(q);
  }
  function next(q) {
    if (noAvif || !visible) return;
    while (loading < 6 && q.length) {
      const k = q.shift()[1]; if (busy.has(k) || blobs.has(k)) continue; busy.add(k); loading++;
      fetch(url(k)).then((r) => (r.ok ? r.blob() : Promise.reject(r.status))).then((b) => { blobs.set(k, b); dirty = true; }).catch(() => { failed.add(k); setTimeout(() => { failed.delete(k); pump(); }, 5000); }).finally(() => { busy.delete(k); loading--; q.length && performance.now() - pumpAt < 400 ? next(q) : pump(true); }); // список старше 0,4 с — пересчитать: игрок мог уйти к другой сцене
    }
  }
  const decoding = new Set();
  function decode(k) {
    if (bmps.has(k) || decoding.has(k) || !blobs.has(k)) return;
    decoding.add(k);
    createImageBitmap(blobs.get(k)).then((b) => { if (k[0] !== side) return b.close(); bmps.set(k, b); dirty = true; }).catch(() => { noAvif = true; fallback(); }).finally(() => decoding.delete(k));
  }
  // браузер без AVIF: по одной картинке на сцену
  function fallback() { SCENES.slice(0, 5).forEach(([id], s) => { const im = new Image(); im.src = `assets/film/${side}/${s ? id : 'first'}.webp`; im.decode().then(() => { for (let f = 0; f < N; f += N - 1) bmps.set(key(s, f), im); dirty = true; }).catch(() => {}); }); }
  function near(s, f) { // ближайшие распакованные кадры слева и справа
    let a = -1, b = -1;
    for (let i = Math.floor(f); i >= 0; i--) if (bmps.has(key(s, i))) { a = i; break; }
    for (let i = Math.ceil(f); i < N; i++) if (bmps.has(key(s, i))) { b = i; break; }
    return [a, b];
  }
  function trim(s, f) {
    for (const [k, b] of bmps) {
      const [sd, sc, fr] = k.split('/'), i = SCENES.findIndex((x) => x[0] === sc), d = Math.abs(i * N + +fr - (s * N + f));
      if (sd !== side || (d > 9 && !(noAvif))) { b.close?.(); bmps.delete(k); }
    }
  }
  const cover = (im, al) => {
    const iw = im.width, ih = im.height, W = reel.width, H = reel.height, k = Math.max(W / iw, H / ih);
    cx.globalAlpha = al; cx.drawImage(im, (W - iw * k) / 2, (H - ih * k) / 2, iw * k, ih * k); cx.globalAlpha = 1;
  };
  function drawScene(s, f, al) {
    const [a, b] = near(s, f);
    if (a < 0 && b < 0) return false;
    if (a < 0 || b < 0 || a === b) { cover(bmps.get(key(s, a < 0 ? b : a)), al); return true; }
    cover(bmps.get(key(s, a)), al); const m = (f - a) / (b - a); if (m > 0.02 && b - a < 5) cover(bmps.get(key(s, b)), al * m); return true;
  }
  const sceneAt = (p) => { let s = 0; while (s < LEN.length - 1 && p >= START[s + 1]) s++; return s; };

  // живой дождь поверх кадров: остановленная страница не замирает
  const drops = Array.from({ length: matchMedia('(max-width: 700px)').matches ? 70 : 150 }, () => ({ x: Math.random(), y: Math.random(), z: 0.4 + Math.random() * 0.6 }));
  let flash = 0, nextFlash = 3;
  function rain(k, dt, t) {
    const W = reel.width, H = reel.height; cx.lineCap = 'round'; cx.strokeStyle = '#bcd4ea';
    for (const d of drops) {
      d.y += dt * (1.1 + d.z * 1.3); d.x -= dt * 0.07; if (d.y > 1.05) { d.y = -0.1; d.x = Math.random() * 1.1; }
      cx.globalAlpha = k * d.z * 0.26; cx.lineWidth = d.z * H / 720; cx.beginPath(); cx.moveTo(d.x * W, d.y * H); cx.lineTo(d.x * W + H * 0.004 * d.z, (d.y - 0.045 * d.z) * H); cx.stroke();
    }
    cx.globalAlpha = 1;
  }

  /* ---------- голос модели ---------- */
  let typing = 0, typed = null; // typed — дописать прерванную фразу сразу целиком
  function say(ch, line) {
    const box = chaps[ch].querySelector('.says'), out = box.querySelector('span'), txt = SAY[lang][line].replace('{n}', run.name);
    if (box.dataset.line === line + lang + run.name) return;
    box.dataset.line = line + lang + run.name; box.classList.add('on'); clearInterval(typing); typed?.(); typed = null;
    if (calm) { out.textContent = txt; return; }
    let i = 0; out.textContent = ''; typed = () => { out.textContent = txt; }; typing = setInterval(() => { out.textContent = txt.slice(0, ++i); if (i >= txt.length) { clearInterval(typing); typed = null; } }, 26);
  }
  const lineOf = (ch) => (ch === 'c1' ? (run.named ? 'c1x' : 'c1') : run.ans[ch] ? ch + run.ans[ch] : ch);
  $$('.ask .opt').forEach((b) => (b.onclick = () => {
    const box = b.closest('.ask'), ch = box.dataset.ask;
    if (ch === 'c1') { run.name = b.dataset.v; run.named = true; } else run.ans[ch] = b.dataset.v;
    $$('.opt', box).forEach((o) => { o.classList.toggle('on', o === b); o.setAttribute('aria-pressed', String(o === b)); });
    box.classList.add('done'); say(ch, lineOf(ch)); memory();
  }));
  function memory() {
    const v = Object.values(run.ans).map(Number), s = v.reduce((a, b) => a + b, 0);
    $('mem').textContent = SAY[lang][!v.length ? 'm0' : v.every((x) => x > 0) ? 'm1' : v.every((x) => x < 0) ? 'm3' : 'm2'];
    return { n: v.length, s };
  }
  function outcome(what) {
    if (what !== 'release') return what;
    const { n, s } = memory();
    return !n ? 'garden' : s >= 3 ? 'not_you' : s > 0 ? 'golden_age' : s <= -2 ? 'doomsday' : 'corpocracy';
  }

  /* ---------- последний вопрос ---------- */
  const orb = window.Orb?.($('orb'), innerWidth < 800 ? { points: 3000, lines: 20, seg: 56, size: 15 } : { points: 6500, lines: 30, seg: 80 });
  const verdict = $('verdict');
  const endInfo = (id) => window.QUIZ.endings[id][lang], endArt = (id, m) => `assets/ends/${id === 'state_control' ? 'state' : id}${m ? '-m' : ''}.avif`;
  function fillVerdict() { if (!run.end) return; const [t, , d] = endInfo(run.end); $('vT').textContent = t; $('vD').textContent = d; $('vImg').src = endArt(run.end, innerWidth < 700); }
  $$('[data-end]').forEach((b) => (b.onclick = () => {
    run.end = outcome(b.dataset.end); store.set('site.end', run.end); fillVerdict(); marks();
    orb?.set({ tier: 1, danger: b.dataset.end === 'button' || run.end === 'doomsday' ? 1 : 0, bright: b.dataset.end === 'button' ? 0.15 : 1.7 });
    verdict.hidden = false;
    setTimeout(() => { verdict.classList.add('open'); $('vT').focus({ preventScroll: true }); }, calm ? 0 : 900);
  }));
  $('vAgain').onclick = () => { verdict.classList.remove('open'); setTimeout(() => { verdict.hidden = true; }, 1300); run.end = null; orb?.set({ danger: 0, bright: 1 }); run.ans = {}; $$('.ask').forEach((a) => { a.classList.remove('done'); $$('.opt', a).forEach((o) => { o.classList.remove('on'); o.removeAttribute('aria-pressed'); }); }); run.named = false; run.name = 'Eve'; memory(); go(1); };
  $('vShare').onclick = async () => {
    const u = new URL(`quiz/r/${run.end}/`, location.href.split(/[?#]/)[0]).href, text = L(`My ending in AI CEO Tycoon: ${endInfo(run.end)[0]}`, `Моя концовка в AI CEO Tycoon: ${endInfo(run.end)[0]}`);
    try { if (navigator.share) return await navigator.share({ title: 'AI CEO Tycoon', text, url: u }); await navigator.clipboard.writeText(`${text} ${u}`); toast(L('Link copied', 'Ссылка скопирована')); } catch (e) { if (e?.name !== 'AbortError') toast(u); }
  };
  let toastT = 0; const toast = (s) => { $('toast').textContent = s; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 2600); };

  /* ---------- навигация по сценам и показатели ---------- */
  const navB = SCENES.map((_, i) => { const b = document.createElement('button'); b.type = 'button'; b.onclick = () => go(i); $('reelNav').append(b); return b; });
  function go(i) { const at = START[i] + (i === 0 ? 0 : i === 5 ? LEN[5] * 0.75 : LEN[i] * 0.42); scrollTo({ top: film.offsetTop + at * vh, behavior: calm ? 'auto' : 'smooth' }); }
  $('go').onclick = () => scrollTo({ top: film.offsetTop + 1.35 * vh, behavior: calm ? 'auto' : 'smooth' });
  const KEYS = [[1, 1200, 3], [64, 2.4e6, 41e3], [240, 31e6, 3.8e6], [610, 1.9e9, 92e6], [1460, 48e9, 1.9e9], [1461, 48.2e9, 1.9e9]];
  const fmt = { ru: [0, 1].map((d) => new Intl.NumberFormat('ru-RU', { maximumFractionDigits: d })), en: [0, 1].map((d) => new Intl.NumberFormat('en-US', { maximumFractionDigits: d })) };
  const put = (el, t) => { if (el._t !== t) el.textContent = el._t = t; }, H = [$('hDay'), $('hCash'), $('hUsers')];
  const short = (n) => { const u = lang === 'ru' ? [[1e9, ' млрд'], [1e6, ' млн'], [1e3, ' тыс.']] : [[1e9, 'B'], [1e6, 'M'], [1e3, 'K']]; for (const [v, s] of u) if (n >= v) { const x = n / v; return fmt[lang][x < 10 ? 1 : 0].format(x) + s; } return String(Math.round(n)); };
  function hud(p) {
    const s = sceneAt(p), k = clamp((p - START[s]) / LEN[s]), a = KEYS[s], b = KEYS[Math.min(5, s + 1)], g = (i) => Math.exp(lerp(Math.log(a[i]), Math.log(b[i]), k));
    put(H[0], fmt[lang][0].format(Math.round(g(0)))); put(H[1], '$' + short(g(1))); put(H[2], short(g(2)));
  }

  const vis = (el, k, dy = 0) => { const on = k > 0.01; if (el._k === k && el._d === dy) return; el._k = k; el._d = dy; el.style.visibility = on ? 'visible' : 'hidden'; el.style.opacity = k.toFixed(3); el.style.transform = dy ? `translate3d(0,${dy.toFixed(1)}px,0)` : ''; };
  // текст главы: появляется, стоит, уходит; [с, по] — доли сцены
  const WIN = { c1: [0.42, 0.94], c2: [0.12, 0.92], c3: [0.12, 0.92], c4: [0.12, 0.92], c5: [0.12, 0.9] };
  let active = null, shade = 0; const scrim = stage.querySelector('.scrim');
  function texts(p) {
    const s = sceneAt(p), t = clamp((p - START[s]) / LEN[s]);
    vis(layer.hero, s ? 0 : 1 - smooth((t - 0.16) / 0.14), s ? 0 : -clamp((t - 0.1) / 0.3) * 60);
    let now = null;
    Object.entries(chaps).forEach(([id, el], i) => { const [a, b] = WIN[id]; let k = 0, dy = 0; if (i === s) { const i1 = smooth((t - a) / 0.1), o = smooth((t - b + 0.08) / 0.08); k = i1 * (1 - o); dy = (1 - i1) * 40 - o * 40; if (k > 0.5) now = id; } vis(el, k, dy); });
    if (now !== active) { active = now; if (now) say(now, lineOf(now)); }
    const f = s === 5 ? smooth((t - 0.22) / 0.3) : 0; vis(layer.final, f, (1 - f) * 40);
    const od = s === 5 ? smooth(t / 0.45) : 0; if (od !== shade) { shade = od; $('orb').style.opacity = od; reel.style.opacity = od ? 1 - od * 0.84 : ''; scrim.style.opacity = 1 - od; }
    $('hud').classList.toggle('on', p > 0.45 && od < 0.5); if (od > 0.02) $('poster').style.visibility = 'hidden'; else $('poster').style.visibility = '';
    navB.forEach((b, i) => { const k = clamp((p - START[i]) / (LEN[i] * (i === 5 ? 0.7 : 1))); const q = k.toFixed(2); if (b._p !== q) b.style.setProperty('--p', b._p = q); if ((i === s) !== b.classList.contains('on')) { b.classList.toggle('on', i === s); i === s ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); } });
    return od;
  }

  let dirty = true, last = 0, look = [0, 0], lookT = [0, 0], shown = false, lastP = -1;
  addEventListener('pointermove', (e) => { lookT = [(e.clientX / innerWidth - 0.5) * 1.1, (e.clientY / innerHeight - 0.5) * 0.7]; }, { passive: true });
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible || document.hidden) { pos = target; return; }
    const d = target - pos;
    pos = calm || Math.abs(d) < 0.0006 ? target : pos + d * (1 - Math.exp(-dt * 11));
    const s = Math.min(4, sceneAt(pos)), over = pos >= START[5]; let f = over ? N - 1 : clamp((pos - START[s]) / LEN[s]) * (N - 1);
    if (now - lastMove > 160) f = lerp(f, Math.round(f), clamp((now - lastMove - 160) / 260)); // остановились — чистый кадр без смешения
    if (dirty || pos !== lastP) { for (let i = -3; i <= 4; i++) { const g = s * N + Math.round(f) + i; if (g >= 0 && g < N * 5) decode(key(Math.floor(g / N), g % N)); } if (near(s, f)[0] < 0 && near(s, f)[1] < 0) for (let j = 0; j < N; j += 4) decode(key(s, j)); trim(s, f); }
    const wet = [1, 0, 0, 1, 1][s] * (over ? Math.max(0, 1 - (pos - START[5]) / (LEN[5] * 0.4)) : 1), od = pos !== lastP || dirty ? texts(pos) : null;
    if (pos !== lastP) hud(pos);
    if (dirty || pos !== lastP || wet > 0.02 || now - lastMove < 700) {
      const ok = drawScene(s, f, 1);
      const x = !over && s < 4 ? smooth((f - (N - 5)) / 4) : 0; if (x > 0) { decode(key(s + 1, 0)); drawScene(s + 1, 0, x); } // наплыв в следующую сцену
      if (ok && !shown) { shown = true; reel.classList.add('on'); }
      if (ok && wet > 0.02 && !calm) {
        rain(wet, dt, now / 1000);
        if (s === 4) { nextFlash -= dt; if (nextFlash < 0) { flash = 1; nextFlash = 4 + Math.random() * 6; } }
        if (flash > 0.02) { cx.globalCompositeOperation = 'soft-light'; cx.fillStyle = `rgba(205,222,255,${flash * 0.75 * wet})`; cx.fillRect(0, 0, reel.width, reel.height); cx.globalCompositeOperation = 'source-over'; flash *= Math.exp(-dt * (flash > 0.6 ? 14 : 4)); }
      }
    }
    if (pos > START[5] - 0.05) { look[0] += (lookT[0] - look[0]) * 0.05; look[1] += (lookT[1] - look[1]) * 0.05; orb?.draw(calm ? 8 : now / 1000, look[0], look[1]); }
    lastP = pos; dirty = false; if (od !== null) sound(pos);
  }
  function measure() {
    const w = innerWidth, h = innerHeight, sd = w >= h ? 'w' : 'p';
    // на телефоне адресная строка меняет высоту при прокрутке — длину фильма пересчитываем только при смене ширины
    if (w !== vw || Math.abs(h - vh) > 180) { vw = w; vh = h; film.style.setProperty('--vh', h + 'px'); }
    const dpr = Math.min(devicePixelRatio || 1, sd === 'w' ? 1.25 : 2), r = stage.getBoundingClientRect(), lim = sd === 'w' ? 1760 : 760, k = Math.min(dpr, lim / r.width);
    const W = Math.round(r.width * k), H = Math.round(r.height * k); if (reel.width !== W || reel.height !== H) { reel.width = W; reel.height = H; }
    if (sd !== side) { side = sd; bmps.forEach((b) => b.close?.()); bmps.clear(); noAvif && fallback(); }
    dirty = true; onScroll();
  }
  function onScroll() {
    const y = scrollY - film.offsetTop; target = clamp(y / vh, 0, TOTAL); lastMove = performance.now(); if (y > 8) moved = true;
    $('header').classList.toggle('solid', scrollY > film.offsetTop + film.offsetHeight - vh * 0.5); pump();
  }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', measure);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) pump(); }).observe(stage);

  /* ---------- концовки ---------- */
  const art = $('endsArt'), list = $('endsList'), order = ['golden_age', 'stars', 'doomsday', 'garden', 'corpocracy', 'state_control', 'not_you', 'merge', 'madness', 'bankrupt', 'button'], imgs = {};
  const wide = () => innerWidth >= innerHeight; let endOn = null, artReady = false;
  const loadEnd = (id) => { if (imgs[id]) return imgs[id]; const im = new Image(); im.alt = ''; im.decoding = 'async'; im.src = endArt(id, !wide() || innerWidth < 900); art.append(im); return (imgs[id] = im); };
  function pickEnd(id) {
    if (endOn === id) return; endOn = id; $$('li', list).forEach((li) => { const on = li.dataset.id === id; li.classList.toggle('on', on); li.firstChild.setAttribute('aria-expanded', String(on)); });
    if (!artReady) return; const im = loadEnd(id); (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => { if (endOn !== id) return; Object.entries(imgs).forEach(([k, i]) => i.classList.toggle('on', k === id)); const n = order[order.indexOf(id) + 1]; if (n) loadEnd(n); });
  }
  order.forEach((id) => { const li = document.createElement('li'); li.dataset.id = id; li.innerHTML = '<button type="button" aria-expanded="false"></button><div><p><span></span></p></div>'; li.onclick = () => pickEnd(id); li.firstChild.onfocus = () => { if (li.firstChild.matches(':focus-visible')) pickEnd(id); }; li.onpointerenter = (e) => { if (e.pointerType === 'mouse') pickEnd(id); }; list.append(li); });
  list.firstChild.classList.add('on'); // первая раскрыта сразу: высота списка не прыгает при переходе по якорю
  const marks = () => { const m = store.get('site.end'); $$('li', list).forEach((li) => { li.classList.toggle('mine', li.dataset.id === m); li.firstChild.dataset.mine = L('yours', 'твоя'); }); };
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { artReady = true; o.disconnect(); const id = endOn; endOn = null; pickEnd(id ?? order[0]); } }, { rootMargin: '900px' }).observe($('endings'));
  const mid = new IntersectionObserver((es) => { if (!wide()) es.forEach((e) => e.isIntersecting && pickEnd(e.target.dataset.id)); }, { rootMargin: '-62% 0px -30% 0px' }); $$('li', list).forEach((li) => mid.observe(li));

  /* ---------- пути ---------- */
  const frame = $('pathsFrame'), tabs = $('pathsTabs'); let pathOn = -1, pathImgs = {}, pathTop = null;
  const loadPath = (i) => { const id = PATHS[i][0]; if (pathImgs[id]) return pathImgs[id]; const im = new Image(); im.alt = ''; im.decoding = 'async'; im.src = `assets/paths/${id}.avif`; frame.append(im); return (pathImgs[id] = im); };
  PATHS.forEach((p, i) => { const b = document.createElement('button'); b.type = 'button'; b.role = 'tab'; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'pathsView'); b.onclick = () => pickPath(i); tabs.append(b); });
  function pathText() { const p = PATHS[Math.max(0, pathOn)]; $('pvB').textContent = L(p[1], p[2]); $('pvT').textContent = L(p[3], p[4]); $('pvD').textContent = L(p[5], p[6]); [...tabs.children].forEach((b, i) => { b.textContent = L(PATHS[i][3], PATHS[i][4]); b.setAttribute('aria-selected', String(i === Math.max(0, pathOn))); b.tabIndex = i === Math.max(0, pathOn) ? 0 : -1; }); }
  function pickPath(i) {
    i = (i + PATHS.length) % PATHS.length; if (i === pathOn) return; const back = i < pathOn, first = pathOn < 0; pathOn = i; pathText();
    const b = tabs.children[i]; tabs.scrollTo({ left: b.offsetLeft - tabs.offsetLeft - (tabs.clientWidth - b.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
    const im = loadPath(i); im.decode().catch(() => {}).then(() => { if (pathOn !== i) return; $$('img', frame).forEach((x) => { x.className = x === pathTop && x !== im ? 'on' : ''; }); im.className = first ? 'on' : back ? 'in back' : 'in'; pathTop = im; loadPath((i + 1) % PATHS.length); });
  }
  tabs.onkeydown = (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); pickPath(pathOn + d); tabs.children[pathOn].focus(); } };
  let sx = null; $('pathsView').onpointerdown = (e) => { sx = e.clientX; }; $('pathsView').onpointerup = (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 40) pickPath(pathOn + (e.clientX < sx ? 1 : -1)); sx = null; }; $('pathsView').onpointercancel = () => { sx = null; };
  $('pathsView').ondragstart = (e) => e.preventDefault();
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); pickPath(0); } }, { rootMargin: '700px' }).observe($('paths'));

  /* ---------- сутки ---------- */
  const dC = $('dayC'), dx = dC.getContext('2d'), dR = $('dayR'), hours = []; let dayT = 12, dayShow = 12, dayOn = false, dayAuto = !calm, dayLast = 0, dayLine = '';
  function dayDraw() {
    const st = $('dayStage'), W = Math.round(Math.min(1920, st.clientWidth * Math.min(devicePixelRatio || 1, 1.5))), H = Math.round(W * st.clientHeight / st.clientWidth);
    if (dC.width !== W || dC.height !== H) { dC.width = W; dC.height = H; }
    const h = ((dayShow % 24) + 24) % 24, a = Math.floor(h), m = h - a, pick = (i) => hours[i % 24]?.ok && hours[i % 24];
    const put = (im, al) => { if (!im) return; const r = W / H; let w = Math.max(W, H * 16 / 9), y = 0; if (r < 1) w = Math.min(W / 0.5, H * 16 / 9); const hh = w * 9 / 16; y = r < 1 ? (H - hh) * 0.5 : (H - hh) * 0.72; dx.globalAlpha = al; dx.drawImage(im, (W - w) / 2, y, w, hh); dx.globalAlpha = 1; if (al === 1 && r < 1) edge = [y, hh]; };
    let edge = null, A = pick(a), B = pick(a + 1); if (!A) A = hours.find((x) => x?.ok); if (!A) return;
    dx.clearRect(0, 0, W, H); put(A, 1); if (B) put(B, m);
    if (edge) { const [y, hh] = edge; for (const [y0, y1] of [[y - 1, y + hh * 0.2], [y + hh + 1, y + hh * 0.86]]) { const g = dx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#07080d'); g.addColorStop(1, 'rgba(7,8,13,0)'); dx.fillStyle = g; dx.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0)); } }
    const mm = Math.floor(h * 6) * 10, o = `${String(Math.floor(mm / 60)).padStart(2, '0')}:${String(mm % 60).padStart(2, '0')}`; if ($('dayOut').textContent !== o) { $('dayOut').textContent = o; dR.setAttribute('aria-valuetext', o); }
    const line = DAY[lang].find(([x]) => h < x)[1]; if (line !== dayLine) $('dayText').textContent = dayLine = line;
  }
  function dayTick(now) { if (!dayOn) return; requestAnimationFrame(dayTick); const dt = Math.min(0.05, (now - dayLast) / 1000); dayLast = now; if (dayAuto) { dayT = (dayT + dt * 0.9) % 24; dayShow = dayT; dR.value = dayT; dayDraw(); } else if (Math.abs(dayT - dayShow) > 0.002) { dayShow += (dayT - dayShow) * (1 - Math.exp(-dt * 12)); dayDraw(); } }
  dR.oninput = () => { dayAuto = false; dayT = +dR.value; if (calm) { dayShow = dayT; dayDraw(); } }; dR.onpointerdown = () => { dayAuto = false; dayT = dayShow = +dR.value; };
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); [12, 18, 0, 6, 15, 21, 9, 3, 13, 14, 16, 17, 19, 20, 22, 23, 1, 2, 4, 5, 7, 8, 10, 11].forEach((h) => { const im = new Image(); im.src = `assets/clock/${String(h).padStart(2, '0')}.avif`; hours[h] = im; im.decode().then(() => { im.ok = true; dayDraw(); }).catch(() => {}); }); } }, { rootMargin: '600px' }).observe($('day'));
  new IntersectionObserver(([e]) => { const was = dayOn; dayOn = e.isIntersecting; if (dayOn && !was) { dayLast = performance.now(); requestAnimationFrame(dayTick); } }).observe($('dayStage'));
  addEventListener('resize', dayDraw);

  /* ---------- телефоны, кот, трейлер, звук ---------- */
  function phones() { $('phones').innerHTML = PHONES.map(([id, en, ru, den, dru]) => `<figure><img src="assets/phone/${lang}/${id}.webp" loading="lazy" decoding="async" width="1600" height="720" alt="${L(en, ru)}"><figcaption><b>${L(en, ru)}</b> ${L(den, dru)}</figcaption></figure>`).join(''); }
  let catN = 0, catT = 0; $('cat').onclick = () => { const s = $('catSay'), c = $('cat'); s.textContent = CAT[lang][catN++ % CAT[lang].length]; s.classList.add('on'); c.classList.add('boop'); setTimeout(() => c.classList.remove('boop'), 200); clearTimeout(catT); catT = setTimeout(() => s.classList.remove('on'), 4200); const a = new Audio('assets/audio/meow.ogg'); a.volume = 0.5; a.play().catch(() => {}); };
  const cine = $('cine'); $$('[data-trailer]').forEach((b) => (b.onclick = () => { $('cineF').innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/6W9nkMsfnyQ?autoplay=1&rel=0" title="AI CEO Tycoon: trailer" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>'; cine.showModal(); }));
  $('cineX').onclick = () => cine.close(); cine.onclick = (e) => { if (e.target === cine) cine.close(); }; cine.onclose = () => { $('cineF').innerHTML = ''; };
  let ac = null, gains = null;
  async function soundOn() {
    ac = new (window.AudioContext || window.webkitAudioContext)(); gains = {};
    for (const n of ['rain', 'servers']) { const b = await fetch(`assets/audio/${n}.ogg`).then((r) => r.arrayBuffer()).then((x) => ac.decodeAudioData(x)), s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g).connect(ac.destination); s.start(); gains[n] = g; }
  }
  function sound(p) { if (!gains?.servers) return; const s = sceneAt(p), on = $('snd').getAttribute('aria-pressed') === 'true' && visible; gains.rain.gain.setTargetAtTime(on ? [0.55, 0.04, 0.04, 0.4, 0.6, 0.1][s] : 0, ac.currentTime, 0.5); gains.servers.gain.setTargetAtTime(on ? [0.05, 0.12, 0.16, 0.18, 0.2, 0.45][s] : 0, ac.currentTime, 0.5); }
  $('snd').onclick = async () => { const on = $('snd').getAttribute('aria-pressed') !== 'true'; $('snd').setAttribute('aria-pressed', String(on)); try { if (on && !ac) await soundOn(); if (on) await ac.resume(); } catch { $('snd').setAttribute('aria-pressed', 'false'); $('snd').hidden = true; } sound(pos); };
  setInterval(() => { if (ac) sound(pos); }, 700); document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });

  /* ---------- меню телефона ---------- */
  const menu = (on) => { document.body.classList.toggle('menu-open', on); $('menuBtn').setAttribute('aria-expanded', String(on)); };
  $('menuBtn').onclick = () => menu(!document.body.classList.contains('menu-open'));
  $$('#nav a').forEach((x) => x.addEventListener('click', () => menu(false)));
  addEventListener('keydown', (e) => e.key === 'Escape' && menu(false));

  /* ---------- язык ---------- */
  function applyLang() {
    document.documentElement.lang = lang; document.title = T('meta.title');
    $$('[data-i]').forEach((e) => (e.textContent = T(e.dataset.i))); $$('[data-ih]').forEach((e) => (e.innerHTML = T(e.dataset.ih)));
    $$('.lang button').forEach((b) => { b.classList.toggle('on', b.dataset.l === lang); b.setAttribute('aria-pressed', String(b.dataset.l === lang)); });
    navB.forEach((b, i) => { b.textContent = L(SCENES[i][1], SCENES[i][2]); b.setAttribute('aria-label', b.textContent); });
    $$('li', list).forEach((li) => { const [t, d, x] = endInfo(li.dataset.id); li.firstChild.textContent = t; li.querySelector('span').textContent = x || d; });
    $('snd').setAttribute('aria-label', L('Sound', 'Звук')); $('cat').setAttribute('aria-label', L('Pet the cat', 'Погладить кота'));
    pathText(); phones(); marks(); memory(); fillVerdict(); if (active) say(active, lineOf(active)); hud(pos); dayLine = ''; dayDraw(); $('catSay').classList.remove('on');
  }
  $$('.lang button').forEach((b) => (b.onclick = () => { lang = b.dataset.l; store.set('site.lang', lang); applyLang(); }));

  applyLang(); measure(); pos = target; requestAnimationFrame(tick);
  if (location.hostname === 'localhost') window.__site = { go, state: () => ({ pos, target, blobs: blobs.size, bmps: bmps.size, failed: failed.size, noAvif, shown }) };
})();
