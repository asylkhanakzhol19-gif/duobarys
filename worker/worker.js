// Тілмаш — ИИ-мұғалім сервері және Telegram бот (Cloudflare Worker)
// Маршруттар:
//   POST /chat  — мини-қосымшадан ИИ-мұғалімге сұрақ
//   POST /bot   — Telegram webhook (/start, /stop)
//   cron        — күнделікті еске салу

const LEVELS = ['A0', 'A1', 'A2', 'A2+', 'B1'];
const MODES = ['chat', 'roleplay', 'grammar', 'check', 'explain'];

const cors = env => ({
  'access-control-allow-origin': env.ALLOW_ORIGIN || '*',
  'access-control-allow-methods': 'POST, OPTIONS',
  'access-control-allow-headers': 'content-type'
});
const json = (env, data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...cors(env) } });

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors(env) });
    if (req.method === 'POST' && url.pathname === '/chat') return chat(req, env);
    if (req.method === 'POST' && url.pathname === '/bot') return bot(req, env);
    return new Response('Tilmash AI is running', { headers: cors(env) });
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(remind(env));
  }
};

/* ── Telegram initData тексеру ── */
async function verifyInitData(initData, token) {
  if (!initData || !token) return null;
  const p = new URLSearchParams(initData);
  const hash = p.get('hash'); if (!hash) return null;
  p.delete('hash');
  const dcs = [...p.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([k, v]) => k + '=' + v).join('\n');
  const enc = new TextEncoder();
  const k1 = await crypto.subtle.importKey('raw', enc.encode('WebAppData'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const secret = await crypto.subtle.sign('HMAC', k1, enc.encode(token));
  const k2 = await crypto.subtle.importKey('raw', secret, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', k2, enc.encode(dcs)));
  const hex = [...sig].map(b => b.toString(16).padStart(2, '0')).join('');
  if (hex !== hash) return null;
  const age = Date.now() / 1000 - Number(p.get('auth_date') || 0);
  if (age > 7 * 86400) return null;
  try { return JSON.parse(p.get('user') || '{}'); } catch { return {}; }
}

/* ── ИИ нұсқаулығы (қосымшадағымен бірдей) ── */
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

async function chat(req, env) {
  let body;
  try { body = await req.json(); } catch { return json(env, { error: 'bad json' }, 400); }

  // Кім сұрап тұр: Telegram пайдаланушысы ма?
  let uid = null;
  const user = await verifyInitData(body.initData, env.BOT_TOKEN);
  if (user) uid = 'tg' + (user.id || 'x');
  else if (env.ALLOW_WEB === '1') uid = 'web:' + (req.headers.get('cf-connecting-ip') || 'x');
  else return json(env, { error: 'Telegram арқылы ашыңыз' }, 401);

  // Күндік лимит (KV қосылған болса)
  const limit = Number(env.DAILY_LIMIT || 40);
  const day = new Date().toISOString().slice(0, 10);
  const rlKey = 'rl:' + uid + ':' + day;
  let used = 0;
  if (env.KV) {
    used = Number(await env.KV.get(rlKey)) || 0;
    if (used >= limit) return json(env, { error: 'limit' }, 429);
  }

  const mode = MODES.includes(body.mode) ? body.mode : 'chat';
  const level = LEVELS.includes(body.level) ? body.level : 'A1';
  const scenario = String(body.scenario || '').slice(0, 80);
  const msgs = (Array.isArray(body.messages) ? body.messages : []).slice(-12)
    .map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: String(m.text || '').slice(0, 1500) }] }))
    .filter(m => m.parts[0].text);
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return json(env, { error: 'empty' }, 400);

  const model = env.MODEL || 'gemini-flash-latest';
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: buildPrompt({ mode, level, scenario }) }] },
      contents: msgs,
      // Жаңа Gemini модельдерінде temperature параметрі ескірген, сондықтан жібермейміз
      generationConfig: { maxOutputTokens: 2048 }
    })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) return json(env, { error: r.status === 429 ? 'limit' : 'ai ' + r.status + ': ' + (j.error && j.error.message || '') }, r.status === 429 ? 429 : 502);
  const text = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts || []).map(p => p.text || '').join('').trim();

  if (env.KV) await env.KV.put(rlKey, String(used + 1), { expirationTtl: 2 * 86400 });
  return json(env, { text: text || '…', left: env.KV ? limit - used - 1 : null });
}

/* ── Telegram бот ── */
async function tgApi(env, method, data) {
  return fetch('https://api.telegram.org/bot' + env.BOT_TOKEN + '/' + method, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
}
const openBtn = env => ({ inline_keyboard: [[{ text: '🐆 Сабақты бастау', web_app: { url: env.APP_URL } }]] });

async function bot(req, env) {
  if (env.WEBHOOK_SECRET && req.headers.get('x-telegram-bot-api-secret-token') !== env.WEBHOOK_SECRET) return new Response('forbidden', { status: 403 });
  const up = await req.json().catch(() => ({}));
  const msg = up.message; if (!msg || !msg.text) return new Response('ok');
  const chatId = msg.chat.id, text = msg.text.trim();
  if (text.startsWith('/start')) {
    if (env.KV) await env.KV.put('u:' + chatId, '1');
    await tgApi(env, 'sendMessage', { chat_id: chatId, text: 'Сәлем! Мен — Барыс 🐆\nАғылшын тілін қазақша, нөлден үйретемін: деңгей тесті, видеосабақтар, жаттығулар және ИИ-мұғалім. Бәрі тегін.\n\nКүн сайын кешке еске салып отырамын. Тоқтату үшін: /stop', reply_markup: openBtn(env) });
  } else if (text.startsWith('/stop')) {
    if (env.KV) await env.KV.delete('u:' + chatId);
    await tgApi(env, 'sendMessage', { chat_id: chatId, text: 'Еске салу тоқтатылды. Қайта қосу үшін: /start' });
  } else {
    await tgApi(env, 'sendMessage', { chat_id: chatId, text: 'Сабақтар мен Ұстаз Барыс қосымшаның ішінде 👇', reply_markup: openBtn(env) });
  }
  return new Response('ok');
}

async function remind(env) {
  if (!env.KV || !env.BOT_TOKEN || !env.APP_URL) return;
  const lines = ['Бүгінгі 5 минутың қайда? 🐆 Серияңды сақта!', 'Бір кішкене сабақ — бір үлкен қадам. Келдің бе? 🔥', 'Ұстаз Барыс сені күтіп тұр 🧑‍🏫', 'Today is a good day to learn English! Бүгін де жалғастырайық 💪'];
  let cursor;
  do {
    const page = await env.KV.list({ prefix: 'u:', cursor });
    for (const k of page.keys) {
      const chatId = k.name.slice(2);
      const r = await tgApi(env, 'sendMessage', { chat_id: chatId, text: lines[Math.floor(Math.random() * lines.length)], reply_markup: openBtn(env) });
      if (r.status === 403) await env.KV.delete(k.name); // ботты бұғаттаған
      await new Promise(res => setTimeout(res, 50));
    }
    cursor = page.list_complete ? null : page.cursor;
  } while (cursor);
}
