{
/* ═════════════ Негіз ═════════════ */
const TGW = window.Telegram && window.Telegram.WebApp;
const tg = TGW && TGW.initData ? TGW : null;
const tgUser = tg && tg.initDataUnsafe && tg.initDataUnsafe.user || null;
const CFG = window.APP_CONFIG || {};
const STORIES = window.STORIES || [];
const U = window.UNITS, LEVELS = window.LEVELS, PLACE = window.PLACEMENT, QUOTES = window.QUOTES || [];
const ORDER = ['A0', 'A1', 'A2', 'A2+', 'B1'];
const STEPS = 6;
const NEW3 = ['u31', 'u32', 'u33', 'u34', 'u35', 'u36', 'u37', 'u38'];
const NEW_IDS = ['u15', 'u16', 'u17', 'u18', 'u19', 'u20', 'u21', 'u22', 'u23', 'u24', 'u25', 'u26', 'u27', 'u28', 'u29', 'u30'];
const DAY = 864e5, GAP = [0, 1, 2, 4, 7, 15, 30];
const KEY = 'tilmash-v1';
const API = (CFG.AI_URL || '').replace(/\/chat\/?$/, '');
const MONTHS = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'];
const WD = ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб'];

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
const mascot = (cls = 'mascot', pose = 'hello') => '<img class="' + cls + '" src="barys-' + pose + '.webp" alt="" aria-hidden="true" draggable="false">';
['hello', 'think', 'read', 'party', 'trophy', 'sad'].forEach(p => { const i = new Image(); i.src = 'barys-' + p + '.webp'; });
const orn = cls => '<svg class="orn ' + (cls || '') + '" aria-hidden="true"><use href="#orn"/></svg>';
const haptic = t => { try { tg && tg.HapticFeedback.notificationOccurred(t); } catch (e) {} };
const tap = () => { try { tg && tg.HapticFeedback.impactOccurred('light'); } catch (e) {} };
const norm = s => String(s).toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
const normW = s => norm(s).replace(/^to /, '');
const fmtDate = d => d.getDate() + ' ' + MONTHS[d.getMonth()];

/* Қысқартуларды ашу және сандарды сөзге айналдыру: жазу мен сөйлеуді әділ тексеру үшін */
const CONTR = [["i'm", 'i am'], ["you're", 'you are'], ["we're", 'we are'], ["they're", 'they are'], ["he's", 'he is'], ["she's", 'she is'], ["it's", 'it is'], ["that's", 'that is'], ["what's", 'what is'], ["where's", 'where is'], ["don't", 'do not'], ["doesn't", 'does not'], ["didn't", 'did not'], ["isn't", 'is not'], ["aren't", 'are not'], ["wasn't", 'was not'], ["weren't", 'were not'], ["can't", 'cannot'], ["won't", 'will not'], ["haven't", 'have not'], ["hasn't", 'has not'], ["shouldn't", 'should not'], ["mustn't", 'must not'], ["i'd", 'i would'], ["i'll", 'i will'], ["you'll", 'you will'], ["let's", 'let us'], ["i've", 'i have']];
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const n2w = n => n < 20 ? ONES[n] : n < 100 ? TENS[n / 10 | 0] + (n % 10 ? ' ' + ONES[n % 10] : '') : n === 100 ? 'one hundred' : String(n);
function expand(s) {
  let x = ' ' + norm(s) + ' ';
  CONTR.forEach(([a, b]) => { x = x.split(' ' + a + ' ').join(' ' + b + ' '); });
  x = x.replace(/ can not /g, ' cannot ').replace(/ (\d{1,3}) /g, (m, d) => ' ' + n2w(+d) + ' ').replace(/ (\d{1,3}) /g, (m, d) => ' ' + n2w(+d) + ' ');
  return x.replace(/\s+/g, ' ').trim();
}

let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }

/* ═════════════ Дыбыс эффектілері (файлсыз, WebAudio) ═════════════ */
let AC = null;
function note(f, t, d, type = 'sine', v = 0.14) {
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + 0.03);
}
function sfx(kind) {
  if (S.sfx === false) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    const t = AC.currentTime + 0.01;
    if (kind === 'ok') { note(784, t, 0.12, 'triangle', 0.16); note(1175, t + 0.1, 0.22, 'triangle', 0.16); }
    else if (kind === 'bad') { note(233, t, 0.16, 'sawtooth', 0.05); note(185, t + 0.13, 0.26, 'sawtooth', 0.05); }
    else if (kind === 'tap') note(660, t, 0.05, 'sine', 0.05);
    else if (kind === 'combo') [659, 784, 988, 1319].forEach((f, i) => note(f, t + i * 0.07, 0.14, 'triangle', 0.13));
    else if (kind === 'win') { [523, 659, 784, 1047].forEach((f, i) => note(f, t + i * 0.13, 0.24, 'triangle', 0.15)); note(1319, t + 0.55, 0.6, 'triangle', 0.12); note(784, t + 0.55, 0.6, 'sine', 0.08); }
    else if (kind === 'fail') [392, 330, 262].forEach((f, i) => note(f, t + i * 0.17, 0.28, 'triangle', 0.1));
    else if (kind === 'coin') { note(988, t, 0.08, 'square', 0.06); note(1319, t + 0.08, 0.3, 'square', 0.06); }
  } catch (e) {}
}

/* ═════════════ Сақтау ═════════════ */
const fresh = () => ({ v: 2, name: '', why: '', placed: false, placeLv: 'A0', done: {}, xp: 0, daily: {}, goal: 20, streak: 0, best: 0, last: '', freeze: 1, freezeWeek: '',
  srs: {}, mistakes: [], badges: {}, lessons: 0, perfect: 0, game: 0, chats: 0, ts: 0, placedOnce: false, onboarded: false,
  sk: { listen: 0, speak: 0, read: 0, write: 0 }, exam: {}, log: {}, lastOpen: '', remind: 19, news: 0, sfx: true, q: null, stories: {}, lg: true });
let S = fresh();
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(fresh(), JSON.parse(raw)); } catch (e) {}

/* Ескі нұсқадағы прогресті жаңа құрылымға көшіру: ешкімнің прогресі жоғалмайды */
function migrate(st) {
  st.sk = Object.assign({ listen: 0, speak: 0, read: 0, write: 0 }, st.sk || {});
  st.exam = st.exam || {}; st.log = st.log || {}; st.stories = st.stories || {}; if (st.lg === undefined) st.lg = true;
  if ((st.v || 1) >= 3) return st;
  if ((st.v || 1) < 2) migrate2(st);
  autoDone(st, NEW3);
  if ((st.news || 0) >= 2) st.news = 2;
  st.v = 3;
  return st;
}
function autoDone(st, ids) {
  const old = U.filter(u => !ids.includes(u.id));
  U.forEach((u, i) => {
    if (!ids.includes(u.id) || st.done[u.id]) return;
    const laterStarted = U.slice(i + 1).some(x => !ids.includes(x.id) && (st.done[x.id] || 0) > 0);
    const levelDone = old.filter(x => x.lv === u.lv).every(x => (st.done[x.id] || 0) >= STEPS);
    if (laterStarted || levelDone) {
      st.done[u.id] = STEPS;
      const now = Date.now(); u.words.forEach(w => { if (!st.srs[w[0]]) st.srs[w[0]] = [2, now + GAP[2] * DAY]; });
    }
  });
}
function migrate2(st) {
  Object.keys(st.done || {}).forEach(id => { if (st.done[id] >= 4) st.done[id] = STEPS; });
  const V1 = ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11', 'u12', 'u13', 'u14'];
  const old = U.filter(u => V1.includes(u.id));
  U.forEach((u, i) => {
    if (!NEW_IDS.includes(u.id) || st.done[u.id]) return;
    const laterStarted = U.slice(i + 1).some(x => V1.includes(x.id) && (st.done[x.id] || 0) > 0);
    const levelDone = old.filter(x => x.lv === u.lv).every(x => (st.done[x.id] || 0) >= STEPS);
    if (laterStarted || levelDone) {
      st.done[u.id] = STEPS;
      const now = Date.now(); u.words.forEach(w => { if (!st.srs[w[0]]) st.srs[w[0]] = [2, now + GAP[2] * DAY]; });
    }
  });
  if (st.placedOnce) st.onboarded = !!st.name;
  st.news = 0;
}
S = migrate(S);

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
function cloudLoad(then) {
  if (!tg || !tg.CloudStorage) return then && then();
  let doneCb = false; const fin = () => { if (!doneCb) { doneCb = true; then && then(); } };
  setTimeout(fin, 2500);
  try {
    tg.CloudStorage.getItem('st_n', (err, n) => {
      n = parseInt(n, 10); if (err || !n) return fin();
      const keys = Array.from({ length: n }, (_, i) => 'st_' + i);
      tg.CloudStorage.getItems(keys, (e2, vals) => {
        if (!e2 && vals) {
          try { const c = JSON.parse(keys.map(k => vals[k] || '').join('')); if ((c.ts || 0) > (S.ts || 0)) { S = migrate(Object.assign(fresh(), c)); renderAll(); } } catch (e) {}
        }
        fin();
      });
    });
  } catch (e) { fin(); }
}

/* ═════════════ Дауыс ═════════════ */
let voices = [];
const loadVoices = () => { try { voices = speechSynthesis.getVoices(); } catch (e) {} };
try { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; } catch (e) {}
const hasTTS = () => 'speechSynthesis' in window;
const kkVoice = () => voices.find(v => /^kk/i.test(v.lang));
const enVoices = () => { const us = voices.filter(v => v.lang === 'en-US'); return us.length ? us.concat(voices.filter(v => /^en/i.test(v.lang) && v.lang !== 'en-US')) : voices.filter(v => /^en/i.test(v.lang)); };
function speak(text, opt = {}) {
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = opt.kk ? 'kk-KZ' : 'en-US'; u.rate = opt.slow ? 0.6 : 0.9;
    let v;
    if (opt.kk) v = kkVoice();
    else { const ev = enVoices(); v = opt.who === 1 && ev.length > 1 ? ev[1] : ev[0]; if (opt.who === 1 && ev.length < 2) u.pitch = 1.25; if (opt.who === 0 && ev.length < 2) u.pitch = 0.9; }
    if (v) u.voice = v;
    if (opt.end) u.onend = opt.end;
    if (!opt.queue) speechSynthesis.cancel();
    speechSynthesis.speak(u);
  } catch (e) { if (opt.end) setTimeout(opt.end, 1200); }
}

/* ═════════════ Микрофон (сөйлеуді тану) ═════════════ */
const SRC = window.SpeechRecognition || window.webkitSpeechRecognition;
let micOff = !SRC;
function recognize(cb) {
  let r, got = false; const done = (e, a) => { if (!got) { got = true; cb(e, a); } };
  try { r = new SRC(); } catch (e) { done('init'); return null; }
  r.lang = 'en-US'; r.interimResults = false; r.maxAlternatives = 4; r.continuous = false;
  r.onresult = e => { try { done(null, Array.from(e.results[0]).map(a => a.transcript)); } catch (x) { done('res'); } };
  r.onerror = e => done(e.error || 'err');
  r.onend = () => done('no-speech');
  try { r.start(); } catch (e) { done('start'); }
  return r;
}
function sayScore(target, alts) {
  const t = expand(target).split(' ');
  let best = { score: 0, heard: alts[0] || '', hit: new Set() };
  alts.forEach(a => {
    const h = new Set(expand(a).split(' '));
    const hit = new Set(t.filter(w => h.has(w)));
    const sc = t.filter(w => h.has(w)).length / t.length;
    if (sc > best.score) best = { score: sc, heard: a, hit };
  });
  best.words = t;
  return best;
}

/* ═════════════ Прогресс, XP, серия ═════════════ */
function checkStreak() {
  const wk = weekKey();
  if (S.freezeWeek !== wk) { S.freeze = Math.max(S.freeze, 1); S.freezeWeek = wk; }
  const t = dayKey(), y = addDays(-1), y2 = addDays(-2);
  if (!S.last || S.last === t || S.last === y) return;
  if (S.last === y2 && S.freeze > 0) { S.freeze--; S.last = y; setTimeout(() => toast('❄️ Серия сақталды: мұздату қолданылды'), 900); return; }
  S.streak = 0;
}
function addXP(n) {
  const t = dayKey();
  S.xp += n; S.daily[t] = (S.daily[t] || 0) + n;
  qAdd('xp', n);
  if (S.last !== t) { S.streak = S.last === addDays(-1) ? S.streak + 1 : 1; S.last = t; }
  S.best = Math.max(S.best, S.streak);
  const keys = Object.keys(S.daily).sort(); while (keys.length > 35) delete S.daily[keys.shift()];
}
/* ═════════════ Күнделікті тапсырмалар ═════════════ */
const QUESTS = [
  ['xp', '⚡', n => n + ' XP жина', [20, 30, 40]],
  ['l', '📘', n => n + ' қадам өт', [1, 2, 3]],
  ['combo', '🔥', n => 'Қатарынан ' + n + ' дұрыс жауап', [5, 8, 10]],
  ['rw', '🔁', n => n + ' сөз қайтала', [5, 10]],
  ['say', '🎤', n => n + ' сөйлемді дауыстап айт', [3, 5]],
  ['pk', '📦', n => 'Сөз пакетінен ' + n + ' сабақ', [1]],
  ['perf', '💯', () => 'Қатесіз сабақ өт', [1]],
  ['c', '🧑‍🏫', n => 'Ұстазға ' + n + ' хабарлама жаз', [3]],
  ['call', '📞', () => 'Барысқа қоңырау шал', [1]]
];
function todayQuests() {
  const d = dayKey();
  if (!S.q || S.q.day !== d) {
    let seed = d.split('-').reduce((a, x) => a * 31 + +x, 7);
    const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const pool = QUESTS.slice(1).filter(q => API || (q[0] !== 'c' && q[0] !== 'call'));
    const picks = [QUESTS[0]];
    while (picks.length < 3) { const q = pool[Math.floor(rnd() * pool.length)]; if (!picks.includes(q)) picks.push(q); }
    S.q = { day: d, list: picks.map(q => ({ k: q[0], n: q[3][Math.floor(rnd() * q[3].length)], v: 0, done: false })), chest: false };
  }
  return S.q;
}
let qBusy = false;
function qAdd(k, n = 1, max) {
  if (qBusy) return;
  const Q = todayQuests();
  Q.list.forEach(it => {
    if (it.k !== k || it.done) return;
    it.v = max ? Math.max(it.v, n) : it.v + n;
    if (it.v >= it.n) {
      it.done = true; it.v = it.n; qBusy = true; addXP(10); qBusy = false;
      const q = QUESTS.find(x => x[0] === k);
      setTimeout(() => { toast('🎯 Тапсырма орындалды: ' + q[2](it.n) + ' · +10 XP'); sfx('coin'); }, 1600);
    }
  });
}
function openChest() {
  const Q = todayQuests(); if (Q.chest || !Q.list.every(x => x.done)) return;
  Q.chest = true; qBusy = true; addXP(20); qBusy = false; save(); sfx('win'); confetti(); toast('🎁 Сандық ашылды: +20 XP!'); renderAll();
}

/* ═════════════ Тілмаш балы (1–160) ═════════════ */
function score() {
  const steps = U.reduce((a, u) => a + uDone(u.id), 0) / (U.length * STEPS);
  const words = Math.min(1, learned().length / allWords().length);
  const ex = Object.keys(S.exam).length / LEVELS.length;
  return Math.max(1, Math.round(1 + 159 * (steps * 0.72 + words * 0.2 + ex * 0.08)));
}
const scoreLv = sc => sc < 25 ? 'A0' : sc < 55 ? 'A1' : sc < 95 ? 'A2' : sc < 140 ? 'B1' : 'B1+';

function logDay(k) {
  const t = dayKey(); S.log[t] = S.log[t] || {}; S.log[t][k] = (S.log[t][k] || 0) + 1;
  const keys = Object.keys(S.log).sort(); while (keys.length > 10) delete S.log[keys.shift()];
}
const today = () => S.log[dayKey()] || {};
const uDone = id => Math.min(STEPS, S.done[id] || 0);
function unitState(i) {
  if (uDone(U[i].id) >= STEPS) return 'done';
  if (i === 0 || uDone(U[i - 1].id) >= STEPS) return 'open';
  return 'locked';
}
function curUnit() { return U.findIndex((u, k) => unitState(k) !== 'done'); }
function level() {
  const i = curUnit();
  const cur = i < 0 ? 'B1' : U[i].lv;
  return ORDER.indexOf(S.placeLv) > ORDER.indexOf(cur) ? S.placeLv : cur;
}
const lvUnits = lv => U.filter(u => u.lv === lv);
const lvDone = lv => lvUnits(lv).every(u => uDone(u.id) >= STEPS);
const lvPct = lv => { const us = lvUnits(lv); return Math.round(us.reduce((a, u) => a + uDone(u.id), 0) / (us.length * STEPS) * 100); };
function learnWords(u, box = 0) {
  const now = Date.now();
  u.words.forEach(w => { if (!S.srs[w[0]]) S.srs[w[0]] = [box, now + GAP[box] * DAY]; });
}
function srsGrade(en, ok) {
  const r = S.srs[en]; if (!r) return;
  r[0] = ok ? Math.min(r[0] + 1, GAP.length - 1) : Math.max(0, r[0] - 2);
  r[1] = Date.now() + GAP[r[0]] * DAY;
}
const UNIT_W = new Set(U.flatMap(u => u.words.map(w => w[0].toLowerCase())));
const PK = (() => { const seen = new Set(UNIT_W); return (window.PACKS || []).map(p => ({ id: p.id, lv: p.lv, t: p.t, i: p.i,
  words: p.w.split(';').map(x => x.split('|')).filter(([en, kk]) => { const k = (en || '').toLowerCase(); if (!kk || seen.has(k)) return false; seen.add(k); return true; }).map(([en, kk]) => ({ en, kk, e: '', u: p.id })) })); })();
const UNIT_WORDS = U.flatMap(u => u.words.map(w => ({ en: w[0], kk: w[1], e: w[2], u: u.id })));
const ALL_WORDS = UNIT_WORDS.concat(PK.flatMap(p => p.words));
const allWords = () => ALL_WORDS;
const WMAP = Object.fromEntries(allWords().map(w => [w.en, w]));
const learned = () => Object.keys(S.srs).filter(k => WMAP[k]);
const dueWords = () => { const n = Date.now(); return learned().filter(k => S.srs[k][1] <= n); };
function addMistake(m) {
  if (!m) return;
  const id = m.k + ':' + m.en;
  if (!S.mistakes.some(x => x.k + ':' + x.en === id)) S.mistakes.unshift(m);
  S.mistakes = S.mistakes.slice(0, 40);
}
function dropMistake(m) { if (m) S.mistakes = S.mistakes.filter(x => !(x.k === m.k && x.en === m.en)); }

/* Оқу жоспары: деңгей қашан бітеді */
const stepsPerDay = () => Math.max(1, S.goal / 12);
function lvLeft(lv) { return lvUnits(lv).reduce((a, u) => a + STEPS - uDone(u.id), 0); }
function finishDate(lv) { const left = lvLeft(lv); if (!left) return null; const d = new Date(); d.setDate(d.getDate() + Math.ceil(left / stepsPerDay())); return d; }
const lvWeeks = lv => { const w = lvUnits(lv).length * STEPS / stepsPerDay() / 7; return Math.max(1, Math.round(w)); };

const BADGES = [
  ['first', '🎯', 'Алғашқы сабақ', () => S.lessons >= 1],
  ['s3', '🔥', '3 күн қатарынан', () => S.best >= 3],
  ['s7', '🌟', '7 күн қатарынан', () => S.best >= 7],
  ['s30', '🏅', '30 күн қатарынан', () => S.best >= 30],
  ['w50', '📚', '50 сөз', () => learned().length >= 50],
  ['w150', '🧠', '150 сөз', () => learned().length >= 150],
  ['w500', '📦', '500 сөз', () => learned().length >= 500],
  ['w1000', '🏛️', '1000 сөз', () => learned().length >= 1000],
  ['perf', '💯', 'Қатесіз сабақ', () => S.perfect >= 1],
  ['speak', '🎤', 'Алғаш сөйледің', () => S.sk.speak >= 1],
  ['dlg', '💬', '10 диалог', () => S.sk.read >= 10],
  ['game', '⚡', 'Ойында 15+', () => S.game >= 15],
  ['A0', '🥉', 'A0 аяқталды', () => lvDone('A0')],
  ['A1', '🥈', 'A1 аяқталды', () => lvDone('A1')],
  ['A2', '🥇', 'A2 аяқталды', () => lvDone('A2')],
  ['B1', '👑', 'B1 аяқталды', () => lvDone('B1')],
  ['cert', '📜', 'Алғашқы сертификат', () => Object.keys(S.exam).length >= 1],
  ['chat', '🧑‍🏫', 'Ұстазбен сөйлесу', () => S.chats >= 1],
  ['st5', '📖', '5 әңгіме', () => Object.keys(S.stories || {}).length >= 5],
  ['st20', '🎧', 'Барлық әңгіме', () => STORIES.length > 0 && Object.keys(S.stories || {}).length >= STORIES.length],
  ['xp500', '✨', '500 XP', () => S.xp >= 500],
  ['xp2000', '💎', '2000 XP', () => S.xp >= 2000],
  ['fix', '🛠️', 'Қателерді жөндеу', () => (S.badges.fix || false)]
];
function checkBadges(silent) {
  BADGES.forEach(([id, e, n, f]) => { if (!S.badges[id] && f()) { S.badges[id] = true; if (!silent) setTimeout(() => toast(e + ' Жаңа белгі: ' + n), 1300); } });
}

/* ═════════════ Мотивация ═════════════ */
const nm = () => S.name || (tgUser && tgUser.first_name) || '';
const withName = (s, n = nm()) => n ? s.replace('{n}', n) : s.replace(', {n}', '').replace('{n}, ', '').replace(' {n}', '').replace('{n}', '');
function hello() {
  const h = new Date().getHours();
  const g = h < 5 ? 'Әлі ұйықтамадың ба' : h < 11 ? 'Қайырлы таң' : h < 17 ? 'Қайырлы күн' : 'Қайырлы кеш';
  return withName(g + ', {n}!');
}
const WHY = [['travel', '✈️', 'Саяхат', 'Әр сабақ — болашақ саяхатыңа бір қадам ✈️'], ['work', '💼', 'Жұмыс', 'Ағылшын тілі — мансабыңа жаңа есік ашады 💼'], ['study', '🎓', 'Оқу', 'Бүгінгі сабақ — ертеңгі оқуыңның негізі 🎓'],
  ['kids', '👨‍👩‍👧', 'Балаларыма көмек', 'Балаларың сенен үлгі алады. Бүгін де олар үшін оқы 👨‍👩‍👧'], ['talk', '🌍', 'Шетелдіктермен сөйлесу', 'Әр жаңа сөз — шетелдік доспен әңгімеге бір қадам 🌍'], ['self', '💪', 'Өзімді дамыту', 'Өзіңе салған ең жақсы инвестиция — білім 💪']];
function motive() {
  const t = S.daily[dayKey()] || 0, gap = S.lastOpen && S.lastOpen < addDays(-1);
  if (gap) return withName('Қайта келгеніңе қуаныштымын, {n}! Үзіліс бола береді — бастысы, қайта оралдың 💛');
  if (t >= S.goal) return withName('Бүгінгі мақсат орындалды! Мақтанамын, {n} 🎉');
  if (S.streak >= 3) return 'Серияң — ' + S.streak + ' күн 🔥 Бүгін де үзбейік!';
  const w = WHY.find(x => x[0] === S.why);
  if (w && new Date().getDate() % 2) return w[3];
  if (!S.lessons) return 'Бірінші сабақтан бастайық — бар болғаны 5 минут!';
  return 'Бүгін 10 минут бөлсең жетеді. Аз-аздан алысқа жетесің 🐆';
}
const quoteOfDay = () => { const d = new Date(); return QUOTES[(d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate()) % QUOTES.length]; };
const praise = () => withName(pick(['Жарайсың, {n}!', 'Керемет!', 'Тамаша, {n}!', 'Дұрыс!', 'Өте жақсы!', 'Міне, осылай!']));

/* ═════════════ Сервермен байланыс (мекенжай config.js-те) ═════════════ */
function post(path, body) {
  if (!tg || !API) return Promise.resolve(null);
  try { return fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({ initData: tg.initData }, body)), keepalive: true }).catch(() => null); } catch (e) { return Promise.resolve(null); }
}
function report() {
  try {
    const i = curUnit();
    const wkS = weekKey(), wx = Object.keys(S.daily).filter(k => k >= wkS).reduce((a, k) => a + S.daily[k], 0);
    post('/progress', { p: { wx, wk: wkS, lg: S.lg !== false, nm: S.name, lv: level(), xp: S.xp, st: S.streak, ls: S.lessons, w: learned().length, u: U.filter(u => uDone(u.id) >= STEPS).length, cur: i < 0 ? 'Курс бітті' : U[i].title } });
  } catch (e) {}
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
  ['path', 'words', 'stories', 'teacher', 'me'].forEach(t => $('#tab-' + t).hidden = t !== TAB);
  ({ path: renderPath, words: renderWords, stories: renderStories, teacher: renderTeacher, me: renderMe })[TAB]();
}

/* ═════════════ Басты бет және жол ═════════════ */
const STEP_INFO = [
  ['🎬', 'Видеосабақ', 'Ереже және 8 жаңа сөз, дауыспен'],
  ['✏️', 'Сөздер', 'Аудару, тыңдау, жұбын табу'],
  ['🧩', 'Сөйлемдер', 'Сөйлем құрау, бос орын, жазу'],
  ['💬', 'Диалог', 'Шынайы әңгімені тыңдап, түсіну'],
  ['🎤', 'Сөйлеу', 'Дауыстап айту және сөйлем жазу'],
  ['🏆', 'Бөлім тесті', '80% дұрыс жауап — келесі бөлім ашылады']
];
function ringStyle(i) { const p = Math.round(uDone(U[i].id) / STEPS * 100); return '--p:' + p + '%'; }
function renderPath() {
  const t = S.daily[dayKey()] || 0, pct = Math.min(100, Math.round(t / S.goal * 100));
  const ci = curUnit(), q = quoteOfDay(), lg = today(), due = dueWords().length;
  let h = '<div class="hero">' + orn('h1') + '<div class="heroTxt"><small>' + esc(fmtDate(new Date())) + '</small><h2>' + esc(hello()) + '</h2><p>' + esc(motive()) + '</p></div>' + mascot('mascot heroM') + '</div>';

  if (ci >= 0) {
    const u = U[ci], k = uDone(u.id), si = STEP_INFO[k];
    h += '<button class="cont" id="contBtn"><span class="contIc" style="' + ringStyle(ci) + '"><b>' + u.icon + '</b></span><span class="grow"><small>' + u.lv + ' · ' + (ci + 1) + '-бөлім · ' + esc(u.title) + '</small><b>' + si[0] + ' ' + si[1] + '</b><span class="dots">' + Array.from({ length: STEPS }, (_, j) => '<i class="' + (j < k ? 'f' : j === k ? 'c' : '') + '"></i>').join('') + '</span></span><span class="go">▶</span></button>';
  } else {
    h += '<div class="card center"><h3>Курс аяқталды! 🏆</h3><p class="muted small" style="margin:0">Сөздерді қайталап, Ұстазбен сөйлесуді жалғастыр. Жаңа деңгейлер жақында қосылады.</p></div>';
  }

  const Q = todayQuests(), allQ = Q.list.every(x => x.done);
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; });
  h += '<div class="card plan"><div class="row" style="align-items:flex-start"><div class="ring" style="--p:' + pct + '%"><b>' + t + '</b><small>/' + S.goal + ' XP</small></div><div class="grow"><h3>🎯 Бүгінгі тапсырмалар</h3>' +
    Q.list.map(it => { const q = QUESTS.find(x => x[0] === it.k); return '<button class="qst ' + (it.done ? 'ok' : '') + '" data-q="' + it.k + '"><span class="ck">' + (it.done ? '✓' : q[1]) + '</span><span class="grow"><span class="qt">' + esc(q[2](it.n)) + '</span><span class="qb"><i style="width:' + Math.round(it.v / it.n * 100) + '%"></i></span></span><small>' + it.v + '/' + it.n + '</small></button>'; }).join('') +
    '<button class="chest ' + (Q.chest ? 'open' : allQ ? 'ready' : '') + '" id="chest"' + (Q.chest || !allQ ? ' disabled' : '') + '>' + (Q.chest ? '🎉 Бүгінгі сандық ашылды' : allQ ? '🎁 Сандықты аш: +20 XP' : '🎁 Үш тапсырма — бір сандық') + '</button></div></div>' +
    '<div class="wk">' + week.map((d, i) => { const v = S.daily[dayKey(d)] || 0; return '<div class="' + (v ? 'on' : '') + (i === 6 ? ' td' : '') + '"><i>' + (v ? '🔥' : '') + '</i>' + WD[d.getDay()] + '</div>'; }).join('') + '</div></div>';

  if (q) h += '<div class="card quote">' + orn() + '<small>Күн дәйексөзі</small><b>' + esc(q[0]) + '</b><span>' + esc(q[1]) + '</span><button class="say" data-say="' + esc(q[0]) + '" aria-label="Тыңдау">🔊</button></div>';
  if (S.mistakes.length) h += '<button class="step" id="fixBtn"><span class="ic">🛠️</span><span class="grow"><b>Қателерді жөндеу</b><small>' + S.mistakes.length + ' қате сені күтіп тұр. Қателік — ең жақсы ұстаз!</small></span><span>›</span></button>';

  LEVELS.forEach(L => {
    const units = U.map((u, i) => [u, i]).filter(([u]) => u.lv === L.id);
    const p = lvPct(L.id), mine = level() === L.id, fd = finishDate(L.id);
    h += '<div class="lvHead lv-' + L.id + '">' + orn() + '<span class="tag">' + L.id + '</span><div class="grow"><b>' + esc(L.name) + '</b><p>' + esc(L.desc) + '</p><div class="lvProg"><i style="width:' + p + '%"></i></div><p class="lvMeta">' + p + '% · ' + units.length + ' бөлім · ' + (p >= 100 ? 'аяқталды ✓' : mine && fd ? 'шамамен ' + fmtDate(fd) + ' бітесің' : '≈ ' + lvWeeks(L.id) + ' апта') + '</p></div>' + (mine ? '<span class="you">Сенің деңгейің</span>' : '') + '</div>';
    h += '<div class="path">';
    units.forEach(([u, i], k) => {
      const st = unitState(i), x = Math.round(Math.sin(k * 0.9) * 72);
      h += '<div class="nodeWrap" style="transform:translateX(' + x + 'px)"><button class="node ' + st + '" style="' + ringStyle(i) + '" data-u="' + i + '" aria-label="' + esc(u.title) + '">' + (i === ci ? '<span class="start">БАСТАУ</span>' : '') + '<span class="nIn">' + (st === 'done' ? '⭐' : st === 'locked' ? '🔒' : u.icon) + '</span></button><div class="nodeLbl">' + esc(u.title) + '</div></div>';
    });
    const ex = S.exam[L.id], open = lvDone(L.id);
    h += '<div class="nodeWrap"><button class="node exam ' + (ex ? 'done' : open ? 'open' : 'locked') + '" data-exam="' + L.id + '" aria-label="' + L.id + ' емтиханы"><span class="nIn">' + (ex ? '📜' : open ? '🏆' : '🔒') + '</span></button><div class="nodeLbl">' + L.id + ' емтиханы' + (ex ? ' · ' + ex + '%' : '') + '</div></div>';
    h += '</div>';
  });
  $('#tab-path').innerHTML = h;

  const cb = $('#contBtn'); if (cb) cb.onclick = () => { tap(); runStep(ci, uDone(U[ci].id)); };
  $$('#tab-path [data-q]').forEach(b => b.onclick = () => {
    const k = b.dataset.q;
    if (k === 'rw') { if (due) startLesson(reviewLesson(), { kind: 'review' }); else { TAB = 'words'; renderAll(); } }
    else if (k === 'c' || k === 'call') { TAB = 'teacher'; if (k === 'call') T.mode = 'call'; renderAll(); window.scrollTo(0, 0); }
    else if (k === 'pk') { TAB = 'words'; WSEG = 'packs'; renderAll(); window.scrollTo(0, 0); }
    else if (ci >= 0) runStep(ci, uDone(U[ci].id));
  });
  const chB = $('#chest'); if (chB) chB.onclick = openChest;
  $$('#tab-path .node[data-u]').forEach(b => b.onclick = () => {
    const i = +b.dataset.u;
    if (unitState(i) === 'locked') { toast('🔒 Алдымен алдыңғы бөлімді аяқта'); haptic('warning'); return; }
    tap(); openUnit(i);
  });
  $$('#tab-path .node[data-exam]').forEach(b => b.onclick = () => {
    const lv = b.dataset.exam;
    if (!lvDone(lv)) { toast('🔒 Емтихан ' + lv + ' деңгейінің барлық бөлімі біткенде ашылады'); haptic('warning'); return; }
    openExam(lv);
  });
  const fb = $('#fixBtn'); if (fb) fb.onclick = () => startLesson(mistakeLesson(), { kind: 'fix' });
  bindSay($('#tab-path'));
}
function bindSay(root) { root.querySelectorAll('[data-say]').forEach(b => b.onclick = e => { e.stopPropagation(); speak(b.dataset.say); }); }

/* ═════════════ Бөлім парағы ═════════════ */
function openSheet(html) { $('#sheet').innerHTML = html; $('#sheet').hidden = false; $('#sheetBg').hidden = false; }
function closeSheet() { $('#sheet').hidden = true; $('#sheetBg').hidden = true; }
$('#sheetBg').onclick = closeSheet;
function grammarHtml(u) {
  return '<div class="gram">' + u.grammar.text.map(t => '<p>' + esc(t) + '</p>').join('') + u.grammar.ex.map(([en, kk]) => '<div class="gEx"><button class="say sm" data-say="' + esc(en) + '" aria-label="Тыңдау">🔊</button><div><b>' + esc(en) + '</b><br><span class="muted">' + esc(kk) + '</span></div></div>').join('') + '</div>';
}
function openUnit(i) {
  const u = U[i], d = uDone(u.id);
  let h = '<div class="row" style="margin-bottom:10px"><span class="emo">' + u.icon + '</span><div class="grow"><small class="muted">' + u.lv + ' · ' + (i + 1) + '-бөлім · ' + d + '/' + STEPS + '</small><h2 style="margin:0">' + esc(u.title) + '</h2></div><button class="x" id="shX" aria-label="Жабу">✕</button></div>';
  if (u.img) h += '<img class="uImg" src="' + u.img + '.webp" alt="">';
  h += '<div class="canDo">🎯 Бұл бөлімнен кейін: <b>' + esc(u.can) + '</b></div>';
  STEP_INFO.forEach(([ic, t, s], k) => {
    const st = d > k ? 'done' : '';
    h += '<button class="step ' + st + '" data-k="' + k + '"' + (d < k ? ' disabled' : '') + '><span class="ic">' + (d > k ? '✓' : d < k ? '🔒' : ic) + '</span><span class="grow"><b>' + t + '</b><small>' + s + '</small></span><span>' + (d === k ? '▶' : '›') + '</span></button>';
  });
  h += '<details class="card"><summary><b>📖 Ереже: ' + esc(u.grammar.title) + '</b></summary>' + grammarHtml(u) + '</details>';
  openSheet(h);
  $('#shX').onclick = closeSheet;
  bindSay($('#sheet'));
  $$('#sheet .step').forEach(b => b.onclick = () => { closeSheet(); runStep(i, +b.dataset.k); });
}
function runStep(i, k) {
  const u = U[i]; k = Math.min(k, STEPS - 1);
  if (k === 0) return playVideo(i);
  if (k === 3) return playDialogue(i);
  const kinds = { 1: 'practice', 2: 'practice', 4: 'speak', 5: 'test' };
  const list = k === 1 ? practice1(u) : k === 2 ? practice2(u) : k === 4 ? speakLesson(u) : unitTest(u);
  startLesson(list, { kind: kinds[k], unit: i, step: k });
}

/* ═════════════ Толық экран ═════════════ */
let ovClose = null;
function openOv(html, onClose) {
  const f = ovClose; ovClose = null; if (f) f();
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
  s.push({ k: u.lv + ' · Видеосабақ', emo: u.img ? '' : u.icon, img: u.img, t: u.title, s: u.grammar.title, cap: 'Бүгін үйренетініміз: ' + u.grammar.title, dur: 4200 });
  u.grammar.text.forEach((line, i) => s.push({ k: 'Ереже ' + (i + 1), mascot: true, s: line, cap: line, kk: line, dur: 3200 + line.length * 55 }));
  u.grammar.ex.forEach(([en, kk]) => s.push({ k: 'Мысал', t: en, s: kk, en, cap: kk, dur: 5200 }));
  u.words.forEach(([en, kk, e]) => s.push({ k: 'Жаңа сөз', emo: e, t: en, s: kk, en, cap: en + ' — ' + kk, dur: 3900 }));
  u.sentences.slice(0, 3).forEach(([en, kk]) => s.push({ k: 'Сөйлем', t: en, s: kk, en, cap: kk, dur: 5200 }));
  s.push({ k: withName('Жарайсың, {n}!'), mascot: true, pose: 'party', t: 'Сабақ аяқталды', s: 'Енді жаттығуға көшейік — үйренгеніңді бекітеміз.', cap: '', dur: 3000, end: true });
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
    $('#vid').innerHTML = orn('o1') + orn('o2') + '<div class="scene"><span class="k in1">' + esc(s.k) + '</span>' +
      (s.emo ? '<span class="emo pop">' + esc(s.emo) + '</span>' : '') + (s.mascot ? mascot('mascot pop', s.pose || 'read') : '') + (s.img ? '<img class="uImg pop" src="' + s.img + '.webp" alt="">' : '') +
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
    if (uDone(u.id) < 1) { S.done[u.id] = 1; addXP(5); logDay('l'); report(); }
    learnWords(u); save(); checkBadges(); closeOv();
    runStep(ui, 1);
  };
  show();
}

/* ═════════════ Диалог ═════════════ */
function playDialogue(ui) {
  const u = U[ui], D = u.dlg; let playing = false, idx = -1, showKk = u.lv === 'A0';
  const who = k => D.who[k];
  openOv('<div class="ovTop"><button class="x" id="dX" aria-label="Жабу">✕</button><div class="grow"><small class="muted">' + u.lv + ' · Диалог</small><br><b>' + esc(D.title) + '</b></div><button class="chip" id="dKk" aria-pressed="' + showKk + '">Аударма</button></div>' +
    '<div class="ovBody"><div class="dlg" id="dlg">' + D.lines.map(([w, en, kk], i) => '<div class="dl ' + (w ? 'r' : 'l') + '" data-i="' + i + '"><span class="av">' + who(w)[1] + '</span><div class="db"><small>' + esc(who(w)[0]) + '</small><b>' + esc(en) + '</b><span class="kk">' + esc(kk) + '</span></div></div>').join('') + '</div>' +
    '<p class="muted small center" style="margin:14px 0 0">Сөйлемді бассаң, қайта естисің. Дауыстап бірге қайтала 🗣️</p></div>' +
    '<div class="ovFoot"><div class="row"><button class="btn b-ghost" id="dPlay" style="flex:none">▶ Тыңдау</button><button class="btn b-sky grow" id="dGo">Сұрақтарға өту</button></div></div>', () => { playing = false; });
  const box = $('#dlg'); box.classList.toggle('noKk', !showKk);
  const mark = i => $$('#dlg .dl').forEach((x, k) => x.classList.toggle('on', k === i));
  function playFrom(i) {
    if (!playing || i >= D.lines.length) { playing = false; mark(-1); const p = $('#dPlay'); if (p) p.textContent = '▶ Тыңдау'; return; }
    idx = i; mark(i); const el = $$('#dlg .dl')[i]; if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    speak(D.lines[i][1], { who: D.lines[i][0], end: () => setTimeout(() => playFrom(i + 1), 350) });
  }
  $('#dPlay').onclick = () => { playing = !playing; $('#dPlay').textContent = playing ? '⏸ Тоқтату' : '▶ Тыңдау'; if (playing) playFrom(idx < 0 || idx >= D.lines.length - 1 ? 0 : idx); else try { speechSynthesis.cancel(); } catch (e) {} };
  $$('#dlg .dl').forEach(el => el.onclick = () => { playing = false; $('#dPlay').textContent = '▶ Тыңдау'; const i = +el.dataset.i; mark(i); speak(D.lines[i][1], { who: D.lines[i][0] }); });
  $('#dKk').onclick = () => { showKk = !showKk; $('#dKk').setAttribute('aria-pressed', showKk); box.classList.toggle('noKk', !showKk); };
  $('#dX').onclick = closeOv;
  $('#dGo').onclick = () => { playing = false; startLesson(dialogueQuiz(u), { kind: 'dialog', unit: ui, step: 3 }); };
  setTimeout(() => { if (hasTTS()) { playing = true; $('#dPlay').textContent = '⏸ Тоқтату'; playFrom(0); } }, 500);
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
  },
  quiz(q) { return { t: 'quiz', q: q[0], ans: q[1], opts: shuffle(q.slice(1)) }; },
  dlisten(line, lines, who) { const kk = line[2]; const wrong = shuffle(lines.filter(l => l !== line).map(l => l[2])).slice(0, 2); return { t: hasTTS() ? 'dlisten' : 'dread', en: line[1], kk, who, opts: shuffle([kk, ...wrong]) }; },
  say(s) { return { t: 'say', s, m: { k: 's', en: s[0] } }; },
  write(s) { return { t: 'write', s, m: { k: 's', en: s[0] } }; }
};
const W = u => u.words.map(w => WMAP[w[0]]);
const shortLines = u => u.dlg.lines.filter(l => toks(l[1]).length <= 9 && toks(l[1]).length >= 3);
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
function dialogueQuiz(u) {
  const D = u.dlg, sl = shuffle(shortLines(u)), sp = D.lines.map(l => [l[1], l[2]]);
  const items = [mk.quiz(D.q[0]), mk.dlisten(sl[0] || D.lines[0], D.lines, (sl[0] || D.lines[0])[0])];
  if (sl[1]) items.push(mk.tiles([sl[1][1], sl[1][2]], sp));
  items.push(mk.quiz(D.q[1]));
  if (sl[2]) items.push(mk.dlisten(sl[2], D.lines, sl[2][0]));
  if (sl[3]) items.push(mk.tiles([sl[3][1], sl[3][2]], sp));
  return items;
}
function speakLesson(u) {
  const ss = shuffle(u.sentences), sl = shuffle(shortLines(u));
  const items = [mk.say(ss[0]), mk.say(ss[1]), mk.write(ss[2])];
  if (sl[0]) items.push(mk.say([sl[0][1], sl[0][2]]));
  items.push(mk.write(ss[3]), mk.say(ss[4]));
  return items;
}
function unitTest(u) {
  const ws = shuffle(W(u)), p = poolUpTo(u), sp = sentPool(u), ss = shuffle(u.sentences);
  return [mk.pick(ws[0], p, 'en2kk'), mk.listen(ws[1], p), mk.tiles(ss[0], sp), mk.type(ws[2]), mk.gap(ss[1], sp), mk.pick(ws[3], p, 'kk2en'),
    mk.quiz(pick(u.dlg.q)), mk.tiles(ss[2], sp), mk.listen(ws[4], p), mk.type(ws[5]), mk.gap(ss[3], sp), mk.write(ss[4]), mk.match([ws[6], ws[7], ws[0], ws[2]])];
}
function levelExam(lv) {
  const us = shuffle(lvUnits(lv)), items = [];
  us.forEach((u, k) => {
    const ws = shuffle(W(u)), p = poolUpTo(u), sp = sentPool(u), ss = shuffle(u.sentences);
    const a = [() => mk.pick(ws[0], p, 'kk2en'), () => mk.listen(ws[1], p), () => mk.tiles(ss[0], sp), () => mk.gap(ss[1], sp), () => mk.quiz(pick(u.dlg.q)), () => mk.type(ws[2])];
    items.push(a[k % a.length](), a[(k + 3) % a.length]());
  });
  return shuffle(items).slice(0, 24);
}
function packLesson(p) {
  const fresh = p.words.filter(w => !S.srs[w.en]).slice(0, 8);
  if (!fresh.length) return [];
  const pool = p.words.length >= 4 ? p.words : allWords();
  const ws = shuffle(fresh);
  const items = fresh.map(w => ({ t: 'card', w }));
  if (ws.length >= 4) items.push(mk.match(ws.slice(0, 4)));
  ws.forEach((w, k) => items.push(k % 4 === 0 ? mk.pick(w, pool, 'kk2en') : k % 4 === 1 ? mk.listen(w, pool) : k % 4 === 2 ? mk.pick(w, pool, 'en2kk') : mk.type(w)));
  if (ws.length >= 8) items.push(mk.match(ws.slice(4, 8)));
  return items;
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
  const L = { q: list.slice(), total: list.length, done: 0, right: 0, wrong: 0, combo: 0, best: 0, t0: Date.now(), meta, cur: null, answered: false, armed: false, rec: null };
  const retry = meta.kind !== 'test' && meta.kind !== 'exam';
  openOv('<div class="ovTop"><button class="x" id="lX" aria-label="Шығу">✕</button><div class="prog"><i id="lP" style="width:0"></i></div></div><div class="ovBody" id="lB"></div><div class="ovFoot" id="lF"></div>', () => { try { L.rec && L.rec.abort(); } catch (e) {} });
  $('#lX').onclick = () => { if (L.armed || L.done === 0) closeOv(); else { L.armed = true; toast('Шығу үшін тағы бір рет бас (бұл сабақтың прогресі сақталмайды)'); setTimeout(() => L.armed = false, 2500); } };
  next();

  function next() {
    $('#lP').style.width = Math.round(L.done / L.total * 100) + '%';
    if (!L.q.length) return finish();
    L.cur = L.q.shift(); L.answered = false; L.answer = null; L.tries = 0;
    if (L.cur.t === 'say' && micOff && meta.skipSay) { L.done++; L.right++; return next(); }
    renderEx(L.cur);
  }
  function foot(state, title, sub, extra) {
    const F = $('#lF'); F.className = 'ovFoot ' + (state || '');
    if (!state) { F.innerHTML = '<button class="btn b-sky wide" id="chk" disabled>Тексеру</button>'; $('#chk').onclick = check; return; }
    F.innerHTML = '<img class="fbM" src="barys-' + (state === 'ok' ? 'party' : 'sad') + '.webp" alt="">' + '<p class="fbT">' + title + '</p>' + (sub ? '<p class="fbS">' + sub + '</p>' : '') + (extra || '') + '<button class="btn ' + (state === 'ok' ? 'b-ok' : 'b-bad') + ' wide" id="cont">Жалғастыру</button>';
    if (state === 'ok') { const P = $('#lP'); if (P) { P.classList.remove('glow'); void P.offsetWidth; P.classList.add('glow'); } }
    $('#cont').onclick = next; $('#cont').focus();
    const xb = $('#explain'); if (xb) xb.onclick = () => explainMistake(L.cur, L.answer);
  }
  function ready(v) { const c = $('#chk'); if (c) c.disabled = !v; }
  function hit(ok) {
    if (ok) {
      L.combo++; L.best = Math.max(L.best, L.combo); qAdd('combo', L.combo, true);
      if ([3, 5, 8, 10, 15, 20].includes(L.combo)) {
        sfx('combo');
        const c = document.createElement('div'); c.className = 'comboPop'; c.textContent = '🔥 ' + L.combo + ' қатарынан!';
        $('#ov').appendChild(c); setTimeout(() => c.remove(), 1500);
      } else sfx('ok');
    } else { L.combo = 0; sfx('bad'); const B = $('#lB'); if (B) { B.classList.remove('shake'); void B.offsetWidth; B.classList.add('shake'); } }
  }
  function renderEx(ex) {
    const B = $('#lB'); foot();
    if (ex.t === 'card') {
      B.innerHTML = '<p class="exKind">Жаңа сөз</p><div class="wcard">' + (ex.w.e ? '<span class="emo">' + esc(ex.w.e) + '</span>' : '') + '<b>' + esc(ex.w.en) + '</b><span class="kk">' + esc(ex.w.kk) + '</span><div class="row" style="justify-content:center;gap:10px"><button class="say" id="cd1" aria-label="Тыңдау">🔊</button><button class="say" id="cd2" aria-label="Баяу тыңдау">🐢</button></div></div><p class="muted small center">Дауыстап қайтала 🗣️</p>';
      $('#cd1').onclick = () => speak(ex.w.en); $('#cd2').onclick = () => speak(ex.w.en, { slow: true });
      setTimeout(() => speak(ex.w.en), 250);
      $('#lF').innerHTML = '<button class="btn b-sky wide" id="cdNext">Түсіндім →</button>';
      $('#cdNext').onclick = () => { L.done++; next(); };
      return;
    }
    if (ex.t === 'pick') {
      const q = ex.dir === 'en2kk' ? ex.w.en : ex.w.kk;
      B.innerHTML = '<p class="exKind">' + (ex.dir === 'en2kk' ? 'Бұл сөз қалай аударылады?' : 'Ағылшынша қалай болады?') + '</p>' +
        '<div class="prompt">' + mascot('mascot', 'think') + '<div class="bubble"><span class="emo" style="font-size:34px">' + esc(ex.w.e) + '</span> ' + esc(q) + (ex.dir === 'en2kk' ? ' <button class="say" data-say="' + esc(ex.w.en) + '" aria-label="Тыңдау">🔊</button>' : '') + '</div></div>' +
        '<div class="opts">' + ex.opts.map((o, i) => '<button class="opt" data-i="' + i + '">' + esc(ex.dir === 'en2kk' ? o.kk : o.en) + '</button>').join('') + '</div>';
      if (ex.dir === 'en2kk') speak(ex.w.en);
      bindOpts(B, i => ex.opts[i]);
    } else if (ex.t === 'listen') {
      B.innerHTML = '<p class="exKind">Тыңда да, естігеніңді таңда</p><div class="listen"><button id="ls1" aria-label="Тыңдау">🔊</button><button class="slow" id="ls2" aria-label="Баяу тыңдау">🐢</button></div>' +
        '<div class="opts g2">' + ex.opts.map((o, i) => '<button class="opt" data-i="' + i + '"><span class="emo">' + esc(o.e) + '</span>' + esc(o.en) + '</button>').join('') + '</div>';
      $('#ls1').onclick = () => speak(ex.w.en); $('#ls2').onclick = () => speak(ex.w.en, { slow: true });
      setTimeout(() => speak(ex.w.en), 300);
      bindOpts(B, i => ex.opts[i]);
    } else if (ex.t === 'type') {
      B.innerHTML = '<p class="exKind">Ағылшынша жаз</p><div class="prompt">' + mascot() + '<div class="bubble"><span class="emo" style="font-size:34px">' + esc(ex.w.e) + '</span> ' + esc(ex.w.kk) + '</div></div>' +
        '<form id="tf"><input class="inp" id="ti" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Ағылшынша…" aria-label="Жауап"></form>';
      const inp = $('#ti'); setTimeout(() => inp.focus(), 80);
      inp.oninput = () => { L.answer = inp.value; ready(inp.value.trim()); };
      micBtn(B, alts => { inp.value = alts[0]; L.answer = inp.value; ready(true); });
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
      micBtn(B, alts => {
        const r = sayScore(ex.s[0], alts);
        if (r.score < 0.8) { toast('Естігенім: «' + alts[0] + '». Тағы айтып көр не плиткаларды бас.'); return; }
        picked.length = 0; const used = new Set();
        toks(ex.s[0]).forEach(w => { const i = ex.bank.findIndex((b, j) => !used.has(j) && norm(b) === norm(w)); if (i >= 0) { used.add(i); picked.push(i); } });
        draw(); S.sk.speak++; qAdd('say'); check();
      });
    } else if (ex.t === 'gap') {
      const tk = toks(ex.s[0]);
      B.innerHTML = '<p class="exKind">Бос орынды толтыр</p><div class="gapS">' + tk.map((w, i) => i === ex.gi ? '<u id="gapU">&nbsp;</u>' : esc(w)).join(' ') + '</div><p class="muted" style="margin:-8px 0 18px">' + esc(ex.s[1]) + '</p>' +
        '<div class="opts g2">' + ex.opts.map((o, i) => '<button class="opt" data-i="' + i + '">' + esc(o) + '</button>').join('') + '</div>';
      bindOpts(B, i => ex.opts[i], v => { $('#gapU').textContent = v; });
    } else if (ex.t === 'quiz') {
      B.innerHTML = '<p class="exKind">' + (L.meta.kind === 'story' ? 'Әңгіме бойынша сұрақ' : 'Диалог бойынша сұрақ') + '</p><div class="prompt">' + mascot() + '<div class="bubble">' + esc(ex.q) + '</div></div>' +
        '<div class="opts">' + ex.opts.map((o, i) => '<button class="opt" data-i="' + i + '">' + esc(o) + '</button>').join('') + '</div>';
      bindOpts(B, i => ex.opts[i]);
    } else if (ex.t === 'dlisten' || ex.t === 'dread') {
      const lis = ex.t === 'dlisten';
      B.innerHTML = '<p class="exKind">' + (lis ? 'Тыңда: бұл сөйлем нені білдіреді?' : 'Бұл сөйлем нені білдіреді?') + '</p>' +
        (lis ? '<div class="listen"><button id="ls1" aria-label="Тыңдау">🔊</button><button class="slow" id="ls2" aria-label="Баяу тыңдау">🐢</button></div>' : '<div class="prompt">' + mascot('mascot', 'think') + '<div class="bubble">' + esc(ex.en) + '</div></div>') +
        '<div class="opts">' + ex.opts.map((o, i) => '<button class="opt" data-i="' + i + '">' + esc(o) + '</button>').join('') + '</div>';
      if (lis) { $('#ls1').onclick = () => speak(ex.en, { who: ex.who }); $('#ls2').onclick = () => speak(ex.en, { slow: true, who: ex.who }); setTimeout(() => speak(ex.en, { who: ex.who }), 300); }
      bindOpts(B, i => ex.opts[i]);
    } else if (ex.t === 'write') {
      B.innerHTML = '<p class="exKind">Сөйлемді ағылшынша жаз</p><div class="prompt">' + mascot() + '<div class="bubble">' + esc(ex.s[1]) + '</div></div>' +
        '<textarea class="inp" id="wi" rows="3" autocomplete="off" autocapitalize="sentences" spellcheck="false" placeholder="Толық сөйлем жаз…" aria-label="Жауап"></textarea><p class="muted small" style="margin:8px 0 0">Кеңес: бас әріп пен нүкте маңызды емес.</p>';
      const inp = $('#wi'); setTimeout(() => inp.focus(), 80);
      micBtn(B, alts => { inp.value = alts[0]; L.answer = inp.value; ready(true); });
      inp.oninput = () => { L.answer = inp.value; ready(inp.value.trim()); };
      inp.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (inp.value.trim() && !L.answered) check(); } };
    } else if (ex.t === 'say') {
      renderSay(ex);
      return;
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
          got++; haptic('success'); sfx('tap'); srsGrade(b.dataset.en, true);
          if (got === ex.ws.length) { L.answered = true; L.done++; if (miss === 0) { L.right++; hit(true); } else { L.wrong++; sfx('ok'); } foot('ok', miss ? praise() : 'Керемет! 🎉', miss ? miss + ' рет қателестің, бірақ бәрін таптың.' : ''); }
        } else {
          miss++; haptic('error'); sfx('bad'); [sel, b].forEach(x => { x.classList.add('wrong'); setTimeout(() => x.classList.remove('wrong', 'sel'), 450); });
        }
        sel = null;
      });
      $('#lF').innerHTML = '<p class="muted small" style="text-align:center;margin:8px 0">Сол жақтағы сөзді оң жақтағы аудармасымен жалға</p>';
    }
    bindSay(B);
  }

  /* Сөйлеу жаттығуы: микрофон болса тексереміз, болмаса өзің айтып, өзің белгілейсің */
  function renderSay(ex) {
    const B = $('#lB');
    B.innerHTML = '<p class="exKind">Дауыстап айт</p><div class="sayCard"><b>' + esc(ex.s[0]) + '</b><span class="muted">' + esc(ex.s[1]) + '</span><div class="row" style="justify-content:center;margin-top:10px"><button class="say" id="sy1" aria-label="Тыңдау">🔊</button><button class="say" id="sy2" aria-label="Баяу тыңдау">🐢</button></div></div>' +
      '<div id="sayZone"></div>';
    $('#sy1').onclick = () => speak(ex.s[0]); $('#sy2').onclick = () => speak(ex.s[0], { slow: true });
    setTimeout(() => speak(ex.s[0]), 300);
    drawSayZone(ex);
  }
  function drawSayZone(ex, msg) {
    const Z = $('#sayZone'); if (!Z) return;
    const F = $('#lF'); F.className = 'ovFoot';
    if (micOff) {
      Z.innerHTML = '<div class="selfSay">' + mascot('mascot sm') + '<p>Алдымен 🔊 тыңда, сосын сөйлемді <b>дауыстап</b> қайтала. Айтып болған соң төмендегі батырманы бас.</p></div>';
      F.innerHTML = '<button class="btn b-sky wide" id="said">✓ Айттым</button>';
      $('#said').onclick = () => { L.answered = true; L.done++; L.right++; S.sk.speak++; qAdd('say'); hit(true); haptic('success'); foot('ok', praise() + ' 🗣️', 'Дауыстап айту — сөйлеуді үйренудің ең тиімді жолы.'); };
      return;
    }
    Z.innerHTML = '<div class="micWrap"><button class="mic" id="mic" aria-label="Микрофон">🎤</button><p class="muted small" id="micTxt">' + (msg || 'Басып, сөйлемді айт') + '</p></div>';
    F.innerHTML = '<button class="linkBtn" id="noMic" style="display:block;margin:0 auto">Қазір сөйлей алмаймын</button>';
    $('#noMic').onclick = () => { micOff = true; meta.skipSay = true; L.done++; L.right++; toast('Жарайды, сөйлеу жаттығуын кейін жасаймыз'); next(); };
    $('#mic').onclick = () => {
      if (L.answered) return;
      try { speechSynthesis.cancel(); } catch (e) {}
      $('#mic').classList.add('rec'); $('#micTxt').textContent = 'Тыңдап тұрмын… сөйле 🎙️'; tap();
      L.rec = recognize((err, alts) => {
        L.rec = null; const m = $('#mic'); if (m) m.classList.remove('rec');
        if (err) {
          if (err === 'no-speech' || err === 'aborted') return drawSayZone(ex, 'Ештеңе естілмеді. Қайта басып, қаттырақ айт.');
          micOff = true; toast('Микрофон қолжетімсіз — өзің айтып, белгілейсің'); return drawSayZone(ex);
        }
        const r = sayScore(ex.s[0], alts); L.tries++;
        const shown = '<div class="heard">' + r.words.map(w => '<span class="' + (r.hit.has(w) ? 'hit' : 'miss') + '">' + esc(w) + '</span>').join(' ') + '</div>';
        if (r.score >= 0.7) {
          L.answered = true; L.done++; L.right++; S.sk.speak++; qAdd('say'); hit(true); haptic('success');
          foot('ok', praise() + ' 🎤', 'Айтылымың: ' + Math.round(r.score * 100) + '%', shown);
        } else if (L.tries < 3) {
          haptic('warning'); drawSayZone(ex, 'Естігенім: «' + esc(r.heard) + '». Тағы бір рет көр!');
          const Z2 = $('#sayZone'); if (Z2) Z2.insertAdjacentHTML('beforeend', shown);
        } else {
          L.answered = true; L.done++; L.right++; S.sk.speak++;
          foot('ok', 'Жақсы талпыныс! 💪', 'Микрофон кейде қате естиді. Сөйлемді тағы бірнеше рет дауыстап қайтала.', shown);
        }
      });
    };
  }

  function micBtn(B, onText) {
    if (!SRC || micOff) return;
    const b = document.createElement('button'); b.className = 'micSm'; b.type = 'button'; b.textContent = '🎤'; b.setAttribute('aria-label', 'Дауыспен жауап беру');
    B.appendChild(b);
    b.onclick = () => {
      if (L.answered) return;
      try { speechSynthesis.cancel(); } catch (e) {}
      b.classList.add('rec'); toast('Тыңдап тұрмын… ағылшынша айт 🎙️');
      L.rec = recognize((err, alts) => {
        L.rec = null; b.classList.remove('rec');
        if (err) { if (err !== 'no-speech' && err !== 'aborted') { micOff = true; b.remove(); toast('Микрофон қолжетімсіз'); } else toast('Ештеңе естілмеді'); return; }
        onText(alts);
      });
    };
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
    else if (ex.t === 'quiz' || ex.t === 'dlisten' || ex.t === 'dread') { ok = L.answer === (ex.ans || ex.kk); correct = ex.ans || ex.kk; }
    else if (ex.t === 'write') {
      const a = expand(L.answer || ''), b = expand(ex.s[0]); const d = lev(a, b);
      ok = d <= Math.max(1, Math.floor(b.length * 0.06)); correct = ex.s[0];
      if (ok && d > 0) correct = 'Кішкене қате бар: ' + ex.s[0];
    }
    L.answered = true; L.done += ok ? 1 : 0;
    const opts = $$('#lB .opt');
    if (['pick', 'listen', 'gap', 'quiz', 'dlisten', 'dread'].includes(ex.t)) opts.forEach(b => {
      const v = ex.opts[+b.dataset.i];
      const good = ex.t === 'gap' ? v === ex.ans : ex.t === 'quiz' ? v === ex.ans : ex.t === 'dlisten' || ex.t === 'dread' ? v === ex.kk : v === ex.w;
      if (good) b.classList.add('good'); else if (+b.dataset.i === L.sel && !ok) b.classList.add('wrong');
    });
    if (ex.w) srsGrade(ex.w.en, ok);
    if (ok) {
      L.right++; haptic('success'); hit(true); if (L.meta.kind === 'fix') dropMistake(ex.m);
      if (ex.t === 'listen' || ex.t === 'dlisten') S.sk.listen++;
      if (ex.t === 'write') S.sk.write++;
      const sub = ex.t === 'tiles' || ex.t === 'gap' ? esc(ex.s[0]) : ex.t === 'dlisten' ? esc(ex.en) : correct.startsWith('Кішкене') ? esc(correct) : '';
      foot('ok', praise() + ' ✨', sub);
      if (ex.t === 'tiles' || ex.t === 'gap' || ex.t === 'write') setTimeout(() => speak(ex.s[0]), 380);
    } else {
      L.wrong++; haptic('error'); hit(false); addMistake(ex.m);
      if (retry) L.q.push(ex); else L.done++;
      const canExplain = ex.t !== 'quiz' && ex.t !== 'dlisten' && ex.t !== 'dread';
      const extra = (ex.t === 'dlisten' ? '<p class="fbS">🔊 ' + esc(ex.en) + '</p>' : '') + (canExplain ? '<button class="btn b-ghost wide ai" id="explain" style="margin-bottom:10px">🧑‍🏫 Неге? Ұстаз түсіндірсін</button><div id="exOut"></div>' : '');
      foot('bad', 'Дұрыс жауап:', esc(correct), extra);
      if (ex.t === 'tiles' || ex.t === 'gap' || ex.t === 'write') speak(ex.s[0]); else if (ex.w) speak(ex.w.en); else if (ex.en) speak(ex.en, { who: ex.who });
    }
    $('#lP').style.width = Math.round(L.done / L.total * 100) + '%';
  }
  function finish() {
    const acc = Math.round(L.right / Math.max(1, L.right + L.wrong) * 100), sec = Math.round((Date.now() - L.t0) / 1000);
    const m = L.meta, test = m.kind === 'test' || m.kind === 'exam', pass = !test || acc >= 80;
    let xp = 0;
    const goalBefore = S.daily[dayKey()] || 0;
    if (pass) {
      xp = m.kind === 'exam' ? 50 : 10 + (L.wrong === 0 ? 5 : 0) + (test ? 10 : 0);
      if (m.unit !== undefined) { const id = U[m.unit].id; S.done[id] = Math.max(uDone(id), m.step + 1); learnWords(U[m.unit]); }
      if (m.kind === 'dialog') S.sk.read++;
      if (m.kind === 'pack') { const now = Date.now(); (m.words || []).forEach(en => { if (!S.srs[en]) S.srs[en] = [1, now + GAP[1] * DAY]; }); }
      if (m.kind === 'exam') S.exam[m.lv] = Math.max(S.exam[m.lv] || 0, acc);
      addXP(xp); S.lessons++; if (L.wrong === 0) S.perfect++;
      logDay(m.kind === 'review' ? 'r' : 'l');
      if (m.unit !== undefined || m.kind === 'story') qAdd('l');
      if (m.kind === 'story') S.stories[m.sid] = Math.max(S.stories[m.sid] || 0, acc);
      if (m.kind === 'review') qAdd('rw', L.right);
      if (m.kind === 'pack') qAdd('pk');
      if (L.wrong === 0 && L.right >= 3) qAdd('perf');
      if (m.kind === 'fix') S.badges.fix = S.badges.fix || (S.mistakes.length === 0);
    }
    save(); checkBadges(); if (pass) report();
    const u = m.unit !== undefined ? U[m.unit] : null;
    const unitEnd = test && pass && u && m.kind === 'test';
    const lvEnd = unitEnd && (!U[m.unit + 1] || U[m.unit + 1].lv !== u.lv);
    const title = !pass ? 'Сәл жетпеді!' : m.kind === 'exam' ? 'Емтихан тапсырылды! 📜' : lvEnd ? u.lv + ' деңгейі аяқталды! 🏅' : unitEnd ? 'Бөлім аяқталды! ⭐' : L.wrong === 0 ? 'Қатесіз! 💯' : withName('Жарайсың, {n}!');
    const sub = !pass ? 'Өту үшін 80% керек, сенде ' + acc + '%. Қателік — ең жақсы ұстаз. Тағы бір рет көрейік!'
      : m.kind === 'exam' ? 'Сертификатың дайын!' : lvEnd ? 'Енді емтихан тапсырып, сертификат алуға болады.' : unitEnd ? '🎯 Енді сен: ' + u.can.toLowerCase() + '.' : '';
    $('#lP').style.width = '100%';
    $('#lB').innerHTML = '<div class="res">' + mascot('mascot', !pass ? 'sad' : (m.kind === 'exam' || unitEnd) ? 'trophy' : 'party') + '<h2>' + esc(title) + '</h2>' + (sub ? '<p class="muted" style="margin:0">' + esc(sub) + '</p>' : '') +
      '<div class="stats"><div class="stat"><small>XP</small><b>+' + xp + '</b></div><div class="stat"><small>Дәлдік</small><b>' + acc + '%</b></div><div class="stat"><small>Уақыт</small><b>' + Math.floor(sec / 60) + ':' + pad(sec % 60) + '</b></div></div></div>';
    $('#lF').className = 'ovFoot';
    const nextK = u && pass && m.step !== undefined && m.step + 1 < STEPS ? m.step + 1 : -1;
    const nextU = unitEnd && !lvEnd && U[m.unit + 1] ? m.unit + 1 : -1;
    let fh = '';
    if (!pass) fh = '<div class="row"><button class="btn b-ghost grow" id="fin">Кейін</button><button class="btn b-sky grow" id="again">Қайта тапсыру</button></div>';
    else if (m.kind === 'exam') fh = '<button class="btn b-gold wide" id="cert">📜 Сертификатты көру</button>';
    else if (lvEnd) fh = '<div class="row"><button class="btn b-ghost grow" id="fin">Кейін</button><button class="btn b-gold grow" id="toExam">🏆 Емтиханға</button></div>';
    else if (nextK >= 0) fh = '<div class="row"><button class="btn b-ghost grow" id="fin">Кейін</button><button class="btn b-sky grow" id="nxt">' + STEP_INFO[nextK][0] + ' ' + STEP_INFO[nextK][1] + ' ▶</button></div>';
    else if (nextU >= 0) fh = '<div class="row"><button class="btn b-ghost grow" id="fin">Кейін</button><button class="btn b-sky grow" id="nxtU">' + U[nextU].icon + ' Келесі бөлім ▶</button></div>';
    else fh = '<button class="btn b-sky wide" id="fin">Жалғастыру</button>';
    $('#lF').innerHTML = fh;
    const on = (id, f) => { const b = $('#' + id); if (b) b.onclick = f; };
    on('fin', closeOv);
    on('again', () => { if (m.kind === 'exam') startLesson(levelExam(m.lv), m); else startLesson(unitTest(U[m.unit]), m); });
    on('nxt', () => runStep(m.unit, nextK));
    on('nxtU', () => runStep(nextU, uDone(U[nextU].id)));
    on('toExam', () => openExam(u.lv));
    on('cert', () => showCert(m.lv));
    if (pass) { confetti(); haptic('success'); sfx('win'); } else { haptic('warning'); sfx('fail'); }
    if (pass && goalBefore < S.goal && (S.daily[dayKey()] || 0) >= S.goal) setTimeout(() => toast(withName('🎯 Күндік мақсат орындалды, {n}!')), 900);
  }
}
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

/* ═════════════ Деңгей емтиханы және сертификат ═════════════ */
function openExam(lv) {
  const L = LEVELS.find(x => x.id === lv), ex = S.exam[lv];
  openOv('<div class="ovTop"><button class="x" id="eX" aria-label="Жабу">✕</button></div><div class="ovBody"><div class="intro">' + mascot('mascot', 'trophy') + '<h2>' + lv + ' · ' + esc(L.name) + ' емтиханы</h2><p class="muted">Деңгейдің ' + lvUnits(lv).length + ' бөлімінен ' + Math.min(24, lvUnits(lv).length * 2) + ' сұрақ. 80% жинасаң — атыңа жазылған сертификат аласың.</p>' + (ex ? '<p><b>Сенің ең жақсы нәтижең: ' + ex + '%</b></p>' : '') + '</div></div>' +
    '<div class="ovFoot">' + (ex ? '<button class="btn b-ghost wide" id="eCert" style="margin-bottom:10px">📜 Сертификатты көру</button>' : '') + '<button class="btn b-sky wide" id="eGo">Емтиханды бастау</button></div>');
  $('#eX').onclick = closeOv;
  $('#eGo').onclick = () => startLesson(levelExam(lv), { kind: 'exam', lv });
  const c = $('#eCert'); if (c) c.onclick = () => showCert(lv);
}
function showCert(lv) {
  const L = LEVELS.find(x => x.id === lv), d = new Date();
  const name = nm() || 'Тілмаш оқушысы';
  openOv('<div class="ovTop"><button class="x" id="cX" aria-label="Жабу">✕</button></div><div class="ovBody"><div class="cert">' + orn('c1') + orn('c2') +
    '<small class="cTop">СЕРТИФИКАТ</small>' + mascot('mascot cM', 'trophy') + '<h2>' + esc(name) + '</h2><p>ағылшын тілінің</p><div class="cLv">' + lv + ' · ' + esc(L.name) + '</div><p>деңгейін сәтті аяқтады</p>' +
    '<p class="cCan">' + esc(L.can) + '</p><div class="cFoot"><span>Нәтиже: <b>' + (S.exam[lv] || 0) + '%</b></span><span>' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear() + '</span></div><small class="muted">Тілмаш · Ұстаз Барыс 🐆</small></div>' +
    '<p class="muted small center">Скриншот жасап, жақындарыңмен бөліс!</p></div><div class="ovFoot"><button class="btn b-sky wide" id="cOk">Керемет!</button></div>');
  $('#cX').onclick = closeOv; $('#cOk').onclick = closeOv;
  confetti();
}

/* ═════════════ ИИ ═════════════ */
function buildPrompt(p) {
  const base = 'You are "Ustaz Barys", a warm, encouraging English teacher for Kazakh speakers inside a learning app. The student\'s English level is ' + p.level + ' (CEFR). ' +
    (p.name ? 'The student\'s name is ' + p.name + '; use it now and then. ' : '') +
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
    const r = await fetch(CFG.AI_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ initData: tg ? tg.initData : '', mode: p.mode, level: p.level, scenario: p.scenario || '', name: S.name || '', messages: hist }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'HTTP ' + r.status);
    return j.text || '';
  }
  if (window.claude && typeof window.claude.use === 'function') {
    const sample = await window.claude.use('sample');
    if (sample) {
      const input = hist.map((m, i) => ({ role: m.role, content: (i === 0 ? buildPrompt(Object.assign({ name: S.name }, p)) + '\n\n---\nStudent:\n' : '') + m.text }));
      const r = await sample(input, { cache: false, modelTier: 'quick' });
      return r.text || '';
    }
  }
  throw new Error('NO_AI');
}
const aiErr = e => e.message === 'NO_AI' ? 'ИИ-мұғалім әлі қосылмаған. Қосымшаны орнатқан адамға хабарлас.' : /429|limit/i.test(e.message) ? 'Бүгінгі тегін лимит бітті. Ертең қайта кел 🙏' : /Telegram/i.test(e.message) ? 'Ұстаз тек Telegram ішінде жұмыс істейді.' : 'Байланыс қатесі. Сәлден соң қайталап көр.\n(' + String(e.message || e).slice(0, 160) + ')';
function exText(ex) {
  if (ex.t === 'tiles' || ex.t === 'write') return 'Translate into English: "' + ex.s[1] + '". Correct: "' + ex.s[0] + '".';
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
const SCEN = [['☕ Кафеде', 'ordering food in a café in Almaty'], ['✈️ Әуежайда', 'checking in at the airport'], ['🏨 Қонақүйде', 'checking in at a hotel in London'], ['🚕 Таксиде', 'talking to a taxi driver in New York'],
  ['💼 Жұмыс сұхбаты', 'a job interview'], ['👕 Дүкенде', 'buying clothes in a shop'], ['🩺 Дәрігерде', 'visiting a doctor'], ['🤝 Жаңа танысу', 'meeting a new friend from London']];
const MODES = [['call', '📞 Қоңырау'], ['chat', '💬 Сөйлесу'], ['roleplay', '🎭 Рөлдік ойын'], ['grammar', '📖 Ереже сұрау'], ['check', '✅ Мәтінді тексеру']];
const HINTS = { chat: ['I am fine, thank you!', 'I like music.', 'I work in Almaty.'], roleplay: ['Hello!', 'Can I have a coffee, please?', 'How much is it?'], grammar: ['am, is, are қашан қолданылады?', 'Past Simple деген не?', 'a мен an айырмашылығы'], check: ['I go to school yesterday.', 'She have two cat.'] };
const T = { mode: 'chat', scen: 0, msgs: {}, busy: false };
function greet(mode) {
  if (mode === 'chat') return withName('Hello, {n}! 👋 I\'m Barys. Let\'s talk in English. How are you today?\n💡 Сәлем! Ағылшынша сөйлесейік. Бүгін қалайсың?');
  if (mode === 'roleplay') return 'Сахна: ' + SCEN[T.scen][0] + '. Мен рөлде боламын, сен ағылшынша жауап бер. Бастау үшін бірінші сөйлемді жаз, мысалы: «Hello!»';
  if (mode === 'grammar') return 'Ағылшын тілі туралы кез келген сұрақ қой. Мысалы: «am, is, are қашан қолданылады?»';
  return 'Ағылшынша мәтін жаз (хат, эссе, хабарлама) — қателерін түзетіп, қазақша түсіндіремін.';
}
function tKey() { return T.mode === 'roleplay' ? 'roleplay:' + T.scen : T.mode; }
function tMsgs() { const k = tKey(); if (!T.msgs[k]) T.msgs[k] = [{ role: 'ai', text: greet(T.mode), local: true }]; return T.msgs[k]; }
function renderTeacher() {
  if (T.mode === 'call') return renderCallIntro();
  let h = '<div class="hello">' + mascot('mascot', 'read') + '<div class="grow"><h2 style="margin:0">Ұстаз Барыс</h2><p class="muted small" style="margin:2px 0 0">Жеке ИИ-мұғалім: сөйлесу, рөлдік ойын, түсіндіру. Жеке мәлімет жазба 🔒</p></div></div>';
  h += '<div class="chips scroll" style="margin-bottom:10px">' + MODES.map(([k, n]) => '<button class="chip" data-m="' + k + '" aria-pressed="' + (T.mode === k) + '">' + n + '</button>').join('') + '</div>';
  if (T.mode === 'roleplay') h += '<div class="chips scroll" style="margin-bottom:10px">' + SCEN.map(([n], i) => '<button class="chip" data-sc="' + i + '" aria-pressed="' + (T.scen === i) + '">' + esc(n) + '</button>').join('') + '</div>';
  h += '<div class="chat" id="chat"></div><div class="hints" id="hints">' + (HINTS[T.mode] || []).map(x => '<button class="chip sm" data-h="' + esc(x) + '">' + esc(x) + '</button>').join('') + '</div><form class="compose" id="cf"><textarea class="inp grow" id="ci" rows="1" placeholder="' + (T.mode === 'grammar' ? 'Сұрағыңды жаз…' : 'Ағылшынша жаз…') + '" aria-label="Хабарлама"></textarea>' +
    (SRC && !micOff ? '<button type="button" class="btn b-ghost" id="cm" aria-label="Айтып жазу">🎤</button>' : '') + '<button class="btn b-sky" id="cs" aria-label="Жіберу">➤</button></form>';
  $('#tab-teacher').innerHTML = h;
  $$('#tab-teacher [data-m]').forEach(b => b.onclick = () => { T.mode = b.dataset.m; renderTeacher(); });
  $$('#tab-teacher [data-sc]').forEach(b => b.onclick = () => { T.scen = +b.dataset.sc; renderTeacher(); });
  drawChat();
  const ci = $('#ci');
  $$('#hints [data-h]').forEach(b => b.onclick = () => { ci.value = b.dataset.h; ci.focus(); });
  ci.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#cf').requestSubmit(); } });
  const cm = $('#cm'); if (cm) cm.onclick = () => {
    cm.classList.add('rec'); recognize((err, alts) => { cm.classList.remove('rec'); if (err) { if (err !== 'no-speech') { micOff = true; cm.remove(); } toast(err === 'no-speech' ? 'Ештеңе естілмеді' : 'Микрофон қолжетімсіз'); return; } ci.value = (ci.value ? ci.value + ' ' : '') + alts[0]; ci.focus(); });
  };
  $('#cf').onsubmit = async e => {
    e.preventDefault(); const text = ci.value.trim(); if (!text || T.busy) return;
    const ms = tMsgs(); ms.push({ role: 'me', text }); ci.value = ''; T.busy = true; drawChat(true);
    const hs = $('#hints'); if (hs) hs.hidden = true;
    try {
      const r = await ai({ mode: T.mode, level: level(), scenario: SCEN[T.scen][1], messages: ms.map(m => ({ role: m.role === 'me' ? 'user' : 'ai', text: m.text, local: m.local })) });
      ms.push({ role: 'ai', text: r || '…' });
      S.chats = (S.chats || 0) + 1; checkBadges(); logDay('c'); qAdd('c');
      addXP(2); save(); $('#xp').textContent = S.xp; $('#streak').textContent = S.streak;
    } catch (err) { ms.push({ role: 'sys', text: aiErr(err), local: true }); }
    T.busy = false; drawChat();
  };
}
function renderCallIntro() {
  let h = '<div class="chips scroll" style="margin-bottom:12px">' + MODES.map(([k, n]) => '<button class="chip" data-m="' + k + '" aria-pressed="' + (T.mode === k) + '">' + n + '</button>').join('') + '</div>';
  h += '<div class="callCard">' + mascot('mascot callM', 'hello') + '<h2>Барысқа қоңырау шал</h2><p>Ағылшынша дауыстап сөйлес. Барыс саған дауыспен жауап береді, қателеріңді қазақша түсіндіреді.</p>' +
    '<button class="btn b-ok wide" id="callGo">📞 Қоңырау шалу</button><p class="muted small" style="margin:8px 0 0">' + (SRC && !micOff ? 'Микрофонға рұқсат сұралады.' : 'Бұл телефонда микрофон жұмыс істемейді, сондықтан жазып жауап бересің.') + '</p></div>';
  $('#tab-teacher').innerHTML = h;
  $$('#tab-teacher [data-m]').forEach(b => b.onclick = () => { T.mode = b.dataset.m; renderTeacher(); });
  $('#callGo').onclick = startCall;
}
function startCall() {
  const msgs = [];
  let alive = true, busy = false, counted = false;
  const greetTxt = withName('Hello, {n}! It\'s Barys. How are you today?');
  openOv('<div class="call"><div class="callTop"><small>📞 Барыс · <span id="cT">00:00</span></small></div>' + mascot('mascot callBig', 'hello') +
    '<div class="cap2" id="cCap"></div><div class="cMe" id="cMe"></div>' +
    '<div class="cCtrl">' + (SRC && !micOff ? '<button class="mic" id="cMic" aria-label="Сөйлеу">🎤</button>' : '<form id="cF" class="compose" style="width:100%"><input class="inp grow" id="cI" placeholder="Ағылшынша жаз…" aria-label="Жауап"><button class="btn b-sky">➤</button></form>') +
    '<button class="hang" id="cEnd" aria-label="Қоңырауды аяқтау">📵</button></div><p class="muted small center" id="cHint">Микрофонды басып, ағылшынша жауап бер</p></div>', () => { alive = false; clearInterval(tm); });
  const t0 = Date.now(); const tm = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); const el = $('#cT'); if (el) el.textContent = pad(Math.floor(s / 60)) + ':' + pad(s % 60); }, 1000);
  const big = () => $('.callBig');
  function say(text) {
    const lines = String(text).split('\n');
    const en = lines.filter(l => !/[а-яёәғқңөұүһі]/i.test(l) && l.trim()).join(' ').replace(/[✏️💡✅]/g, '').trim();
    $('#cCap').innerHTML = lines.map(l => /[а-яёәғқңөұүһі]/i.test(l) ? '<span class="kk">' + esc(l) + '</span>' : '<b>' + esc(l) + '</b>').join('<br>');
    if (!en) return;
    const b = big(); if (b) b.classList.add('talk');
    speak(en, { end: () => { const b2 = big(); if (b2) b2.classList.remove('talk'); } });
  }
  async function send(text) {
    if (!alive || busy || !text.trim()) return;
    busy = true; $('#cMe').textContent = 'Сен: ' + text; $('#cCap').innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
    msgs.push({ role: 'user', text });
    try {
      const r = await ai({ mode: 'chat', level: level(), messages: [{ role: 'ai', text: greetTxt, local: true }].concat(msgs) });
      msgs.push({ role: 'ai', text: r }); if (alive) say(r);
      addXP(2); if (!counted) { counted = true; qAdd('call'); } save();
    } catch (e) { $('#cCap').textContent = aiErr(e); }
    busy = false;
  }
  setTimeout(() => say(greetTxt + '\n💡 Сәлем! Бұл Барыс. Бүгін қалайсың?'), 500);
  $('#cEnd').onclick = () => { closeOv(); if (msgs.length) toast('📞 Қоңырау аяқталды. Жарайсың!'); };
  const m = $('#cMic');
  if (m) m.onclick = () => {
    if (busy) return; try { speechSynthesis.cancel(); } catch (e) {}
    m.classList.add('rec'); $('#cHint').textContent = 'Тыңдап тұрмын…';
    recognize((err, alts) => {
      m.classList.remove('rec'); $('#cHint').textContent = 'Микрофонды басып, ағылшынша жауап бер';
      if (err) { if (err !== 'no-speech' && err !== 'aborted') { micOff = true; toast('Микрофон қолжетімсіз — жазып жауап бер'); closeOv(); startCall(); } else toast('Ештеңе естілмеді'); return; }
      send(alts[0]);
    });
  };
  const f = $('#cF'); if (f) f.onsubmit = e => { e.preventDefault(); const i = $('#cI'); const v = i.value; i.value = ''; send(v); };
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
  if (tMsgs().length > 1 || typing) window.scrollTo(0, document.body.scrollHeight);
}

/* ═════════════ Сөздік және ережелер ═════════════ */
let WQ = '', WSEG = 'words';
function renderWords() {
  let h = '<div class="seg"><button data-seg="words" aria-pressed="' + (WSEG === 'words') + '">📚 Сөздер</button><button data-seg="packs" aria-pressed="' + (WSEG === 'packs') + '">📦 Пакеттер</button><button data-seg="rules" aria-pressed="' + (WSEG === 'rules') + '">📖 Ережелер</button></div>';
  if (WSEG === 'packs') {
    const mine = level();
    h += '<p class="muted small" style="margin:0 0 10px">Тақырып бойынша ' + PK.reduce((a, p) => a + p.words.length, 0) + ' сөз. Әр сабақта 8 жаңа сөз үйренесің, сосын олар қайталауға түседі.</p>';
    ['A1', 'A2', 'B1'].forEach(lv => {
      const ps = PK.filter(p => p.lv === lv); if (!ps.length) return;
      h += '<h3 class="rlH">' + lv + (lv === mine || (mine === 'A0' && lv === 'A1') || (mine === 'A2+' && lv === 'A2') ? ' · <span class="tagS">сенің деңгейің</span>' : '') + '</h3>';
      ps.forEach(p => {
        const n = p.words.filter(w => S.srs[w.en]).length, tot = p.words.length, pc = Math.round(n / tot * 100);
        h += '<div class="card row pack"><span class="emo" style="font-size:34px">' + p.i + '</span><div class="grow"><b>' + esc(p.t) + '</b><div class="bar2" style="margin:6px 0 4px"><i style="width:' + pc + '%"></i></div><small class="muted">' + n + ' / ' + tot + ' сөз</small></div><button class="btn ' + (n >= tot ? 'b-ghost' : 'b-sky') + '" data-pk="' + p.id + '"' + (n >= tot ? ' disabled' : '') + '>' + (n >= tot ? '✓' : n ? 'Жалғастыру' : 'Бастау') + '</button></div>';
      });
    });
    $('#tab-words').innerHTML = h;
    $$('#tab-words [data-seg]').forEach(b => b.onclick = () => { WSEG = b.dataset.seg; renderWords(); });
    $$('#tab-words [data-pk]').forEach(b => b.onclick = () => { const p = PK.find(x => x.id === b.dataset.pk); const l = packLesson(p); startLesson(l, { kind: 'pack', pack: p.id, words: l.filter(x => x.t === 'card').map(x => x.w.en) }); });
    return;
  }
  if (WSEG === 'rules') {
    h += '<p class="muted small" style="margin:0 0 10px">Барлық ереже бір жерде. Ашылған бөлімдердің ережесін кез келген уақытта оқи аласың.</p>';
    LEVELS.forEach(L => {
      h += '<h3 class="rlH">' + L.id + ' · ' + esc(L.name) + '</h3>';
      U.forEach((u, i) => {
        if (u.lv !== L.id) return;
        const st = unitState(i);
        if (st === 'locked') h += '<div class="card rule locked"><b>🔒 ' + esc(u.grammar.title) + '</b><small class="muted"> · ' + esc(u.title) + '</small></div>';
        else h += '<details class="card rule"><summary><b>' + u.icon + ' ' + esc(u.grammar.title) + '</b><small class="muted"> · ' + esc(u.title) + '</small></summary>' + grammarHtml(u) + '</details>';
      });
    });
    $('#tab-words').innerHTML = h;
    bindSay($('#tab-words'));
    $$('#tab-words [data-seg]').forEach(b => b.onclick = () => { WSEG = b.dataset.seg; renderWords(); });
    return;
  }
  const ls = learned(), due = dueWords();
  h += '<div class="card row"><div class="grow"><h3>Қайталау</h3><p class="muted small" style="margin:0">' + (ls.length ? 'Үйренген сөз: ' + ls.length + ' / ' + allWords().length + '. Қайталау уақыты келгені: ' + due.length + '.' : 'Видеосабақ көргеннен кейін сөздер осында түседі.') + '</p></div><button class="btn b-sky" id="rev"' + (due.length ? '' : ' disabled') + '>Қайталау</button></div>';
  h += '<div class="card row"><span class="emo" style="font-size:34px">⚡</span><div class="grow"><h3>60 секунд</h3><p class="muted small" style="margin:0">Жылдам ойын. Рекорд: ' + S.game + '</p></div><button class="btn b-gold" id="game"' + (ls.length >= 4 ? '' : ' disabled') + '>Ойнау</button></div>';
  h += '<input class="inp" id="wq" placeholder="Сөз іздеу (ағылшынша не қазақша)…" value="' + esc(WQ) + '" style="margin-bottom:12px" aria-label="Іздеу">';
  const q = WQ.toLowerCase();
  const list = ls.map(k => WMAP[k]).filter(w => !q || w.en.toLowerCase().includes(q) || w.kk.toLowerCase().includes(q));
  h += '<div class="wl">' + (list.length ? list.map(w => { const b = S.srs[w.en][0]; return '<div class="w"><span class="emo">' + esc(w.e) + '</span><div class="grow"><b>' + esc(w.en) + '</b><br><span class="muted small">' + esc(w.kk) + '</span></div><div class="str" title="Беріктік">' + [1, 2, 3, 4, 5].map(i => '<i class="' + (b >= i ? 'f' : '') + '"></i>').join('') + '</div><button class="say" data-say="' + esc(w.en) + '" aria-label="Тыңдау">🔊</button></div>'; }).join('') : '<p class="muted" style="text-align:center">' + (ls.length ? 'Ештеңе табылмады' : 'Әзірге бос. Жолдағы бірінші видеосабақтан баста! 🐆') + '</p>') + '</div>';
  $('#tab-words').innerHTML = h;
  $$('#tab-words [data-seg]').forEach(b => b.onclick = () => { WSEG = b.dataset.seg; renderWords(); });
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
    $('#gB').innerHTML = '<div class="big"><span class="emo">' + esc(cur.e) + '</span><br>' + esc(cur.en) + '</div><div class="opts g2">' + opts.map((o, i) => '<button class="opt" style="text-align:center" data-i="' + i + '">' + esc(o.kk) + '</button>').join('') + '</div>';
    $$('#gB .opt').forEach(b => b.onclick = () => {
      const ok = opts[+b.dataset.i] === cur; b.classList.add(ok ? 'good' : 'wrong'); haptic(ok ? 'success' : 'error');
      if (ok) score++; else left = Math.max(0, left - 3);
      $('#gS').textContent = score; setTimeout(round, 220);
    });
  }
  timer = setInterval(() => {
    left--; $('#gT').style.width = Math.max(0, left / 60 * 100) + '%';
    if (left <= 0) {
      clearInterval(timer); const rec = score > S.game; S.game = Math.max(S.game, score); if (score) { addXP(Math.min(score, 30)); logDay('r'); } save(); checkBadges();
      $('#gB').innerHTML = '<div class="res">' + mascot('mascot', rec ? 'trophy' : 'party') + '<h2>' + (rec ? 'Жаңа рекорд! 🏆' : 'Уақыт бітті!') + '</h2><p class="muted">Дұрыс жауап: ' + score + ' · +' + Math.min(score, 30) + ' XP</p><button class="btn b-sky wide" id="gEnd">Жабу</button></div>';
      $('#gEnd').onclick = closeOv; if (rec) confetti();
    }
  }, 1000);
  round();
}

/* ═════════════ Әңгімелер және «Тілмаш радиосы» ═════════════ */
const LV4 = ['A0', 'A1', 'A2', 'B1'];
const myLvIdx = () => { const l = level(); return Math.max(0, LV4.indexOf(l === 'A2+' ? 'A2' : l)); };
function renderStories() {
  let h = '<div class="hello">' + mascot('mascot', 'read') + '<div class="grow"><h2 style="margin:0">Әңгімелер мен радио</h2><p class="muted small" style="margin:2px 0 0">📖 Оқып тыңда немесе 📻 радио режимінде мәтінсіз тыңдап, түсінгеніңді тексер.</p></div></div>';
  const done = Object.keys(S.stories).length;
  h += '<div class="card row"><span class="emo" style="font-size:30px">🎧</span><div class="grow"><b>Оқылған әңгіме: ' + done + ' / ' + STORIES.length + '</b><div class="bar2" style="margin-top:6px"><i style="width:' + Math.round(done / Math.max(1, STORIES.length) * 100) + '%"></i></div></div></div>';
  LV4.forEach((lv, li) => {
    const ls = STORIES.filter(st => st.lv === lv); if (!ls.length) return;
    const open = li <= myLvIdx();
    h += '<h3 class="rlH">' + lv + (open ? '' : ' · 🔒') + '</h3><div class="stGrid">' + ls.map(st => {
      const d = S.stories[st.id];
      return '<div class="stCard' + (open ? '' : ' locked') + (d ? ' done' : '') + '"><span class="stI">' + st.icon + '</span><b>' + esc(st.title) + '</b><small class="muted">' + (d ? '✓ ' + d + '%' : st.lines.length + ' сөйлем') + '</small>' +
        (open ? '<div class="stBtns"><button class="btn b-sky sm" data-st="' + st.id + '">📖 Оқу</button><button class="btn b-ghost sm" data-radio="' + st.id + '" aria-label="Радио режимі">📻</button></div>' : '<small class="muted">' + lv + ' деңгейінде ашылады</small>') + '</div>';
    }).join('') + '</div>';
  });
  $('#tab-stories').innerHTML = h;
  $$('#tab-stories [data-st]').forEach(b => b.onclick = () => playStory(STORIES.find(x => x.id === b.dataset.st), false));
  $$('#tab-stories [data-radio]').forEach(b => b.onclick = () => playStory(STORIES.find(x => x.id === b.dataset.radio), true));
}
function storyQuiz(st) {
  const sl = shuffle(st.lines.filter(l => { const n = toks(l[1]).length; return n >= 3 && n <= 10; })), sp = st.lines.map(l => [l[1], l[2]]);
  const items = st.q.map(q => mk.quiz(q));
  if (sl[0]) items.splice(1, 0, mk.dlisten(sl[0], st.lines, sl[0][0]));
  if (sl[1]) items.push(mk.tiles([sl[1][1], sl[1][2]], sp));
  if (sl[2]) items.push(mk.dlisten(sl[2], st.lines, sl[2][0]));
  return items;
}
function playStory(st, radio) {
  let playing = false, idx = -1, slow = false, showText = !radio, showKk = st.lv === 'A0';
  const who = k => st.who[k] || st.who[0];
  const solo = st.who.length === 1;
  openOv('<div class="ovTop"><button class="x" id="sX" aria-label="Жабу">✕</button><div class="grow"><small class="muted">' + st.lv + (radio ? ' · 📻 Тілмаш радиосы' : ' · Әңгіме') + '</small><br><b>' + esc(st.title) + '</b></div><button class="chip" id="sKk" aria-pressed="' + showKk + '">Аударма</button></div>' +
    '<div class="ovBody">' + (radio ? '<div class="radio">' + mascot('mascot radioM', 'read') + '<div class="wave" id="wave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><p class="muted small" id="rPos">' + st.lines.length + ' сөйлем · құлақпен тыңдап түсінуге тырыс</p><button class="chip" id="sTx">Мәтінді көрсету</button></div>' : '') +
    '<div class="dlg' + (solo ? ' solo' : '') + '" id="sDlg"' + (showText ? '' : ' hidden') + '>' + st.lines.map(([w, en, kk], i) => '<div class="dl ' + (solo || !w ? 'l' : 'r') + '" data-i="' + i + '"><span class="av">' + who(w)[1] + '</span><div class="db">' + (solo ? '' : '<small>' + esc(who(w)[0]) + '</small>') + '<b>' + esc(en) + '</b><span class="kk">' + esc(kk) + '</span></div></div>').join('') + '</div></div>' +
    '<div class="ovFoot"><div class="row"><button class="btn b-ghost" id="sPlay" style="flex:none">▶</button><button class="btn b-ghost" id="sSlow" style="flex:none" aria-label="Баяу">🐢</button><button class="btn b-sky grow" id="sGo">Сұрақтарға өту</button></div></div>', () => { playing = false; });
  const box = $('#sDlg'); box.classList.toggle('noKk', !showKk);
  const wave = () => { const w = $('#wave'); if (w) w.classList.toggle('on', playing); };
  const mark = i => $$('#sDlg .dl').forEach((x, k) => x.classList.toggle('on', k === i));
  const setBtn = () => { const p = $('#sPlay'); if (p) p.textContent = playing ? '⏸' : '▶'; wave(); };
  function playFrom(i) {
    if (!playing || i >= st.lines.length) { playing = false; mark(-1); setBtn(); const rp = $('#rPos'); if (rp && i >= st.lines.length) rp.textContent = 'Тыңдап болдың! Енді сұрақтарға жауап бер.'; return; }
    idx = i; mark(i); const rp = $('#rPos'); if (rp) rp.textContent = (i + 1) + ' / ' + st.lines.length;
    const el = $$('#sDlg .dl')[i]; if (el && showText) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    speak(st.lines[i][1], { who: st.lines[i][0], slow, end: () => setTimeout(() => playFrom(i + 1), slow ? 600 : 380) });
  }
  $('#sPlay').onclick = () => { playing = !playing; setBtn(); if (playing) playFrom(idx < 0 || idx >= st.lines.length - 1 ? 0 : idx); else try { speechSynthesis.cancel(); } catch (e) {} };
  $('#sSlow').onclick = () => { slow = !slow; $('#sSlow').classList.toggle('on', slow); toast(slow ? '🐢 Баяу оқиды' : 'Қалыпты жылдамдық'); };
  $$('#sDlg .dl').forEach(el => el.onclick = () => { playing = false; setBtn(); const i = +el.dataset.i; idx = i; mark(i); speak(st.lines[i][1], { who: st.lines[i][0], slow }); });
  $('#sKk').onclick = () => { showKk = !showKk; $('#sKk').setAttribute('aria-pressed', showKk); box.classList.toggle('noKk', !showKk); };
  const tx = $('#sTx'); if (tx) tx.onclick = () => { showText = !showText; box.hidden = !showText; tx.textContent = showText ? 'Мәтінді жасыру' : 'Мәтінді көрсету'; };
  $('#sX').onclick = closeOv;
  $('#sGo').onclick = () => { playing = false; startLesson(storyQuiz(st), { kind: 'story', sid: st.id }); };
  setTimeout(() => { if (hasTTS()) { playing = true; setBtn(); playFrom(0); } }, 500);
}

/* ═════════════ Апталық лига ═════════════ */
async function loadLeague() {
  const C = $('#lgCard'); if (!C) return;
  try {
    report();
    await new Promise(r => setTimeout(r, 700));
    const r = await post('/league', {});
    const j = r && r.ok ? await r.json() : null;
    if (!j) throw new Error('x');
    const goal = Math.max(300, j.members * 150), pct = Math.min(100, Math.round(j.total / goal * 100));
    let h = '<div class="row" style="justify-content:space-between"><h3 style="margin:0">🏆 Апталық лига</h3><button class="chip sm" id="lgT" aria-pressed="' + (S.lg !== false) + '">' + (S.lg !== false ? 'Қатысамын' : 'Қатыспаймын') + '</button></div>' +
      '<p class="muted small" style="margin:4px 0 10px">Осы аптада ең көп XP жинағандар. Дүйсенбі сайын жаңадан басталады.</p>';
    h += '<div class="team"><b>👨‍👩‍👧 Ортақ мақсат: ' + j.total + ' / ' + goal + ' XP</b><div class="bar2" style="margin-top:6px"><i style="width:' + pct + '%"></i></div><small class="muted">' + (pct >= 100 ? 'Мақсат орындалды! Бәріңе рахмет 🎉' : 'Барлық оқушы бірге жинайды') + '</small></div>';
    h += j.list.length ? '<ol class="lg">' + j.list.map(x => '<li class="' + (x.me ? 'me' : '') + '"><span class="rk">' + (x.rank <= 3 ? ['🥇', '🥈', '🥉'][x.rank - 1] : x.rank) + '</span><span class="grow">' + esc(x.n || 'Оқушы') + (x.me ? ' (сен)' : '') + '</span><small class="muted">' + esc(x.lv || '') + '</small><b>' + x.wx + ' XP</b></li>').join('') + '</ol>' : '<p class="muted small">Бұл аптада әзірге ешкім жоқ. Бірінші бол! 🚀</p>';
    if (j.bot) h += '<button class="btn b-sky wide" id="inv" style="margin-top:10px">🤝 Досыңды шақыр</button>';
    C.innerHTML = h;
    $('#lgT').onclick = () => { S.lg = S.lg === false; save(); report(); toast(S.lg ? 'Лигаға қосылдың 🏆' : 'Лигада енді көрсетілмейсің'); setTimeout(loadLeague, 600); };
    const inv = $('#inv'); if (inv) inv.onclick = () => {
      const url = 'https://t.me/share/url?url=' + encodeURIComponent('https://t.me/' + j.bot) + '&text=' + encodeURIComponent('Менімен бірге ағылшын тілін тегін үйрен! Тілмаш — қазақша түсіндіреді 🐆');
      try { tg.openTelegramLink(url); } catch (e) { window.open(url, '_blank'); }
    };
  } catch (e) { C.innerHTML = '<h3>🏆 Апталық лига</h3><p class="muted small" style="margin:0">Лиганы жүктеу мүмкін болмады. Интернетті тексеріп, кейінірек қайта аш.</p>'; }
}

/* ═════════════ Профиль ═════════════ */
const GOALS = [[10, '5 мин', 'Жеңіл'], [20, '10 мин', 'Қалыпты'], [30, '15 мин', 'Байыпты'], [50, '25 мин', 'Қарқынды']];
const REMIND = [[8, '08:00'], [13, '13:00'], [19, '19:00'], [21, '21:00'], [-1, 'Өшіру']];
function renderMe() {
  const lv = level(), cur = lv === 'A2+' ? 'A2' : lv, fd = finishDate(cur);
  const n = nm();
  let h = '<div class="hello">' + mascot() + '<div class="grow"><h2 style="margin:0">' + esc(n || 'Профиль') + '</h2><p class="muted small" style="margin:2px 0 0">Деңгейің: <b>' + lv + '</b> · ' + (S.placed ? 'тест арқылы анықталған' : 'тест тапсырылмаған') + '</p><button class="linkBtn" id="editName" style="padding:0">Атымды өзгерту</button></div></div>';
  const sc = score();
  h += '<div class="card scoreC"><div class="row"><div class="scN">' + sc + '</div><div class="grow"><b>Тілмаш балы</b><p class="muted small" style="margin:2px 0 6px">1-ден 160-қа дейін. Қазіргі деңгейге сәйкес: <b>' + scoreLv(sc) + '</b></p><div class="bar2"><i style="width:' + Math.round(sc / 160 * 100) + '%"></i></div></div></div></div>';
  if (tg && API) h += '<div class="card" id="lgCard"><h3>🏆 Апталық лига</h3><p class="muted small" style="margin:0">Жүктеліп жатыр…</p></div>';
  h += '<div class="stats" style="margin-bottom:12px"><div class="stat"><small>Серия</small><b>🔥 ' + S.streak + '</b></div><div class="stat"><small>Жалпы XP</small><b>' + S.xp + '</b></div><div class="stat"><small>Сөздер</small><b>' + learned().length + '</b></div></div>';

  h += '<div class="card"><h3>📅 Оқу жоспарым</h3><p class="small" style="margin:0 0 8px">' + (fd ? 'Осы қарқынмен <b>' + cur + '</b> деңгейін шамамен <b>' + fmtDate(fd) + '</b> күні бітіресің.' : 'Барлық деңгей аяқталды! 🏆') + '</p>' +
    '<div class="chips">' + GOALS.map(([g, t, nn]) => '<button class="chip" data-g="' + g + '" aria-pressed="' + (S.goal === g) + '">' + nn + ' · ' + t + '</button>').join('') + '</div><p class="muted small" style="margin:10px 0 0">Күндік мақсат: ' + S.goal + ' XP. ❄️ Серияны мұздату: ' + S.freeze + ' (әр аптада тегін 1 рет толады)</p></div>';

  const sk = [
    ['📚', 'Сөздік қоры', learned().length / allWords().length],
    ['📖', 'Грамматика', U.filter(u => uDone(u.id) >= STEPS).length / U.length],
    ['👂', 'Тыңдау және түсіну', U.filter(u => uDone(u.id) >= 4).length / U.length],
    ['🎤', 'Сөйлеу және жазу', U.filter(u => uDone(u.id) >= 5).length / U.length]
  ];
  h += '<div class="card"><h3>Дағдыларым</h3>' + sk.map(([e, t, v]) => { const p = Math.round(v * 100); return '<div class="skRow"><span>' + e + '</span><div class="grow"><div class="row" style="justify-content:space-between"><b class="small">' + t + '</b><span class="muted small">' + p + '%</span></div><div class="bar2"><i style="width:' + p + '%"></i></div></div></div>'; }).join('') + '<p class="muted small" style="margin:8px 0 0">Бүкіл курс бойынша (A0–B1). Сөйлеу жаттығулары: ' + S.sk.speak + ', тыңдау: ' + S.sk.listen + '.</p></div>';

  const doneU = U.filter(u => uDone(u.id) >= STEPS), nextU = U.filter(u => uDone(u.id) < STEPS).slice(0, 2);
  h += '<div class="card"><h3>🎯 Мен не істей аламын</h3>' + (doneU.length ? '' : '<p class="muted small" style="margin:0 0 6px">Бірінші бөлімді аяқтағанда мұнда жетістіктерің жазылады.</p>') +
    '<ul class="can">' + doneU.slice(-6).map(u => '<li class="ok">' + esc(u.can) + '</li>').join('') + nextU.map(u => '<li>' + esc(u.can) + '</li>').join('') + '</ul>' + (doneU.length > 6 ? '<p class="muted small" style="margin:6px 0 0">…және тағы ' + (doneU.length - 6) + ' дағды</p>' : '') + '</div>';

  const certs = LEVELS.filter(L => S.exam[L.id]);
  if (certs.length) h += '<div class="card"><h3>📜 Сертификаттарым</h3><div class="chips">' + certs.map(L => '<button class="chip" data-cert="' + L.id + '">' + L.id + ' · ' + S.exam[L.id] + '%</button>').join('') + '</div></div>';

  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; });
  const mx = Math.max(S.goal, ...days.map(d => S.daily[dayKey(d)] || 0));
  h += '<div class="card"><h3>Осы аптадағы XP</h3><div class="week">' + days.map((d, i) => { const v = S.daily[dayKey(d)] || 0; return '<div class="' + (i === 6 ? 'today' : '') + '"><b style="color:var(--ink)">' + (v || '') + '</b><span style="height:' + Math.round(v / mx * 80) + '%"></span>' + WD[d.getDay()] + '</div>'; }).join('') + '</div></div>';

  h += '<div class="card row"><div class="grow"><h3>🔊 Дыбыс эффектілері</h3><p class="muted small" style="margin:0">Дұрыс не қате жауап бергенде шығатын дыбыстар</p></div><button class="chip" id="sfxT" aria-pressed="' + (S.sfx !== false) + '">' + (S.sfx !== false ? 'Қосулы' : 'Өшірулі') + '</button></div>';
  if (tg && API) h += '<div class="card"><h3>🔔 Еске салу уақыты</h3><p class="muted small" style="margin:0 0 8px">Бот саған күн сайын осы уақытта (Алматы уақыты) еске салады.</p><div class="chips">' + REMIND.map(([v, t]) => '<button class="chip" data-rm="' + v + '" aria-pressed="' + (S.remind === v) + '">' + t + '</button>').join('') + '</div></div>';

  h += '<div class="card"><h3>Белгілер · ' + BADGES.filter(b => S.badges[b[0]]).length + '/' + BADGES.length + '</h3><div class="badges">' + BADGES.map(([id, e, nn]) => '<div class="badge ' + (S.badges[id] ? '' : 'off') + '"><span class="emo">' + e + '</span>' + esc(nn) + '</div>').join('') + '</div></div>';
  h += '<div class="card pro"><h3>Бәрі тегін, мәңгі</h3><ul class="feat"><li>Шексіз жүрек — қателессең де сабақ тоқтамайды</li><li>Жарнамасыз, жазылымсыз</li><li>Ережелердің бәрі ашық, қазақша</li><li>Диалогтар, 20 әңгіме және «Тілмаш радиосы»</li><li>Барыспен дауыстап сөйлесу (қоңырау)</li><li>Апталық лига және ортақ мақсат</li><li>«Неге?» — ИИ қатеңді түсіндіреді</li><li>ИИ-мұғаліммен сөйлесу және рөлдік ойын</li><li>Деңгей емтиханы және сертификат</li><li>Прогресс Telegram бұлтында сақталады</li></ul></div>';
  h += '<div class="row" style="justify-content:space-between;margin:6px 0 20px"><button class="linkBtn" id="replace">Деңгейді қайта анықтау</button><button class="linkBtn" id="reset">Прогресті өшіру</button></div>';
  $('#tab-me').innerHTML = h;
  $$('#tab-me [data-g]').forEach(b => b.onclick = () => { S.goal = +b.dataset.g; save(); renderMe(); });
  $$('#tab-me [data-cert]').forEach(b => b.onclick = () => showCert(b.dataset.cert));
  $$('#tab-me [data-rm]').forEach(b => b.onclick = () => { S.remind = +b.dataset.rm; save(); post('/prefs', { h: S.remind }); toast(S.remind < 0 ? '🔕 Еске салу өшірілді' : '🔔 Күн сайын ' + pad(S.remind) + ':00-де еске саламын'); renderMe(); });
  $('#editName').onclick = () => askName(true);
  loadLeague();
  $('#sfxT').onclick = () => { S.sfx = S.sfx === false; save(); if (S.sfx) sfx('ok'); renderMe(); };
  $('#replace').onclick = () => placement(true);
  let armed = false;
  $('#reset').onclick = () => {
    if (!armed) { armed = true; $('#reset').textContent = 'Растау: тағы бір рет бас'; setTimeout(() => { armed = false; const r = $('#reset'); if (r) r.textContent = 'Прогресті өшіру'; }, 3500); return; }
    const keep = { name: S.name, why: S.why, goal: S.goal, remind: S.remind };
    S = Object.assign(fresh(), keep, { onboarded: true }); save(); renderAll(); placement();
  };
}

/* ═════════════ Танысу (бірінші кіру) ═════════════ */
function askName(edit) {
  const def = S.name || (tgUser && tgUser.first_name) || '';
  openOv('<div class="ovBody"><div class="intro">' + mascot() + '<h2>' + (edit ? 'Атыңды өзгерт' : 'Сенің атың кім?') + '</h2><p class="muted">Мен сені атыңмен атап, қолдап отырамын.</p>' +
    '<form id="nf" style="width:100%;margin-top:8px"><input class="inp center" id="ni" maxlength="30" autocomplete="given-name" placeholder="Атың…" value="' + esc(def) + '" aria-label="Атың"></form></div></div>' +
    '<div class="ovFoot"><button class="btn b-sky wide" id="nGo">' + (edit ? 'Сақтау' : 'Жалғастыру') + '</button></div>');
  const inp = $('#ni'); setTimeout(() => inp.focus(), 100);
  const go = () => {
    const v = inp.value.trim().replace(/\s+/g, ' ').slice(0, 30);
    if (!v) { toast('Атыңды жаз 🙂'); inp.focus(); return; }
    S.name = v; save(); report();
    if (edit) { closeOv(); toast('Жарайды, ' + v + '!'); } else askWhy();
  };
  $('#nf').onsubmit = e => { e.preventDefault(); go(); };
  $('#nGo').onclick = go;
}
function askWhy() {
  openOv('<div class="ovBody"><div class="intro">' + mascot('mascot', 'think') + '<h2>' + esc(withName('{n}, ағылшын тілі саған не үшін керек?')) + '</h2><p class="muted">Мақсатыңа қарай сені қолдап отырамын.</p></div><div class="opts">' +
    WHY.map(([k, e, t]) => '<button class="opt" data-w="' + k + '"><span class="emo" style="font-size:24px;display:inline;margin-right:8px">' + e + '</span>' + esc(t) + '</button>').join('') + '</div></div>');
  $$('#ov [data-w]').forEach(b => b.onclick = () => { S.why = b.dataset.w; tap(); save(); askGoal(); });
}
function askGoal() {
  openOv('<div class="ovBody"><div class="intro">' + mascot() + '<h2>Күніне қанша уақыт бөлесің?</h2><p class="muted">Ең бастысы — күн сайын оқу. Аз болса да, тұрақты болсын.</p></div><div class="opts">' +
    GOALS.map(([g, t, n]) => '<button class="opt" data-g="' + g + '"><b>' + t + '</b> · ' + n + '<br><small class="muted">Бір деңгей ≈ ' + Math.max(1, Math.round(U.length / LEVELS.length * STEPS / Math.max(1, g / 12) / 7)) + ' апта</small></button>').join('') + '</div></div>');
  $$('#ov [data-g]').forEach(b => b.onclick = () => {
    S.goal = +b.dataset.g; S.onboarded = true; tap(); save();
    if (!S.placedOnce) placement(); else { closeOv(); toast(withName('Керемет, {n}! Бірге алға 🐆')); }
  });
}
function onboarding() {
  openOv('<div class="ovBody"><div class="intro">' + mascot() + '<h2>Сәлем! Мен — Барыс 🐆</h2><p class="muted">Ағылшын тілін нөлден, қазақ тілінде үйретемін. Күніне 10 минут — және бір айдан кейін алғашқы деңгейді бітіресің.</p>' +
    '<ul class="feat left"><li>54 бөлім, A0-ден B1-ге дейін: видеосабақ, жаттығу, диалог, сөйлеу</li><li>Ережелердің бәрі қазақша, ашық</li><li>Жеке ИИ-мұғалім</li><li>Жарнамасыз, тегін</li></ul></div></div>' +
    '<div class="ovFoot"><button class="btn b-sky wide" id="oGo">Бастайық!</button></div>');
  $('#oGo').onclick = () => askName(false);
}

/* ═════════════ Деңгей анықтау ═════════════ */
function placement(again) {
  openOv('<div class="ovBody"><div class="intro">' + mascot('mascot', 'think') + '<h2>' + esc(again ? 'Деңгейді қайта анықтайық' : withName('{n}, енді деңгейіңді анықтайық')) + '</h2><p class="muted">15 сұрақ, 3 минут. Білмесең — «Білмеймін» деп бас, ұят емес! Білетін деңгейлерің бірден ашылады.</p></div></div>' +
    '<div class="ovFoot"><button class="btn b-sky wide" id="pStart" style="margin-bottom:10px">Деңгейімді анықтау</button><button class="btn b-ghost wide" id="pZero">Нөлден бастау (A0)</button></div>');
  $('#pStart').onclick = runTest;
  $('#pZero').onclick = () => { if (!again) { S.placed = false; S.placeLv = 'A0'; } S.placedOnce = true; save(); closeOv(); if (!again) toast(withName('Бірінші бөлімнен бастайық, {n}! 🐆')); };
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
    const skip = passed >= 4 ? ['A0', 'A1', 'A2'] : passed >= 3 ? ['A0', 'A1'] : ['A0', 'A1', 'A2'].slice(0, passed);
    U.forEach(u => { if (skip.includes(u.lv)) { S.done[u.id] = STEPS; learnWords(u, 2); } });
    checkBadges(true); save(); report();
    const msg = { A0: 'Нөлден бастаймыз — бұл ең дұрыс жол. Әр қадамды бірге өтеміз!', A1: 'Негізгі сөздерді білесің. A1 деңгейінен бастаймыз, A0 сабақтары ашық тұр.', A2: 'Жақсы негіз бар! A2 деңгейінен бастаймыз.', 'A2+': 'A2 деңгейін жақсы білесің. A2 сабақтарымен бекітіп, B1-ге көшеміз.', B1: 'Керемет, сенде B1 деңгейі бар! B1 бөлімдерінен бастаймыз, A0–A2 сабақтары ашық тұр.' }[lv];
    $('#pP').style.width = '100%';
    $('#pB').innerHTML = '<div class="res">' + mascot('mascot', 'party') + '<p class="muted" style="margin:0">Сенің деңгейің</p><div class="big" style="font-size:64px;color:var(--sky)">' + lv + '</div><p>' + esc(msg) + '</p>' +
      '<div class="card" style="width:100%;text-align:left">' + ['A0', 'A1', 'A2', 'B1'].map(l => '<div class="row" style="margin:6px 0"><b style="width:34px">' + l + '</b><div class="bar2 grow"><i style="width:' + (score[l] !== undefined ? Math.round(score[l] / (l === 'B1' ? 3 : 4) * 100) : 0) + '%"></i></div></div>').join('') + '</div></div>';
    $('#pF').innerHTML = '<button class="btn b-sky wide" id="pGo">Оқуды бастау</button>';
    $('#pGo').onclick = closeOv; confetti(); haptic('success');
  }
  q();
}

/* ═════════════ Іске қосу ═════════════ */
function boot() {
  try { if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
  checkStreak();
  const firstToday = S.lastOpen !== dayKey();
  renderAll();
  if (!S.onboarded && !S.placedOnce) setTimeout(onboarding, 300);
  else if (!S.name) setTimeout(() => askName(false), 300);
  else if ((S.news || 0) < 3 && S.lessons > 0) { S.news = 3; setTimeout(() => toast('🎉 24 жаңа бөлім қосылды: жаңа грамматика және толық B1 деңгейі!'), 700); }
  else if (firstToday && S.name) setTimeout(() => toast(hello()), 600);
  S.lastOpen = dayKey(); save();
}
renderAll();
cloudLoad(boot);
}
