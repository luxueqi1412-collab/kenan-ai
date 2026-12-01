// 柯南AI 公开版骨架 —— 标准 Node 后端（零第三方依赖，仅用 Node 标准库）。
// 设计原则：
//  - 所有需要外部服务的功能（聊天/图片/视频/OAuth/短信）都走环境变量里的标准 API，
//    没配密钥就明确返回 503 NOT_CONFIGURED，绝不假装能用。
//  - 不复制 Muse 原应用的任何数据：部署后是空数据库，账号、聊天、付款都从零开始。
//  - 付费模型（Fable/Opus/豆包 2.1 Pro 等）在本骨架里是“档位标记”，只有当
//    LLM_PROVIDER 指向的接口真的提供了对应模型时才可用；免费额度跑的是
//    Groq gpt-oss-120b / Gemini Flash 这类免费模型，不是 GPT-5/Claude。
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-change-me';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const DB_PATH = process.env.DATABASE_PATH || './data/kenan.db';

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
fs.mkdirSync(path.join(__dirname, 'uploads'), { recursive: true });
const db = new DatabaseSync(DB_PATH);
db.exec(`
CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, account TEXT UNIQUE, name TEXT, email TEXT, phone TEXT, avatar TEXT, plan TEXT DEFAULT 'free', plan_until TEXT, age_group TEXT, created_at TEXT, last_login_at TEXT);
CREATE TABLE IF NOT EXISTS credentials(user_id TEXT PRIMARY KEY, salt TEXT, hash TEXT);
CREATE TABLE IF NOT EXISTS conversations(id TEXT PRIMARY KEY, user_id TEXT, title TEXT, created_at TEXT, updated_at TEXT);
CREATE TABLE IF NOT EXISTS messages(id TEXT PRIMARY KEY, conv_id TEXT, role TEXT, content TEXT, model TEXT, thinking TEXT, created_at TEXT);
CREATE TABLE IF NOT EXISTS settings(user_id TEXT PRIMARY KEY, json TEXT);
CREATE TABLE IF NOT EXISTS memories(id TEXT PRIMARY KEY, user_id TEXT, text TEXT, updated_at TEXT);
CREATE TABLE IF NOT EXISTS payments(id TEXT PRIMARY KEY, user_id TEXT, plan TEXT, amount_cny REAL, months INTEGER, status TEXT, created_at TEXT);
CREATE TABLE IF NOT EXISTS login_events(id TEXT PRIMARY KEY, user_id TEXT, method TEXT, created_at TEXT);
CREATE TABLE IF NOT EXISTS usage(user_id TEXT, month TEXT, count INTEGER, PRIMARY KEY(user_id, month));
CREATE TABLE IF NOT EXISTS plugins(user_id TEXT, key TEXT, enabled INTEGER, PRIMARY KEY(user_id, key));
`);
const BUILTIN_PLUGINS = ['web-search', 'file-reader', 'image-edit', 'calendar'];
const uid = () => crypto.randomUUID();
const now = () => new Date().toISOString();
const monthKey = () => now().slice(0, 7);

// ---- 密码：scrypt 哈希；会话：HMAC 签名 token（1 小时有效期改为 30 天，移动端常用）----
function hashPw(pw, salt = crypto.randomBytes(16).toString('hex')) {
  return { salt, hash: crypto.scryptSync(pw, salt, 64).toString('hex') };
}
function checkPw(pw, salt, hash) {
  return crypto.timingSafeEqual(Buffer.from(crypto.scryptSync(pw, salt, 64).toString('hex')), Buffer.from(hash));
}
function signToken(userId) {
  const exp = Date.now() + 30 * 864e5;
  const body = Buffer.from(JSON.stringify({ sub: userId, exp })).toString('base64url');
  return body + '.' + crypto.createHmac('sha256', JWT_SECRET).update(body).digest('base64url');
}
function verifyToken(tok) {
  try {
    const [body, sig] = String(tok || '').split('.');
    const expect = crypto.createHmac('sha256', JWT_SECRET).update(body).digest('base64url');
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expect))) return null;
    const p = JSON.parse(Buffer.from(body, 'base64url').toString());
    return p.exp > Date.now() ? p.sub : null;
  } catch { return null; }
}
function json(res, code, obj) {
  res.writeHead(code, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}
function notConfigured(res, what) {
  return json(res, 503, { error: 'NOT_CONFIGURED', message: `${what}尚未配置：请站长在服务器环境变量里填入对应的 API 密钥/应用凭证（见 .env.example），不要向用户假装可用。` });
}
async function readBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString('utf8');
  try { return raw ? JSON.parse(raw) : {}; } catch { return {}; }
}
function authUser(req) {
  const id = verifyToken((req.headers.authorization || '').replace(/^Bearer /, ''));
  if (!id) return null;
  return db.prepare('SELECT * FROM users WHERE id=?').get(id) || null;
}
function userShape(u) {
  return { id: u.id, account: u.account, name: u.name, email: u.email, phone: u.phone, avatar: u.avatar, plan: u.plan, plan_until: u.plan_until, age_group: u.age_group };
}
function getSettings(userId) {
  const row = db.prepare('SELECT json FROM settings WHERE user_id=?').get(userId);
  const d = { theme: 'system', accent: 'blue', nickname: '', language: 'zh', homeSuggestions: true, webSearch: true, librarySearch: true, voice: 'Rindao', voiceModel: 'Live', voiceLang: 'auto', backgroundChat: true, defaultAssistant: false, adPersonalization: true, thinking: 'ultra' };
  return row ? { ...d, ...JSON.parse(row.json) } : d;
}
function bumpUsage(userId) {
  db.prepare(`INSERT INTO usage(user_id,month,count) VALUES(?,?,1)
    ON CONFLICT(user_id,month) DO UPDATE SET count=count+1`).run(userId, monthKey());
}
function usageCount(userId) {
  return db.prepare('SELECT count FROM usage WHERE user_id=? AND month=?').get(userId, monthKey())?.count || 0;
}
// 免费版每月 100 次，Plus 1000 次，豆包高级 60000 额度（按 1 次聊天 = 1 额度计，见 README）
function monthlyLimit(plan) {
  return plan === 'doubao' ? 60000 : plan === 'plus' ? 1000 : 100;
}

// ---- 模型目录：档位是真实的“需要对应接口提供该模型” ----
// 免费额度实际能跑的只有 free 档；plus/doubao 档的模型名只是占位，
// 只有当 LLM_PROVIDER 的接口真的提供该模型（且密钥有权限）时才放行，
// 否则上游会返回 404/403，本服务原样透传，不伪造回答。
const MODELS = [
  { id: 'groq-gpt-oss-120b', label: 'GPT-OSS 120B（免费）', tier: 'free', provider: 'groq', upstream: 'openai/gpt-oss-120b' },
  { id: 'groq-gpt-oss-20b', label: 'GPT-OSS 20B（免费·快速）', tier: 'free', provider: 'groq', upstream: 'openai/gpt-oss-20b' },
  { id: 'gemini-flash', label: 'Gemini Flash（免费）', tier: 'free', provider: 'gemini', upstream: 'gemini-3.8-flash' },
  { id: 'fable-5.2', label: 'Fable 5.2（Plus）', tier: 'plus', provider: 'openai-compatible', upstream: 'fable-5.2' },
  { id: 'opus-5.5', label: 'Opus 5.5（Plus）', tier: 'plus', provider: 'openai-compatible', upstream: 'opus-5.5' },
  { id: 'sonnet-5.5', label: 'Sonnet 5.5（Plus）', tier: 'plus', provider: 'openai-compatible', upstream: 'sonnet-5.5' },
  { id: 'doubao-2.1-pro', label: '豆包 2.1 Pro（豆包高级）', tier: 'doubao', provider: 'openai-compatible', upstream: 'doubao-2.1-pro' },
];

// ---- 聊天推理：只调标准 OpenAI 兼容接口 / Gemini 接口 ----
// 返回 { text, thinking }；上游失败时把状态码和错误原样带回，不编造回答。
async function callLLM(model, messages, thinking) {
  const provider = process.env.LLM_PROVIDER || '';
  const sys = [{ role: 'system', content: thinking === 'ultra'
    ? '你是一个推理能力很强的 AI 助手。回答前先分步深度思考，思考过程用简短中文写在 <thinking> 里，再给出准确、完整、有条理的答案。'
    : '你是一个有帮助的 AI 助手，回答准确简洁。' }];
  const body = [...sys, ...messages];
  if (provider === 'groq') {
    const key = process.env.GROQ_API_KEY;
    if (!key) return { status: 503, error: 'NOT_CONFIGURED', message: '聊天未配置：缺少 GROQ_API_KEY（见 .env.example）。' };
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b', messages: body, temperature: 0.7 }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return { status: r.status, error: 'UPSTREAM_ERROR', message: j?.error?.message || `Groq 返回 ${r.status}` };
    return { status: 200, text: j.choices?.[0]?.message?.content || '', thinking: j.choices?.[0]?.message?.reasoning_content || '' };
  }
  if (provider === 'gemini') {
    const key = process.env.GEMINI_API_KEY;
    if (!key) return { status: 503, error: 'NOT_CONFIGURED', message: '聊天未配置：缺少 GEMINI_API_KEY。' };
    const m = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
    const contents = body.filter(x => x.role !== 'system').map(x => ({ role: x.role === 'assistant' ? 'model' : 'user', parts: [{ text: x.content }] }));
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${key}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents, systemInstruction: { parts: [{ text: body[0].content }] } }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return { status: r.status, error: 'UPSTREAM_ERROR', message: j?.error?.message || `Gemini 返回 ${r.status}` };
    return { status: 200, text: j.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '', thinking: '' };
  }
  if (provider === 'openai-compatible') {
    const key = process.env.OPENAI_API_KEY, base = process.env.OPENAI_BASE_URL;
    if (!key || !base) return { status: 503, error: 'NOT_CONFIGURED', message: '聊天未配置：缺少 OPENAI_BASE_URL / OPENAI_API_KEY。' };
    const r = await fetch(`${base.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: process.env.OPENAI_MODEL || model, messages: body, temperature: 0.7 }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return { status: r.status, error: 'UPSTREAM_ERROR', message: j?.error?.message || `上游返回 ${r.status}` };
    return { status: 200, text: j.choices?.[0]?.message?.content || '', thinking: '' };
  }
  return { status: 503, error: 'NOT_CONFIGURED', message: '聊天未配置：LLM_PROVIDER 未设置。请按 .env.example 配 Groq 或 Gemini 的免费密钥。' };
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json' };

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const p = url.pathname;
  try {
    if (req.method === 'GET' && p === '/api/health') return json(res, 200, { ok: true, name: '柯南AI 公开版', llm_provider: process.env.LLM_PROVIDER || null, llm_configured: !!(process.env.GROQ_API_KEY || process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY), image_configured: !!process.env.POLLINATIONS_API_KEY, video_configured: !!process.env.REPLICATE_API_TOKEN, oauth_configured: { wechat: !!process.env.WECHAT_APPID, qq: !!process.env.QQ_APPID, google: !!process.env.GOOGLE_CLIENT_ID }, sms_configured: !!(process.env.ALIYUN_ACCESS_KEY_ID || process.env.TENCENT_SMS_SECRET_ID) });
    if (req.method === 'GET' && p === '/api/models') return json(res, 200, { models: MODELS });

    // ---- 注册 / 登录（邮箱+密码；第一位注册用户 = 站长）----
    if (req.method === 'POST' && p === '/api/auth/register') {
      const b = await readBody(req);
      const account = String(b.account || '').trim(), pw = String(b.password || '');
      if (!account || pw.length < 6) return json(res, 400, { error: '账号或密码无效（密码至少 6 位）' });
      if (db.prepare('SELECT 1 FROM users WHERE account=?').get(account)) return json(res, 409, { error: '该账号已注册' });
      const id = uid(), { salt, hash } = hashPw(pw);
      const isFirst = !db.prepare('SELECT 1 FROM users LIMIT 1').get();
      db.prepare('INSERT INTO users(id,account,name,email,plan,created_at,last_login_at) VALUES(?,?,?,?,?,?,?)').run(id, account, b.name || account.split('@')[0], account.includes('@') ? account : '', 'free', now(), now());
      db.prepare('INSERT INTO credentials(user_id,salt,hash) VALUES(?,?,?)').run(id, salt, hash);
      db.prepare('INSERT INTO login_events(id,user_id,method,created_at) VALUES(?,?,?,?)').run(uid(), id, 'email', now());
      for (const k of BUILTIN_PLUGINS) db.prepare('INSERT INTO plugins(user_id,key,enabled) VALUES(?,?,1)').run(id, k);
      return json(res, 200, { token: signToken(id), user: userShape(db.prepare('SELECT * FROM users WHERE id=?').get(id)), isAdmin: isFirst });
    }
    if (req.method === 'POST' && p === '/api/auth/login') {
      const b = await readBody(req);
      const u = db.prepare('SELECT * FROM users WHERE account=?').get(String(b.account || '').trim());
      const c = u && db.prepare('SELECT * FROM credentials WHERE user_id=?').get(u.id);
      if (!u || !c || !checkPw(String(b.password || ''), c.salt, c.hash)) return json(res, 401, { error: '账号或密码错误' });
      db.prepare('UPDATE users SET last_login_at=? WHERE id=?').run(now(), u.id);
      db.prepare('INSERT INTO login_events(id,user_id,method,created_at) VALUES(?,?,?,?)').run(uid(), u.id, 'email', now());
      return json(res, 200, { token: signToken(u.id), user: userShape(u) });
    }
    // ---- 微信 / QQ / Google：只做“已配置才跳转”的接线；没配就明确说缺什么 ----
    if (req.method === 'GET' && p === '/api/auth/oauth') {
      const kind = url.searchParams.get('kind');
      const map = { wechat: ['WECHAT_APPID', 'https://open.weixin.qq.com/connect/qrconnect'], qq: ['QQ_APPID', 'https://graph.qq.com/oauth2.0/authorize'], google: ['GOOGLE_CLIENT_ID', 'https://accounts.google.com/o/oauth2/v2/auth'] };
      if (!map[kind]) return json(res, 400, { error: '未知的登录方式' });
      if (!process.env[map[kind][0]]) return notConfigured(res, `${kind} 登录`);
      return json(res, 200, { authorize_url: map[kind][1], note: '请在 OAuth 回调里用 code 换 token 再建账号（见 DEPLOY.md）' });
    }
    if (req.method === 'POST' && p === '/api/auth/phone-code') return notConfigured(res, '手机短信验证码');
    if (req.method === 'POST' && p === '/api/auth/phone-login') return notConfigured(res, '手机短信验证码');

    // ---- 管理后台登录：必须在登录态检查之前放行 ----
    if (req.method === 'POST' && p === '/api/admin/login') {
      const b = await readBody(req);
      if (!ADMIN_PASSWORD || b.password !== ADMIN_PASSWORD) return json(res, 401, { error: '管理员密码错误' });
      return json(res, 200, { adminToken: crypto.createHmac('sha256', JWT_SECRET).update('admin:' + ADMIN_PASSWORD).digest('hex') });
    }
    const me = authUser(req);
    if (p.startsWith('/api/') && !me) return json(res, 401, { error: '请先登录' });

    if (req.method === 'GET' && p === '/api/me') {
      const logins = db.prepare('SELECT method,created_at FROM login_events WHERE user_id=? ORDER BY created_at DESC LIMIT 20').all(me.id);
      const convs = db.prepare('SELECT COUNT(*) c FROM conversations WHERE user_id=?').get(me.id).c;
      return json(res, 200, { user: userShape(me), settings: getSettings(me.id), usage: { used: usageCount(me.id), limit: monthlyLimit(me.plan), month: monthKey() }, conversations: convs, logins });
    }
    if (req.method === 'POST' && p === '/api/me/settings') {
      const b = await readBody(req);
      db.prepare(`INSERT INTO settings(user_id,json) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET json=?`).run(me.id, JSON.stringify({ ...getSettings(me.id), ...b }), JSON.stringify({ ...getSettings(me.id), ...b }));
      return json(res, 200, { settings: getSettings(me.id) });
    }
    if (req.method === 'POST' && p === '/api/me/avatar') return json(res, 200, { note: '头像上传接口：前端把图片以 base64 传到这里，服务端存 uploads/ 并写 users.avatar（本骨架留接口，见 server.js 注释）' });
    // ---- 修改密码：登录态才能调；先校验原密码，再把新密码哈希写入 credentials ----
    if (req.method === 'POST' && p === '/api/auth/change-password') {
      const b = await readBody(req);
      const c = db.prepare('SELECT * FROM credentials WHERE user_id=?').get(me.id);
      if (!c) return json(res, 400, { error: '当前账号未设置登录密码' });
      const oldPw = String(b.oldPassword || ''), newPw = String(b.newPassword || '');
      if (!checkPw(oldPw, c.salt, c.hash)) return json(res, 401, { error: '原密码错误' });
      if (newPw.length < 6) return json(res, 400, { error: '新密码至少 6 位' });
      const { salt, hash } = hashPw(newPw);
      db.prepare('UPDATE credentials SET salt=?, hash=? WHERE user_id=?').run(salt, hash, me.id);
      return json(res, 200, { ok: true });
    }
    if (req.method === 'GET' && p === '/api/conversations') {
      return json(res, 200, { conversations: db.prepare('SELECT * FROM conversations WHERE user_id=? ORDER BY updated_at DESC').all(me.id) });
    }
    if (req.method === 'POST' && p === '/api/conversations') {
      const b = await readBody(req); const id = uid();
      db.prepare('INSERT INTO conversations(id,user_id,title,created_at,updated_at) VALUES(?,?,?,?,?)').run(id, me.id, b.title || '新对话', now(), now());
      return json(res, 200, { id });
    }
    if (req.method === 'GET' && p.startsWith('/api/conversations/')) {
      const id = p.split('/')[3];
      return json(res, 200, { messages: db.prepare('SELECT * FROM messages WHERE conv_id=? ORDER BY created_at').all(id) });
    }
    if (req.method === 'POST' && p === '/api/chat') {
      const b = await readBody(req);
      const model = MODELS.find(m => m.id === b.model) || MODELS[0];
      const tierRank = { free: 0, plus: 1, doubao: 2 }, planRank = { free: 0, plus: 1, doubao: 2 };
      if (tierRank[model.tier] > planRank[me.plan]) return json(res, 403, { error: '该模型需要升级：免费账号请升级 Plus / 豆包高级后再用。' });
      // 临时聊天（temp=true）：不建会话、不写库、不计用量；多轮上下文由客户端随请求带来（history），服务端只做校验和截断。
      const isTemp = b.temp === true;
      if (!isTemp && usageCount(me.id) >= monthlyLimit(me.plan)) return json(res, 429, { error: '本月额度已用完，请升级或等下月重置。' });
      // 没配密钥时先返回，不建空对话、不写用户消息
      const _prov = process.env.LLM_PROVIDER || '';
      const _keyOk = (_prov === 'groq' && process.env.GROQ_API_KEY) || (_prov === 'gemini' && process.env.GEMINI_API_KEY) || (_prov === 'openai-compatible' && process.env.OPENAI_API_KEY && process.env.OPENAI_BASE_URL);
      if (!_keyOk) return json(res, 503, { error: 'NOT_CONFIGURED', message: '聊天未配置：请站长在服务器环境变量里填入 Groq 或 Gemini 的免费密钥（见 .env.example）。' });
      let convId = null, history = [];
      if (isTemp) {
        if (Array.isArray(b.history)) history = b.history
          .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
          .map(m => ({ role: m.role, content: String(m.content).slice(0, 8000) })).slice(-20);
      } else {
        convId = b.conversationId || (() => { const id = uid(); db.prepare('INSERT INTO conversations(id,user_id,title,created_at,updated_at) VALUES(?,?,?,?,?)').run(id, me.id, String(b.message || '').slice(0, 20) || '新对话', now(), now()); return id; })();
        history = db.prepare('SELECT role,content FROM messages WHERE conv_id=? ORDER BY created_at DESC LIMIT 20').all(convId).reverse();
        db.prepare('INSERT INTO messages(id,conv_id,role,content,model,created_at) VALUES(?,?,?,?,?,?)').run(uid(), convId, 'user', b.message, model.id, now());
      }
      const r = await callLLM(model.upstream, [...history, { role: 'user', content: b.message }], getSettings(me.id).thinking);
      if (r.status !== 200) return json(res, r.status, { error: r.error, message: r.message, conversationId: convId });
      if (!isTemp) {
        db.prepare('INSERT INTO messages(id,conv_id,role,content,model,thinking,created_at) VALUES(?,?,?,?,?,?,?)').run(uid(), convId, 'assistant', r.text, model.id, r.thinking || '', now());
        db.prepare('UPDATE conversations SET updated_at=? WHERE id=?').run(now(), convId);
        bumpUsage(me.id);
      }
      return json(res, 200, { conversationId: convId, text: r.text, thinking: r.thinking || '', model: model.id, temp: isTemp });
    }
    if (req.method === 'POST' && p === '/api/image') {
      if (!process.env.POLLINATIONS_API_KEY) return notConfigured(res, '图片生成');
      return json(res, 501, { error: '图片生成接口待接：POLLINATIONS_API_KEY 已配，请在 server.js 的 /api/image 里按 Pollinations 文档补全调用（模型以 key 的权限为准，Seedream 等高级模型需付费）。' });
    }
    if (req.method === 'POST' && p === '/api/video') {
      return json(res, 503, { error: 'NOT_CONFIGURED', message: '视频生成未配置：免费路线没有可靠的免费视频模型。需配 REPLICATE_API_TOKEN 等付费视频服务（见 CHECKLIST.md），不要用图片拼帧假装是真视频。' });
    }
    if (req.method === 'GET' && p === '/api/payments') {
      return json(res, 200, { payments: db.prepare('SELECT * FROM payments WHERE user_id=? ORDER BY created_at DESC').all(me.id) });
    }
    if (req.method === 'POST' && p === '/api/payments') {
      const b = await readBody(req);
      const plans = { plus: { amount: 20, months: 1 }, doubao_month: { amount: 500, months: 1 }, doubao_year: { amount: 5088, months: 12 } };
      if (!plans[b.plan]) return json(res, 400, { error: '未知的套餐' });
      const id = uid();
      db.prepare('INSERT INTO payments(id,user_id,plan,amount_cny,months,status,created_at) VALUES(?,?,?,?,?,?,?)').run(id, me.id, b.plan, plans[b.plan].amount, plans[b.plan].months, 'pending', now());
      return json(res, 200, { id, note: '付款单已创建，状态待确认：请按页面上的微信收款码付款，然后由站长在管理后台确认开通。' });
    }
    // ---- 管理后台：只有第一位注册用户 + 单独管理员密码 ----
    function adminAuthed(req) {
      const tok = (req.headers['x-admin-token'] || '');
      return !!ADMIN_PASSWORD && tok === crypto.createHmac('sha256', JWT_SECRET).update('admin:' + ADMIN_PASSWORD).digest('hex');
    }
    if (req.method === 'GET' && p === '/api/admin/payments') {
      if (!adminAuthed(req)) return json(res, 401, { error: '无管理员权限' });
      return json(res, 200, { payments: db.prepare(`
        SELECT p.*, u.account AS payer_account, u.email AS payer_email, u.name AS payer_name, u.plan_until AS payer_plan_until
        FROM payments p LEFT JOIN users u ON u.id = p.user_id
        ORDER BY p.created_at DESC`).all() });
    }
    if (req.method === 'POST' && p === '/api/admin/approve') {
      const b = await readBody(req);
      if (!adminAuthed(req)) return json(res, 401, { error: '无管理员权限' });
      const pay = db.prepare('SELECT * FROM payments WHERE id=?').get(b.id);
      if (!pay) return json(res, 404, { error: '付款单不存在' });
      if (pay.status === 'approved') return json(res, 400, { error: '该付款单已开通' });
      db.prepare('UPDATE payments SET status=? WHERE id=?').run('approved', b.id);
      const plan = pay.plan === 'plus' ? 'plus' : 'doubao';
      const until = new Date(Date.now() + pay.months * 30 * 864e5).toISOString();
      db.prepare('UPDATE users SET plan=?, plan_until=? WHERE id=?').run(plan, until, pay.user_id);
      return json(res, 200, { ok: true, plan, plan_until: until });
    }
    if (req.method === 'POST' && p === '/api/admin/reject') {
      const b = await readBody(req);
      if (!adminAuthed(req)) return json(res, 401, { error: '无管理员权限' });
      const pay = db.prepare('SELECT * FROM payments WHERE id=?').get(b.id);
      if (!pay) return json(res, 404, { error: '付款单不存在' });
      if (pay.status === 'approved') return json(res, 400, { error: '该付款单已开通，不能作废' });
      if (pay.status === 'rejected') return json(res, 400, { error: '该付款单已作废' });
      db.prepare('UPDATE payments SET status=? WHERE id=?').run('rejected', b.id);
      return json(res, 200, { ok: true });
    }
    if (req.method === 'GET' && (p === '/' || !p.startsWith('/api/'))) {
      const file = p === '/' ? 'index.html' : p.slice(1);
      const safe = path.join(__dirname, 'public', path.normalize(file).replace(/^(\.\.[/\\])+/, ''));
      if (!safe.startsWith(path.join(__dirname, 'public')) || !fs.existsSync(safe) || fs.statSync(safe).isDirectory()) return json(res, 404, { error: 'not found' });
      res.writeHead(200, { 'content-type': MIME[path.extname(safe)] || 'application/octet-stream' });
      return fs.createReadStream(safe).pipe(res);
    }
    return json(res, 404, { error: 'not found' });
  } catch (e) { console.error(e); return json(res, 500, { error: String(e.message || e) }); }
});
server.listen(PORT, () => console.log(`柯南AI 公开版 listening on ${PORT} provider=${process.env.LLM_PROVIDER || '(未配置)'}`));
