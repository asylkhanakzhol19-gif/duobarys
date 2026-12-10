{
/* ═════════════ Негіз ═════════════ */
const TGW = window.Telegram && window.Telegram.WebApp;
const tg = TGW && TGW.initData ? TGW : null;
const CFG = window.APP_CONFIG || {};
const U = window.UNITS, LEVELS = window.LEVELS, PLACE = window.PLACEMENT;
const ORDER = ['A0', 'A1', 'A2', 'A2+', 'B1'];
const DAY = 864e5, GAP = [0, 1, 2, 4, 7, 15, 30];
const KEY = 'tilmash-v1';

if (tg) {
  try { tg.ready(); tg.expand(); tg.setHeaderColor('#00afca'); if (tg.disableVerticalSwipes) tg.disableVerticalSwipes(); } catch (e) {}
  try { document.documentElement.dataset.theme = tg.colorScheme === 'dark' ? 'dark' : 'light'; } catch (e) {}
}

const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pick = a => a[Math.random() * a.length | 0];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pad = n => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return dayKey(d); };
const weekKey = () => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dayKey(d); };
const mascot = (cls = 'mascot') => '<svg class="' + cls + '" aria-hidden="true"><use href="#barys"/></svg>';
const orn = cls => '<svg class="orn ' + (cls || '') + '" aria-hidden="true"><use href="#orn"/></svg>';
const haptic = t => { try { tg && tg.HapticFeedback.notificationOccurred(t); } catch (e) {} };
const tap = () => { try { tg && tg.HapticFeedback.impactOccurred('light'); } catch (e) {} };
const norm = s => String(s).toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
const normW = s => norm(s).replace(/^to /, '');

let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2400); }

/* ═════════════ Сақтау ═════════════ */
const fresh = () => ({ v: 1, placed: false, placeLv: 'A0', done: {}, xp: 0, daily: {}, goal: 20, streak: 0, best: 0, last: '', freeze: 1, freezeWeek: '', srs: {}, mistakes: [], badges: {}, lessons: 0, perfect: 0, game: 0, chats: 0, ts: 0, placedOnce: false });
let S = fresh();
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(fresh(), JSON.parse(raw)); } catch (e) {}

let saveT;
function save() {
  S.ts = Date.now();
  const j = JSON.stringify(S);
  try { localStorage.setItem(KEY, j); } catch (e) {}
  if (tg && tg.CloudStorage) {
    clearTimeout(saveT);
    saveT = setTimeout(() => {
      try {
        const parts = []; for (let i = 0; i < j.length; i += 3800) parts.push(j.slice(i, i + 3800));
        parts.forEach((p, i) => tg.CloudStorage.setItem('st_' + i, p, () => {}));
        tg.CloudStorage.setItem('st_n', String(parts.length), () => {});
      } catch (e) {}
    }, 600);
  }
}
function cloudLoad() {
  if (!tg || !tg.CloudStorage) return;
  try {
    tg.CloudStorage.getItem('st_n', (err, n) => {
      n = parseInt(n, 10); if (err || !n) return;
      const keys = Array.from({ length: n }, (_, i) => 'st_' + i);
      tg.CloudStorage.getItems(keys, (e2, vals) => {
        if (e2 || !vals) return;
        try { const c = JSON.parse(keys.map(k => vals[k] || '').join('')); if ((c.ts || 0) > (S.ts || 0)) { S = Object.assign(fresh(), c); renderAll(); } } catch (e) {}
      });
    });
  } catch (e) {}
}

/* ═════════════ Дауыс ═════════════ */
let voices = [];
const loadVoices = () => { try { voices = speechSynthesis.getVoices(); } catch (e) {} };
try { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; } catch (e) {}
const hasTTS = () => 'speechSynthesis' in window;
const kkVoice = () => voices.find(v => /^kk/i.test(v.lang));
function speak(text, opt = {}) {
  try {
    const u = new SpeechSynthesisUtterance(text);
    const lang = opt.kk ? 'kk-KZ' : 'en-US';
    u.lang = lang; u.rate = opt.slow ? 0.6 : 0.9;
    const v = opt.kk ? kkVoice() : (voices.find(v => v.lang === 'en-US') || voices.find(v => /^en/i.test(v.lang)));
    if (v) u.voice = v;
    if (opt.end) u.onend = opt.end;
    if (!opt.queue) speechSynthesis.cancel();
    speechSynthesis.speak(u);
  } catch (e) {}
}

/* ═════════════ Прогресс, XP, серия ═════════════ */
function checkStreak() {
  const wk = weekKey();
  if (S.freezeWeek !== wk) { S.freeze = Math.max(S.freeze, 1); S.freezeWeek = wk; }
  const t = dayKey(), y = addDays(-1), y2 = addDays(-2);
  if (!S.last || S.last === t || S.last === y) return;
  if (S.last === y2 && S.freeze > 0) { S.freeze--; S.last = y; setTimeout(() => toast('❄️ Серия сақталды: мұздату қолданылды'), 800); return; }
  S.streak = 0;
}
function addXP(n) {
  const t = dayKey();
  S.xp += n; S.daily[t] = (S.daily[t] || 0) + n;
  if (S.last !== t) { S.streak = S.last === addDays(-1) ? S.streak + 1 : 1; S.last = t; }
  S.best = Math.max(S.best, S.streak);
  const keys = Object.keys(S.daily).sort(); while (keys.length > 21) delete S.daily[keys.shift()];
}
const uDone = id => S.done[id] || 0;
function unitState(i) {
  if (uDone(U[i].id) >= 4) return 'done';
  if (i === 0 || uDone(U[i - 1].id) >= 4) return 'open';
  return 'locked';
}
function curUnit() { const i = U.findIndex((u, k) => unitState(k) !== 'done'); return i; }
function level() {
  const i = curUnit();
  const cur = i < 0 ? 'A2+' : U[i].lv;
  return ORDER.indexOf(S.placeLv) > ORDER.indexOf(cur) ? S.placeLv : cur;
}
function learnWords(u, box = 0) {
  const now = Date.now();
  u.words.forEach(w => { if (!S.srs[w[0]]) S.srs[w[0]] = [box, now + GAP[box] * DAY]; });
}
function srsGrade(en, ok) {
  const r = S.srs[en]; if (!r) return;
  r[0] = ok ? Math.min(r[0] + 1, GAP.length - 1) : Math.max(0, r[0] - 2);
  r[1] = Date.now() + GAP[r[0]] * DAY;
}
const allWords = () => U.flatMap(u => u.words.map(w => ({ en: w[0], kk: w[1], e: w[2], u: u.id })));
const WMAP = Object.fromEntries(allWords().map(w => [w.en, w]));
const learned = () => Object.keys(S.srs).filter(k => WMAP[k]);
/* Прогресті қосымша иесіне жіберу: тек сандар (деңгей, XP, серия, сабақ). Хаттар жіберілмейді. */
function report() {
  if (!tg || !CFG.AI_URL) return;
  try {
    const i = curUnit();
    const p = { lv: level(), xp: S.xp, st: S.streak, ls: S.lessons, w: learned().length,
      u: U.filter(u => uDone(u.id) >= 4).length, cur: i < 0 ? 'Курс бітті' : U[i].title };
    fetch(CFG.AI_URL.replace(/\/chat\/?$/, '') + '/progress', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ initData: tg.initData, p }), keepalive: true }).catch(() => {});
  } catch (e) {}
}
const dueWords = () => { const n = Date.now(); return learned().filter(k => S.srs[k][1] <= n); };
function addMistake(m) {
  if (!m) return;
  const id = m.k + ':' + m.en;
  if (!S.mistakes.some(x => x.k + ':' + x.en === id)) S.mistakes.unshift(m);
  S.mistakes = S.mistakes.slice(0, 40);
}
function dropMistake(m) { if (m) S.mistakes = S.mistakes.filter(x => !(x.k === m.k && x.en === m.en)); }

const BADGES = [
  ['first', '🎯', 'Алғашқы сабақ', () => S.lessons >= 1],
  ['s3', '🔥', '3 күн қатарынан', () => S.best >= 3],
  ['s7', '🌟', '7 күн қатарынан', () => S.best >= 7],
  ['w50', '📚', '50 сөз', () => learned().length >= 50],
  ['perf', '💯', 'Қатесіз сабақ', () => S.perfect >= 1],
  ['game', '⚡', 'Ойында 15+', () => S.game >= 15],
  ['A0', '🥉', 'A0 аяқталды', () => lvDone('A0')],
  ['A1', '🥈', 'A1 аяқталды', () => lvDone('A1')],
  ['A2', '🥇', 'A2 аяқталды', () => lvDone('A2')],
  ['chat', '💬', 'Ұстазбен сөйлесу', () => S.chats >= 1],
  ['xp500', '⚡', '500 XP', () => S.xp >= 500],
  ['fix', '🛠️', 'Қателерді жөндеу', () => (S.badges.fix || false)]
];
const lvDone = lv => U.filter(u => u.lv === lv).every(u => uDone(u.id) >= 4);
function checkBadges(silent) {
  BADGES.forEach(([id, e, n, f]) => { if (!S.badges[id] && f()) { S.badges[id] = true; if (!silent) setTimeout(() => toast(e + ' Жаңа белгі: ' + n), 1200); } });
}

/* ═════════════ Табтар ═════════════ */
let TAB = 'path';
$('#tabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  TAB = b.dataset.t; tap(); renderAll(); window.scrollTo(0, 0);
});
$('#lvPill').onclick = () => { TAB = 'me'; renderAll(); };
function renderAll() {
  $('#streak').textContent = S.streak; $('#xp').textContent = S.xp; $('#lvPill').textContent = level();
  $$('#tabs button').forEach(b => { if (b.dataset.t === TAB) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  ['path', 'words', 'teacher', 'me'].forEach(t => $('#tab-' + t).hidden = t !== TAB);
  ({ path: renderPath, words: renderWords, teacher: renderTeacher, me: renderMe })[TAB]();
}

/* ═════════════ Жол ═════════════ */
function wordOfDay() {
  const pool = learned().length ? learned().map(k => WMAP[k]) : U[0].words.map(w => WMAP[w[0]]);
  const d = new Date(); const n = d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate();
  return pool[n % pool.length];
}
function renderPath() {
  const today = S.daily[dayKey()] || 0, pct = Math.min(100, Math.round(today / S.goal * 100));
  const ci = curUnit(), wod = wordOfDay();
  const greet = today >= S.goal ? 'Бүгінгі мақсат орындалды! Керемет 🎉' : ci < 0 ? 'Барлық бөлім аяқталды! Ұстазбен сөйлесуді жалғастыр.' : 'Бүгін «' + U[ci].title + '» бөлімін жалғастырайық!';
  let h = '<div class="hello">' + mascot() + '<div class="bubble grow">' + esc(greet) + '</div></div>';
  h += '<div class="card goal"><div class="grow"><h3>Күндік мақсат</h3><div class="bar2"><i style="width:' + pct + '%"></i></div></div><b>' + today + '/' + S.goal + ' XP</b></div>';
  h += '<div class="card wod">' + orn() + '<small>Күн сөзі</small><b>' + esc(wod.e + ' ' + wod.en) + '</b><span>' + esc(wod.kk) + '</span><button class="say" data-say="' + esc(wod.en) + '" aria-label="Тыңдау">🔊</button></div>';
  if (S.mistakes.length) h += '<button class="step" id="fixBtn"><span class="ic">🛠️</span><span class="grow"><b>Қателерді жөндеу</b><small>' + S.mistakes.length + ' қате сені күтіп тұр</small></span><span>›</span></button>';
  LEVELS.forEach(L => {
    const units = U.map((u, i) => [u, i]).filter(([u]) => u.lv === L.id);
    const steps = units.reduce((a, [u]) => a + Math.min(4, uDone(u.id)), 0), p = Math.round(steps / (units.length * 4) * 100);
    const mine = level() === L.id;
    h += '<div class="lvHead lv-' + L.id + '">' + orn() + '<span class="tag">' + L.id + '</span><div class="grow"><b>' + esc(L.name) + '</b><p>' + esc(L.desc) + '</p><div class="lvProg"><i style="width:' + p + '%"></i></div></div>' + (mine ? '<span class="you">Сенің деңгейің</span>' : '') + '</div>';
    h += '<div class="path">';
    units.forEach(([u, i], k) => {
      const st = unitState(i), x = Math.round(Math.sin(k * 1.1) * 70);
      h += '<div class="nodeWrap" style="transform:translateX(' + x + 'px)"><button class="node ' + st + '" data-u="' + i + '" aria-label="' + esc(u.title) + '">' + (i === ci ? '<span class="ring"></span><span class="start">БАСТАУ</span>' : '') + (st === 'done' ? '⭐' : st === 'locked' ? '🔒' : u.icon) + '</button><div class="nodeLbl">' + esc(u.title) + '</div></div>';
    });
    h += '</div>';
  });
  $('#tab-path').innerHTML = h;
  $$('#tab-path .node').forEach(b => b.onclick = () => {
    const i = +b.dataset.u;
    if (unitState(i) === 'locked') { toast('🔒 Алдымен алдыңғы бөлімді аяқта'); haptic('warning'); return; }
    tap(); openUnit(i);
  });
  const fb = $('#fixBtn'); if (fb) fb.onclick = () => startLesson(mistakeLesson(), { kind: 'fix' });
  bindSay($('#tab-path'));
}
function bindSay(root) { root.querySelectorAll('[data-say]').forEach(b => b.onclick = e => { e.stopPropagation(); speak(b.dataset.say); }); }

/* ═════════════ Бөлім парағы ═════════════ */
function openSheet(html) { $('#sheet').innerHTML = html; $('#sheet').hidden = false; $('#sheetBg').hidden = false; }
function closeSheet() { $('#sheet').hidden = true; $('#sheetBg').hidden = true; }
$('#sheetBg').onclick = closeSheet;
function openUnit(i) {
  const u = U[i], d = uDone(u.id);
  const steps = [
    ['🎬', 'Видеосабақ', 'Ереже + ' + u.words.length + ' жаңа сөз, дауыспен'],
    ['✏️', 'Жаттығу 1', 'Сөздер, тыңдау, сәйкестендіру'],
    ['🧩', 'Жаттығу 2', 'Сөйлем құрау, жазу'],
    ['🏆', 'Бөлім тесті', '80% дұрыс жауап — келесі бөлім ашылады']
  ];
  let h = '<div class="row" style="margin-bottom:12px"><span class="emo">' + u.icon + '</span><div class="grow"><small class="muted">' + u.lv + ' · ' + (i + 1) + '-бөлім</small><h2 style="margin:0">' + esc(u.title) + '</h2></div><button class="x" id="shX" aria-label="Жабу">✕</button></div>';
  steps.forEach(([ic, t, s], k) => {
    const st = d > k ? 'done' : '';
    h += '<button class="step ' + st + '" data-k="' + k + '"' + (d < k ? ' disabled' : '') + '><span class="ic">' + (d > k ? '✓' : d < k ? '🔒' : ic) + '</span><span class="grow"><b>' + t + '</b><small>' + s + '</small></span><span>' + (d === k ? '▶' : '›') + '</span></button>';
  });
  h += '<details class="card"><summary><b>📖 Ереже: ' + esc(u.grammar.title) + '</b></summary><div style="margin-top:8px">' + u.grammar.text.map(t => '<p style="margin:6px 0">' + esc(t) + '</p>').join('') + u.grammar.ex.map(([en, kk]) => '<p style="margin:6px 0"><b>' + esc(en) + '</b><br><span class="muted">' + esc(kk) + '</span></p>').join('') + '</div></details>';
  openSheet(h);
  $('#shX').onclick = closeSheet;
  $$('#sheet .step').forEach(b => b.onclick = () => {
    const k = +b.dataset.k; closeSheet();
    if (k === 0) playVideo(i);
    else startLesson(k === 1 ? practice1(u) : k === 2 ? practice2(u) : unitTest(u), { kind: k === 3 ? 'test' : 'practice', unit: i, step: k });
  });
}

/* ═════════════ Толық экран ═════════════ */
let ovClose = null;
function openOv(html, onClose) {
  $('#ov').innerHTML = html; $('#ov').hidden = false; document.body.style.overflow = 'hidden'; ovClose = onClose || null;
  if (tg) try { tg.BackButton.show(); } catch (e) {}
}
function closeOv() {
  $('#ov').hidden = true; $('#ov').innerHTML = ''; document.body.style.overflow = '';
  try { speechSynthesis.cancel(); } catch (e) {}
  if (tg) try { tg.BackButton.hide(); } catch (e) {}
  const f = ovClose; ovClose = null; if (f) f();
  renderAll();
}
if (tg) try { tg.BackButton.onClick(() => { if (!$('#ov').hidden) closeOv(); else if (!$('#sheet').hidden) closeSheet(); }); } catch (e) {}

function confetti() {
  const c = document.createElement('div'); c.className = 'confetti';
  const cols = ['#fec50c', '#00afca', '#22b066', '#ef4b4f', '#7a58c9'];
  for (let i = 0; i < 60; i++) { const p = document.createElement('i'); p.style.left = Math.random() * 100 + '%'; p.style.background = pick(cols); p.style.animationDelay = Math.random() * .6 + 's'; p.style.animationDuration = 1.4 + Math.random() + 's'; c.appendChild(p); }
  document.body.appendChild(c); setTimeout(() => c.remove(), 3200);
}

/* ═════════════ Видеосабақ ═════════════ */
function buildScenes(u) {
  const s = [];
  s.push({ k: u.lv + ' · Видеосабақ', emo: u.icon, t: u.title, s: u.grammar.title, cap: 'Бүгін үйренетініміз: ' + u.grammar.title, dur: 4200 });
  u.grammar.text.forEach((line, i) => s.push({ k: 'Ереже ' + (i + 1), mascot: true, s: line, cap: line, kk: line, dur: 3200 + line.length * 55 }));
  u.grammar.ex.forEach(([en, kk]) => s.push({ k: 'Мысал', t: en, s: kk, en, cap: kk, dur: 5200 }));
  u.words.forEach(([en, kk, e]) => s.push({ k: 'Жаңа сөз', emo: e, t: en, s: kk, en, cap: en + ' — ' + kk, dur: 3900 }));
  u.sentences.slice(0, 3).forEach(([en, kk]) => s.push({ k: 'Сөйлем', t: en, s: kk, en, cap: kk, dur: 5200 }));
  s.push({ k: 'Жарайсың!', mascot: true, t: 'Сабақ аяқталды', s: 'Енді жаттығуға көшейік — үйренгеніңді бекітеміз.', cap: '', dur: 3000, end: true });
  return s;
}
function playVideo(ui) {
  const u = U[ui], sc = buildScenes(u);
  let i = 0, playing = true, timer = null;
  openOv('<div class="ovTop"><button class="x" id="vX" aria-label="Жабу">✕</button><div class="grow"><b>' + esc(u.title) + '</b><div class="segs" id="segs">' + sc.map(() => '<i></i>').join('') + '</div></div></div>' +
    '<div class="ovBody"><div class="vid" id="vid"></div><p class="cap" id="cap"></p>' +
    '<div class="ctrls"><button id="vPrev" aria-label="Алдыңғы">⏮</button><button class="play" id="vPlay" aria-label="Тоқтату">⏸</button><button id="vNext" aria-label="Келесі">⏭</button><button id="vRep" aria-label="Қайта тыңдау">🔁</button></div></div>' +
    '<div class="ovFoot"><button class="btn b-sky wide" id="vDone" hidden>Жаттығуға өту</button><p class="muted small" id="vHint" style="margin:0;text-align:center">Ағылшынша сөздерді дауыстап қайтала 🗣️</p></div>', () => clearTimeout(timer));
  const say = s => { if (s.en) speak(s.en); else if (s.kk && kkVoice()) speak(s.kk, { kk: true }); };
  function show() {
    clearTimeout(timer);
    const s = sc[i];
    $('#vid').innerHTML = orn('o1') + orn('o2') + '<div class="scene">' + '<span class="k in1">' + esc(s.k) + '</span>' +
      (s.emo ? '<span class="emo pop">' + s.emo + '</span>' : '') + (s.mascot ? mascot('mascot pop') : '') +
      (s.t ? '<div class="t in2">' + esc(s.t) + '</div>' : '') + (s.s ? '<div class="s in3">' + esc(s.s) + '</div>' : '') + '</div>';
    $('#cap').textContent = s.cap || '';
    $$('#segs i').forEach((x, k) => x.classList.toggle('on', k <= i));
    if (playing) { say(s); if (!s.end) timer = setTimeout(() => { i++; show(); }, s.dur); }
    if (s.end) { $('#vDone').hidden = false; $('#vHint').hidden = true; playing = false; $('#vPlay').textContent = '▶'; }
  }
  $('#vX').onclick = closeOv;
  $('#vPlay').onclick = () => { playing = !playing; $('#vPlay').textContent = playing ? '⏸' : '▶'; if (playing) { if (sc[i].end) i = 0; show(); } else { clearTimeout(timer); try { speechSynthesis.cancel(); } catch (e) {} } };
  $('#vPrev').onclick = () => { i = Math.max(0, i - 1); show(); };
  $('#vNext').onclick = () => { i = Math.min(sc.length - 1, i + 1); show(); };
  $('#vRep').onclick = () => say(sc[i]);
  $('#vDone').onclick = () => {
    if (uDone(u.id) < 1) { S.done[u.id] = 1; addXP(5); }
    learnWords(u); save(); checkBadges(); closeOv();
    startLesson(practice1(u), { kind: 'practice', unit: ui, step: 1 });
  };
  show();
}

/* ═════════════ Жаттығу генераторлары ═════════════ */
function poolUpTo(u) { const n = U.indexOf(u); return U.slice(0, Math.max(n + 1, 2)).flatMap(x => x.words.map(w => WMAP[w[0]])); }
function sentPool(u) { const n = U.indexOf(u); return U.slice(Math.max(0, n - 2), n + 1).flatMap(x => x.sentences); }
function others(pool, w, key, n) { return shuffle(pool.filter(x => x[key] !== w[key])).filter((x, i, a) => a.findIndex(y => y[key] === x[key]) === i).slice(0, n); }
const toks = s => s.replace(/[.,!?]/g, '').split(' ').filter(Boolean);

const mk = {
  pick(w, pool, dir) {
    const key = dir === 'en2kk' ? 'kk' : 'en';
    return { t: 'pick', dir, w, opts: shuffle([w, ...others(pool, w, key, 3)]), m: { k: 'w', en: w.en } };
  },
  listen(w, pool) { return { t: hasTTS() ? 'listen' : 'pick', dir: 'en2kk', w, opts: shuffle([w, ...others(pool, w, 'en', 3)]), m: { k: 'w', en: w.en } }; },
  type(w) { return { t: 'type', w, m: { k: 'w', en: w.en } }; },
  match(ws) { return { t: 'match', ws: ws.slice(0, 4) }; },
  tiles(s, sp) {
    const tk = toks(s[0]);
    const extra = shuffle([...new Set(sp.filter(x => x !== s).flatMap(x => toks(x[0])))].filter(x => !tk.map(norm).includes(norm(x)))).slice(0, 3);
    return { t: 'tiles', s, bank: shuffle([...tk, ...extra]), m: { k: 's', en: s[0] } };
  },
  gap(s, sp) {
    const tk = toks(s[0]); let gi = 0; tk.forEach((x, i) => { if (x.length > tk[gi].length) gi = i; });
    const ans = tk[gi];
    const pool = [...new Set(sp.flatMap(x => toks(x[0])))].filter(x => x.length > 2 && norm(x) !== norm(ans));
    return { t: 'gap', s, gi, ans, opts: shuffle([ans, ...shuffle(pool).slice(0, 3)]), m: { k: 's', en: s[0] } };
  }
};
const W = u => u.words.map(w => WMAP[w[0]]);
function extraReview(u, n) { const ids = U.slice(0, U.indexOf(u)).map(x => x.id); return shuffle(dueWords().map(k => WMAP[k]).filter(w => ids.includes(w.u))).slice(0, n); }
function practice1(u) {
  const ws = shuffle(W(u)), p = poolUpTo(u), sp = sentPool(u), ss = shuffle(u.sentences);
  return [mk.match(ws.slice(0, 4)), mk.pick(ws[0], p, 'en2kk'), mk.listen(ws[1], p), mk.pick(ws[2], p, 'kk2en'), mk.gap(ss[0], sp), mk.listen(ws[3], p), mk.pick(ws[4], p, 'en2kk'),
    mk.tiles(ss[1], sp), mk.match(ws.slice(4, 8)), mk.type(ws[5]), ...extraReview(u, 2).map(w => mk.pick(w, p, 'kk2en'))];
}
function practice2(u) {
  const ws = shuffle(W(u)), p = poolUpTo(u), sp = sentPool(u), ss = shuffle(u.sentences);
  return [mk.tiles(ss[0], sp), mk.gap(ss[1], sp), mk.type(ws[0]), mk.listen(ws[1], p), mk.tiles(ss[2], sp), mk.pick(ws[2], p, 'kk2en'),
    mk.gap(ss[3], sp), mk.type(ws[3]), mk.tiles(ss[4], sp), mk.match(ws.slice(4, 8)), ...extraReview(u, 2).map(w => mk.type(w))];
}
function unitTest(u) {
  const ws = shuffle(W(u)), p = poolUpTo(u), sp = sentPool(u), ss = shuffle(u.sentences);
  return [mk.pick(ws[0], p, 'en2kk'), mk.listen(ws[1], p), mk.tiles(ss[0], sp), mk.type(ws[2]), mk.gap(ss[1], sp), mk.pick(ws[3], p, 'kk2en'),
    mk.tiles(ss[2], sp), mk.listen(ws[4], p), mk.type(ws[5]), mk.gap(ss[3], sp), mk.tiles(ss[4], sp), mk.match([ws[6], ws[7], ws[0], ws[2]])];
}
function mistakeLesson() {
  const all = allWords();
  return S.mistakes.slice(0, 10).map(m => {
    if (m.k === 'w' && WMAP[m.en]) return Math.random() < .5 ? mk.type(WMAP[m.en]) : mk.pick(WMAP[m.en], all, 'kk2en');
    const u = U.find(x => x.sentences.some(s => s[0] === m.en)); if (!u) return null;
    const s = u.sentences.find(s => s[0] === m.en); return mk.tiles(s, sentPool(u));
  }).filter(Boolean);
}
function reviewLesson() {
  const all = allWords();
  return shuffle(dueWords()).slice(0, 12).map(k => { const w = WMAP[k]; const r = Math.random(); return r < .35 ? mk.type(w) : r < .65 ? mk.listen(w, all) : mk.pick(w, all, r < .82 ? 'kk2en' : 'en2kk'); });
}

/* ═════════════ Сабақ жүргізу ═════════════ */
function startLesson(list, meta) {
  if (!list.length) { toast('Қазір қайталайтын ештеңе жоқ 👍'); return; }
  const L = { q: list.slice(), total: list.length, done: 0, right: 0, wrong: 0, t0: Date.now(), meta, cur: null, answered: false, armed: false };
  const retry = meta.kind !== 'test';
  openOv('<div class="ovTop"><button class="x" id="lX" aria-label="Шығу">✕</button><div class="prog"><i id="lP" style="width:0"></i></div></div><div class="ovBody" id="lB"></div><div class="ovFoot" id="lF"></div>');
  $('#lX').onclick = () => { if (L.armed || L.done === 0) closeOv(); else { L.armed = true; toast('Шығу үшін тағы бір рет бас (прогресс сақталмайды)'); setTimeout(() => L.armed = false, 2500); } };
  next();

  function next() {
    $('#lP').style.width = Math.round(L.done / L.total * 100) + '%';
    if (!L.q.length) return finish();
    L.cur = L.q.shift(); L.answered = false; L.answer = null;
    renderEx(L.cur);
  }
  function foot(state, title, sub, extra) {
    const F = $('#lF'); F.className = 'ovFoot ' + (state || '');
    if (!state) { F.innerHTML = '<button class="btn b-sky wide" id="chk" disabled>Тексеру</button>'; $('#chk').onclick = check; return; }
    F.innerHTML = '<p class="fbT">' + title + '</p>' + (sub ? '<p class="fbS">' + sub + '</p>' : '') + (extra || '') + '<button class="btn ' + (state === 'ok' ? 'b-ok' : 'b-bad') + ' wide" id="cont">Жалғастыру</button>';
    $('#cont').onclick = next; $('#cont').focus();
    const xb = $('#explain'); if (xb) xb.onclick = () => explainMistake(L.cur, L.answer);
  }
  function ready(v) { const c = $('#chk'); if (c) c.disabled = !v; }
  function renderEx(ex) {
    const B = $('#lB'); foot();
    if (ex.t === 'pick') {
      const q = ex.dir === 'en2kk' ? ex.w.en : ex.w.kk;
      B.innerHTML = '<p class="exKind">' + (ex.dir === 'en2kk' ? 'Бұл сөз қалай аударылады?' : 'Ағылшынша қалай болады?') + '</p>' +
        '<div class="prompt">' + mascot() + '<div class="bubble"><span class="emo" style="font-size:34px">' + ex.w.e + '</span> ' + esc(q) + (ex.dir === 'en2kk' ? ' <button class="say" data-say="' + esc(ex.w.en) + '" aria-label="Тыңдау">🔊</button>' : '') + '</div></div>' +
        '<div class="opts">' + ex.opts.map((o, i) => '<button class="opt" data-i="' + i + '">' + esc(ex.dir === 'en2kk' ? o.kk : o.en) + '</button>').join('') + '</div>';
      if (ex.dir === 'en2kk') speak(ex.w.en);
      bindOpts(B, i => ex.opts[i]);
    } else if (ex.t === 'listen') {
      B.innerHTML = '<p class="exKind">Тыңда да, естігеніңді таңда</p><div class="listen"><button id="ls1" aria-label="Тыңдау">🔊</button><button class="slow" id="ls2" aria-label="Баяу тыңдау">🐢</button></div>' +
        '<div class="opts g2">' + ex.opts.map((o, i) => '<button class="opt" data-i="' + i + '"><span class="emo">' + o.e + '</span>' + esc(o.en) + '</button>').join('') + '</div>';
      $('#ls1').onclick = () => speak(ex.w.en); $('#ls2').onclick = () => speak(ex.w.en, { slow: true });
      setTimeout(() => speak(ex.w.en), 300);
      bindOpts(B, i => ex.opts[i]);
    } else if (ex.t === 'type') {
      B.innerHTML = '<p class="exKind">Ағылшынша жаз</p><div class="prompt">' + mascot() + '<div class="bubble"><span class="emo" style="font-size:34px">' + ex.w.e + '</span> ' + esc(ex.w.kk) + '</div></div>' +
        '<form id="tf"><input class="inp" id="ti" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Ағылшынша…" aria-label="Жауап"></form>';
      const inp = $('#ti'); setTimeout(() => inp.focus(), 80);
      inp.oninput = () => { L.answer = inp.value; ready(inp.value.trim()); };
      $('#tf').onsubmit = e => { e.preventDefault(); if (inp.value.trim() && !L.answered) check(); };
    } else if (ex.t === 'tiles') {
      const picked = [];
      B.innerHTML = '<p class="exKind">Сөйлемді аудар</p><div class="prompt">' + mascot() + '<div class="bubble">' + esc(ex.s[1]) + '</div></div>' +
        '<div class="answer" id="ans"></div><div class="bank" id="bank">' + ex.bank.map((w, i) => '<button class="tile" data-i="' + i + '">' + esc(w) + '</button>').join('') + '</div>';
      const draw = () => {
        $('#ans').innerHTML = picked.map((i, k) => '<button class="tile" data-k="' + k + '">' + esc(ex.bank[i]) + '</button>').join('');
        $$('#bank .tile').forEach(t => t.classList.toggle('used', picked.includes(+t.dataset.i)));
        $$('#ans .tile').forEach(t => t.onclick = () => { if (L.answered) return; picked.splice(+t.dataset.k, 1); tap(); draw(); });
        L.answer = picked.map(i => ex.bank[i]).join(' '); ready(picked.length);
      };
      $$('#bank .tile').forEach(t => t.onclick = () => { if (L.answered || picked.includes(+t.dataset.i)) return; picked.push(+t.dataset.i); tap(); speak(ex.bank[+t.dataset.i]); draw(); });
      draw();
    } else if (ex.t === 'gap') {
      const tk = toks(ex.s[0]);
      B.innerHTML = '<p class="exKind">Бос орынды толтыр</p><div class="gapS">' + tk.map((w, i) => i === ex.gi ? '<u id="gapU">&nbsp;</u>' : esc(w)).join(' ') + '</div><p class="muted" style="margin:-8px 0 18px">' + esc(ex.s[1]) + '</p>' +
        '<div class="opts g2">' + ex.opts.map((o, i) => '<button class="opt" data-i="' + i + '">' + esc(o) + '</button>').join('') + '</div>';
      bindOpts(B, i => ex.opts[i], v => { $('#gapU').textContent = v; });
    } else if (ex.t === 'match') {
      const L2 = shuffle(ex.ws), R2 = shuffle(ex.ws); let sel = null, got = 0, miss = 0;
      B.innerHTML = '<p class="exKind">Жұптарын тап</p><div class="opts g2" id="mt">' +
        L2.map((w, i) => '<button class="opt" data-s="L" data-en="' + esc(w.en) + '" style="grid-column:1;grid-row:' + (i + 1) + '">' + esc(w.en) + '</button>').join('') +
        R2.map((w, i) => '<button class="opt" data-s="R" data-en="' + esc(w.en) + '" style="grid-column:2;grid-row:' + (i + 1) + '">' + esc(w.kk) + '</button>').join('') + '</div>';
      $$('#mt .opt').forEach(b => b.onclick = () => {
        if (b.dataset.s === 'L') speak(b.dataset.en);
        if (!sel || sel.dataset.s === b.dataset.s) { $$('#mt .opt').forEach(x => x.classList.remove('sel')); sel = b; b.classList.add('sel'); tap(); return; }
        if (sel.dataset.en === b.dataset.en) {
          [sel, b].forEach(x => { x.classList.remove('sel'); x.classList.add('good'); setTimeout(() => x.classList.add('gone'), 350); });
          got++; haptic('success'); srsGrade(b.dataset.en, true);
          if (got === ex.ws.length) { L.answered = true; L.done++; if (miss === 0) L.right++; else L.wrong++; foot('ok', miss ? 'Жарайсың!' : 'Керемет! 🎉', miss ? miss + ' рет қателестің, бірақ бәрін таптың.' : ''); }
        } else {
          miss++; haptic('error'); [sel, b].forEach(x => { x.classList.add('wrong'); setTimeout(() => x.classList.remove('wrong', 'sel'), 450); });
        }
        sel = null;
      });
      $('#lF').innerHTML = '<p class="muted small" style="text-align:center;margin:8px 0">Сол жақтағы сөзді оң жақтағы аудармасымен жалға</p>';
    }
    bindSay(B);
  }
  function bindOpts(B, val, onSel) {
    B.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if (L.answered) return;
      B.querySelectorAll('.opt').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); tap();
      L.sel = +b.dataset.i; L.answer = val(L.sel); if (onSel) onSel(L.answer); ready(true);
      const v = L.answer; if (v && v.en && L.cur.t === 'listen') speak(v.en);
    });
  }
  function check() {
    if (L.answered) return;
    const ex = L.cur; let ok = false, correct = '';
    if (ex.t === 'pick' || ex.t === 'listen') { ok = L.answer === ex.w; correct = ex.t === 'listen' || ex.dir === 'kk2en' ? ex.w.en : ex.w.kk; }
    else if (ex.t === 'type') { const a = normW(L.answer || ''); ok = a === normW(ex.w.en); correct = ex.w.en; if (!ok && a.length >= 4 && lev(a, normW(ex.w.en)) === 1) { ok = true; correct = 'Кішкене қате бар: ' + ex.w.en; } }
    else if (ex.t === 'tiles') { ok = norm(L.answer) === norm(ex.s[0]); correct = ex.s[0]; }
    else if (ex.t === 'gap') { ok = norm(L.answer) === norm(ex.ans); correct = ex.s[0]; }
    L.answered = true; L.done += ok ? 1 : 0;
    const opts = $$('#lB .opt');
    if (ex.t === 'pick' || ex.t === 'listen' || ex.t === 'gap') opts.forEach(b => { const v = (ex.t === 'gap' ? ex.opts : ex.opts)[+b.dataset.i]; if (v === (ex.t === 'gap' ? ex.ans : ex.w)) b.classList.add('good'); else if (+b.dataset.i === L.sel && !ok) b.classList.add('wrong'); });
    if (ex.w) srsGrade(ex.w.en, ok);
    if (ok) {
      L.right++; haptic('success'); if (L.meta.kind === 'fix') dropMistake(ex.m);
      const praise = pick(['Керемет!', 'Дұрыс!', 'Жарайсың!', 'Тамаша!', 'Өте жақсы!']);
      foot('ok', praise + ' ✨', ex.t === 'tiles' || ex.t === 'gap' ? esc(ex.s[0]) : correct.startsWith('Кішкене') ? esc(correct) : '');
      if (ex.t === 'tiles' || ex.t === 'gap') speak(ex.s[0]);
    } else {
      L.wrong++; haptic('error'); addMistake(ex.m);
      if (retry) { L.q.push(ex); }
      else L.done++;
      foot('bad', 'Дұрыс жауап:', esc(correct), '<button class="btn b-ghost wide ai" id="explain" style="margin-bottom:10px">🧑‍🏫 Неге? Ұстаз түсіндірсін</button><div id="exOut"></div>');
      if (ex.t === 'tiles' || ex.t === 'gap') speak(ex.s[0]); else if (ex.w) speak(ex.w.en);
    }
    $('#lP').style.width = Math.round(L.done / L.total * 100) + '%';
  }
  function finish() {
    const first = L.total, acc = Math.round(L.right / Math.max(1, L.right + L.wrong) * 100), sec = Math.round((Date.now() - L.t0) / 1000);
    const m = L.meta, test = m.kind === 'test', pass = !test || acc >= 80;
    let xp = 0;
    if (pass) {
      xp = 10 + (L.wrong === 0 ? 5 : 0) + (test ? 10 : 0);
      if (m.unit !== undefined) { const id = U[m.unit].id; S.done[id] = Math.max(uDone(id), m.step + 1); learnWords(U[m.unit]); }
      addXP(xp); S.lessons++; if (L.wrong === 0) S.perfect++;
      if (m.kind === 'fix') S.badges.fix = S.badges.fix || (S.mistakes.length === 0);
    }
    save(); checkBadges(); if (pass) report();
    const lvEnd = test && pass && U[m.unit + 1] && U[m.unit + 1].lv !== U[m.unit].lv;
    const all = test && pass && !U[m.unit + 1];
    const title = !pass ? 'Сәл жетпеді!' : lvEnd ? U[m.unit].lv + ' деңгейі аяқталды! 🏅' : all ? 'Курс аяқталды! 🏆' : L.wrong === 0 ? 'Қатесіз! 💯' : 'Сабақ аяқталды!';
    const sub = !pass ? 'Тест үшін 80% керек, сенде ' + acc + '%. Қайталап көрейік!' : lvEnd ? 'Жаңа деңгей ашылды: ' + U[m.unit + 1].lv + '. Мақтанышпен!' : '';
    $('#lP').style.width = '100%';
    $('#lB').innerHTML = '<div class="res">' + mascot() + '<h2>' + title + '</h2>' + (sub ? '<p class="muted" style="margin:0">' + sub + '</p>' : '') +
      '<div class="stats"><div class="stat"><small>XP</small><b>+' + xp + '</b></div><div class="stat"><small>Дәлдік</small><b>' + acc + '%</b></div><div class="stat"><small>Уақыт</small><b>' + Math.floor(sec / 60) + ':' + pad(sec % 60) + '</b></div></div></div>';
    $('#lF').className = 'ovFoot';
    $('#lF').innerHTML = pass ? '<button class="btn b-sky wide" id="fin">Жалғастыру</button>' : '<div class="row"><button class="btn b-ghost grow" id="fin">Кейін</button><button class="btn b-sky grow" id="again">Қайта тапсыру</button></div>';
    $('#fin').onclick = closeOv;
    const ag = $('#again'); if (ag) ag.onclick = () => { closeOv(); startLesson(unitTest(U[m.unit]), m); };
    if (pass) { confetti(); haptic('success'); } else haptic('warning');
    if (first && S.daily[dayKey()] >= S.goal && S.daily[dayKey()] - xp < S.goal) setTimeout(() => toast('🎯 Күндік мақсат орындалды!'), 900);
  }
}
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

/* ═════════════ ИИ ═════════════ */
function buildPrompt(p) {
  const base = 'You are "Ustaz Barys", a warm, encouraging English teacher for Kazakh speakers inside a learning app. The student\'s English level is ' + p.level + ' (CEFR). ' +
    'Write all explanations in Kazakh (Cyrillic). Use English only for examples and practice, and keep that English at the student\'s level. Never use Russian. Keep every reply short: at most 90 words. Plain text, no markdown headings.';
  const modes = {
    chat: 'Have a friendly conversation in simple English about the student\'s life and interests. After each student message, if it has mistakes, add one line starting with "✏️ Түзету:" that shows the corrected sentence and a very short Kazakh explanation. Always end with one simple question to keep the conversation going.',
    roleplay: 'Role-play this situation: ' + (p.scenario || 'a café') + '. You play the other person (for example the waiter, the officer, the interviewer, the shop assistant) and stay in the role, speaking simple English. Under your line add "💡" and its Kazakh translation. If the student made mistakes, add one line "✏️ Түзету:" with the correction. Keep the scene moving with a question.',
    grammar: 'Answer the student\'s question about English grammar or vocabulary in Kazakh, with 2–3 short English examples and their Kazakh translations. If the question is not about English, gently bring the student back to learning English.',
    check: 'The student sends English text. Reply with: 1) "✅ Дұрыс нұсқа:" and the corrected text; 2) each mistake on its own line with a short Kazakh explanation; 3) "Баға: N/10" and one word of encouragement in Kazakh.',
    explain: 'The student got an exercise wrong. Explain in Kazakh, in 2–4 short sentences, why the correct answer is right and what was wrong with theirs. Give one more English example with its Kazakh translation.'
  };
  return base + '\n\n' + (modes[p.mode] || modes.chat);
}
async function ai(p) {
  const msgs = p.messages.filter(m => !m.local).map(m => ({ role: m.role === 'ai' ? 'assistant' : 'user', text: m.text }));
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  const hist = msgs.slice(-12);
  if (CFG.AI_URL) {
    const r = await fetch(CFG.AI_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ initData: tg ? tg.initData : '', mode: p.mode, level: p.level, scenario: p.scenario || '', messages: hist }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'HTTP ' + r.status);
    return j.text || '';
  }
  if (window.claude && typeof window.claude.use === 'function') {
    const sample = await window.claude.use('sample');
    if (sample) {
      const input = hist.map((m, i) => ({ role: m.role, content: (i === 0 ? buildPrompt(p) + '\n\n---\nStudent:\n' : '') + m.text }));
      const r = await sample(input, { cache: false, modelTier: 'quick' });
      return r.text || '';
    }
  }
  throw new Error('NO_AI');
}
const aiErr = e => e.message === 'NO_AI' ? 'ИИ-мұғалім әлі қосылмаған. README бойынша серверді орнатып, config.js ішіне мекенжайын жаз.' : /429|limit/i.test(e.message) ? 'Бүгінгі тегін лимит бітті. Ертең қайта кел 🙏' : 'Байланыс қатесі. Сәлден соң қайталап көр.';
function exText(ex) {
  if (ex.t === 'tiles') return 'Translate into English: "' + ex.s[1] + '". Correct: "' + ex.s[0] + '".';
  if (ex.t === 'gap') return 'Fill the gap in "' + ex.s[0] + '" (meaning: ' + ex.s[1] + '). Correct word: "' + ex.ans + '".';
  if (ex.t === 'type') return 'Write in English the word "' + ex.w.kk + '". Correct: "' + ex.w.en + '".';
  return 'Translate: "' + (ex.dir === 'en2kk' ? ex.w.en : ex.w.kk) + '". Correct: "' + (ex.dir === 'en2kk' ? ex.w.kk : ex.w.en) + '".';
}
async function explainMistake(ex, ans) {
  const out = $('#exOut'), b = $('#explain'); if (!out) return;
  b.disabled = true; out.innerHTML = '<div class="aiBox"><span class="typing"><i></i><i></i><i></i></span></div>';
  const a = ans && typeof ans === 'object' ? (ex.dir === 'en2kk' ? ans.kk : ans.en) : ans;
  try {
    const t = await ai({ mode: 'explain', level: level(), messages: [{ role: 'user', text: exText(ex) + ' Student answered: "' + (a || '—') + '".' }] });
    out.querySelector('.aiBox').textContent = t;
  } catch (e) { out.querySelector('.aiBox').textContent = aiErr(e); }
}

/* ═════════════ Ұстаз (чат) ═════════════ */
const SCEN = [['Кафеде', 'ordering food in a café in Almaty'], ['Әуежайда', 'checking in at the airport'], ['Жұмыс сұхбаты', 'a job interview'], ['Дүкенде', 'buying clothes in a shop'], ['Дәрігерде', 'visiting a doctor'], ['Жаңа танысу', 'meeting a new friend from London']];
const MODES = [['chat', '💬 Сөйлесу'], ['roleplay', '🎭 Рөлдік ойын'], ['grammar', '📖 Ереже сұрау'], ['check', '✅ Мәтінді тексеру']];
const T = { mode: 'chat', scen: 0, msgs: {}, busy: false };
function greet(mode) {
  if (mode === 'chat') return 'Hello! 👋 I\'m Barys. Let\'s talk in English. How are you today?\n💡 Сәлем! Ағылшынша сөйлесейік. Бүгін қалайсың?';
  if (mode === 'roleplay') return 'Сахна: ' + SCEN[T.scen][0] + '. Мен рөлде боламын, сен ағылшынша жауап бер. Бастау үшін бірінші сөйлемді жаз, мысалы: «Hello!»';
  if (mode === 'grammar') return 'Ағылшын тілі туралы кез келген сұрақ қой. Мысалы: «am, is, are қашан қолданылады?»';
  return 'Ағылшынша мәтін жаз (хат, эссе, хабарлама) — қателерін түзетіп, қазақша түсіндіремін.';
}
function tKey() { return T.mode === 'roleplay' ? 'roleplay:' + T.scen : T.mode; }
function tMsgs() { const k = tKey(); if (!T.msgs[k]) T.msgs[k] = [{ role: 'ai', text: greet(T.mode), local: true }]; return T.msgs[k]; }
function renderTeacher() {
  let h = '<div class="hello">' + mascot() + '<div class="grow"><h2 style="margin:0">Ұстаз Барыс</h2><p class="muted small" style="margin:2px 0 0">Жеке ИИ-мұғалім: сөйлесу, рөлдік ойын, түсіндіру</p></div></div>';
  h += '<div class="chips" style="margin-bottom:10px">' + MODES.map(([k, n]) => '<button class="chip" data-m="' + k + '" aria-pressed="' + (T.mode === k) + '">' + n + '</button>').join('') + '</div>';
  if (T.mode === 'roleplay') h += '<div class="chips" style="margin-bottom:10px">' + SCEN.map(([n], i) => '<button class="chip" data-sc="' + i + '" aria-pressed="' + (T.scen === i) + '">' + esc(n) + '</button>').join('') + '</div>';
  h += '<div class="chat" id="chat"></div><form class="compose" id="cf"><textarea class="inp grow" id="ci" rows="1" placeholder="' + (T.mode === 'grammar' ? 'Сұрағыңды жаз…' : 'Ағылшынша жаз…') + '" aria-label="Хабарлама"></textarea><button class="btn b-sky" id="cs" aria-label="Жіберу">➤</button></form>';
  $('#tab-teacher').innerHTML = h;
  $$('#tab-teacher [data-m]').forEach(b => b.onclick = () => { T.mode = b.dataset.m; renderTeacher(); });
  $$('#tab-teacher [data-sc]').forEach(b => b.onclick = () => { T.scen = +b.dataset.sc; renderTeacher(); });
  drawChat();
  const ci = $('#ci');
  ci.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#cf').requestSubmit(); } });
  $('#cf').onsubmit = async e => {
    e.preventDefault(); const text = ci.value.trim(); if (!text || T.busy) return;
    const ms = tMsgs(); ms.push({ role: 'me', text }); ci.value = ''; T.busy = true; drawChat(true);
    try {
      const r = await ai({ mode: T.mode, level: level(), scenario: SCEN[T.scen][1], messages: ms.map(m => ({ role: m.role === 'me' ? 'user' : 'ai', text: m.text, local: m.local })) });
      ms.push({ role: 'ai', text: r || '…' });
      if (!S.chats) { S.chats = 1; checkBadges(); } else S.chats++;
      addXP(2); save(); $('#xp').textContent = S.xp; $('#streak').textContent = S.streak;
    } catch (err) { ms.push({ role: 'sys', text: aiErr(err), local: true }); }
    T.busy = false; drawChat();
  };
}
function drawChat(typing) {
  const c = $('#chat'); if (!c) return;
  c.innerHTML = tMsgs().map(m => '<div class="msg ' + (m.role === 'me' ? 'me' : m.role === 'sys' ? 'sys' : 'ai') + '">' + (m.role === 'ai' ? '<button class="say" data-sayt="1" aria-label="Тыңдау">🔊</button>' : '') + esc(m.text) + '</div>').join('') +
    (typing ? '<div class="msg ai"><span class="typing"><i></i><i></i><i></i></span></div>' : '');
  c.querySelectorAll('[data-sayt]').forEach(b => b.onclick = () => {
    const txt = b.parentElement.textContent.replace('🔊', '');
    const en = txt.split('\n').filter(l => !/[а-яёәғқңөұүһі]/i.test(l)).join(' ').trim();
    if (en) speak(en); else toast('Бұл хабарламада ағылшынша мәтін жоқ');
  });
  window.scrollTo(0, document.body.scrollHeight);
}

/* ═════════════ Сөздік ═════════════ */
let WQ = '';
function renderWords() {
  const ls = learned(), due = dueWords();
  let h = '<h2>Менің сөздігім</h2>';
  h += '<div class="card row"><div class="grow"><h3>Қайталау</h3><p class="muted small" style="margin:0">' + (ls.length ? 'Үйренген сөз: ' + ls.length + '. Қайталау уақыты келгені: ' + due.length + '.' : 'Видеосабақ көргеннен кейін сөздер осында түседі.') + '</p></div><button class="btn b-sky" id="rev"' + (due.length ? '' : ' disabled') + '>Қайталау</button></div>';
  h += '<div class="card row"><span class="emo" style="font-size:34px">⚡</span><div class="grow"><h3>60 секунд</h3><p class="muted small" style="margin:0">Жылдам ойын. Рекорд: ' + S.game + '</p></div><button class="btn b-gold" id="game"' + (ls.length >= 4 ? '' : ' disabled') + '>Ойнау</button></div>';
  h += '<input class="inp" id="wq" placeholder="Сөз іздеу…" value="' + esc(WQ) + '" style="margin-bottom:12px" aria-label="Іздеу">';
  const q = WQ.toLowerCase();
  const list = ls.map(k => WMAP[k]).filter(w => !q || w.en.includes(q) || w.kk.toLowerCase().includes(q));
  h += '<div class="wl">' + (list.length ? list.map(w => { const b = S.srs[w.en][0]; return '<div class="w"><span class="emo">' + w.e + '</span><div class="grow"><b>' + esc(w.en) + '</b><br><span class="muted small">' + esc(w.kk) + '</span></div><div class="str" title="Беріктік">' + [1, 2, 3, 4, 5].map(i => '<i class="' + (b >= i ? 'f' : '') + '"></i>').join('') + '</div><button class="say" data-say="' + esc(w.en) + '" aria-label="Тыңдау">🔊</button></div>'; }).join('') : '<p class="muted" style="text-align:center">' + (ls.length ? 'Ештеңе табылмады' : 'Әзірге бос. Жол бөліміндегі бірінші видеосабақтан баста! 🐆') + '</p>') + '</div>';
  $('#tab-words').innerHTML = h;
  $('#wq').oninput = e => { WQ = e.target.value; const p = e.target.selectionStart; renderWords(); const n = $('#wq'); n.focus(); n.setSelectionRange(p, p); };
  $('#rev').onclick = () => startLesson(reviewLesson(), { kind: 'review' });
  $('#game').onclick = speedGame;
  bindSay($('#tab-words'));
}
function speedGame() {
  const pool = learned().map(k => WMAP[k]); let score = 0, left = 60, cur, timer;
  openOv('<div class="ovTop"><button class="x" id="gX" aria-label="Шығу">✕</button><b class="grow">⚡ 60 секунд</b><b id="gS">0</b></div><div class="ovBody game"><div class="timer"><i id="gT" style="width:100%"></i></div><div id="gB"></div></div>', () => clearInterval(timer));
  $('#gX').onclick = closeOv;
  function round() {
    cur = pick(pool); const wrong = pick(pool.filter(w => w.kk !== cur.kk));
    const opts = shuffle([cur, wrong]);
    $('#gB').innerHTML = '<div class="big"><span class="emo">' + cur.e + '</span><br>' + esc(cur.en) + '</div><div class="opts g2">' + opts.map((o, i) => '<button class="opt" style="text-align:center" data-i="' + i + '">' + esc(o.kk) + '</button>').join('') + '</div>';
    $$('#gB .opt').forEach(b => b.onclick = () => {
      const ok = opts[+b.dataset.i] === cur; b.classList.add(ok ? 'good' : 'wrong'); haptic(ok ? 'success' : 'error');
      if (ok) score++; else left = Math.max(0, left - 3);
      $('#gS').textContent = score; setTimeout(round, 220);
    });
  }
  timer = setInterval(() => {
    left--; $('#gT').style.width = Math.max(0, left / 60 * 100) + '%';
    if (left <= 0) {
      clearInterval(timer); const rec = score > S.game; S.game = Math.max(S.game, score); if (score) addXP(Math.min(score, 30)); save(); checkBadges();
      $('#gB').innerHTML = '<div class="res">' + mascot() + '<h2>' + (rec ? 'Жаңа рекорд! 🏆' : 'Уақыт бітті!') + '</h2><p class="muted">Дұрыс жауап: ' + score + ' · +' + Math.min(score, 30) + ' XP</p><button class="btn b-sky wide" id="gEnd">Жабу</button></div>';
      $('#gEnd').onclick = closeOv; if (rec) confetti();
    }
  }, 1000);
  round();
}

/* ═════════════ Профиль ═════════════ */
function renderMe() {
  const lv = level();
  let h = '<div class="hello">' + mascot() + '<div class="grow"><h2 style="margin:0">Деңгейің: ' + lv + '</h2><p class="muted small" style="margin:2px 0 0">' + (S.placed ? 'Деңгей тест арқылы анықталған' : 'Тест тапсырылмаған') + '</p></div></div>';
  h += '<div class="stats" style="margin-bottom:12px"><div class="stat"><small>Серия</small><b>🔥 ' + S.streak + '</b></div><div class="stat"><small>Жалпы XP</small><b>' + S.xp + '</b></div><div class="stat"><small>Сөздер</small><b>' + learned().length + '</b></div></div>';
  h += '<div class="card"><h3>Деңгейлер</h3>' + LEVELS.map(L => { const us = U.filter(u => u.lv === L.id); const p = Math.round(us.reduce((a, u) => a + Math.min(4, uDone(u.id)), 0) / (us.length * 4) * 100); return '<div class="row" style="margin:8px 0"><b style="width:34px">' + L.id + '</b><div class="bar2 grow"><i style="width:' + p + '%"></i></div><span class="muted small" style="width:42px;text-align:right">' + p + '%</span></div>'; }).join('') + '<p class="muted small" style="margin:6px 0 0">B1–C1 деңгейлері келесі нұсқада. Қазір B1 жаттығуын Ұстазбен жасауға болады.</p></div>';
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; });
  const wd = ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб'];
  const mx = Math.max(S.goal, ...days.map(d => S.daily[dayKey(d)] || 0));
  h += '<div class="card"><h3>Осы аптадағы XP</h3><div class="week">' + days.map((d, i) => { const v = S.daily[dayKey(d)] || 0; return '<div class="' + (i === 6 ? 'today' : '') + '"><b style="color:var(--ink)">' + (v || '') + '</b><span style="height:' + Math.round(v / mx * 80) + '%"></span>' + wd[d.getDay()] + '</div>'; }).join('') + '</div></div>';
  h += '<div class="card"><h3>Күндік мақсат</h3><div class="chips">' + [[10, 'Жеңіл'], [20, 'Қалыпты'], [30, 'Байыпты'], [50, 'Қарқынды']].map(([g, n]) => '<button class="chip" data-g="' + g + '" aria-pressed="' + (S.goal === g) + '">' + n + ' · ' + g + ' XP</button>').join('') + '</div><p class="muted small" style="margin:10px 0 0">❄️ Серияны мұздату: ' + S.freeze + ' (әр аптада тегін 1 рет толады)</p></div>';
  h += '<div class="card"><h3>Белгілер</h3><div class="badges">' + BADGES.map(([id, e, n]) => '<div class="badge ' + (S.badges[id] ? '' : 'off') + '"><span class="emo">' + e + '</span>' + esc(n) + '</div>').join('') + '</div></div>';
  h += '<div class="card pro"><h3>Premium мүмкіндіктері — тегін</h3><ul class="feat"><li>Шексіз жүрек — қателессең де сабақ тоқтамайды</li><li>Жарнамасыз</li><li>Қателерді жөндеу — жеке жаттығу</li><li>«Неге?» — ИИ қатеңді түсіндіреді</li><li>ИИ-мұғаліммен сөйлесу және рөлдік ойын</li><li>Мәтінді тексеру және баға</li><li>Серияны мұздату әр апта сайын</li><li>Прогресс Telegram бұлтында сақталады</li></ul></div>';
  h += '<div class="row" style="justify-content:space-between;margin:6px 0 20px"><button class="linkBtn" id="replace">Деңгейді қайта анықтау</button><button class="linkBtn" id="reset">Прогресті өшіру</button></div>';
  $('#tab-me').innerHTML = h;
  $$('#tab-me [data-g]').forEach(b => b.onclick = () => { S.goal = +b.dataset.g; save(); renderMe(); });
  $('#replace').onclick = () => placement(true);
  let armed = false;
  $('#reset').onclick = () => {
    if (!armed) { armed = true; $('#reset').textContent = 'Растау: тағы бір рет бас'; setTimeout(() => { armed = false; const r = $('#reset'); if (r) r.textContent = 'Прогресті өшіру'; }, 3500); return; }
    S = fresh(); save(); renderAll(); placement();
  };
}

/* ═════════════ Деңгей анықтау ═════════════ */
function placement(again) {
  openOv('<div class="ovBody"><div class="intro">' + mascot() + '<h2>' + (again ? 'Деңгейді қайта анықтайық' : 'Сәлем! Мен — Барыс 🐆') + '</h2><p class="muted">Ағылшын тілін қазақша үйретемін. Алдымен деңгейіңді анықтайық: 15 сұрақ, 3 минут. Білмесең — «Білмеймін» деп бас, ұят емес!</p></div></div>' +
    '<div class="ovFoot"><button class="btn b-sky wide" id="pStart" style="margin-bottom:10px">Деңгейімді анықтау</button><button class="btn b-ghost wide" id="pZero">Нөлден бастау (A0)</button></div>');
  $('#pStart').onclick = runTest;
  $('#pZero').onclick = () => { if (!again) { S.placed = false; S.placeLv = 'A0'; } S.placedOnce = true; save(); closeOv(); };
}
function runTest() {
  const blocks = ['A0', 'A1', 'A2', 'B1'].map(lv => PLACE.filter(q => q.lv === lv));
  let b = 0, k = 0, ok = 0, passed = 0; const score = {};
  openOv('<div class="ovTop"><button class="x" id="pX" aria-label="Жабу">✕</button><div class="prog"><i id="pP" style="width:0"></i></div></div><div class="ovBody" id="pB"></div><div class="ovFoot" id="pF"></div>');
  $('#pX').onclick = closeOv;
  let n = 0;
  function q() {
    const item = blocks[b][k]; const opts = shuffle(item.o);
    $('#pP').style.width = Math.round(n / PLACE.length * 100) + '%';
    $('#pB').innerHTML = '<p class="exKind">' + esc(item.q) + '</p><div class="opts">' + opts.map((o, i) => '<button class="opt" data-i="' + i + '">' + esc(o) + '</button>').join('') + '<button class="opt" data-i="-1" style="color:var(--mut)">🤷 Білмеймін</button></div>';
    $('#pF').innerHTML = '<p class="muted small" style="text-align:center;margin:8px 0">Деңгей: ' + item.lv + ' · ' + (k + 1) + '/' + blocks[b].length + '</p>';
    $$('#pB .opt').forEach(x => x.onclick = () => {
      tap(); const i = +x.dataset.i; if (i >= 0 && opts[i] === item.o[0]) ok++;
      n++; k++;
      if (k >= blocks[b].length) {
        score[blocks[b][0].lv] = ok; const need = blocks[b].length === 4 ? 3 : 2;
        if (ok >= need) { passed++; b++; k = 0; ok = 0; if (b >= blocks.length) return done(); }
        else return done();
      }
      q();
    });
  }
  function done() {
    const lv = passed === 0 ? 'A0' : passed === 1 ? 'A1' : passed === 2 ? 'A2' : passed === 3 ? 'A2+' : 'B1';
    S.placed = true; S.placeLv = lv; S.placedOnce = true;
    const skip = passed >= 3 ? ['A0', 'A1'] : ['A0', 'A1', 'A2'].slice(0, passed);
    U.forEach(u => { if (skip.includes(u.lv)) { S.done[u.id] = 4; learnWords(u, 2); } });
    checkBadges(true); save(); report();
    const msg = { A0: 'Нөлден бастаймыз — бұл ең дұрыс жол. Әр қадамды бірге өтеміз!', A1: 'Негізгі сөздерді білесің. A1 деңгейінен бастаймыз, A0 сабақтары ашық тұр.', A2: 'Жақсы негіз бар! A2 деңгейінен бастаймыз.', 'A2+': 'A2 деңгейін жақсы білесің. A2 сабақтарымен бекітіп, Ұстазбен B1 жаттығуын жаса.', B1: 'Керемет, сенде B1 деңгейі! A2 бөлімдерін тез қайталап, Ұстазбен сөйлесуге көбірек уақыт бөл.' }[lv];
    $('#pP').style.width = '100%';
    $('#pB').innerHTML = '<div class="res">' + mascot() + '<p class="muted" style="margin:0">Сенің деңгейің</p><div class="big" style="font-size:64px;color:var(--sky)">' + lv + '</div><p>' + esc(msg) + '</p>' +
      '<div class="card" style="width:100%;text-align:left">' + ['A0', 'A1', 'A2', 'B1'].map(l => '<div class="row" style="margin:6px 0"><b style="width:34px">' + l + '</b><div class="bar2 grow"><i style="width:' + (score[l] !== undefined ? Math.round(score[l] / (l === 'B1' ? 3 : 4) * 100) : 0) + '%"></i></div></div>').join('') + '</div></div>';
    $('#pF').innerHTML = '<button class="btn b-sky wide" id="pGo">Оқуды бастау</button>';
    $('#pGo').onclick = closeOv; confetti(); haptic('success');
  }
  q();
}

/* ═════════════ Іске қосу ═════════════ */
checkStreak(); save();
renderAll();
cloudLoad();
if (!S.placedOnce) setTimeout(() => placement(), 300);
}
