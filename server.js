// 柯南AI 公开版骨架 —— 标准 Node 后端（零第三方依赖，仅用 Node 标准库）。
// 设计原则：
//  - 所有需要外部服务的功能（聊天/图片/视频/OAuth/短信）都走环境变量里的标准 API，
//    没配密钥就明确返回 503 NOT_CONFIGURED，绝不假装能用。
//  - 不复制 Muse 原应用的任何数据：部署后是空数据库，账号、聊天、付款都从零开始。
//  - 模型分层（2026-12-01 两轮调研后定稿，额度以各厂商官网为准，见 .env.example）：
//    免费档只放确实有免费额度的模型（全部无需绑卡）：Groq（gpt-oss-120b/20b，1000 次/天）、
//    Gemini 3 Flash（1500 次/天）、OpenRouter :free 模型（50 次/天）+ openrouter/free 自动路由、
//    Pollinations（匿名 100 次/天）、Cerebras（Qwen3 235B / GPT-OSS 120B，100万 tokens/天）、
//    NVIDIA NIM（Nemotron 3 Ultra，40 次/分钟，仅限测试评估）、ChatAnywhere（GPT-4o-mini，
//    200 次/天，GitHub 开源项目 chatanywhere/GPT_API_free，免费 key 仅限个人非商业）、
//    Zhipu GLM（GLM-4.7-Flash 免费，200K 上下文）、
//    SiliconFlow（Qwen3-32B，注册赠金 ¥14 / $1）、glhf.chat（Llama 3.1 70B / Mixtral 8x7B，
//    免费不限量）、SambaNova（Llama 3.3 70B / gpt-oss-120b，每模型 20 次/天）、
//    Cloudflare Workers AI（Llama 3.3 70B / 3.1 8B，每天 10000 Neurons 免费额度）。
//    第 3 轮（2026-12-01，真端点核实后接入）：Cohere（Command A / A+，试用 key 免费，
//    1000 次/月、20 次/分钟，仅限评估/开发用途，不能用于生产/商业）、Agnes AI
//    （agnes-3.0-flash，免费 key $0 限时免费、文本 20 次/分钟；另有免费图片
//    agnes-image-2.1-flash 和免费视频 agnes-video-2.5-flash）、AI Horde 文本
//    （匿名免 key，志愿者 GPU 池，社区小模型、排队慢，只做最后兜底）。
//    第 5 轮（2026-12-01，OpenRouter 官方 :free 列表实测定价 0 后接入）：
//    Nemotron 3 Ultra 550B、Nemotron 3 Nano Reasoning、Ernie 5.5 Flash、Nemotron 3.5 Lightning。
//    免费档只能聊天和生成图片，免费视频每月限 3 条且只走免费渠道（VIDEO_FREE_MONTHLY=0 可关掉）。
//    Mistral 免费 API 已于 2026-11 初取消（Free mode 不再含 API 访问，调接口返回 402），不接；
//    Chutes 免费层已于 2026-03-15 取消（官网定价页 FAQ 明确“目前不提供免费层”），不接；
//    Together 无免费试用（首次充值最低 $15）、Fireworks 只有 $1 一次性赠金且聊天接口返回 404、
//    Nebius 试用 $1 但开户必须绑卡、Hyperbolic 免费档不能调推理（需一次性存 $5 升 Pro），都不接；
//    Novita 的 Ling 3.0/3.1 Flash 在 Novita 官网标价 $0.06/$0.18、$0.30/$0.90 每百万 tokens
//    （2026-11-30 核实，8 月的“限时免费”已结束），不是免费渠道，不接——$0 的 Ling 变体只在
//    OpenRouter :free 里（inclusionai/ling-3.0-flash:free），OpenRouter 免费渠道本服务已有；
//    GitHub Models 已于 2026-07-30 下线（2026-12-01 实测：带/不带 token 请求
//    models.github.ai/inference/models 都只返回纯文本 "OK"，不是 JSON API），已从列表移除；
//    Kling API 最低 $700 套餐，不接；
//    HF Spaces ZeroGPU 的 Wan/CogVideoX 浏览器里免费，但服务端 Gradio 调用不可靠（休眠、排队、
//    需登录），不接。
//    另有 GitHub 开源免费 API 聚合项目已调研但未接入服务端：Puter（HeyPuter/puter）
//    的服务端 OpenAI 端点免费账号会返回 402，必须付费订阅；gpt4free（xtekky/gpt4free）
//    是抓取式、不可靠且有合规风险；详见 README“模型分层”。
//    DSH Go（ccch1mneyyy/dsh-go）是真实开源项目，但它只是 DeepSeek Harness 的
//    Android 客户端，不是 AI 服务、没有可接的 API；它有的功能里，语音输入已用浏览器
//    原生语音识别在前端实现，图片输入和模型切换本来就有，工具审批/智能体模式需要
//    另外跑 DSH 服务并配付费 DeepSeek key，本服务不接。
//    Plus 档放 2026 年底真正最强的那批模型：Fable 5.2、GPT-5.5、Opus 4.8、
//    Gemini 3.1 Pro、DeepSeek V4 Pro，以及 OpenRouter Fusion（多模型并行+评审合成，
//    在 DRACO 评测里超过所有单模型）；全部经 OpenRouter / DeepSeek 官方接口调用，
//    要站长配好 key 并充值后才能用，没配就返回 503，不挂假名字、不伪造回答。
//  - 视频只接“真能出逼真会动视频”的模型（Wan / LTX / Veo / Kling / Seedance / MiniMax，
//    带原生动作，带声音的优先），幻灯片、拼帧、图片平移一律不算视频。免费渠道聚合：
//    智谱 CogVideoX-Flash（免费，免费渠道首位）、Magic Hour（注册即送免费额度，
//    无需绑卡，LTX 2.5 480p 可走免费档）、Agnes Video 2.5 Flash（免费 key $0 限时免费，
//    视频 1 次/分钟）；付费渠道：SiliconFlow Wan 2.2（注册赠金
//    ¥14/$1，约 $0.29/条）、Replicate、fal、Gemini Veo 3.1、Hugging Face（2026 年秋起
//    HF 免费额度已取消，必须买额度或开 PRO）。Kling/Pika/Luma/Runway 网页版免费额度和
//    Google Flow 都是网页版、没有可调 API，不在此列；Pollinations 视频官方文档未公布
//    REST 形态，暂不接。
//  - 视频是异步长任务：服务端向多个渠道依次提交，某个渠道额度用完/报错就自动换下一个；
//    规定时间内没出结果返回 202 + 任务 id，前端轮询 /api/video/job/:id。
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
CREATE TABLE IF NOT EXISTS usage_media(user_id TEXT, month TEXT, kind TEXT, count INTEGER, PRIMARY KEY(user_id, month, kind));
CREATE TABLE IF NOT EXISTS plugins(user_id TEXT, key TEXT, enabled INTEGER, PRIMARY KEY(user_id, key));
-- 第 5 轮新增：用户自带 key（BYOK，AES 加密存）、参考照片、媒体库、项目、邀请
CREATE TABLE IF NOT EXISTS user_keys(user_id TEXT, provider TEXT, enc TEXT, updated_at TEXT, PRIMARY KEY(user_id, provider));
CREATE TABLE IF NOT EXISTS reference_photos(id TEXT PRIMARY KEY, user_id TEXT, path TEXT, created_at TEXT);
CREATE TABLE IF NOT EXISTS media_library(id TEXT PRIMARY KEY, user_id TEXT, kind TEXT, url TEXT, prompt TEXT, created_at TEXT);
CREATE TABLE IF NOT EXISTS projects(id TEXT PRIMARY KEY, user_id TEXT, name TEXT, created_at TEXT);
`);
// 迁移：token_version（会话吊销用）。改密码 / “退出其他设备”时 +1，旧 token 立即失效；
// 老库没有这列时补上（已存在则忽略），默认 0 与旧 token 的 v=0 一致，老 token 继续有效。
try { db.exec(`ALTER TABLE users ADD COLUMN token_version INTEGER DEFAULT 0`); } catch {}
// 第 5 轮迁移：推荐码 / 2FA / 应用 PIN / 登录设备信息 / 对话所属项目（老库补列，已存在则忽略）。
try { db.exec(`ALTER TABLE users ADD COLUMN referral_code TEXT`); } catch {}
try { db.exec(`ALTER TABLE users ADD COLUMN referred_by TEXT`); } catch {}
try { db.exec(`ALTER TABLE users ADD COLUMN totp_secret TEXT`); } catch {}
try { db.exec(`ALTER TABLE users ADD COLUMN totp_enabled INTEGER DEFAULT 0`); } catch {}
try { db.exec(`ALTER TABLE users ADD COLUMN app_pin_hash TEXT`); } catch {}
try { db.exec(`ALTER TABLE login_events ADD COLUMN ip TEXT`); } catch {}
try { db.exec(`ALTER TABLE login_events ADD COLUMN user_agent TEXT`); } catch {}
try { db.exec(`ALTER TABLE conversations ADD COLUMN project_id TEXT`); } catch {}
// 老账号补推荐码（新注册时生成；老账号首次用到时生成）。
for (const u of db.prepare(`SELECT id FROM users WHERE referral_code IS NULL OR referral_code=''`).all()) {
  try { db.prepare(`UPDATE users SET referral_code=? WHERE id=?`).run(makeReferralCode(), u.id); } catch {}
}
function makeReferralCode() {
  return crypto.randomBytes(4).toString('hex').slice(0, 6).toUpperCase();
}
const BUILTIN_PLUGINS = ['web-search', 'file-reader', 'image-edit', 'calendar'];
const uid = () => crypto.randomUUID();
const now = () => new Date().toISOString();
const monthKey = () => now().slice(0, 7);

// ---- 密码：scrypt 哈希；会话：HMAC 签名 token（30 天有效，移动端常用）----
// token 里带 v=token_version：改密码 / 退出其他设备时服务端把 users.token_version +1，
// 旧 token 的 v 对不上就失效（之前是纯无状态 token，改密码也吊销不了其他设备）。
function hashPw(pw, salt = crypto.randomBytes(16).toString('hex')) {
  return { salt, hash: crypto.scryptSync(pw, salt, 64).toString('hex') };
}
function checkPw(pw, salt, hash) {
  return crypto.timingSafeEqual(Buffer.from(crypto.scryptSync(pw, salt, 64).toString('hex')), Buffer.from(hash));
}
// __SECURITY_START__
// 用户密钥 / 2FA 密钥 / PIN：纯函数（只依赖 JWT_SECRET），kenan-verify/test.js 提取本块直接单测。
//  - 用户自带 key 用 AES-256-GCM 加密存库（密钥由 JWT_SECRET 派生），格式 v1:iv:tag:ciphertext（base64）。
//  - 2FA 用 TOTP（RFC 6238，SHA1，30 秒步长，6 位，校验时前后各容忍 1 步）。
//  - 应用 PIN 只存 SHA-256 哈希，不存明文。
function secretKey() { return crypto.createHash('sha256').update(String(JWT_SECRET)).digest(); }
function encryptSecret(plain) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', secretKey(), iv);
  const data = Buffer.concat([c.update(String(plain), 'utf8'), c.final()]);
  const tag = c.getAuthTag();
  return ['v1', iv.toString('base64'), tag.toString('base64'), data.toString('base64')].join(':');
}
function decryptSecret(enc) {
  try {
    const parts = String(enc || '').split(':');
    if (parts.length !== 4 || parts[0] !== 'v1') return null;
    const d = crypto.createDecipheriv('aes-256-gcm', secretKey(), Buffer.from(parts[1], 'base64'));
    d.setAuthTag(Buffer.from(parts[2], 'base64'));
    return Buffer.concat([d.update(Buffer.from(parts[3], 'base64')), d.final()]).toString('utf8');
  } catch { return null; }
}
const B32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function base32Encode(buf) {
  let out = '', bits = 0, val = 0;
  for (const byte of buf) { val = (val << 8) | byte; bits += 8; while (bits >= 5) { out += B32_ALPHABET[(val >>> (bits - 5)) & 31]; bits -= 5; } }
  if (bits > 0) out += B32_ALPHABET[(val << (5 - bits)) & 31];
  while (out.length % 8) out += '=';
  return out;
}
function base32Decode(str) {
  const clean = String(str || '').toUpperCase().replace(/=+$/, '').replace(/[^A-Z2-7]/g, '');
  let bits = 0, val = 0;
  const bytes = [];
  for (const ch of clean) { val = (val << 5) | B32_ALPHABET.indexOf(ch); bits += 5; if (bits >= 8) { bytes.push((val >>> (bits - 8)) & 255); bits -= 8; } }
  return Buffer.from(bytes);
}
// timeMs 可注入（测试用固定时间）；stepOffset -1/0/1 容忍时钟偏差。
function totpCode(secret, timeMs = Date.now(), stepOffset = 0) {
  const key = base32Decode(secret);
  const step = Math.floor(timeMs / 30000) + stepOffset;
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(step));
  const h = crypto.createHmac('sha1', key).update(msg).digest();
  const off = h[h.length - 1] & 0x0f;
  const code = ((h[off] & 0x7f) << 24 | (h[off + 1] & 0xff) << 16 | (h[off + 2] & 0xff) << 8 | (h[off + 3] & 0xff)) % 1000000;
  return String(code).padStart(6, '0');
}
function verifyTotp(secret, code, timeMs = Date.now()) {
  const c = String(code || '').trim();
  if (!/^\d{6}$/.test(c)) return false;
  return [-1, 0, 1].some(off => { try { return crypto.timingSafeEqual(Buffer.from(totpCode(secret, timeMs, off)), Buffer.from(c)); } catch { return false; } });
}
function hashPin(pin) { return crypto.createHash('sha256').update('kenan-pin:' + String(pin)).digest('hex'); }
function checkPin(pin, hash) {
  if (!hash) return false;
  try { return crypto.timingSafeEqual(Buffer.from(hashPin(pin)), Buffer.from(hash)); } catch { return false; }
}
// __SECURITY_END__
// 短期令牌（2FA 第二步用）：HMAC 签名，5 分钟有效，用途写死在 purpose 里防串用。
function signTempToken(userId, purpose, seconds = 300) {
  const exp = Date.now() + seconds * 1000;
  const body = Buffer.from(JSON.stringify({ sub: userId, p: purpose, exp })).toString('base64url');
  return body + '.' + crypto.createHmac('sha256', JWT_SECRET).update(body).digest('base64url');
}
function verifyTempToken(tok, purpose) {
  try {
    const [body, sig] = String(tok || '').split('.');
    if (!body || !sig) return null;
    const expect = crypto.createHmac('sha256', JWT_SECRET).update(body).digest('base64url');
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expect))) return null;
    const d = JSON.parse(Buffer.from(body, 'base64url').toString());
    if (d.p !== purpose || Date.now() > d.exp) return null;
    return d.sub;
  } catch { return null; }
}
// 登录记录用：客户端 IP（代理头优先）与 UA，设备管理页展示用。
function clientIp(req) { return String((req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket?.remoteAddress || '').slice(0, 64); }
function clientUA(req) { return String(req.headers['user-agent'] || '').slice(0, 200); }
function signToken(userId) {
  const v = db.prepare('SELECT token_version FROM users WHERE id=?').get(userId)?.token_version || 0;
  const exp = Date.now() + 30 * 864e5;
  const body = Buffer.from(JSON.stringify({ sub: userId, v, exp })).toString('base64url');
  return body + '.' + crypto.createHmac('sha256', JWT_SECRET).update(body).digest('base64url');
}
function verifyToken(tok) {
  try {
    const [body, sig] = String(tok || '').split('.');
    const expect = crypto.createHmac('sha256', JWT_SECRET).update(body).digest('base64url');
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expect))) return null;
    const p = JSON.parse(Buffer.from(body, 'base64url').toString());
    return p.exp > Date.now() ? p : null;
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
  const p = verifyToken((req.headers.authorization || '').replace(/^Bearer /, ''));
  if (!p) return null;
  const u = db.prepare('SELECT * FROM users WHERE id=?').get(p.sub);
  if (!u) return null;
  if ((u.token_version || 0) !== (p.v || 0)) return null; // 已被改密码 / 退出其他设备吊销
  return u;
}
function userShape(u) {
  return { id: u.id, account: u.account, name: u.name, email: u.email, phone: u.phone, avatar: u.avatar, plan: u.plan, plan_until: u.plan_until, age_group: u.age_group };
}
function getSettings(userId) {
  const row = db.prepare('SELECT json FROM settings WHERE user_id=?').get(userId);
  // language：界面语言（zh/en/ja），前端 i18n 用；theme：system/light/dark；accent：强调色。
  // customInstructions/responseStyle/nickname：自定义指令，真的拼进每次聊天的 system prompt。
  // referenceHistory：新对话是否引用同对话的历史；saveHistory：关掉后新对话不保存（像临时聊天）。
  // improveModel：是否允许用对话改进模型（公开版不拿对话训练，开关只作偏好记录）。
  // notifyChat/notifyUsage：浏览器通知开关；voice/voiceLang/readAloud：语音朗读相关。
  const d = { theme: 'system', accent: 'blue', nickname: '', language: 'zh', homeSuggestions: true, webSearch: true, librarySearch: true, visualAnswer: true, voice: 'Rindao', voiceModel: 'Live', voiceLang: 'auto', readAloud: false, voiceChat: false, backgroundChat: true, defaultAssistant: false, adPersonalization: true, thinking: 'ultra', customInstructions: '', responseStyle: '', referenceHistory: true, saveHistory: true, improveModel: false, notifyChat: true, notifyUsage: true, appLock: false, appLockMinutes: 5 };
  return row ? { ...d, ...JSON.parse(row.json) } : d;
}
// 个性化 system prompt：昵称 + 自定义指令 + 回复风格 + 保存的记忆（memories 表，最多 10 条）。
// 有内容时才拼进 callLLM 的 system 消息；没填时不影响原有行为。
function personalizationText(userId) {
  const s = getSettings(userId);
  const parts = [];
  if (s.nickname) parts.push(`用户希望你称呼他/她为「${String(s.nickname).slice(0, 30)}」。`);
  if (s.customInstructions) parts.push(`关于用户，你需要知道：${String(s.customInstructions).slice(0, 1000)}`);
  if (s.responseStyle) parts.push(`回答风格要求：${String(s.responseStyle).slice(0, 1000)}`);
  const mems = db.prepare('SELECT text FROM memories WHERE user_id=? ORDER BY updated_at DESC LIMIT 10').all(userId);
  if (mems.length) parts.push('用户保存的记忆：\n' + mems.map(m => '- ' + m.text).join('\n'));
  return parts.join('\n');
}
function bumpUsage(userId) {
  db.prepare(`INSERT INTO usage(user_id,month,count) VALUES(?,?,1)
    ON CONFLICT(user_id,month) DO UPDATE SET count=count+1`).run(userId, monthKey());
}
function usageCount(userId) {
  return db.prepare('SELECT count FROM usage WHERE user_id=? AND month=?').get(userId, monthKey())?.count || 0;
}
// 免费版每月 100 次，Plus 1000 次，豆包高级 60000 额度（按 1 次聊天 = 1 额度计，见 README）。
// 推荐奖励：每成功邀请 1 人 +50 次/月，上限 +500（userId 传了才算，不传保持旧口径）。
function monthlyLimit(plan, userId) {
  const base = plan === 'doubao' ? 60000 : plan === 'plus' ? 1000 : 100;
  if (!userId) return base;
  try {
    const n = db.prepare(`SELECT COUNT(*) c FROM users WHERE referred_by=(SELECT referral_code FROM users WHERE id=?)`).get(userId)?.c || 0;
    return base + Math.min(n * 50, 500);
  } catch { return base; }
}
// ---- 用户自带 key（BYOK）：用户自己的免费 key 存在 user_keys（AES 加密），
// 服务端没配该渠道时顶上；密钥只在本次请求解密进内存，接口永远不回显明文。
// provider → 环境变量名（与 MODELS 的 keyEnv 对应；cloudflare 还要账号 ID，见下）。
const USER_KEY_ENV = {
  groq: 'GROQ_API_KEY', cerebras: 'CEREBRAS_API_KEY', gemini: 'GEMINI_API_KEY',
  openrouter: 'OPENROUTER_API_KEY', deepseek: 'DEEPSEEK_API_KEY', chatanywhere: 'CHATANYWHERE_API_KEY',
  cohere: 'COHERE_API_KEY', agnes: 'AGNES_API_KEY', zhipu: 'ZHIPU_API_KEY',
  siliconflow: 'SILICONFLOW_API_KEY', glhf: 'GLHF_API_KEY', sambanova: 'SAMBANOVA_API_KEY',
  nvidia: 'NVIDIA_API_KEY', cloudflare: 'CLOUDFLARE_API_TOKEN', pollinations: 'OPENAI_API_KEY',
  github: null, // GitHub PAT 只用于连接器（仓库搜索），不参与聊天
};
const USER_KEY_PROVIDERS = Object.keys(USER_KEY_ENV);
function loadUserKeys(userId) {
  const out = {};
  try {
    for (const r of db.prepare(`SELECT provider, enc FROM user_keys WHERE user_id=?`).all(userId)) {
      const v = decryptSecret(r.enc);
      if (v) out[r.provider] = v;
    }
  } catch {}
  return out;
}
// 取某环境变量：服务端已配用服务端的；没配则用用户自己的 key（userKeys 按 provider 索引）。
function envKey(name, userKeys) {
  if (process.env[name]) return process.env[name];
  if (!userKeys) return undefined;
  const prov = Object.keys(USER_KEY_ENV).find(p => USER_KEY_ENV[p] === name);
  return prov ? userKeys[prov] : undefined;
}
// ---- 图片 / 视频用量（按月、按种类计；只统计成功生成的）----
// 图片：免费 20 张/月，Plus 200 张/月，豆包高级 2000 张/月。
// 视频：免费每月 VIDEO_FREE_MONTHLY 条（默认 3 条，仅免费渠道；设为 0 则免费账号不能生成视频），
// Plus 30 条/月，豆包高级 100 条/月。
function mediaLimit(plan, kind) {
  if (kind === 'image') return plan === 'doubao' ? 2000 : plan === 'plus' ? 200 : 20;
  return plan === 'doubao' ? 100 : plan === 'plus' ? 30 : Number(process.env.VIDEO_FREE_MONTHLY || 3);
}
function mediaCount(userId, kind) {
  return db.prepare('SELECT count FROM usage_media WHERE user_id=? AND month=? AND kind=?').get(userId, monthKey(), kind)?.count || 0;
}
// 媒体库记录：图片 data URL 落盘为 uploads/media-<id>.jpg（不把 base64 存库）；
// 远程视频 URL 直接存。失败不抛错（不影响主流程）。
function recordMedia(userId, kind, url, prompt) {
  try {
    let storeUrl = url;
    const m = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(url || ''));
    if (m) {
      const name = `media-${uid()}.${m[1] === 'jpeg' ? 'jpg' : m[1]}`;
      fs.writeFileSync(path.join(__dirname, 'uploads', name), Buffer.from(m[2], 'base64'));
      storeUrl = '/uploads/' + name;
    }
    db.prepare('INSERT INTO media_library(id,user_id,kind,url,prompt,created_at) VALUES(?,?,?,?,?,?)').run(uid(), userId, kind, storeUrl, String(prompt || '').slice(0, 200), now());
  } catch {}
}
function bumpMedia(userId, kind) {
  db.prepare(`INSERT INTO usage_media(user_id,month,kind,count) VALUES(?,?,?,1)
    ON CONFLICT(user_id,month,kind) DO UPDATE SET count=count+1`).run(userId, monthKey(), kind);
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function fetchWithTimeout(url, opts = {}, ms = 60000) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  // 外部信号（对冲竞速时取消落选者、流式客户端断开时取消上游）：任一 abort 都取消本次请求。
  const onExtAbort = () => c.abort();
  const ext = opts.signal;
  if (ext) { if (ext.aborted) c.abort(); else ext.addEventListener('abort', onExtAbort, { once: true }); }
  try { return await fetch(url, { ...opts, signal: c.signal }); }
  finally { clearTimeout(t); if (ext) ext.removeEventListener('abort', onExtAbort); }
}

// ---- 模型目录：按“真实可调用的模型 + 真实免费额度”分层 ----
// 每个模型自带 provider（调用哪个接口）+ upstream（上游模型名）+ keyEnv（需要的环境变量）。
// callLLM 按模型分发；全局 LLM_PROVIDER 只作为 Pollinations 默认路由的兼容保留。
// 免费档：Groq gpt-oss（1000 次/天）、Gemini 3 Flash（1500 次/天）、OpenRouter :free
// （50 次/天）、Pollinations（匿名 100 次/天）、Cohere 试用（1000 次/月，仅限评估/开发）、
// Agnes 3.0 Flash（$0 限时免费，20 次/分钟）、AI Horde 文本（匿名免 key，最后兜底）。
// Plus 档：2026 年底真正最强的那批，
// 经 OpenRouter / DeepSeek 官方接口调用，需站长配 key 并充值；没配返回 503。
const MODELS = [
  // ---- 免费：普通模型，只能聊天（图片走 IMAGE_MODELS）----
  { id: 'groq-gpt-oss-120b', label: 'Groq · GPT-OSS 120B（免费）', tier: 'free', provider: 'groq', upstream: 'openai/gpt-oss-120b', keyEnv: 'GROQ_API_KEY', note: 'Groq 免费：1000 次/天' },
  { id: 'groq-gpt-oss-20b', label: 'Groq · GPT-OSS 20B（免费·快速）', tier: 'free', provider: 'groq', upstream: 'openai/gpt-oss-20b', keyEnv: 'GROQ_API_KEY', note: 'Groq 免费：1000 次/天' },
  { id: 'groq-qwen3-27b', label: 'Groq · Qwen3 27B（免费）', tier: 'free', provider: 'groq', upstream: 'qwen/qwen3.8-27b', keyEnv: 'GROQ_API_KEY', note: 'Groq 免费：1000 次/天' },
  { id: 'gemini-3-flash', label: 'Google · Gemini 3 Flash（免费）', tier: 'free', provider: 'gemini', upstream: 'gemini-3-flash', keyEnv: 'GEMINI_API_KEY', note: 'Gemini 免费：1500 次/天' },
  { id: 'openrouter-gemma4-free', label: 'OpenRouter · Gemma 4 31B（免费）', tier: 'free', provider: 'openrouter', upstream: 'google/gemma-4-31b-it:free', keyEnv: 'OPENROUTER_API_KEY', note: 'OpenRouter 免费：50 次/天' },
  { id: 'openrouter-nemotron-free', label: 'OpenRouter · Nemotron 3 Super（免费）', tier: 'free', provider: 'openrouter', upstream: 'nvidia/nemotron-3-super:free', keyEnv: 'OPENROUTER_API_KEY', note: 'OpenRouter 免费：50 次/天' },
  { id: 'cerebras-qwen3-235b', label: 'Cerebras · Qwen3 235B（免费·最强免费）', tier: 'free', provider: 'cerebras', upstream: 'qwen-3-235b-a22b-instruct-2507', keyEnv: 'CEREBRAS_API_KEY', note: 'Cerebras 免费：100万 tokens/天' },
  { id: 'cerebras-gpt-oss-120b', label: 'Cerebras · GPT-OSS 120B（免费·极速）', tier: 'free', provider: 'cerebras', upstream: 'gpt-oss-120b', keyEnv: 'CEREBRAS_API_KEY', note: 'Cerebras 免费：100万 tokens/天，约3000 tokens/秒' },
  { id: 'nvidia-nemotron-3-ultra', label: 'NVIDIA · Nemotron 3 Ultra（免费）', tier: 'free', provider: 'nvidia', upstream: 'nvidia/nemotron-3-ultra', keyEnv: 'NVIDIA_API_KEY', note: 'NVIDIA NIM 免费：40 次/分钟（仅限测试评估）' },
  { id: 'chatanywhere-gpt-4o-mini', label: 'ChatAnywhere · GPT-4o-mini（免费）', tier: 'free', provider: 'chatanywhere', upstream: 'gpt-4o-mini', keyEnv: 'CHATANYWHERE_API_KEY', note: 'ChatAnywhere 免费：200 次/天（仅限个人非商业）' },
  { id: 'pollinations-openai', label: 'Pollinations · GPT-OSS 120B（免费）', tier: 'free', provider: 'openai-compatible', upstream: process.env.OPENAI_MODEL || 'openai', keyEnv: 'OPENAI_API_KEY', note: 'Pollinations：匿名 100 次/天' },
  // ---- 第 2 轮（2026-12-01，GitHub 深挖）：Zhipu、SiliconFlow、glhf、SambaNova、Cloudflare、OpenRouter 自动路由 ----
  // OVHcloud 免 key 渠道同日线上实测不可用，已移除（见下文 OVH 注释）。
  // GitHub Models 已于 2026-07-30 下线，已从列表移除：2026-12-01 实测带/不带 token 请求
  // models.github.ai/inference/models 都只返回纯文本 "OK"（不是 JSON API 响应）。
  // ---- 第 3 轮（2026-12-01，真端点核实后接入）----
  // Cohere：注册即自动发试用 key，免费，1000 次/月、20 次/分钟；仅限评估/开发用途，
  // 不能用于生产/商业。OpenAI 兼容端点实测：未带 key 调 /compatibility/v1/chat/completions 返回 401。
  { id: 'cohere-command-a', label: 'Cohere · Command A（免费）', tier: 'free', provider: 'cohere', upstream: 'command-a-03-2025', keyEnv: 'COHERE_API_KEY', note: 'Cohere 试用：1000 次/月（仅限评估/开发）' },
  { id: 'cohere-command-a-plus', label: 'Cohere · Command A+（免费）', tier: 'free', provider: 'cohere', upstream: 'command-a-plus-05-2026', keyEnv: 'COHERE_API_KEY', note: 'Cohere 试用：1000 次/月（仅限评估/开发）' },
  // Agnes AI：新加坡厂商，platform.agnes-ai.com 注册领免费 key，无需绑卡；agnes-3.0-flash
  // 标价 $0.05/$0.15 每百万 tokens、当前免费期 $0（限时推广，可能结束），文本 20 次/分钟。
  // OpenAI 兼容端点实测：未带 key 调 /v1/chat/completions 返回 401 JSON（Token not provided）。
  { id: 'agnes-3.0-flash', label: 'Agnes · 3.0 Flash（免费·限时）', tier: 'free', provider: 'agnes', upstream: 'agnes-3.0-flash', keyEnv: 'AGNES_API_KEY', note: 'Agnes 免费：$0 限时，20 次/分钟' },
  // OVHcloud AI Endpoints（2026-12-01 线上实测已下线，已从列表移除）：
//    ① 带占位符 Authorization: Bearer anonymous → 403 "Forbidden: authentication failed"；
//    ② 不带 Authorization 头时匿名确实能进（GET /v1/models 返回 200），但聊天接口在共享出口 IP 下
//       持续 429（2 次/分钟/IP/模型，95 秒空闲后、从未调过的模型仍 429）；
//    ③ 有 key 的档要 Public Cloud 项目 + 绑支付方式，按量计费，不是免费渠道。
//    另：Qwen3-32B 这个模型 ID 在 OVH 上不存在（404 model_not_found），真实 ID 是 Qwen3.8-27B。
//    零 key 兜底只走 Pollinations（OPENAI_API_KEY，线上已验证能聊天）。
  // Zhipu（智谱）GLM：免费 Flash 模型，国内站 bigmodel.cn 领取。
  { id: 'zhipu-glm-4.7-flash', label: '智谱 · GLM-4.7-Flash（免费）', tier: 'free', provider: 'zhipu', upstream: 'glm-4.7-flash', keyEnv: 'ZHIPU_API_KEY', note: 'Zhipu 免费：200K 上下文' },
  { id: 'zhipu-glm-4-flash', label: '智谱 · GLM-4-Flash（免费）', tier: 'free', provider: 'zhipu', upstream: 'glm-4-flash-250414', keyEnv: 'ZHIPU_API_KEY', note: 'Zhipu 免费' },
  // SiliconFlow（硅基流动）：注册赠金 ¥14（国内站）/ $1（国际站），无需绑卡。
  { id: 'siliconflow-qwen3-32b', label: 'SiliconFlow · Qwen3 32B（免费赠金）', tier: 'free', provider: 'siliconflow', upstream: 'Qwen/Qwen3-32B', keyEnv: 'SILICONFLOW_API_KEY', note: 'SiliconFlow：注册赠金 ¥14/$1' },
  // glhf.chat：邮箱注册、无需绑卡，Llama 3.1 70B / Mixtral 8x7B 免费不限量。
  { id: 'glhf-llama-3.1-70b', label: 'glhf · Llama 3.1 70B（免费不限量）', tier: 'free', provider: 'glhf', upstream: 'meta-llama/Meta-Llama-3.1-70B-Instruct', keyEnv: 'GLHF_API_KEY', note: 'glhf 免费：不限量' },
  { id: 'glhf-mixtral-8x7b', label: 'glhf · Mixtral 8x7B（免费不限量）', tier: 'free', provider: 'glhf', upstream: 'mistralai/Mixtral-8x7B-Instruct-v0.1', keyEnv: 'GLHF_API_KEY', note: 'glhf 免费：不限量' },
  // SambaNova Cloud：免费档每模型 20 次/天，无需绑卡。
  { id: 'sambanova-llama-3.3-70b', label: 'SambaNova · Llama 3.3 70B（免费）', tier: 'free', provider: 'sambanova', upstream: 'Meta-Llama-3.3-70B-Instruct', keyEnv: 'SAMBANOVA_API_KEY', note: 'SambaNova 免费：20 次/天' },
  { id: 'sambanova-gpt-oss-120b', label: 'SambaNova · GPT-OSS 120B（免费）', tier: 'free', provider: 'sambanova', upstream: 'gpt-oss-120b', keyEnv: 'SAMBANOVA_API_KEY', note: 'SambaNova 免费：20 次/天' },
  // Cloudflare Workers AI：免费 10000 Neurons/天，无需绑卡。
  { id: 'cloudflare-llama-3.3-70b', label: 'Cloudflare · Llama 3.3 70B（免费）', tier: 'free', provider: 'cloudflare', upstream: '@cf/meta/llama-3.3-70b-instruct-fp8-fast', keyEnv: 'CLOUDFLARE_API_TOKEN', note: 'Cloudflare 免费：10000 Neurons/天' },
  { id: 'cloudflare-llama-3.1-8b', label: 'Cloudflare · Llama 3.1 8B（免费·轻量）', tier: 'free', provider: 'cloudflare', upstream: '@cf/meta/llama-3.1-8b-instruct-fp8-fast', keyEnv: 'CLOUDFLARE_API_TOKEN', note: 'Cloudflare 免费：10000 Neurons/天' },
  // OpenRouter 自动路由：openrouter/free 让 OpenRouter 在所有免费模型里自动选一个可用的。
  { id: 'openrouter-free-auto', label: 'OpenRouter · 免费自动路由（免费）', tier: 'free', provider: 'openrouter', upstream: 'openrouter/free', keyEnv: 'OPENROUTER_API_KEY', note: 'OpenRouter 免费：自动路由' },
  // 第 4 轮（2026-12-01，OpenRouter /api/v1/models 实时清单核实：以下 4 个当时在 :free 列表里，
  // pricing 全 0；免费列表会轮换，未配 key 或下线时按未配置处理、自动兜底）。
  // Nemotron 3 Ultra 550B 是当时免费档参数量最大的模型；Nano-Omni 30B Reasoning 是推理专用小模型。
  { id: 'openrouter-nemotron-ultra-550b', label: 'OpenRouter · Nemotron 3 Ultra 550B（免费·超大）', tier: 'free', provider: 'openrouter', upstream: 'nvidia/nemotron-3-ultra-550b-a55b:free', keyEnv: 'OPENROUTER_API_KEY', note: 'OpenRouter 免费：550B 旗舰' },
  { id: 'openrouter-nemotron-reasoning', label: 'OpenRouter · Nemotron 推理 30B（免费·推理）', tier: 'free', provider: 'openrouter', upstream: 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free', keyEnv: 'OPENROUTER_API_KEY', note: 'OpenRouter 免费：推理专用' },
  { id: 'openrouter-ernie-5.5-flash', label: 'OpenRouter · 文心 5.5 Flash（免费）', tier: 'free', provider: 'openrouter', upstream: 'baidu/ernie-5.5-flash-preview:free', keyEnv: 'OPENROUTER_API_KEY', note: 'OpenRouter 免费' },
  { id: 'openrouter-nemotron-lightning', label: 'OpenRouter · Nemotron 3.5 Lightning（免费·极速）', tier: 'free', provider: 'openrouter', upstream: 'nvidia/nemotron-3.5-lightning:free', keyEnv: 'OPENROUTER_API_KEY', note: 'OpenRouter 免费：极速' },
  // AI Horde 文本：真正免费、无需 key（匿名 apikey "0000000000"），志愿者 GPU 池；异步提交+轮询。
  // 2026-12-01 真实端点验证：匿名提交返回 202 + 任务 id，1 分钟内完成并返回生成文本。
  // 社区小模型、质量一般、排队可能很慢，放免费档最后，只做无 key 时的最后兜底。
  { id: 'horde-text', label: 'AI Horde · 匿名文本（免 key·慢）', tier: 'free', provider: 'horde-text', upstream: '', keyEnv: null, note: 'AI Horde 免费：免 key，社区模型，最后兜底' },
  // ---- Plus：真正最强的模型（要 key + 付费额度）----
  { id: 'fable-5.2', label: 'OpenRouter · Fable 5.2（Plus·最强）', tier: 'plus', provider: 'openrouter', upstream: 'anthropic/claude-fable-5.2', keyEnv: 'OPENROUTER_API_KEY', note: 'OpenRouter 付费；DRACO 最强单模型' },
  { id: 'gpt-5.5', label: 'OpenRouter · GPT-5.5（Plus·最强）', tier: 'plus', provider: 'openrouter', upstream: 'openai/gpt-5.5', keyEnv: 'OPENROUTER_API_KEY', note: 'OpenRouter 付费' },
  { id: 'opus-4.8', label: 'OpenRouter · Opus 4.8（Plus·最强）', tier: 'plus', provider: 'openrouter', upstream: 'anthropic/claude-opus-4.8', keyEnv: 'OPENROUTER_API_KEY', note: 'OpenRouter 付费' },
  { id: 'gemini-3.1-pro', label: 'OpenRouter · Gemini 3.1 Pro（Plus·最强）', tier: 'plus', provider: 'openrouter', upstream: 'google/gemini-3.1-pro-preview', keyEnv: 'OPENROUTER_API_KEY', note: 'OpenRouter 付费' },
  { id: 'deepseek-v4-pro', label: 'DeepSeek · DeepSeek V4 Pro（Plus）', tier: 'plus', provider: 'deepseek', upstream: 'deepseek-v4-pro', keyEnv: 'DEEPSEEK_API_KEY', note: 'DeepSeek 付费' },
  { id: 'gpt-6.1-sol', label: 'OpenRouter · GPT-6.1 Sol（Plus）', tier: 'plus', provider: 'openrouter', upstream: 'openai/gpt-6.1-sol', keyEnv: 'OPENROUTER_API_KEY', note: 'OpenRouter 付费' },
  { id: 'fusion', label: 'OpenRouter · Fusion 多模型融合（Plus·超强）', tier: 'plus', provider: 'openrouter', upstream: 'openrouter/fusion', keyEnv: 'OPENROUTER_API_KEY', note: '多模型并行+评审合成，超过所有单模型' },
  // ---- 豆包高级 ----
  { id: 'doubao-2.1-pro', label: '豆包 · 2.1 Pro（豆包高级）', tier: 'doubao', provider: 'openai-compatible', upstream: 'doubao-2.1-pro', keyEnv: 'OPENAI_API_KEY', note: '需豆包接口提供该模型' },
];

// “自动”伪模型 id：用户没明确选模型（默认、或菜单里选了“自动”）时发 auto，
// 服务端按问题自动路由（快答 / 最快 / 最强）；明确选了某个模型 id 时尊重选择、
// 只在未配置或失败时兜底。老客户端不发 model 时也按自动处理。
const AUTO_MODEL_ID = 'auto';
const DEFAULT_MODEL_ID = 'pollinations-openai';
const DEFAULT_MODEL = MODELS.find(m => m.id === DEFAULT_MODEL_ID) || MODELS[0];
// 菜单显示用短名：去掉括号里的后缀（与前端 shortModelLabel 保持一致）。
function shortModelLabel(label) {
  return String(label || '').replace(/（.*）/g, '').replace(/\(.*\)/g, '').trim();
}
// 兜底：从已配置的免费模型里挑一个代答，Pollinations 优先（已配 key、线上可通），
// 再按 MODELS 顺序；AI Horde 文本免 key、排在免费档最后，所以只有全部 key 渠道都没配时
// 才会落到它——无 key 的部署也能聊天（慢），而不是直接 503。
// 只返回免费档模型，任何套餐的用户兜底都不会越档。
function pickFallbackChatModel(userKeys) {
  const cands = MODELS.filter(m => m.tier === 'free' && !chatKeyMissing(m, userKeys));
  return cands.find(m => m.id === DEFAULT_MODEL_ID) || cands[0] || null;
}
function configuredChatIds(userKeys) { return MODELS.filter(m => !chatKeyMissing(m, userKeys)).map(m => m.id); }

// __SMART_ROUTE_START__
// 快答 + 智能路由（2026-12-01 第 4 轮：快 + 准，对标全球 AI；免费档同样快准）。
// 全部是纯函数（只依赖入参 + catalog），kenan-verify/test.js 从本文件提取本块直接单测。
// 规则：
//  - 本地快答（算术/问候/时间/身份）：0 上游调用，毫秒级回，不走任何模型；
//  - 简单/普通问题 → 已配置的最快免费渠道（Cerebras ≈3000 tokens/秒、Groq 次之），
//    免费和付费用户一样快；
//  - 复杂问题（推理/长文/代码）→ 已配置的最强模型：免费档走最强免费（Qwen3 235B 等），
//    Plus 走 Fusion / Fable 5.2 / Opus 4.8，豆包高级走豆包 2.1 Pro；
//  - 用户明确选了非默认模型时，路由不干预（尊重选择；未配置/失败时仍走兜底链）；
//  - 慢渠道 AI Horde 文本只放兜底链最后，正常回答绝不经过它。
const FAST_FREE_IDS = ['cerebras-gpt-oss-120b', 'groq-gpt-oss-20b', 'groq-gpt-oss-120b', 'gemini-3-flash', 'openrouter-nemotron-lightning', 'pollinations-openai', 'cerebras-qwen3-235b', 'zhipu-glm-4.7-flash', 'agnes-3.0-flash', 'chatanywhere-gpt-4o-mini'];
const STRONG_FREE_IDS = ['cerebras-qwen3-235b', 'openrouter-nemotron-ultra-550b', 'openrouter-nemotron-reasoning', 'groq-gpt-oss-120b', 'gemini-3-flash', 'zhipu-glm-4.7-flash', 'cerebras-gpt-oss-120b', 'pollinations-openai', 'cohere-command-a-plus', 'cohere-command-a', 'agnes-3.0-flash'];
const STRONG_PAID_IDS = ['fusion', 'fable-5.2', 'opus-4.8', 'gpt-5.5', 'gemini-3.1-pro', 'gpt-6.1-sol', 'deepseek-v4-pro'];
function routeShortLabel(label) {
  return String(label || '').replace(/（.*）/g, '').replace(/\(.*\)/g, '').trim();
}
function fmtNum(v) {
  if (Number.isInteger(v)) return String(v);
  return String(Math.round(v * 1e10) / 1e10);
}
// 安全算术求值（调车场算法，不用 eval）：只接受数字 + - * / % ^ ( )，其余字符一律拒绝。
function evalArithmetic(expr) {
  const s = String(expr || '').replace(/×/g, '*').replace(/÷/g, '/').replace(/＋/g, '+').replace(/－/g, '-').replace(/＊/g, '*').replace(/／/g, '/').replace(/\s+/g, '');
  if (!s || /[^0-9+\-*/%^().]/.test(s)) return null;
  const toks = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/[0-9.]/.test(c)) { let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++; const num = s.slice(i, j); if ((num.match(/\./g) || []).length > 1 || num === '.') return null; toks.push({ t: 'n', v: parseFloat(num) }); i = j; }
    else if ('+-*/%^()'.includes(c)) { toks.push({ t: 'o', v: c }); i++; }
    else return null;
  }
  if (!toks.length) return null;
  const prec = { '+': 1, '-': 1, '*': 2, '/': 2, '%': 2, '^': 3, u: 4 };
  const out = [], ops = [];
  let prev = null;
  for (const tk of toks) {
    if (tk.t === 'n') { out.push(tk.v); prev = 'n'; }
    else if (tk.v === '(') { ops.push('('); prev = '('; }
    else if (tk.v === ')') { let found = false; while (ops.length) { const o = ops.pop(); if (o === '(') { found = true; break; } out.push(o); } if (!found) return null; prev = ')'; }
    else {
      let op = tk.v;
      if ((op === '-' || op === '+') && (prev === null || prev === '(' || prev === 'o')) { if (op === '-') op = 'u'; else continue; }
      while (ops.length) { const top = ops[ops.length - 1]; if (top === '(') break; if ((prec[top] > prec[op]) || (prec[top] === prec[op] && op !== '^' && op !== 'u')) out.push(ops.pop()); else break; }
      ops.push(op); prev = 'o';
    }
  }
  while (ops.length) { const o = ops.pop(); if (o === '(') return null; out.push(o); }
  const st = [];
  for (const x of out) {
    if (typeof x === 'number') st.push(x);
    else if (x === 'u') { if (!st.length) return null; st.push(-st.pop()); }
    else {
      if (st.length < 2) return null;
      const b = st.pop(), a = st.pop();
      let r;
      if (x === '+') r = a + b; else if (x === '-') r = a - b; else if (x === '*') r = a * b;
      else if (x === '/') { if (b === 0) return null; r = a / b; }
      else if (x === '%') { if (b === 0) return null; r = a % b; }
      else if (x === '^') r = Math.pow(a, b); else return null;
      if (!Number.isFinite(r)) return null;
      st.push(r);
    }
  }
  if (st.length !== 1) return null;
  const v = st[0];
  if (!Number.isFinite(v) || Math.abs(v) > 1e15) return null;
  return v;
}
// 本地快答：算术 / 问候 / 时间日期 / 身份。命中返回回答文本，否则返回 null（走模型）。
function fastAnswer(text) {
  const raw = String(text || '').trim();
  if (!raw || raw.length > 120) return null;
  let expr = raw.replace(/[？?。!！~～]+$/g, '').trim();
  expr = expr.replace(/^(请问|请帮我算(一下)?|帮我算(一下)?|计算|算一下|求)\s*/, '');
  expr = expr.replace(/(等于几|等于多少|是多少|得多少|等于|是几|是多少呀)$/, '');
  let m = expr.match(/^(\d+(?:\.\d+)?)\s*的\s*(\d+(?:\.\d+)?)\s*次方$/);
  if (m) { const v = Math.pow(parseFloat(m[1]), parseFloat(m[2])); if (Number.isFinite(v) && Math.abs(v) <= 1e15) return `${m[1]}的${m[2]}次方等于 ${fmtNum(v)}。`; return null; }
  m = expr.match(/^根号\s*(\d+(?:\.\d+)?)$/);
  if (m) { const v = Math.sqrt(parseFloat(m[1])); if (Number.isFinite(v)) return `根号${m[1]}等于 ${fmtNum(v)}。`; return null; }
  if (/^[0-9+\-*/%^().×÷＋－＊／\s]+$/.test(expr) && /\d/.test(expr) && /[+\-*/%^×÷]/.test(expr)) {
    const v = evalArithmetic(expr);
    if (v !== null) return `${expr.replace(/\s+/g, '')} = ${fmtNum(v)}`;
  }
  if (/^(你好|您好|hello|hi|hey|嗨|哈喽|早上好|上午好|中午好|下午好|晚上好|在吗|在么|在不在|你好呀|您好呀)[!！。~～]?$/i.test(raw)) {
    if (/早上好/.test(raw)) return '早上好！我是柯南AI，今天有什么可以帮你的？';
    if (/晚上好/.test(raw)) return '晚上好！我是柯南AI，有什么可以帮你的？';
    return '你好！我是柯南AI，可以聊天、生成图片和视频，有什么可以帮你的？';
  }
  if (/^(谢谢|感谢|谢啦|多谢)[!！。~～]?$/.test(raw)) return '不客气！还有什么可以帮你的吗？';
  if (/^(再见|拜拜|拜|回见)[!！。~～]?$/.test(raw)) return '再见！随时回来找我聊天。';
  const now = new Date();
  const tz = 'Asia/Shanghai';
  if (/现在.*(几点|时间|几点了)/.test(raw)) {
    const t = new Intl.DateTimeFormat('zh-CN', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(now);
    const d = new Intl.DateTimeFormat('zh-CN', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric' }).format(now);
    return `现在是北京时间 ${d} ${t}。`;
  }
  if (/今天.*(星期几|周几)/.test(raw)) {
    const w = new Intl.DateTimeFormat('zh-CN', { timeZone: tz, weekday: 'long' }).format(now);
    return `今天是${w}。`;
  }
  if (/今天.*(几号|日期|几月几号)/.test(raw)) {
    const d = new Intl.DateTimeFormat('zh-CN', { timeZone: tz, year: 'numeric', month: 'long', day: 'numeric' }).format(now);
    return `今天是 ${d}。`;
  }
  if (/^(你是谁|你叫什么(名字)?|你是什么(模型|ai|AI)?|介绍一下你自己)$/.test(raw)) return '我是柯南AI，一个 AI 助手，可以聊天、生成图片和视频。有什么可以帮你的？';
  return null;
}
const COMPLEX_RES = [
  /```/, /\b(function|def |class |import |export |SELECT|INSERT|UPDATE|DELETE|CREATE TABLE)\b/i,
  /写.{0,10}(代码|函数|程序|脚本)|写(一首|一篇|小说|文章|段代码)/, /证明|推导|推理|解方程|数学题|微积分|求导|求解/,
  /分析(一下)?|比较(一下)?|对比|为什么|怎么实现|如何实现|架构|算法|递归|正则表达式/,
  /写(一份|个)?(报告|方案|计划|总结|论文|简历)/, /翻译(下面|这段|以下)?/,
  /长文|详细(解释|说明|介绍)|逐步|分步骤/,
];
// 问题复杂度：simple（快答/简短）/ normal / complex（推理、长文、代码）。
function classifyQuestion(text) {
  const s = String(text || '').trim();
  if (!s) return 'normal';
  if (fastAnswer(s) !== null) return 'simple';
  if (s.length > 300) return 'complex';
  if (COMPLEX_RES.some(re => re.test(s))) return 'complex';
  if (s.length <= 40) return 'simple';
  return 'normal';
}
// 聊天兜底顺序（纯函数）：首选优先；同档强模型其次；再按速度排免费；AI Horde 文本永远最后。
// 只含“已配置且套餐可用”的模型；返回模型对象数组（按 catalog 查找）。
function chatFallbackOrder(preferred, plan, configuredIds, catalog) {
  const rank = { free: 0, plus: 1, doubao: 2 };
  const tierOf = id => (catalog.find(m => m.id === id) || {}).tier;
  const ok = id => configuredIds.includes(id) && rank[tierOf(id)] <= rank[plan];
  const out = [];
  const push = id => { if (id && id !== 'horde-text' && ok(id) && !out.includes(id)) out.push(id); };
  push(preferred && preferred.id);
  if ((preferred && preferred.tier !== 'free') || plan !== 'free') { for (const id of STRONG_PAID_IDS) push(id); }
  if (plan === 'doubao') push('doubao-2.1-pro');
  for (const id of FAST_FREE_IDS) push(id);
  for (const m of catalog) if (m.tier === 'free') push(m.id);
  for (const m of catalog) if (m.tier !== 'free') push(m.id);
  // AI Horde 文本永远放最后——除非用户明确选的就是它，那它就是首选。
  if (preferred && preferred.id === 'horde-text' && configuredIds.includes('horde-text')) out.unshift('horde-text');
  else if (configuredIds.includes('horde-text') && rank.free <= rank[plan]) out.push('horde-text');
  return out.map(id => catalog.find(m => m.id === id)).filter(Boolean);
}
// 智能路由（纯函数）：requestedId 是用户当前选的模型 id，defaultId 是默认（自动）档。
// 返回 { kind: 'fast', text }（本地快答）/ { kind: 'model', modelId }（尊重选择或无更优）/
// { kind: 'routed', modelId, routeNote }（自动换了更快/更强的模型，routeNote 展示给用户）。
function routeChatModel(requestedId, text, plan, configuredIds, catalog, defaultId) {
  const fast = fastAnswer(text);
  if (fast !== null) return { kind: 'fast', text: fast };
  if (requestedId !== defaultId) return { kind: 'model', modelId: requestedId };
  const labelOf = id => routeShortLabel((catalog.find(m => m.id === id) || {}).label || id);
  const firstConfigured = ids => ids.find(id => configuredIds.includes(id)) || null;
  if (classifyQuestion(text) === 'complex') {
    const strong = plan === 'doubao' ? firstConfigured(['doubao-2.1-pro', ...STRONG_PAID_IDS])
      : plan === 'plus' ? firstConfigured(STRONG_PAID_IDS)
      : firstConfigured(STRONG_FREE_IDS);
    if (strong && strong !== requestedId) return { kind: 'routed', modelId: strong, routeNote: `问题较复杂，已自动选用推理更强的「${labelOf(strong)}」回答。` };
    if (strong) return { kind: 'model', modelId: strong };
  }
  const fastModel = firstConfigured(FAST_FREE_IDS);
  if (fastModel && fastModel !== requestedId) return { kind: 'routed', modelId: fastModel, routeNote: `已自动选用最快的「${labelOf(fastModel)}」回答。` };
  return { kind: 'model', modelId: requestedId };
}
// __SMART_ROUTE_END__

// ---- 图片模型：免费 Flux（Pollinations 免 key 可用）；Plus 走 Seedream / Nano Banana（需付费余额）----
const IMAGE_MODELS = [
  { id: 'flux', label: 'Flux（免费）', tier: 'free', provider: 'pollinations', upstream: 'flux', note: 'Pollinations 免费图片' },
  // 第 2 轮新增：Cloudflare FLUX.1-schnell（免费约 57 张/天）、AI Horde（免 key 兜底）、智谱 CogView-3-Flash（免费）。
  { id: 'cf-flux', label: 'Cloudflare · FLUX.1-schnell（免费）', tier: 'free', provider: 'cloudflare', upstream: '@cf/black-forest-labs/flux-1-schnell', keyEnv: 'CLOUDFLARE_API_TOKEN', note: 'Cloudflare 免费：约 57 张/天' },
  { id: 'horde-sd', label: 'AI Horde · Stable Diffusion（免 key）', tier: 'free', provider: 'horde', upstream: 'stable_diffusion', keyEnv: null, note: 'AI Horde 免费：志愿者 GPU 池，免 key，慢（约 1-3 分钟）' },
  { id: 'cogview-3-flash', label: '智谱 · CogView-3-Flash（免费）', tier: 'free', provider: 'zhipu', upstream: 'cogview-3-flash', keyEnv: 'ZHIPU_API_KEY', note: 'Zhipu 免费图片' },
  // 第 3 轮新增：Agnes Image 2.1 Flash（免费 key $0 限时，图片 1K 约 20 次/分钟）。
  { id: 'agnes-image', label: 'Agnes · Image 2.1 Flash（免费·限时）', tier: 'free', provider: 'agnes', upstream: 'agnes-image-2.1-flash', keyEnv: 'AGNES_API_KEY', note: 'Agnes 免费：图片 $0 限时，1K 约 20 次/分钟' },
  { id: 'seedream', label: 'Seedream（Plus）', tier: 'plus', provider: 'pollinations', upstream: 'seedream', keyEnv: 'POLLINATIONS_API_KEY', note: '需 Pollinations 付费余额' },
  { id: 'nanobanana', label: 'Nano Banana（Plus）', tier: 'plus', provider: 'pollinations', upstream: 'nanobanana', keyEnv: 'POLLINATIONS_API_KEY', note: '需 Pollinations 付费余额' },
];
// 图片渠道是否已配置：flux（Pollinations 免 key Classic）和 horde-sd（AI Horde 免 key）
// 永远算已配置；其余按 keyEnv / Cloudflare 账号判断。与 /api/health 的 image_configured
// 用同一份逻辑，别各写一份（之前 health 里是内联三元表达式，容易改漏）。
function imageModelConfigured(im) {
  if (im.id === 'flux' || im.id === 'horde-sd') return true;
  if (im.provider === 'cloudflare') return !!(process.env.CLOUDFLARE_API_TOKEN && process.env.CLOUDFLARE_ACCOUNT_ID);
  if (im.keyEnv) return !!process.env[im.keyEnv];
  return true;
}
// 图片兜底顺序（2026-12-01：Pollinations 免费 Classic 经常 503 限流 / 402 额度用完，
// 不能失败就直接报错）：用户选的优先；然后 Pollinations Flux → AI Horde（免 key）→
// Agnes（有 key 时）→ 其他已配渠道（Cloudflare、智谱）；Plus/豆包用户再加 Seedream/Nano Banana。
// 只返回“已配置且用户套餐可用”的渠道；分层和月度额度逻辑不动，仍由 /api/image 统一校验。
function imageFallbackOrder(preferred, plan) {
  const rank = { free: 0, plus: 1, doubao: 2 };
  const ordered = [];
  const push = m => { if (m && !ordered.includes(m) && rank[m.tier] <= rank[plan] && imageModelConfigured(m)) ordered.push(m); };
  const byId = id => IMAGE_MODELS.find(m => m.id === id);
  push(preferred);
  push(byId('flux'));
  push(byId('horde-sd'));
  push(byId('agnes-image'));
  push(byId('cf-flux'));
  push(byId('cogview-3-flash'));
  for (const m of IMAGE_MODELS) push(m);
  return ordered;
}

// ---- 视频渠道：只接“真能出逼真会动视频”的模型（Wan / LTX / Veo / Kling / Seedance / MiniMax，
// 带原生动作，带声音的优先）。幻灯片、拼帧、图片平移一律不算视频，不接。
// 免费渠道（免绑卡）：智谱 CogVideoX-Flash（免费，首位）、Magic Hour 注册即送免费额度（LTX 2.5 480p 可走免费档）、
// Agnes Video 2.5 Flash（免费 key $0 限时，视频 1 次/分钟）。
// 付费渠道：SiliconFlow Wan 2.2（注册赠金 ¥14/$1）、Replicate、fal、Gemini Veo 3.1、Hugging Face（2026 年秋起 HF 免费额度已取消，
// 免费账号调用返回 402，必须买额度或开 PRO）。
// 明确不在此列的：Kling/Pika/Luma/Runway 网页版免费额度、Google Flow——都是网页版，没有可调 API；
// Pollinations 视频：官方文档未公布 REST 形态，暂不接，等确认后再加。
const VIDEO_CHANNELS = [
  { id: 'zhipu-cogvideox', label: '智谱 · CogVideoX-Flash（免费）', provider: 'zhipu', model: process.env.VIDEO_ZHIPU_MODEL || 'cogvideox-flash', tier: 'free', keyEnv: 'ZHIPU_API_KEY', free: true },
  { id: 'magichour-ltx', label: 'Magic Hour · LTX 2.5（免费额度）', provider: 'magichour', model: process.env.VIDEO_MAGICHOUR_MODEL || 'ltx-2.5', tier: 'free', keyEnv: 'MAGIC_HOUR_API_KEY', free: true },
  // 第 3 轮新增：Agnes Video 2.5 Flash（免费 key $0 限时推广，视频 1 次/分钟；与上方 AGNES_API_KEY 共用）。
  // 模型 ID 以 2026-11 多家来源为准（agnes-video-2.5-flash 为免费款；官方文档库 2026-07 版只列了旧款 agnes-video-v2.0，
  // 可用 VIDEO_AGNES_MODEL 环境变量覆盖）。
  { id: 'agnes-video', label: 'Agnes · Video 2.5 Flash（免费·限时）', provider: 'agnes', model: process.env.VIDEO_AGNES_MODEL || 'agnes-video-2.5-flash', tier: 'free', keyEnv: 'AGNES_API_KEY', free: true },
  { id: 'replicate-wan', label: 'Replicate · Wan 3.0（付费）', provider: 'replicate', model: process.env.VIDEO_REPLICATE_MODEL || 'wan-video/wan-2.2-t2v-fast', tier: 'plus', keyEnv: 'REPLICATE_API_TOKEN', free: false },
  { id: 'fal-ltx', label: 'fal · LTX 2.5（付费）', provider: 'fal', model: process.env.VIDEO_FAL_MODEL || 'fal-ai/ltx-video', tier: 'plus', keyEnv: 'FAL_KEY', free: false },
  { id: 'siliconflow-wan', label: 'SiliconFlow · Wan 2.2（注册赠金）', provider: 'siliconflow', model: process.env.VIDEO_SILICONFLOW_MODEL || 'Wan-AI/Wan2.2-T2V-A14B', tier: 'plus', keyEnv: 'SILICONFLOW_API_KEY', free: false },
  { id: 'gemini-veo', label: 'Gemini · Veo 3.1 Fast（付费·带声音）', provider: 'gemini-veo', model: process.env.VIDEO_VEO_MODEL || 'veo-3.1-fast-generate-preview', tier: 'plus', keyEnv: 'GEMINI_API_KEY', free: false },
  { id: 'hf-wan', label: 'Hugging Face · Wan 2.1（付费额度）', provider: 'hf', model: process.env.VIDEO_HF_MODEL || 'Wan-AI/Wan2.1-T2V-14B', tier: 'plus', keyEnv: 'HF_TOKEN', free: false },
];

// ---- 聊天推理：按模型的 provider 分发到各家标准接口 ----
// 每个模型自带 keyEnv；没配 key 就返回 503 NOT_CONFIGURED 并点名缺哪个环境变量。
// base URL 都可用环境变量覆盖（方便本地用桩验证，也方便以后换自建网关）。
// 返回 { text, thinking }；上游失败时把状态码和错误原样带回，不编造回答。
function chatKeyMissing(model, userKeys) {
  if (model.keyEnv && !envKey(model.keyEnv, userKeys)) return model.keyEnv;
  if (model.provider === 'openai-compatible' && !process.env.OPENAI_BASE_URL) return 'OPENAI_BASE_URL';
  if (model.provider === 'cloudflare' && !process.env.CLOUDFLARE_ACCOUNT_ID) return 'CLOUDFLARE_ACCOUNT_ID'; // 账号 ID 只能站长配，用户 key 只有 token 顶不上
  return null;
}
// 单次聊天尝试超时（毫秒）：超过即视为失败、换下一个渠道兜底；
// 环境变量 CHAT_ATTEMPT_TIMEOUT_MS 可调，默认 60000（与之前 postJson 默认一致）。
function chatAttemptTimeoutMs() { return Number(process.env.CHAT_ATTEMPT_TIMEOUT_MS || 60000); }
async function postJson(url, headers, body, ms, signal) {
  const r = await fetchWithTimeout(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body), ...(signal ? { signal } : {}) }, ms === undefined ? chatAttemptTimeoutMs() : ms);
  const j = await r.json().catch(() => ({}));
  return { r, j };
}
// system prompt：思考强度 + 个性化（昵称/自定义指令/记忆），流式与整段共用同一份。
function buildSystemPrompt(thinking, persona = '') {
  return (thinking === 'ultra'
    ? '你是一个推理能力很强的 AI 助手。回答前先分步深度思考，思考过程用简短中文写在 <thinking> 里，再给出准确、完整、有条理的答案。'
    : '你是一个有帮助的 AI 助手，回答准确简洁。') + (persona ? '\n' + persona : '');
}
async function callLLM(model, messages, thinking, persona = '', opts = {}) {
  const sys = [{ role: 'system', content: buildSystemPrompt(thinking, persona) }];
  const body = [...sys, ...messages];
  const missing = chatKeyMissing(model, opts.userKeys);
  if (missing) return { status: 503, error: 'NOT_CONFIGURED', message: `该模型未配置：缺少 ${missing}（见 .env.example，或在设置 → 安全凭证存储里填你自己的免费 key）。` };
  const provider = model.provider;
  if (provider === 'groq') {
    const base = (process.env.GROQ_BASE_URL || 'https://api.groq.com').replace(/\/$/, '');
    const { r, j } = await postJson(`${base}/openai/v1/chat/completions`, { Authorization: `Bearer ${envKey('GROQ_API_KEY', opts.userKeys)}` }, { model: model.upstream, messages: body, temperature: 0.7 }, undefined, opts.signal);
    if (!r.ok) return { status: r.status, error: 'UPSTREAM_ERROR', message: j?.error?.message || `Groq 返回 ${r.status}` };
    return { status: 200, text: j.choices?.[0]?.message?.content || '', thinking: j.choices?.[0]?.message?.reasoning_content || '' };
  }
  if (provider === 'gemini') {
    const base = (process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com').replace(/\/$/, '');
    const contents = body.filter(x => x.role !== 'system').map(x => ({ role: x.role === 'assistant' ? 'model' : 'user', parts: [{ text: x.content }] }));
    const { r, j } = await postJson(`${base}/v1beta/models/${model.upstream}:generateContent?key=${envKey('GEMINI_API_KEY', opts.userKeys)}`, {}, { contents, systemInstruction: { parts: [{ text: body[0].content }] } }, undefined, opts.signal);
    if (!r.ok) return { status: r.status, error: 'UPSTREAM_ERROR', message: j?.error?.message || `Gemini 返回 ${r.status}` };
    return { status: 200, text: j.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '', thinking: '' };
  }
  if (provider === 'openrouter') {
    const base = (process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai').replace(/\/$/, '');
    const { r, j } = await postJson(`${base}/api/v1/chat/completions`, { Authorization: `Bearer ${envKey('OPENROUTER_API_KEY', opts.userKeys)}`, 'X-Title': 'KenanAI' }, { model: model.upstream, messages: body, temperature: 0.7 }, undefined, opts.signal);
    if (!r.ok) return { status: r.status, error: 'UPSTREAM_ERROR', message: j?.error?.message || `OpenRouter 返回 ${r.status}` };
    return { status: 200, text: j.choices?.[0]?.message?.content || '', thinking: j.choices?.[0]?.message?.reasoning_content || '' };
  }
  if (provider === 'deepseek') {
    const base = (process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com').replace(/\/$/, '');
    const { r, j } = await postJson(`${base}/chat/completions`, { Authorization: `Bearer ${envKey('DEEPSEEK_API_KEY', opts.userKeys)}` }, { model: model.upstream, messages: body, temperature: 0.7 }, undefined, opts.signal);
    if (!r.ok) return { status: r.status, error: 'UPSTREAM_ERROR', message: j?.error?.message || `DeepSeek 返回 ${r.status}` };
    return { status: 200, text: j.choices?.[0]?.message?.content || '', thinking: j.choices?.[0]?.message?.reasoning_content || '' };
  }
  if (provider === 'cloudflare') {
    // Cloudflare Workers AI 的 OpenAI 兼容端点：https://api.cloudflare.com/client/v4/accounts/{account_id}/ai/v1/chat/completions。
    const base = (process.env.CLOUDFLARE_BASE_URL || `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}`).replace(/\/$/, '');
    const { r, j } = await postJson(`${base}/ai/v1/chat/completions`, { Authorization: `Bearer ${envKey('CLOUDFLARE_API_TOKEN', opts.userKeys)}` }, { model: model.upstream, messages: body, temperature: 0.7 }, undefined, opts.signal);
    if (!r.ok) return { status: r.status, error: 'UPSTREAM_ERROR', message: j?.error?.message || j?.errors?.[0]?.message || `Cloudflare 返回 ${r.status}` };
    return { status: 200, text: j.choices?.[0]?.message?.content || '', thinking: j.choices?.[0]?.message?.reasoning_content || '' };
  }
  if (provider === 'openai-compatible') {
    const base = process.env.OPENAI_BASE_URL.replace(/\/$/, '');
    const { r, j } = await postJson(`${base}/chat/completions`, { Authorization: `Bearer ${envKey('OPENAI_API_KEY', opts.userKeys)}` }, { model: model.upstream, messages: body, temperature: 0.7 }, undefined, opts.signal);
    if (!r.ok) return { status: r.status, error: 'UPSTREAM_ERROR', message: j?.error?.message || `上游返回 ${r.status}` };
    return { status: 200, text: j.choices?.[0]?.message?.content || '', thinking: '' };
  }
  if (provider === 'horde-text') {
    // AI Horde 文本：真正免费、无需 key（匿名 apikey "0000000000" 必须放 header，
    // 放 body 会 400）；志愿者 GPU 池，异步：POST /api/v2/generate/text/async → 202 { id }，
    // 轮询 GET /api/v2/generate/text/status/{id} 直到 done。
    // 2026-12-01 真实端点验证：匿名提交 202，1 分钟内完成并返回生成文本。
    // 社区小模型、质量一般、排队可能很慢，只做最后兜底；超时返回 502，不假装成功。
    const base = (process.env.HORDE_BASE_URL || 'https://aihorde.net').replace(/\/$/, '');
    const prompt = body.map(m => (m.role === 'user' ? '用户：' : m.role === 'assistant' ? '助手：' : '') + m.content).join('\n');
    const { r, j } = await postJson(`${base}/api/v2/generate/text/async`, { apikey: '0000000000' }, { prompt: prompt.slice(0, 4000), params: { max_length: 512, temperature: 0.7, top_p: 0.9 }, models: [] }, 30000);
    if (!r.ok) return { status: r.status, error: 'UPSTREAM_ERROR', message: j?.message || `AI Horde 返回 ${r.status}` };
    const id = j.id;
    if (!id) return { status: 502, error: 'UPSTREAM_ERROR', message: 'AI Horde 未返回任务 id' };
    const deadline = Date.now() + Number(process.env.HORDE_TEXT_TIMEOUT_MS || 75000);
    for (;;) {
      await sleep(5000);
      const rr = await fetchWithTimeout(`${base}/api/v2/generate/text/status/${id}`, {}, 30000);
      const jj = await rr.json().catch(() => ({}));
      if (!rr.ok) return { status: rr.status, error: 'UPSTREAM_ERROR', message: `AI Horde 查询返回 ${rr.status}` };
      if (jj.faulted) return { status: 502, error: 'UPSTREAM_ERROR', message: 'AI Horde 文本生成失败。' };
      if (jj.done) {
        const text = jj.generations?.[0]?.text || '';
        if (!text) return { status: 502, error: 'UPSTREAM_ERROR', message: 'AI Horde 未返回文本。' };
        return { status: 200, text, thinking: '' };
      }
      if (Date.now() > deadline) return { status: 502, error: 'UPSTREAM_ERROR', message: 'AI Horde 文本生成排队超时（志愿者 GPU 繁忙），请稍后再试。' };
    }
  }
  // 通用 OpenAI 兼容渠道（Cerebras / NVIDIA NIM / ChatAnywhere 等开源免费 API 聚合项目），
  // 各自用自己的 base URL + keyEnv；没配 key 同样走 503 NOT_CONFIGURED。
  // 注意：免 key 渠道（keyEnv 为 null）不要发 Authorization 头——OVHcloud 实测：带占位符
  // Bearer 会直接 403，匿名访问必须完全不带 Authorization 头（2026-12-01 真实端点验证）。
  const compat = OPENAI_COMPAT_PROVIDERS[provider];
  if (compat) {
    const base = (process.env[compat.baseEnv] || compat.base).replace(/\/$/, '');
    const headers = compat.keyEnv ? { Authorization: `Bearer ${envKey(compat.keyEnv, opts.userKeys)}` } : {};
    const { r, j } = await postJson(`${base}/chat/completions`, headers, { model: model.upstream, messages: body, temperature: 0.7 }, undefined, opts.signal);
    if (!r.ok) return { status: r.status, error: 'UPSTREAM_ERROR', message: j?.error?.message || `${compat.label} 返回 ${r.status}` };
    return { status: 200, text: j.choices?.[0]?.message?.content || '', thinking: j.choices?.[0]?.message?.reasoning_content || '' };
  }
  return { status: 503, error: 'NOT_CONFIGURED', message: '该模型未配置：未知的 provider。' };
}

// ---- 流式聊天（SSE）：边生成边回，前端逐字显示 ----
// OpenAI 兼容渠道（Groq / OpenRouter / DeepSeek / Pollinations / Cerebras / NVIDIA /
// ChatAnywhere / Cohere / Agnes / Zhipu / SiliconFlow / glhf / SambaNova / Cloudflare）
// 走 stream:true 的 SSE；Gemini 走 :streamGenerateContent；AI Horde 是异步任务，
// 没有流式接口——走整段 callLLM 再一次性当作一个 delta 发出。
// 返回 { status: 200, text, thinking }；上游失败返回 { status, error, message }（与 callLLM 同形）。
// opts.signal 被 abort 时返回 { status: 0, error: 'ABORTED' }（对冲竞速取消落选者用）。
// 超时：首 token 默认 20 秒、整流默认 120 秒（CHAT_STREAM_FIRST_TOKEN_MS / CHAT_STREAM_TIMEOUT_MS）。
function openaiChatTarget(model, userKeys) {
  const provider = model.provider;
  if (provider === 'groq') return { url: `${(process.env.GROQ_BASE_URL || 'https://api.groq.com').replace(/\/$/, '')}/openai/v1/chat/completions`, headers: { Authorization: `Bearer ${envKey('GROQ_API_KEY', userKeys)}` } };
  if (provider === 'openrouter') return { url: `${(process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai').replace(/\/$/, '')}/api/v1/chat/completions`, headers: { Authorization: `Bearer ${envKey('OPENROUTER_API_KEY', userKeys)}`, 'X-Title': 'KenanAI' } };
  if (provider === 'deepseek') return { url: `${(process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com').replace(/\/$/, '')}/chat/completions`, headers: { Authorization: `Bearer ${envKey('DEEPSEEK_API_KEY', userKeys)}` } };
  if (provider === 'cloudflare') return { url: `${(process.env.CLOUDFLARE_BASE_URL || `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}`).replace(/\/$/, '')}/ai/v1/chat/completions`, headers: { Authorization: `Bearer ${envKey('CLOUDFLARE_API_TOKEN', userKeys)}` } };
  if (provider === 'openai-compatible') return { url: `${process.env.OPENAI_BASE_URL.replace(/\/$/, '')}/chat/completions`, headers: { Authorization: `Bearer ${envKey('OPENAI_API_KEY', userKeys)}` } };
  const compat = OPENAI_COMPAT_PROVIDERS[provider];
  if (compat) {
    const base = (process.env[compat.baseEnv] || compat.base).replace(/\/$/, '');
    return { url: `${base}/chat/completions`, headers: compat.keyEnv ? { Authorization: `Bearer ${envKey(compat.keyEnv, userKeys)}` } : {} };
  }
  return null;
}
async function readSseStream(res, onDelta) {
  // 读 SSE：data: {...} 行；[DONE] 结束；返回 { text, thinking, gotAny }。
  // onDelta(textChunk) 每收到内容增量调一次；reasoning_content 累进 thinking。
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = '', text = '', thinking = '', gotAny = false;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let idx;
      while ((idx = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, idx).trim(); buf = buf.slice(idx + 1);
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (data === '[DONE]') return { text, thinking, gotAny };
        let ev; try { ev = JSON.parse(data); } catch { continue; }
        const delta = ev.choices?.[0]?.delta;
        if (delta?.content) { text += delta.content; gotAny = true; onDelta && onDelta(delta.content); }
        if (delta?.reasoning_content) thinking += delta.reasoning_content;
        // Gemini streamGenerateContent 形态：candidates[0].content.parts[].text
        const parts = ev.candidates?.[0]?.content?.parts;
        if (parts) { const t = parts.map(p => p.text || '').join(''); if (t) { text += t; gotAny = true; onDelta && onDelta(t); } }
      }
    }
  } finally { try { reader.releaseLock(); } catch {} }
  return { text, thinking, gotAny };
}
function abortedResult(opts) {
  return opts?.signal?.aborted ? { status: 0, error: 'ABORTED', message: '已取消' } : { status: 502, error: 'STREAM_TIMEOUT', message: '流式输出超时（上游迟迟不回），已自动换渠道重试。' };
}
async function callLLMStream(model, messages, thinking, persona = '', onDelta = null, opts = {}) {
  const sysText = buildSystemPrompt(thinking, persona);
  const body = [{ role: 'system', content: sysText }, ...messages];
  const missing = chatKeyMissing(model, opts.userKeys);
  if (missing) return { status: 503, error: 'NOT_CONFIGURED', message: `该模型未配置：缺少 ${missing}（见 .env.example，或在设置 → 安全凭证存储里填你自己的免费 key）。` };
  const provider = model.provider;
  if (provider === 'horde-text') {
    // 没有流式接口：整段拿到后一次性发出（前端仍走同一条流式渲染路径）。
    const r = await callLLM(model, messages, thinking, persona, opts);
    if (r.status === 200 && r.text && onDelta) onDelta(r.text);
    return r;
  }
  const firstMs = Number(process.env.CHAT_STREAM_FIRST_TOKEN_MS || 20000);
  const totalMs = Number(process.env.CHAT_STREAM_TIMEOUT_MS || 120000);
  const ac = new AbortController();
  const to = setTimeout(() => ac.abort(new Error('stream timeout')), totalMs);
  let firstTo = setTimeout(() => ac.abort(new Error('first token timeout')), firstMs);
  const clearFirst = () => { if (firstTo) { clearTimeout(firstTo); firstTo = null; } };
  const onExt = () => ac.abort(opts.signal?.reason || new Error('aborted'));
  if (opts.signal) { if (opts.signal.aborted) ac.abort(opts.signal.reason); else opts.signal.addEventListener('abort', onExt, { once: true }); }
  try {
    if (provider === 'gemini') {
      const base = (process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com').replace(/\/$/, '');
      const contents = body.filter(x => x.role !== 'system').map(x => ({ role: x.role === 'assistant' ? 'model' : 'user', parts: [{ text: x.content }] }));
      let r;
      try {
        r = await fetch(`${base}/v1beta/models/${model.upstream}:streamGenerateContent?alt=sse&key=${envKey('GEMINI_API_KEY', opts.userKeys)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents, systemInstruction: { parts: [{ text: sysText }] } }), signal: ac.signal });
      } catch (e) {
        if (opts.signal?.aborted || ac.signal.aborted) return abortedResult(opts);
        throw e;
      }
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        // 流式端点不可用时退回整段接口（不直接报错）
        const whole = await callLLM(model, messages, thinking, persona, opts);
        if (whole.status === 200 && whole.text && onDelta) onDelta(whole.text);
        return whole.status === 200 ? whole : { status: r.status, error: 'UPSTREAM_ERROR', message: j?.error?.message || `Gemini 返回 ${r.status}` };
      }
      const out = await readSseStream(r, d => { clearFirst(); onDelta && onDelta(d); });
      if (!out.gotAny) { // 空流：退回整段
        const whole = await callLLM(model, messages, thinking, persona, opts);
        if (whole.status === 200 && whole.text && onDelta) onDelta(whole.text);
        return whole;
      }
      return { status: 200, text: out.text, thinking: out.thinking };
    }
    const target = openaiChatTarget(model, opts.userKeys);
    if (!target) return { status: 503, error: 'NOT_CONFIGURED', message: '该模型未配置：未知的 provider。' };
    let r;
    try {
      r = await fetch(target.url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...target.headers }, body: JSON.stringify({ model: model.upstream, messages: body, temperature: 0.7, stream: true }), signal: ac.signal });
    } catch (e) {
      if (opts.signal?.aborted || ac.signal.aborted) return abortedResult(opts);
      throw e;
    }
    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      return { status: r.status, error: 'UPSTREAM_ERROR', message: j?.error?.message || `${model.provider} 返回 ${r.status}` };
    }
    const ct = r.headers.get('content-type') || '';
    if (!ct.includes('text/event-stream')) {
      // 上游没给 SSE（有的网关会忽略 stream:true 直接回整段 JSON）：按整段解析再一次性发出
      const j = await r.json().catch(() => ({}));
      const text = j.choices?.[0]?.message?.content || '';
      if (text && onDelta) onDelta(text);
      return { status: 200, text, thinking: j.choices?.[0]?.message?.reasoning_content || '' };
    }
    const out = await readSseStream(r, d => { clearFirst(); onDelta && onDelta(d); });
    if (!out.gotAny) return { status: 502, error: 'UPSTREAM_ERROR', message: `${model.provider} 流式返回为空。` };
    return { status: 200, text: out.text, thinking: out.thinking };
  } catch (e) {
    if (opts.signal?.aborted) return { status: 0, error: 'ABORTED', message: '已取消' };
    if (ac.signal.aborted) return { status: 502, error: 'STREAM_TIMEOUT', message: '流式输出超时（上游迟迟不回），已自动换渠道重试。' };
    return { status: 502, error: 'UPSTREAM_ERROR', message: String(e?.message || e).slice(0, 200) };
  } finally {
    clearTimeout(to); clearFirst();
    if (opts.signal) opts.signal.removeEventListener('abort', onExt);
  }
}
// ---- 联网搜索（RAG-lite）：问题涉及“最新/今天/新闻/价格”等时效信息时，
// 先查公开免费搜索（DuckDuckGo 公开 HTML + 维基百科摘要，免 key），把结果摘要
// 拼进 system prompt 再让模型回答；查不到或超时就静默跳过（不阻塞、不报错）。
// 上游地址可用环境变量覆盖（DDG_BASE_URL / WIKI_BASE_URL），方便本地用桩验证。
function needsWebSearch(text) {
  const s = String(text || '');
  if (s.length > 500) return false;
  return /最新|今天|昨日|昨天|明天|现在|目前|新闻|头条|热搜|股价|股票|汇率|天气|气温|比分|比赛|谁赢|2026|2025|今年|去年|本周|本月|实时|价格|多少钱|票房|油价|金价|发布|官宣|开售/.test(s);
}
function stripTags(html) {
  return String(html || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
}
async function webSearchSnippets(query) {
  const q = String(query || '').trim().slice(0, 200);
  if (!q) return '';
  const out = [];
  try {
    const ddgBase = (process.env.DDG_BASE_URL || 'https://html.duckduckgo.com').replace(/\/$/, '');
    const r = await fetchWithTimeout(`${ddgBase}/html/?q=${encodeURIComponent(q)}`, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36', 'Accept-Language': 'zh-CN,zh;q=0.9' } }, Number(process.env.WEB_SEARCH_TIMEOUT_MS || 8000));
    if (r.ok) {
      const html = await r.text();
      const titles = [...html.matchAll(/result__a[^>]*>(.*?)<\/a>/gs)].map(m => stripTags(m[1]));
      const snips = [...html.matchAll(/result__snippet[^>]*>(.*?)<\/a>/gs)].map(m => stripTags(m[1]));
      for (let i = 0; i < Math.min(5, titles.length); i++) {
        if (titles[i]) out.push(`- ${titles[i]}${snips[i] ? '：' + snips[i] : ''}`);
      }
    }
  } catch {}
  if (!out.length) {
    // DDG 没结果时退回维基百科摘要（中文优先）
    try {
      const wikiBase = (process.env.WIKI_BASE_URL || 'https://zh.wikipedia.org').replace(/\/$/, '');
      const r = await fetchWithTimeout(`${wikiBase}/api/rest_v1/page/summary/${encodeURIComponent(q)}`, {}, Number(process.env.WEB_SEARCH_TIMEOUT_MS || 8000));
      if (r.ok) {
        const j = await r.json().catch(() => ({}));
        if (j.extract) out.push(`- ${j.title || q}：${String(j.extract).slice(0, 400)}`);
      }
    } catch {}
  }
  return out.join('\n').slice(0, 2000);
}
// 复杂问题评审择优（多模型并行 + 评审）：自动档的复杂问题，先并行调最强的两个已配置模型，
// 再用最快的模型当评审二选一；评审失败/超时就取第一个成功的；全程有超时保护，
// 任一步失败都回落到普通兜底链（不直接报错）。env COMPLEX_JUDGE=0 可关闭。
function strongModelsForPlan(plan, configuredIds) {
  const list = plan === 'doubao' ? ['doubao-2.1-pro', ...STRONG_PAID_IDS] : plan === 'plus' ? STRONG_PAID_IDS : STRONG_FREE_IDS;
  return list.map(id => MODELS.find(m => m.id === id)).filter(m => m && configuredIds.includes(m.id));
}
async function judgePick(question, aText, bText, judgeModel, userKeys) {
  const prompt = `下面是同一个问题的两个回答，请选出更好的一个。只回答一个字母 A 或 B，不要解释。\n问题：${String(question).slice(0, 1000)}\n回答 A：${String(aText || '').slice(0, 1500)}\n回答 B：${String(bText || '').slice(0, 1500)}`;
  try {
    const r = await Promise.race([
      callLLM(judgeModel, [{ role: 'user', content: prompt }], 'low', '', { userKeys }),
      sleep(20000).then(() => null),
    ]);
    if (!r || r.status !== 200) return null;
    const t = String(r.text || '').trim();
    if (/^\s*A\b/.test(t) || (/选.?A/.test(t) && !/选.?B/.test(t))) return 'A';
    if (/^\s*B\b/.test(t) || (/选.?B/.test(t) && !/选.?A/.test(t))) return 'B';
    return null;
  } catch { return null; }
}
async function answerComplexWithJudge(question, messages, thinking, persona, plan, configuredIds, userKeys) {
  if (process.env.COMPLEX_JUDGE === '0') return null;
  const cands = strongModelsForPlan(plan, configuredIds).slice(0, 2);
  if (cands.length < 2) return null;
  const timeoutMs = chatAttemptTimeoutMs();
  const run = m => Promise.race([
    callLLM(m, messages, thinking, persona, { userKeys }).catch(() => null),
    sleep(timeoutMs).then(() => null),
  ]);
  let settled;
  try {
    settled = await Promise.race([
      Promise.allSettled(cands.map(run)),
      sleep(60000).then(() => null),
    ]);
  } catch { return null; }
  if (!settled) return null;
  const ok = settled.map((s, i) => ({ i, v: s.status === 'fulfilled' ? s.value : null })).filter(x => x.v && x.v.status === 200);
  if (!ok.length) return null;
  if (ok.length === 1) return { ok: true, text: ok[0].v.text, thinking: ok[0].v.thinking || '', model: cands[ok[0].i], judged: false };
  // 两个都成功：评审二选一（评审模型是最快已配置渠道）
  const judgeModel = FAST_FREE_IDS.map(id => MODELS.find(m => m.id === id)).find(m => m && configuredIds.includes(m.id)) || cands[0];
  const pick = await judgePick(question, ok[0].v.text, ok[1].v.text, judgeModel, userKeys);
  const win = pick === 'B' ? ok[1] : ok[0];
  return { ok: true, text: win.v.text, thinking: win.v.thinking || '', model: cands[win.i], judged: true };
}
// 对冲竞速（hedged requests）：自动快路径上，最快的两个已配置渠道同时跑
// （第二个晚 CHAT_HEDGE_MS 默认 800ms 启动），谁先成功用谁，落选者立即取消。
// 正常回答只在“第一个慢时”才多花一次调用，不让单个慢渠道拖慢整句回答；AI Horde 不参与对冲。
async function hedgedCall(models, messages, thinking, persona = '', userKeys) {
  const hedgeMs = Number(process.env.CHAT_HEDGE_MS || 800);
  const acs = models.map(() => new AbortController());
  let done = false;
  const jobs = models.map((m, i) => (async () => {
    if (i > 0) await sleep(hedgeMs * i);
    if (done) return null;
    const r = await callLLMStream(m, messages, thinking, persona, null, { signal: acs[i].signal, userKeys }).catch(e => ({ status: 0, error: 'ABORTED', message: String(e?.message || e) }));
    return { model: m, r };
  })());
  const wrapped = jobs.map((p, i) => p.then(out => {
    if (out && out.r && out.r.status === 200 && !done) {
      done = true;
      acs.forEach((c, j) => { if (j !== i) c.abort(); });
      return out;
    }
    return new Promise(() => {});
  }));
  const win = await Promise.race([...wrapped, Promise.allSettled(jobs).then(() => null)]);
  if (win) return { status: 200, text: win.r.text, thinking: win.r.thinking || '', model: win.model };
  const settled = await Promise.allSettled(jobs);
  const first = settled.map(s => s.value).find(v => v && v.r && v.r.status !== 0);
  if (first) return { ...first.r, model: first.model };
  return { status: 502, error: 'UPSTREAM_ERROR', message: '快速渠道都失败了', model: models[0] };
}

// 通用 OpenAI 兼容免费渠道表（来源见 .env.example 和 README“模型分层”）：
//  - Cerebras：cloud.cerebras.ai 免费 key，无需绑卡，100万 tokens/天；
//  - NVIDIA NIM：build.nvidia.com 免费 key，无需绑卡，40 次/分钟，仅限测试评估；
//  - ChatAnywhere：GitHub 开源项目 chatanywhere/GPT_API_free，绑定 GitHub 领免费 key，
//    200 次/天，免费 key 仅限个人非商业用途，公开对外服务请勿使用；
//  - GitHub Models：已于 2026-07-30 下线（2026-12-01 实测端点只返回纯文本 "OK"），已移除。
//  - Cohere：注册即自动发试用 key，免费，1000 次/月、20 次/分钟，仅限评估/开发用途；
//    OpenAI 兼容端点 https://api.cohere.com/compatibility/v1（未带 key 探针返回 401，端点存活）。
//  - Agnes AI：platform.agnes-ai.com 注册领免费 key，无需绑卡；agnes-3.0-flash 当前 $0 限时免费，
//    文本 20 次/分钟；OpenAI 兼容端点 https://apihub.agnes-ai.com/v1（未带 key 探针返回 401 JSON）。
//  - Novita 不在此列：Ling 3.0/3.1 Flash 在 Novita 官网标价 $0.06/$0.18、$0.30/$0.90 每百万 tokens
//    （2026-11-30 核实），不是免费；$0 的 Ling 变体只在 OpenRouter :free 里，本服务已有 OpenRouter 免费渠道。
//  - OVHcloud AI Endpoints：2026-12-01 线上实测已下线，不在此列。带占位符 Bearer 返回 403；
//    不带头时匿名能进，但聊天接口在共享出口 IP 下持续 429（2 次/分钟/IP/模型）；有 key 的档
//    要 Public Cloud 项目 + 绑支付方式、按量计费。已从模型列表移除，零 key 兜底只走 Pollinations。
//  - Zhipu（智谱）：open.bigmodel.cn，免费 Flash 模型（GLM-4.7-Flash 等），国内站 bigmodel.cn；
//  - SiliconFlow（硅基流动）：api.siliconflow.cn，注册赠金 ¥14（国内站）/ $1（国际站），无需绑卡；
//  - glhf.chat：邮箱注册、无需绑卡，Llama 3.1 70B / Mixtral 8x7B 免费不限量；
//  - SambaNova：api.sambanova.ai，免费档每模型 20 次/天，无需绑卡。
// Puter（HeyPuter/puter，开源）不在此列：它的服务端 OpenAI 兼容端点
// （api.puter.com/puterai/openai/v1）免费账号调用会返回 402 subscription_required，
// 必须开付费订阅；免费额度只能走浏览器端 puter.js、由每个用户自己的 Puter 账号承担，
// 所以服务端无法用它做共享免费渠道。
const OPENAI_COMPAT_PROVIDERS = {
  cerebras: { baseEnv: 'CEREBRAS_BASE_URL', base: 'https://api.cerebras.ai/v1', keyEnv: 'CEREBRAS_API_KEY', label: 'Cerebras' },
  nvidia: { baseEnv: 'NVIDIA_BASE_URL', base: 'https://integrate.api.nvidia.com/v1', keyEnv: 'NVIDIA_API_KEY', label: 'NVIDIA NIM' },
  chatanywhere: { baseEnv: 'CHATANYWHERE_BASE_URL', base: 'https://api.chatanywhere.tech/v1', keyEnv: 'CHATANYWHERE_API_KEY', label: 'ChatAnywhere' },
  cohere: { baseEnv: 'COHERE_BASE_URL', base: 'https://api.cohere.com/compatibility/v1', keyEnv: 'COHERE_API_KEY', label: 'Cohere' },
  agnes: { baseEnv: 'AGNES_BASE_URL', base: 'https://apihub.agnes-ai.com/v1', keyEnv: 'AGNES_API_KEY', label: 'Agnes' },
  zhipu: { baseEnv: 'ZHIPU_BASE_URL', base: 'https://open.bigmodel.cn/api/paas/v4', keyEnv: 'ZHIPU_API_KEY', label: 'Zhipu' },
  siliconflow: { baseEnv: 'SILICONFLOW_BASE_URL', base: 'https://api.siliconflow.cn/v1', keyEnv: 'SILICONFLOW_API_KEY', label: 'SiliconFlow' },
  glhf: { baseEnv: 'GLHF_BASE_URL', base: 'https://glhf.chat/api/openai/v1', keyEnv: 'GLHF_API_KEY', label: 'glhf' },
  sambanova: { baseEnv: 'SAMBANOVA_BASE_URL', base: 'https://api.sambanova.ai/v1', keyEnv: 'SAMBANOVA_API_KEY', label: 'SambaNova' },
};

// ---- 视频渠道调用：每个渠道都是“提交 + 轮询”，返回远端视频 URL 或本地 /uploads/ 路径 ----
// 渠道失败（402 额度用完 / 429 限流 / 5xx / 超时 / 返回异常）时抛错，由 runVideoChannels 换下一个渠道。
// 注意：这里只接真视频模型（Wan / LTX / Veo / Kling / Seedance / MiniMax），不做图片拼帧。
async function pollUntil(deadline, pollMs, fn) {
  for (;;) {
    const out = await fn();
    if (out !== undefined) return out;
    if (Date.now() > deadline) throw new Error('生成超时：渠道仍在排队或生成中');
    await sleep(pollMs);
  }
}
async function callVideoChannel(ch, prompt, seconds, jobId) {
  const key = process.env[ch.keyEnv];
  if (!key) throw new Error('未配置 ' + ch.keyEnv);
  const pollMs = Number(process.env.VIDEO_POLL_MS || 5000);
  const deadline = Date.now() + Number(process.env.VIDEO_CHANNEL_TIMEOUT_MS || 150000);
  if (ch.provider === 'magichour') {
    // Magic Hour：POST /v1/text-to-video → { id }，轮询 GET /v1/video-projects/{id}。
    // 免费档可跑 LTX 2.5 480p；注册即送免费额度，无需绑卡。
    const base = (process.env.MAGIC_HOUR_BASE_URL || 'https://api.magichour.ai').replace(/\/$/, '');
    const { r, j } = await postJson(`${base}/v1/text-to-video`, { Authorization: `Bearer ${key}` }, { model: ch.model, style: { prompt }, end_seconds: seconds, aspect_ratio: '16:9' });
    if (!r.ok) throw new Error(`Magic Hour 返回 ${r.status}：${j?.message || j?.error || ''}`.slice(0, 200));
    const pid = j.id || j.project_id;
    if (!pid) throw new Error('Magic Hour 未返回任务 id');
    return pollUntil(deadline, pollMs, async () => {
      const rr = await fetchWithTimeout(`${base}/v1/video-projects/${pid}`, { headers: { Authorization: `Bearer ${key}` } }, 30000);
      const jj = await rr.json().catch(() => ({}));
      if (!rr.ok) throw new Error(`Magic Hour 查询返回 ${rr.status}`);
      const st = String(jj.status || '').toLowerCase();
      if (['complete', 'completed', 'done', 'success'].includes(st)) {
        const url = jj.download_url || jj.video_url || jj.url || jj.assets?.[0]?.url || jj.downloadUrl;
        if (!url) throw new Error('Magic Hour 任务完成但未返回视频地址');
        return url;
      }
      if (['failed', 'error', 'cancelled'].includes(st)) throw new Error('Magic Hour 生成失败：' + (jj.error || jj.message || st));
      return undefined; // 还在排队/生成，继续轮询
    });
  }
  if (ch.provider === 'agnes') {
    // Agnes 视频：POST /v1/videos → { video_id }，轮询 GET /agnesapi?video_id=...。
    // 免费 Flash 视频 agnes-video-2.5-flash $0（限时推广），免费 key 视频 1 次/分钟。
    // 注意提交在 /v1 下、查询在根路径 /agnesapi，base 是 /v1 形式的网关地址时要先去掉尾部 /v1。
    const root = (process.env.AGNES_BASE_URL || 'https://apihub.agnes-ai.com/v1').replace(/\/$/, '').replace(/\/v1$/, '');
    const { r, j } = await postJson(`${root}/v1/videos`, { Authorization: `Bearer ${key}` }, { model: ch.model, prompt, height: 720, width: 1280, num_frames: 121, frame_rate: 24 });
    if (!r.ok) throw new Error(`Agnes 视频返回 ${r.status}：${j?.error?.message || j?.message || ''}`.slice(0, 200));
    const vid = j.video_id || j.id;
    if (!vid) throw new Error('Agnes 视频未返回 video_id');
    return pollUntil(deadline, pollMs, async () => {
      const rr = await fetchWithTimeout(`${root}/agnesapi?video_id=${encodeURIComponent(vid)}`, { headers: { Authorization: `Bearer ${key}` } }, 30000);
      const jj = await rr.json().catch(() => ({}));
      if (!rr.ok) throw new Error(`Agnes 视频查询返回 ${rr.status}`);
      const st = String(jj.status || '').toLowerCase();
      if (['succeeded', 'success', 'completed', 'done'].includes(st)) {
        const url = jj.video_url || jj.url || jj.data?.video_url || jj.result?.video_url;
        if (!url) throw new Error('Agnes 视频任务完成但未返回视频地址');
        return url;
      }
      if (['failed', 'error', 'cancelled'].includes(st)) throw new Error('Agnes 视频生成失败：' + (jj.error || jj.message || st));
      return undefined; // 还在排队/生成，继续轮询
    });
  }
  if (ch.provider === 'replicate') {
    // Replicate：POST /v1/models/{model}/predictions → 轮询 prediction 直到 succeeded。
    const base = (process.env.REPLICATE_BASE_URL || 'https://api.replicate.com').replace(/\/$/, '');
    const { r, j } = await postJson(`${base}/v1/models/${ch.model}/predictions`, { Authorization: `Token ${key}` }, { input: { prompt } });
    if (!r.ok) throw new Error(`Replicate 返回 ${r.status}：${j?.detail || j?.error || ''}`.slice(0, 200));
    const getUrl = j.urls?.get || `${base}/v1/predictions/${j.id}`;
    return pollUntil(deadline, pollMs, async () => {
      const rr = await fetchWithTimeout(getUrl, { headers: { Authorization: `Token ${key}` } }, 30000);
      const jj = await rr.json().catch(() => ({}));
      if (!rr.ok) throw new Error(`Replicate 查询返回 ${rr.status}`);
      if (jj.status === 'succeeded') {
        const out = Array.isArray(jj.output) ? jj.output[0] : jj.output;
        if (typeof out !== 'string' || !out) throw new Error('Replicate 任务完成但未返回视频地址');
        return out;
      }
      if (jj.status === 'failed' || jj.status === 'canceled') throw new Error('Replicate 生成失败：' + (jj.error || jj.status));
      return undefined;
    });
  }
  if (ch.provider === 'fal') {
    // fal 队列 API：POST /{model} → { request_id, status_url, response_url }，轮询 status_url。
    const base = (process.env.FAL_BASE_URL || 'https://queue.fal.run').replace(/\/$/, '');
    const { r, j } = await postJson(`${base}/${ch.model}`, { Authorization: `Key ${key}` }, { prompt });
    if (!r.ok) throw new Error(`fal 返回 ${r.status}：${j?.detail || j?.error || ''}`.slice(0, 200));
    const statusUrl = j.status_url, responseUrl = j.response_url;
    if (!statusUrl || !responseUrl) throw new Error('fal 未返回任务地址');
    return pollUntil(deadline, pollMs, async () => {
      const rr = await fetchWithTimeout(statusUrl, { headers: { Authorization: `Key ${key}` } }, 30000);
      const jj = await rr.json().catch(() => ({}));
      if (!rr.ok) throw new Error(`fal 查询返回 ${rr.status}`);
      if (jj.status === 'COMPLETED') {
        const res = await fetchWithTimeout(responseUrl, { headers: { Authorization: `Key ${key}` } }, 30000);
        const rj = await res.json().catch(() => ({}));
        const url = rj.video?.url || rj.video_url || rj.url;
        if (!url) throw new Error('fal 任务完成但未返回视频地址');
        return url;
      }
      if (jj.status === 'FAILED') throw new Error('fal 生成失败：' + (jj.error || ''));
      return undefined;
    });
  }
  if (ch.provider === 'gemini-veo') {
    // Gemini Veo 3.1：predictLongRunning → 轮询 operation → 下载视频文件存到 uploads/。
    // Veo 单次最长 8 秒；免费档没有 Veo，必须是付费 key。
    const base = (process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com').replace(/\/$/, '');
    const dur = Math.min(seconds, 8);
    const { r, j } = await postJson(`${base}/v1beta/models/${ch.model}:predictLongRunning?key=${key}`, {}, { instances: [{ prompt }], parameters: { aspectRatio: '16:9', durationSeconds: dur } });
    if (!r.ok) throw new Error(`Gemini Veo 返回 ${r.status}：${j?.error?.message || ''}`.slice(0, 200));
    const name = j.name;
    if (!name) throw new Error('Gemini Veo 未返回任务名');
    const uri = await pollUntil(deadline, pollMs, async () => {
      const rr = await fetchWithTimeout(`${base}/v1beta/${name}?key=${key}`, {}, 30000);
      const jj = await rr.json().catch(() => ({}));
      if (!rr.ok) throw new Error(`Gemini Veo 查询返回 ${rr.status}`);
      if (jj.done) {
        const u = jj.response?.generateVideoResponse?.generatedSamples?.[0]?.video?.uri;
        if (!u) throw new Error('Gemini Veo 任务完成但未返回视频地址：' + (jj.error?.message || ''));
        return u;
      }
      if (jj.error) throw new Error('Gemini Veo 生成失败：' + (jj.error.message || ''));
      return undefined;
    });
    const dl = uri + (uri.includes('?') ? '&' : '?') + 'key=' + key;
    const vr = await fetchWithTimeout(dl, {}, 120000);
    if (!vr.ok) throw new Error(`Gemini Veo 下载视频失败：${vr.status}`);
    const buf = Buffer.from(await vr.arrayBuffer());
    const fname = `${jobId}.mp4`;
    fs.writeFileSync(path.join(__dirname, 'uploads', fname), buf);
    return `/uploads/${fname}`;
  }
  if (ch.provider === 'zhipu') {
    // 智谱 CogVideoX-Flash：POST /videos/generations → { id }，轮询 GET /async-result/{id}。
    // 免费 Flash 视频，免费渠道首位；未公布明确上限，按免费 Flash 额度计。
    const base = (process.env.ZHIPU_BASE_URL || 'https://open.bigmodel.cn/api/paas/v4').replace(/\/$/, '');
    const { r, j } = await postJson(`${base}/videos/generations`, { Authorization: `Bearer ${key}` }, { model: ch.model, prompt });
    if (!r.ok) throw new Error(`智谱视频返回 ${r.status}：${j?.error?.message || ''}`.slice(0, 200));
    const tid = j.id;
    if (!tid) throw new Error('智谱视频未返回任务 id');
    return pollUntil(deadline, pollMs, async () => {
      const rr = await fetchWithTimeout(`${base}/async-result/${tid}`, { headers: { Authorization: `Bearer ${key}` } }, 30000);
      const jj = await rr.json().catch(() => ({}));
      if (!rr.ok) throw new Error(`智谱视频查询返回 ${rr.status}`);
      const st = String(jj.task_status || '').toUpperCase();
      if (st === 'SUCCESS') {
        const url = jj.video_result?.[0]?.url || jj.video_result?.[0]?.video_url || jj.data?.[0]?.url;
        if (!url) throw new Error('智谱视频任务完成但未返回视频地址');
        return url;
      }
      if (st === 'FAIL') throw new Error('智谱视频生成失败：' + (jj.error?.message || ''));
      return undefined;
    });
  }
  if (ch.provider === 'siliconflow') {
    // SiliconFlow Wan 2.2：POST /v1/video/submit → { requestId }，轮询 GET /v1/video/status。
    // 注册赠金 ¥14（国内站）/ $1（国际站），Wan 2.2 T2V 约 $0.29/条。
    const base = (process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1').replace(/\/$/, '');
    const { r, j } = await postJson(`${base}/video/submit`, { Authorization: `Bearer ${key}` }, { model: ch.model, prompt, image_size: '1280x720' });
    if (!r.ok) throw new Error(`SiliconFlow 视频返回 ${r.status}：${j?.message || j?.error || ''}`.slice(0, 200));
    const rid = j.requestId || j.request_id || j.id;
    if (!rid) throw new Error('SiliconFlow 视频未返回任务 id');
    return pollUntil(deadline, pollMs, async () => {
      const rr = await fetchWithTimeout(`${base}/video/status?requestId=${encodeURIComponent(rid)}`, { headers: { Authorization: `Bearer ${key}` } }, 30000);
      const jj = await rr.json().catch(() => ({}));
      if (!rr.ok) throw new Error(`SiliconFlow 视频查询返回 ${rr.status}`);
      const st = String(jj.status || '').toLowerCase();
      if (['succeed', 'success', 'completed', 'complete'].includes(st)) {
        const url = jj.results?.videos?.[0]?.url || jj.results?.video_url || jj.results?.url || jj.video_url || jj.url;
        if (!url) throw new Error('SiliconFlow 视频任务完成但未返回视频地址');
        return url;
      }
      if (['failed', 'fail', 'error'].includes(st)) throw new Error('SiliconFlow 视频生成失败：' + (jj.message || jj.error || st));
      return undefined;
    });
  }
  if (ch.provider === 'hf') {
    // Hugging Face Inference Providers：POST /hf-inference/models/{model}，返回视频字节。
    // 注意：2026 年秋起免费账号已无免费额度，调用会返回 402，必须买额度或开 PRO。
    const base = (process.env.HF_BASE_URL || 'https://router.huggingface.co').replace(/\/$/, '');
    const r = await fetchWithTimeout(`${base}/hf-inference/models/${ch.model}`, { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Accept: 'video/mp4' }, body: JSON.stringify({ inputs: prompt }) }, 120000);
    const ct = r.headers.get('content-type') || '';
    if (!r.ok) {
      const t = await r.text().catch(() => '');
      throw new Error(`Hugging Face 返回 ${r.status}：${t.slice(0, 200)}`);
    }
    if (!ct.includes('video')) {
      const t = await r.text().catch(() => '');
      throw new Error('Hugging Face 未返回视频：' + t.slice(0, 200));
    }
    const buf = Buffer.from(await r.arrayBuffer());
    const fname = `${jobId}.mp4`;
    fs.writeFileSync(path.join(__dirname, 'uploads', fname), buf);
    return `/uploads/${fname}`;
  }
  throw new Error('未知视频渠道：' + ch.provider);
}

// ---- 图片模型调用：按 IMAGE_MODELS 的 provider 分发，统一返回 data:image/...;base64 ----
// 没配 key 的渠道抛 NOT_CONFIGURED: 前缀（由 /api/image 转成 503 中文提示），不假装能用。
async function callImageModel(im, prompt, refImageUrl) {
  if (im.provider === 'pollinations') {
    const key = process.env.POLLINATIONS_API_KEY;
    if (im.id !== 'flux' && !key) throw new Error('NOT_CONFIGURED:该图片模型未配置：请站长在服务器环境变量里填入 POLLINATIONS_API_KEY 并充值余额。');
    const base = (process.env.POLLINATIONS_IMAGE_BASE_URL || 'https://image.pollinations.ai').replace(/\/$/, '');
    const size = key ? 1024 : 768; // 免 key 的 Classic 接口最大 768
    // 参考照片：Pollinations img2img（已真实验证可用），失败时自动去掉 image 参数重试一次。
    const ref = refImageUrl ? `&image=${encodeURIComponent(refImageUrl)}` : '';
    const url = `${base}/prompt/${encodeURIComponent(prompt)}?model=${im.upstream}&width=${size}&height=${size}${key ? '&nologo=true&token=' + encodeURIComponent(key) : ''}${ref}`;
    let r = await fetchWithTimeout(url, {}, 60000);
    if (!r.ok && ref) {
      r = await fetchWithTimeout(url.replace(ref, ''), {}, 60000);
    }
    if (!r.ok) {
      const t = await r.text().catch(() => '');
      throw new Error(r.status === 402 ? '图片免费额度已用完（Pollinations 返回 402），请稍后再试或升级。' : `图片服务返回 ${r.status}：${t.slice(0, 200)}`);
    }
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length < 1000) throw new Error('图片服务返回的内容不是有效图片。');
    return `data:image/jpeg;base64,${buf.toString('base64')}`;
  }
  if (im.provider === 'cloudflare') {
    // Cloudflare Workers AI：POST /client/v4/accounts/{account_id}/ai/run/{model}，返回 { result: { image: "<base64>" } }。
    // FLUX.1-schnell 1024x1024 约 172.8 Neurons，免费 10000 Neurons/天约 57 张。
    const token = process.env.CLOUDFLARE_API_TOKEN, account = process.env.CLOUDFLARE_ACCOUNT_ID;
    if (!token || !account) throw new Error('NOT_CONFIGURED:该图片模型未配置：缺少 CLOUDFLARE_API_TOKEN / CLOUDFLARE_ACCOUNT_ID（见 .env.example）。');
    const base = (process.env.CLOUDFLARE_BASE_URL || `https://api.cloudflare.com/client/v4/accounts/${account}`).replace(/\/$/, '');
    const { r, j } = await postJson(`${base}/ai/run/${im.upstream}`, { Authorization: `Bearer ${token}` }, { prompt }, 120000);
    if (!r.ok) throw new Error(`图片服务返回 ${r.status}：${j?.errors?.[0]?.message || j?.error?.message || ''}`.slice(0, 200));
    const b64 = j.result?.image;
    if (!b64 || b64.length < 1000) throw new Error('图片服务返回的内容不是有效图片。');
    return `data:image/png;base64,${b64}`;
  }
  if (im.provider === 'horde') {
    // AI Horde：真正免费、无需 key（匿名 apikey "0000000000"），志愿者 GPU 池；
    // 异步：POST /api/v2/generate/async → 轮询 /check/{id} → /status/{id} 取图片 URL 再下载。
    // 匿名限 512x512 左右、约 50 秒-3 分钟，慢但无限免费，适合做最后兜底。
    const base = (process.env.HORDE_BASE_URL || 'https://stablehorde.net').replace(/\/$/, '');
    const sub = await postJson(`${base}/api/v2/generate/async`, {}, { prompt: prompt.slice(0, 1500), params: { sampler_name: 'k_euler_a', cfg_scale: 7, steps: 20, width: 512, height: 512, n: 1 }, nsfw: false, censor_nsfw: true, models: ['stable_diffusion'], apikey: '0000000000' }, 30000);
    if (!sub.r.ok) throw new Error(`图片服务返回 ${sub.r.status}：${sub.j?.message || ''}`.slice(0, 200));
    const id = sub.j.id;
    if (!id) throw new Error('AI Horde 未返回任务 id');
    const deadline = Date.now() + 180000;
    for (;;) {
      await sleep(5000);
      const chk = await fetchWithTimeout(`${base}/api/v2/generate/check/${id}`, {}, 30000);
      const cj = await chk.json().catch(() => ({}));
      if (!chk.ok) throw new Error(`图片服务查询返回 ${chk.status}`);
      if (cj.faulted) throw new Error('AI Horde 生成失败。');
      if (cj.done) break;
      if (Date.now() > deadline) throw new Error('AI Horde 生成超时（志愿者 GPU 排队中），请稍后再试。');
    }
    const st = await fetchWithTimeout(`${base}/api/v2/generate/status/${id}`, {}, 30000);
    const sj = await st.json().catch(() => ({}));
    const img = sj.generations?.[0]?.img;
    if (!img) throw new Error('AI Horde 任务完成但未返回图片地址。');
    const ir = await fetchWithTimeout(img, {}, 60000);
    if (!ir.ok) throw new Error(`AI Horde 图片下载失败：${ir.status}`);
    const buf = Buffer.from(await ir.arrayBuffer());
    if (buf.length < 1000) throw new Error('图片服务返回的内容不是有效图片。');
    return `data:image/png;base64,${buf.toString('base64')}`;
  }
  if (im.provider === 'zhipu') {
    // 智谱 CogView-3-Flash：POST /images/generations（同步返回 data[0].url；若只返回任务 id 则轮询 /async-result/{id}）。
    const key = process.env.ZHIPU_API_KEY;
    if (!key) throw new Error('NOT_CONFIGURED:该图片模型未配置：缺少 ZHIPU_API_KEY（见 .env.example）。');
    const base = (process.env.ZHIPU_BASE_URL || 'https://open.bigmodel.cn/api/paas/v4').replace(/\/$/, '');
    const { r, j } = await postJson(`${base}/images/generations`, { Authorization: `Bearer ${key}` }, { model: im.upstream, prompt }, 60000);
    if (!r.ok) throw new Error(`图片服务返回 ${r.status}：${j?.error?.message || ''}`.slice(0, 200));
    let url = j.data?.[0]?.url;
    if (!url && j.id) {
      const deadline = Date.now() + 120000;
      for (;;) {
        await sleep(5000);
        const rr = await fetchWithTimeout(`${base}/async-result/${j.id}`, { headers: { Authorization: `Bearer ${key}` } }, 30000);
        const jj = await rr.json().catch(() => ({}));
        if (!rr.ok) throw new Error(`图片服务查询返回 ${rr.status}`);
        const stt = String(jj.task_status || '').toUpperCase();
        if (stt === 'SUCCESS') { url = jj.data?.[0]?.url || jj.image_result?.[0]?.url; break; }
        if (stt === 'FAIL') throw new Error('智谱图片生成失败。');
        if (Date.now() > deadline) throw new Error('智谱图片生成超时，请稍后再试。');
      }
    }
    if (!url) throw new Error('智谱图片未返回图片地址。');
    const ir = await fetchWithTimeout(url, {}, 60000);
    if (!ir.ok) throw new Error(`智谱图片下载失败：${ir.status}`);
    const buf = Buffer.from(await ir.arrayBuffer());
    if (buf.length < 1000) throw new Error('图片服务返回的内容不是有效图片。');
    return `data:image/jpeg;base64,${buf.toString('base64')}`;
  }
  if (im.provider === 'agnes') {
    // Agnes 图片：POST /v1/images/generations（标准 OpenAI images 接口），同步返回 data[0].url 或 b64_json。
    // agnes-image-2.1-flash 免费 key $0 限时，1K 约 20 次/分钟。
    const key = process.env.AGNES_API_KEY;
    if (!key) throw new Error('NOT_CONFIGURED:该图片模型未配置：缺少 AGNES_API_KEY（见 .env.example）。');
    const base = (process.env.AGNES_BASE_URL || 'https://apihub.agnes-ai.com/v1').replace(/\/$/, '');
    const { r, j } = await postJson(`${base}/images/generations`, { Authorization: `Bearer ${key}` }, { model: im.upstream, prompt, size: '1024x1024' }, 120000);
    if (!r.ok) throw new Error(`图片服务返回 ${r.status}：${j?.error?.message || ''}`.slice(0, 200));
    const b64 = j.data?.[0]?.b64_json;
    if (b64 && b64.length >= 1000) return `data:image/png;base64,${b64}`;
    const url = j.data?.[0]?.url;
    if (!url) throw new Error('Agnes 图片未返回图片地址。');
    const ir = await fetchWithTimeout(url, {}, 60000);
    if (!ir.ok) throw new Error(`Agnes 图片下载失败：${ir.status}`);
    const buf = Buffer.from(await ir.arrayBuffer());
    if (buf.length < 1000) throw new Error('图片服务返回的内容不是有效图片。');
    return `data:image/jpeg;base64,${buf.toString('base64')}`;
  }
  throw new Error('未知图片渠道：' + im.provider);
}

// ---- 视频任务：依次试每个渠道，失败自动换下一个；成功计一次用量 ----
// 任务状态存在内存 Map 里（服务器重启后丢失，job 接口会明确报 404）。
const videoJobs = new Map();
function pruneVideoJobs() {
  const cut = Date.now() - 3600e3;
  for (const [id, j] of videoJobs) if (new Date(j.createdAt).getTime() < cut) videoJobs.delete(id);
}
async function runVideoChannels(jobId, userId, prompt, seconds, channels) {
  const job = videoJobs.get(jobId);
  for (const ch of channels) {
    try {
      const url = await callVideoChannel(ch, prompt, seconds, jobId);
      job.status = 'completed'; job.videoUrl = url; job.channel = ch.id;
      bumpMedia(userId, 'video');
      recordMedia(userId, 'video', url, prompt);
      return url;
    } catch (e) {
      job.attempts.push({ channel: ch.id, error: String(e.message || e).slice(0, 300) });
    }
  }
  job.status = 'failed'; job.error = '全部视频渠道都失败了';
  throw new Error('全部视频渠道都失败了');
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.mp4': 'video/mp4', '.webm': 'video/webm' };

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const p = url.pathname;
  try {
    if (req.method === 'GET' && p === '/api/health') return json(res, 200, { ok: true, name: '柯南AI 公开版', llm_provider: process.env.LLM_PROVIDER || null, llm_configured: !!(process.env.GROQ_API_KEY || process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY || process.env.OPENROUTER_API_KEY || process.env.DEEPSEEK_API_KEY || process.env.CEREBRAS_API_KEY || process.env.NVIDIA_API_KEY || process.env.CHATANYWHERE_API_KEY || process.env.COHERE_API_KEY || process.env.AGNES_API_KEY || process.env.ZHIPU_API_KEY || process.env.SILICONFLOW_API_KEY || process.env.GLHF_API_KEY || process.env.SAMBANOVA_API_KEY || process.env.CLOUDFLARE_API_TOKEN), image_configured: true, video_configured: VIDEO_CHANNELS.some(ch => !!process.env[ch.keyEnv]), video_channels: VIDEO_CHANNELS.map(ch => ({ id: ch.id, label: ch.label, tier: ch.tier, free: ch.free, configured: !!process.env[ch.keyEnv] })), image_models: IMAGE_MODELS.map(m => ({ id: m.id, label: m.label, tier: m.tier, configured: imageModelConfigured(m) })), oauth_configured: { wechat: !!process.env.WECHAT_APPID, qq: !!process.env.QQ_APPID, google: !!process.env.GOOGLE_CLIENT_ID }, sms_configured: !!(process.env.ALIYUN_ACCESS_KEY_ID || process.env.TENCENT_SMS_SECRET_ID) });
    if (req.method === 'GET' && p === '/api/models') {
      // 登录用户自己的 BYOK key 也算已配置：从 token 取用户（未登录则只看服务端 key）。
      let uk = null;
      try { const u = authUser(req); if (u) uk = loadUserKeys(u.id); } catch {}
      return json(res, 200, { models: MODELS.map(m => ({ ...m, configured: !chatKeyMissing(m, uk), userKeyProvider: m.provider })), imageModels: IMAGE_MODELS.map(m => ({ ...m, configured: imageModelConfigured(m) })), videoChannels: VIDEO_CHANNELS.map(ch => ({ id: ch.id, label: ch.label, tier: ch.tier, free: ch.free, configured: !!process.env[ch.keyEnv] })) });
    }

    // ---- 注册 / 登录（邮箱+密码；第一位注册用户 = 站长）----
    if (req.method === 'POST' && p === '/api/auth/register') {
      const b = await readBody(req);
      const account = String(b.account || '').trim(), pw = String(b.password || '');
      if (!account || pw.length < 6) return json(res, 400, { error: '账号或密码无效（密码至少 6 位）' });
      if (db.prepare('SELECT 1 FROM users WHERE account=?').get(account)) return json(res, 409, { error: '该账号已注册' });
      const id = uid(), { salt, hash } = hashPw(pw);
      const isFirst = !db.prepare('SELECT 1 FROM users LIMIT 1').get();
      const referralCode = makeReferralCode();
      let referredBy = null;
      if (b.referralCode) {
        const r = db.prepare('SELECT referral_code FROM users WHERE referral_code=?').get(String(b.referralCode).trim().toUpperCase());
        if (r) referredBy = r.referral_code;
      }
      db.prepare('INSERT INTO users(id,account,name,email,plan,created_at,last_login_at,referral_code,referred_by) VALUES(?,?,?,?,?,?,?,?,?)').run(id, account, b.name || account.split('@')[0], account.includes('@') ? account : '', 'free', now(), now(), referralCode, referredBy);
      db.prepare('INSERT INTO credentials(user_id,salt,hash) VALUES(?,?,?)').run(id, salt, hash);
      db.prepare('INSERT INTO login_events(id,user_id,method,ip,user_agent,created_at) VALUES(?,?,?,?,?,?)').run(uid(), id, 'email', clientIp(req), clientUA(req), now());
      for (const k of BUILTIN_PLUGINS) db.prepare('INSERT INTO plugins(user_id,key,enabled) VALUES(?,?,1)').run(id, k);
      return json(res, 200, { token: signToken(id), user: userShape(db.prepare('SELECT * FROM users WHERE id=?').get(id)), isAdmin: isFirst });
    }
    if (req.method === 'POST' && p === '/api/auth/login') {
      const b = await readBody(req);
      const u = db.prepare('SELECT * FROM users WHERE account=?').get(String(b.account || '').trim());
      const c = u && db.prepare('SELECT * FROM credentials WHERE user_id=?').get(u.id);
      if (!u || !c || !checkPw(String(b.password || ''), c.salt, c.hash)) return json(res, 401, { error: '账号或密码错误' });
      db.prepare('UPDATE users SET last_login_at=? WHERE id=?').run(now(), u.id);
      db.prepare('INSERT INTO login_events(id,user_id,method,ip,user_agent,created_at) VALUES(?,?,?,?,?,?)').run(uid(), u.id, 'email', clientIp(req), clientUA(req), now());
      // 双重验证已开启：先不发 token，返回临时凭证让前端再输 6 位验证码。
      if (u.totp_enabled) {
        const tempToken = signTempToken(u.id);
        return json(res, 200, { need2fa: true, tempToken });
      }
      return json(res, 200, { token: signToken(u.id), user: userShape(u) });
    }
    // 双重验证第二步：临时凭证 + 6 位 TOTP 码，换正式 token。
    if (req.method === 'POST' && p === '/api/auth/login-2fa') {
      const b = await readBody(req);
      const uid2 = verifyTempToken(String(b.tempToken || ''));
      if (!uid2) return json(res, 401, { error: '验证已过期，请重新登录' });
      const u = db.prepare('SELECT * FROM users WHERE id=?').get(uid2);
      if (!u || !u.totp_enabled || !u.totp_secret) return json(res, 401, { error: '未开启双重验证' });
      const secret = decryptSecret(u.totp_secret);
      if (!secret || !verifyTotp(secret, String(b.code || ''))) return json(res, 401, { error: '验证码错误' });
      db.prepare('INSERT INTO login_events(id,user_id,method,ip,user_agent,created_at) VALUES(?,?,?,?,?,?)').run(uid(), u.id, 'email-2fa', clientIp(req), clientUA(req), now());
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
      const logins = db.prepare('SELECT method,ip,user_agent,created_at FROM login_events WHERE user_id=? ORDER BY created_at DESC LIMIT 20').all(me.id);
      const convs = db.prepare('SELECT COUNT(*) c FROM conversations WHERE user_id=?').get(me.id).c;
      return json(res, 200, { user: userShape(me), settings: getSettings(me.id), usage: { used: usageCount(me.id), limit: monthlyLimit(me.plan, me.id), month: monthKey() }, conversations: convs, logins, userKeyProviders: Object.keys(loadUserKeys(me.id)), totpEnabled: !!me.totp_enabled, pinSet: !!me.app_pin_hash });
    }
    if (req.method === 'POST' && p === '/api/me/settings') {
      const b = await readBody(req);
      db.prepare(`INSERT INTO settings(user_id,json) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET json=?`).run(me.id, JSON.stringify({ ...getSettings(me.id), ...b }), JSON.stringify({ ...getSettings(me.id), ...b }));
      return json(res, 200, { settings: getSettings(me.id) });
    }
    // ---- 保存的记忆（自定义 ChatGPT → 记忆）：存在 memories 表，聊天时拼进 system prompt ----
    if (req.method === 'GET' && p === '/api/me/memories') {
      return json(res, 200, { memories: db.prepare('SELECT id,text,updated_at FROM memories WHERE user_id=? ORDER BY updated_at DESC LIMIT 50').all(me.id) });
    }
    if (req.method === 'POST' && p === '/api/me/memories') {
      const b = await readBody(req);
      const text = String(b.text || '').trim().slice(0, 500);
      if (!text) return json(res, 400, { error: '记忆内容不能为空' });
      const count = db.prepare('SELECT COUNT(*) c FROM memories WHERE user_id=?').get(me.id).c;
      if (count >= 50) return json(res, 400, { error: '记忆最多保存 50 条，请先删除旧的' });
      const id = uid();
      db.prepare('INSERT INTO memories(id,user_id,text,updated_at) VALUES(?,?,?,?)').run(id, me.id, text, now());
      return json(res, 200, { ok: true, id });
    }
    if (req.method === 'DELETE' && p.startsWith('/api/me/memories/')) {
      const id = p.split('/')[4];
      db.prepare('DELETE FROM memories WHERE id=? AND user_id=?').run(id, me.id);
      return json(res, 200, { ok: true });
    }
    // ---- 内置插件开关：存在 plugins 表，随账号保存（注册时默认全开）----
    if (req.method === 'GET' && p === '/api/me/plugins') {
      for (const k of BUILTIN_PLUGINS) db.prepare('INSERT OR IGNORE INTO plugins(user_id,key,enabled) VALUES(?,?,1)').run(me.id, k);
      return json(res, 200, { plugins: db.prepare('SELECT key,enabled FROM plugins WHERE user_id=?').all(me.id) });
    }
    if (req.method === 'POST' && p === '/api/me/plugins') {
      const b = await readBody(req);
      if (!BUILTIN_PLUGINS.includes(b.key)) return json(res, 400, { error: '未知插件' });
      db.prepare('INSERT INTO plugins(user_id,key,enabled) VALUES(?,?,?) ON CONFLICT(user_id,key) DO UPDATE SET enabled=?').run(me.id, b.key, b.enabled ? 1 : 0, b.enabled ? 1 : 0);
      return json(res, 200, { ok: true });
    }
    // ---- 换头像：前端把图片缩放到 128px 后以 data URL 传来，存 users.avatar（<=300KB），换设备登录也显示 ----
    if (req.method === 'POST' && p === '/api/me/avatar') {
      const b = await readBody(req);
      const av = String(b.avatar || '');
      if (!/^data:image\/(png|jpeg|webp);base64,/.test(av)) return json(res, 400, { error: '请上传 PNG / JPEG / WebP 图片' });
      if (av.length > 400000) return json(res, 400, { error: '头像图片太大，请用更小的图片' });
      db.prepare('UPDATE users SET avatar=? WHERE id=?').run(av, me.id);
      return json(res, 200, { ok: true, avatar: av });
    }
    // ---- 安全凭证存储（BYOK）：用户自己的免费 key，AES-256-GCM 加密存 user_keys，
    // 只回显“已配置/未配置”，永不回显明文；聊天时服务端没配该渠道就用它顶上。
    // provider 白名单见 USER_KEY_PROVIDERS；cloudflare 另需账号 ID（站长配），用户 key 只顶 token。
    if (req.method === 'GET' && p === '/api/me/keys') {
      const keys = loadUserKeys(me.id);
      return json(res, 200, { keys: USER_KEY_PROVIDERS.map(pr => ({ provider: pr, configured: !!keys[pr] || !!process.env[USER_KEY_ENV[pr]], userConfigured: !!keys[pr], envVar: USER_KEY_ENV[pr] })) });
    }
    if (req.method === 'POST' && p === '/api/me/keys') {
      const b = await readBody(req);
      const provider = String(b.provider || '');
      const key = String(b.key || '').trim();
      if (!USER_KEY_PROVIDERS.includes(provider)) return json(res, 400, { error: '未知的渠道' });
      if (!key || key.length < 8) return json(res, 400, { error: '密钥太短' });
      db.prepare(`INSERT INTO user_keys(user_id,provider,enc,updated_at) VALUES(?,?,?,?)
        ON CONFLICT(user_id,provider) DO UPDATE SET enc=excluded.enc, updated_at=excluded.updated_at`).run(me.id, provider, encryptSecret(key), now());
      return json(res, 200, { ok: true });
    }
    if (req.method === 'DELETE' && p.startsWith('/api/me/keys/')) {
      const provider = p.split('/')[4];
      db.prepare('DELETE FROM user_keys WHERE user_id=? AND provider=?').run(me.id, provider);
      return json(res, 200, { ok: true });
    }
    // ---- 双重验证（TOTP，RFC 6238）：setup 发新密钥（未启用前可反复换），enable 校验 6 位码后开启，
    // disable 需登录密码。密钥 AES 加密存库；验证器 App 扫 otpauth URL 即可。
    if (req.method === 'POST' && p === '/api/me/2fa/setup') {
      const secret = base32Encode(crypto.randomBytes(20));
      db.prepare('UPDATE users SET totp_secret=? WHERE id=?').run(encryptSecret(secret), me.id);
      const issuer = 'KenanAI', label = encodeURIComponent(`${issuer}:${me.account}`);
      return json(res, 200, { ok: true, secret, otpauthUrl: `otpauth://totp/${label}?secret=${secret}&issuer=${issuer}` });
    }
    if (req.method === 'POST' && p === '/api/me/2fa/enable') {
      const b = await readBody(req);
      const u = db.prepare('SELECT totp_secret FROM users WHERE id=?').get(me.id);
      const secret = u && u.totp_secret ? decryptSecret(u.totp_secret) : null;
      if (!secret) return json(res, 400, { error: '请先获取双重验证密钥' });
      if (!verifyTotp(secret, String(b.code || ''))) return json(res, 401, { error: '验证码错误，请检查手机时间是否准确' });
      db.prepare('UPDATE users SET totp_enabled=1 WHERE id=?').run(me.id);
      return json(res, 200, { ok: true });
    }
    if (req.method === 'POST' && p === '/api/me/2fa/disable') {
      const b = await readBody(req);
      const c = db.prepare('SELECT * FROM credentials WHERE user_id=?').get(me.id);
      if (c && !checkPw(String(b.password || ''), c.salt, c.hash)) return json(res, 401, { error: '密码错误' });
      db.prepare('UPDATE users SET totp_enabled=0, totp_secret=NULL WHERE id=?').run(me.id);
      return json(res, 200, { ok: true });
    }
    // ---- 应用锁 PIN：4–8 位数字，SHA-256 加盐哈希存库（不存明文）；verify 供前端解锁用。
    if (req.method === 'POST' && p === '/api/me/pin') {
      const b = await readBody(req);
      const pin = String(b.pin || '');
      if (!/^\d{4,8}$/.test(pin)) return json(res, 400, { error: 'PIN 须为 4–8 位数字' });
      const me2 = db.prepare('SELECT app_pin_hash FROM users WHERE id=?').get(me.id);
      if (me2 && me2.app_pin_hash) {
        if (!checkPin(String(b.oldPin || ''), me2.app_pin_hash)) return json(res, 401, { error: '原 PIN 错误' });
      }
      db.prepare('UPDATE users SET app_pin_hash=? WHERE id=?').run(hashPin(pin), me.id);
      return json(res, 200, { ok: true });
    }
    if (req.method === 'POST' && p === '/api/me/pin/verify') {
      const b = await readBody(req);
      const u = db.prepare('SELECT app_pin_hash FROM users WHERE id=?').get(me.id);
      if (!u || !u.app_pin_hash) return json(res, 400, { error: '未设置 PIN' });
      if (!checkPin(String(b.pin || ''), u.app_pin_hash)) return json(res, 401, { error: 'PIN 错误' });
      return json(res, 200, { ok: true });
    }
    // ---- 推荐码：注册时发 6 位码；被推荐人注册时填码即绑定；每成功邀请 1 人 +50 次/月，上限 +500。
    if (req.method === 'GET' && p === '/api/me/referral') {
      const u = db.prepare('SELECT referral_code FROM users WHERE id=?').get(me.id);
      const count = db.prepare('SELECT COUNT(*) c FROM users WHERE referred_by=?').get(u.referral_code)?.c || 0;
      return json(res, 200, { code: u.referral_code, count, bonus: Math.min(count * 50, 500), limit: monthlyLimit(me.plan, me.id) });
    }
    // ---- 我的付款单（钱包页用）：自己的全部订单，含状态与开通时间。
    if (req.method === 'GET' && p === '/api/me/payments') {
      return json(res, 200, { payments: db.prepare('SELECT id,plan,amount,status,created_at,approved_at FROM payments WHERE user_id=? ORDER BY created_at DESC').all(me.id) });
    }
    // ---- 参考照片：上传（data URI ≤400KB）存 uploads/ref-<id>.*，图片生成时可指定 referencePhotoId
    // 走 Pollinations img2img（已真实验证可用）；列表与删除。
    if (req.method === 'GET' && p === '/api/me/reference-photos') {
      return json(res, 200, { photos: db.prepare('SELECT id,path,created_at FROM reference_photos WHERE user_id=? ORDER BY created_at DESC').all(me.id).map(r => ({ id: r.id, url: '/' + r.path, created_at: r.created_at })) });
    }
    if (req.method === 'POST' && p === '/api/me/reference-photos') {
      const b = await readBody(req);
      const data = String(b.image || '');
      const m = data.match(/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/);
      if (!m) return json(res, 400, { error: '请上传 PNG / JPEG / WebP 图片' });
      const buf = Buffer.from(m[2], 'base64');
      if (buf.length > 400000) return json(res, 400, { error: '图片太大（限 400KB）' });
      const id = uid();
      const path = `uploads/ref-${id}.${m[1] === 'jpeg' ? 'jpg' : m[1]}`;
      fs.writeFileSync(path, buf);
      db.prepare('INSERT INTO reference_photos(id,user_id,path,created_at) VALUES(?,?,?,?)').run(id, me.id, path, now());
      return json(res, 200, { ok: true, id, url: '/' + path });
    }
    if (req.method === 'DELETE' && p.startsWith('/api/me/reference-photos/')) {
      const id = p.split('/')[4];
      const r = db.prepare('SELECT path FROM reference_photos WHERE id=? AND user_id=?').get(id, me.id);
      if (r) { try { fs.unlinkSync(r.path); } catch {} db.prepare('DELETE FROM reference_photos WHERE id=?').run(id); }
      return json(res, 200, { ok: true });
    }
    // ---- 媒体库：图片生成成功、视频完成时记一条（图片 data URL 落盘为文件，不把 base64 存库）。
    if (req.method === 'GET' && p === '/api/me/media') {
      return json(res, 200, { media: db.prepare('SELECT id,kind,url,prompt,created_at FROM media_library WHERE user_id=? ORDER BY created_at DESC LIMIT 100').all(me.id) });
    }
    if (req.method === 'DELETE' && p.startsWith('/api/me/media/')) {
      const id = p.split('/')[4];
      const r = db.prepare('SELECT url FROM media_library WHERE id=? AND user_id=?').get(id, me.id);
      if (r && r.url.startsWith('/uploads/')) { try { fs.unlinkSync(r.url.slice(1)); } catch {} }
      db.prepare('DELETE FROM media_library WHERE id=? AND user_id=?').run(id, me.id);
      return json(res, 200, { ok: true });
    }
    // ---- 项目（文件夹）：对话分组；新建/列表/删除；对话可指定 project_id；删除项目时其对话回到未分组。
    if (req.method === 'GET' && p === '/api/me/projects') {
      return json(res, 200, { projects: db.prepare('SELECT id,name,created_at FROM projects WHERE user_id=? ORDER BY created_at').all(me.id) });
    }
    if (req.method === 'POST' && p === '/api/me/projects') {
      const b = await readBody(req);
      const name = String(b.name || '').trim().slice(0, 50);
      if (!name) return json(res, 400, { error: '项目名不能为空' });
      const id = uid();
      db.prepare('INSERT INTO projects(id,user_id,name,created_at) VALUES(?,?,?,?)').run(id, me.id, name, now());
      return json(res, 200, { ok: true, id });
    }
    if (req.method === 'DELETE' && p.startsWith('/api/me/projects/')) {
      const id = p.split('/')[4];
      db.prepare('UPDATE conversations SET project_id=NULL WHERE user_id=? AND project_id=?').run(me.id, id);
      db.prepare('DELETE FROM projects WHERE id=? AND user_id=?').run(id, me.id);
      return json(res, 200, { ok: true });
    }
    if (req.method === 'POST' && p.match(/^\/api\/conversations\/[^/]+\/project$/)) {
      const id = p.split('/')[3];
      const b = await readBody(req);
      const pid = b.projectId || null;
      if (pid) {
        const ok = db.prepare('SELECT 1 FROM projects WHERE id=? AND user_id=?').get(pid, me.id);
        if (!ok) return json(res, 400, { error: '项目不存在' });
      }
      const c = db.prepare('SELECT user_id FROM conversations WHERE id=?').get(id);
      if (!c || c.user_id !== me.id) return json(res, 404, { error: '对话不存在' });
      db.prepare('UPDATE conversations SET project_id=? WHERE id=?').run(pid, id);
      return json(res, 200, { ok: true });
    }
    // ---- 联网搜索（连接器页“测试”用）：返回 DDG 摘要 + 维基百科回退。
    if (req.method === 'POST' && p === '/api/search') {
      const b = await readBody(req);
      const q = String(b.query || b.q || '').trim();
      if (!q) return json(res, 400, { error: '请输入搜索内容' });
      const snippets = await webSearchSnippets(q);
      return json(res, 200, { ok: true, query: q, snippets, source: snippets ? 'duckduckgo/wikipedia' : 'none' });
    }
    // ---- GitHub 连接器：用用户存在 user_keys 的 PAT（服务端解密，永不回显）调 api.github.com。
    // verify：校验 token 并返回账号；search：搜公开仓库（前端在连接器页用）。
    if (req.method === 'POST' && p === '/api/connectors/github/verify') {
      const keys = loadUserKeys(me.id);
      const pat = keys.github;
      if (!pat) return json(res, 400, { error: '请先在安全凭证存储里保存 GitHub PAT' });
      const base = (process.env.GITHUB_API_BASE_URL || 'https://api.github.com').replace(/\/$/, '');
      try {
        const r = await fetchWithTimeout(`${base}/user`, { headers: { Authorization: `Bearer ${pat}`, 'User-Agent': 'KenanAI', Accept: 'application/vnd.github+json' } }, 15000);
        const j = await r.json().catch(() => ({}));
        if (!r.ok) return json(res, 502, { error: `GitHub 返回 ${r.status}：${j.message || 'token 无效'}` });
        return json(res, 200, { ok: true, login: j.login, publicRepos: j.public_repos });
      } catch (e) { return json(res, 502, { error: '连接 GitHub 失败：' + String(e.message || e).slice(0, 200) }); }
    }
    if (req.method === 'POST' && p === '/api/connectors/github/search') {
      const b = await readBody(req);
      const q = String(b.query || '').trim();
      if (!q) return json(res, 400, { error: '请输入搜索内容' });
      const keys = loadUserKeys(me.id);
      const pat = keys.github;
      if (!pat) return json(res, 400, { error: '请先在安全凭证存储里保存 GitHub PAT' });
      const base = (process.env.GITHUB_API_BASE_URL || 'https://api.github.com').replace(/\/$/, '');
      try {
        const r = await fetchWithTimeout(`${base}/search/repositories?q=${encodeURIComponent(q)}&per_page=5`, { headers: { Authorization: `Bearer ${pat}`, 'User-Agent': 'KenanAI', Accept: 'application/vnd.github+json' } }, 15000);
        const j = await r.json().catch(() => ({}));
        if (!r.ok) return json(res, 502, { error: `GitHub 返回 ${r.status}：${j.message || ''}` });
        return json(res, 200, { ok: true, repos: (j.items || []).map(x => ({ fullName: x.full_name, description: x.description || '', stars: x.stargazers_count, url: x.html_url })) });
      } catch (e) { return json(res, 502, { error: '连接 GitHub 失败：' + String(e.message || e).slice(0, 200) }); }
    }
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
      // 改密码后吊销其他设备：token_version +1，旧 token 立即失效；当前会话发新 token 保持登录
      db.prepare('UPDATE users SET token_version = COALESCE(token_version, 0) + 1 WHERE id=?').run(me.id);
      return json(res, 200, { ok: true, token: signToken(me.id) });
    }
    // ---- 退出其他设备：token_version +1，当前会话发新 token 保持登录，其余设备的旧 token 失效 ----
    if (req.method === 'POST' && p === '/api/auth/logout-all') {
      db.prepare('UPDATE users SET token_version = COALESCE(token_version, 0) + 1 WHERE id=?').run(me.id);
      return json(res, 200, { ok: true, token: signToken(me.id) });
    }
    if (req.method === 'GET' && p === '/api/conversations') {
      return json(res, 200, { conversations: db.prepare('SELECT * FROM conversations WHERE user_id=? ORDER BY updated_at DESC').all(me.id) });
    }
    if (req.method === 'POST' && p === '/api/conversations') {
      const b = await readBody(req); const id = uid();
      db.prepare('INSERT INTO conversations(id,user_id,title,created_at,updated_at) VALUES(?,?,?,?,?)').run(id, me.id, b.title || '新对话', now(), now());
      return json(res, 200, { id });
    }
    // ---- 数据控制：删除全部对话 / 导出数据 / 删除账号（设置 → 历史记录和数据）----
    if (req.method === 'DELETE' && p === '/api/conversations') {
      const ids = db.prepare('SELECT id FROM conversations WHERE user_id=?').all(me.id).map(r => r.id);
      for (const id of ids) db.prepare('DELETE FROM messages WHERE conv_id=?').run(id);
      db.prepare('DELETE FROM conversations WHERE user_id=?').run(me.id);
      return json(res, 200, { ok: true, deleted: ids.length });
    }
    if (req.method === 'GET' && p === '/api/me/export') {
      const convs = db.prepare('SELECT * FROM conversations WHERE user_id=? ORDER BY created_at').all(me.id);
      return json(res, 200, {
        exported_at: now(), user: userShape(me), settings: getSettings(me.id),
        memories: db.prepare('SELECT text,updated_at FROM memories WHERE user_id=?').all(me.id),
        conversations: convs.map(c => ({ ...c, messages: db.prepare('SELECT role,content,model,created_at FROM messages WHERE conv_id=? ORDER BY created_at').all(c.id) })),
      });
    }
    if (req.method === 'POST' && p === '/api/me/delete-account') {
      const b = await readBody(req);
      const c = db.prepare('SELECT * FROM credentials WHERE user_id=?').get(me.id);
      if (c && !checkPw(String(b.password || ''), c.salt, c.hash)) return json(res, 401, { error: '密码错误' });
      const ids = db.prepare('SELECT id FROM conversations WHERE user_id=?').all(me.id).map(r => r.id);
      for (const id of ids) db.prepare('DELETE FROM messages WHERE conv_id=?').run(id);
      const photoPaths = db.prepare('SELECT path FROM reference_photos WHERE user_id=?').all(me.id).map(r => r.path);
      for (const t of ['conversations', 'credentials', 'settings', 'memories', 'plugins', 'payments', 'login_events', 'usage', 'usage_media', 'user_keys', 'reference_photos', 'media_library', 'projects'])
        db.prepare(`DELETE FROM ${t} WHERE user_id=?`).run(me.id);
      for (const fp of photoPaths) { try { fs.unlinkSync(fp); } catch {} }
      db.prepare('DELETE FROM users WHERE id=?').run(me.id);
      return json(res, 200, { ok: true });
    }
    if (req.method === 'GET' && p.startsWith('/api/conversations/')) {
      const id = p.split('/')[3];
      return json(res, 200, { messages: db.prepare('SELECT * FROM messages WHERE conv_id=? ORDER BY created_at').all(id) });
    }
    // ---- 聊天前置：分层校验 → 用量校验 → 本地快答 / 智能路由 / 未配置兜底 → 历史与会话准备 ----
    // /api/chat（整段）和 /api/chat/stream（流式）共用同一份前置逻辑，保证两者行为一致。
    // 返回 { err: { status, body } } 或上下文：
    // { model（用户选的）, usedModel（实际首选）, fallbackNote, routeNote, fastText,
    //   hedge（对冲候选模型数组）, st, noStore, isTemp, convId, history }
    // __IMAGE_INTENT_START__
    // 聊天里“生成一张图片”意图检测（纯函数，kenan-verify/test.js 直接单测）。
    // 规则：
    //  ① 祈使开头（请/帮我/给我 + 生成/创建/做/画 + 图片类词 或 画 + 量词 + 对象）→ 触发；
    //  ② 文中含“生成一张图片/帮我画/给我画/请画/生成图片”等明确请求 → 触发；
    //  ③ 问句守卫（关于图片生成的提问：是什么/怎么/如何/为什么/能不能/可以…吗/是否/有何）
    //     或提示词本身以问句词开头（是/有/吗/怎么/如何/什么/为什么）→ 不触发；
    //  ④ 英文同理：generate/draw/create an image (of X) / draw me a X / can you draw a X → 触发；
    //     how/what/can you generate images? 之类的提问 → 不触发。
    // 返回 { prompt, hasSubject } | null；prompt 为空时调用方用默认提示词。
    function detectImageIntent(text) {
      const s = String(text || '').trim().replace(/\s+/g, ' ');
      if (!s) return null;
      // 去掉提示词首尾的分隔符和尾部语气词（“好吗/可以吗/行吗/吗/呢/吧/？”）。
      const cleanPrompt = p => String(p || '')
        .replace(/^[\s:：,，—\-]+/, '')
        .replace(/(好吗|可以吗|行吗|好么|吗|呢|吧)\s*[？?。.!！]*$/, '')
        .replace(/[\s:：,，—\-]+$/, '')
        .replace(/[？?。.!！]+$/, '')
        .trim();
      const qStart = /^(是|有|吗|呢|怎么|如何|什么|为什|能不|可不可|是否|到底)/;
      const qInside = /(有什么|怎么|如何|为什么|为啥|是什么|能不能|可不可以|是否|什么意思|什么原理)/;
      // 空提示词不是问句（“生成一张图片”无对象 → 用默认提示词）；只有问句词才算误触发。
      const badPrompt = p => p && (qStart.test(p) || qInside.test(p));
      // ---- 英文 ----
      let m;
      if ((m = s.match(/^(please\s+)?(generate|create|draw|make|paint)\s+(?:an?\s+)?(image|picture|photo|illustration|artwork|poster)\b[\s:：,，-]*(.*)$/i))) {
        const p = cleanPrompt((m[4] || '').replace(/^of\s+/i, ''));
        return { prompt: p, hasSubject: p.length > 0 };
      }
      if ((m = s.match(/^(please\s+)?(draw|paint)\s+(?:me\s+)?(.+)$/i))) {
        const p = cleanPrompt(m[3]);
        if (badPrompt(p) || /^(what|how|why)\b/i.test(p)) return null;
        return { prompt: p, hasSubject: p.length > 0 };
      }
      if ((m = s.match(/\b(can you|could you)\s+(generate|create|draw|make|paint)\s+(?:an?\s+)?(image|picture|photo|illustration|artwork|poster)\s+of\s+(.+)$/i))
        || (m = s.match(/\b(can you|could you)\s+(draw|paint)\s+(?:me\s+)?(.+)$/i))) {
        const p = cleanPrompt(m[m.length - 1]);
        if (badPrompt(p)) return null;
        return { prompt: p, hasSubject: p.length > 0 };
      }
      if (/^(how|what|why|when|where)\b/i.test(s)
        || /\bwhat is\b[^.?!]*\b(image|picture) generation\b/i.test(s)
        || /\bhow\b[^.?!]*\b(generate|create|draw|make)\b/i.test(s)
        || /\b(can|could|do) you\b[^.?!]*\b(generate|create|draw|make|paint)\b[^.?!]*\b(images?|pictures?)\s*\??$/i.test(s)
        || /\bcan (i|we)\b[^.?!]*\b(generate|create|draw|make)\b/i.test(s)) return null;
      // ---- 中文 ----
      // ① 画 + 量词 + 对象（先于“生成图片”分支：避免“画一幅山水画”的“山水画”被当成量词后的图片类名词吃掉）
      // 量词保留进提示词（“一只猫”比光秃秃的“猫”更自然）；对象本身就是“图片/画”时算无对象。
      if ((m = s.match(/^(请\s*)?(帮我|给我)?\s*画\s*(一只|一个|一张|一幅|个|张|幅|只)\s*(.+)$/))) {
        const p = cleanPrompt(m[m.length - 1]);
        if (badPrompt(p)) return null;
        if (/^(图片|图像|图|画|插画|海报|壁画|漫画)$/.test(p)) return { prompt: '', hasSubject: false };
        return { prompt: (m[3] || '') + p, hasSubject: true };
      }
      // ② 生成/创建/做/画 + 图片类词
      if ((m = s.match(/^(请\s*)?(帮我|给我)?\s*(生成|创建|做|画)\s*(一张|一幅|一个|一只|一副|个|张|幅|只)?\s*(图片|图像|图|画|插画|海报|壁画|漫画)\s*[:：,，-]?\s*(.*)$/))) {
        const p = cleanPrompt(m[m.length - 1]);
        if (badPrompt(p)) return null;
        return { prompt: p, hasSubject: p.length > 0 };
      }
      // ③ 画 + 对象（无量词，如“画猫”；对象只是量词或“图片”时算无对象）
      if ((m = s.match(/^(请\s*)?(帮我|给我)?\s*画\s*(.+)$/))) {
        const p = cleanPrompt(m[m.length - 1]);
        if (badPrompt(p)) return null;
        if (/^(图片|图像|图|画|插画|海报|壁画|漫画|一个|一张|一只|一幅|个|张|幅|只)$/.test(p)) return { prompt: '', hasSubject: false };
        return { prompt: p, hasSubject: p.length > 0 };
      }
      // ④ 问句守卫：关于图片生成的提问
      if (/(是什么|什么意思|怎么|如何|为什么|为啥|能不能|可不可以|是否|有何|什么原理|怎么用|怎么弄|怎么操作|如何使用)/.test(s)
        || /(可以|能|会)\s*(生成|画|做|创建)/.test(s)) return null;
      // ⑤ 文中明确请求
      const mid = s.match(/(生成一张图片|生成一幅画|生成一张图|生成图片|帮我画|给我画|帮我生成|请画|画一张|画一幅)\s*[:：,，-]?\s*(.*)$/);
      if (mid) {
        const p = cleanPrompt(mid[2] || '');
        if (badPrompt(p)) return null;
        return { prompt: p, hasSubject: p.length > 0 };
      }
      return null;
    }
    // __IMAGE_INTENT_END__
    const DEFAULT_IMAGE_PROMPT = {
      zh: '一幅精美的风景插画',
      en: 'A beautiful landscape illustration',
      ja: '美しい風景のイラスト',
    };
    const IMAGE_CAPTION = {
      zh: '已为你生成图片：',
      en: 'Here is the image I generated: ',
      ja: '画像を生成しました：',
    };
    // 图片生成共用：/api/image 与聊天图片意图都走这里（多渠道聚合 + 失败自动换下一个）。
    // 假设分层/额度已在调用方校验过。返回 { ok, imageUrl, model, fallbackNote, attempts }
    // 或 { ok:false, error, message, attempts }。
    // countUsage=true 时只统计成功生成的（bumpMedia + recordMedia），临时聊天传 false。
    async function generateImageForUser(userId, plan, preferred, prompt, refImageUrl, countUsage = true) {
      const candidates = imageFallbackOrder(preferred, plan);
      if (!candidates.length) return { ok: false, error: 'NOT_CONFIGURED', message: '图片渠道均未配置：请站长按 .env.example 填写对应的免费 / 付费密钥。', attempts: [] };
      const attempts = [];
      for (const cand of candidates) {
        try {
          const imageUrl = await callImageModel(cand, prompt, cand.provider === 'pollinations' ? refImageUrl : null);
          if (countUsage) { bumpMedia(userId, 'image'); recordMedia(userId, 'image', imageUrl, prompt); }
          const fallbackNote = cand.id !== preferred.id ? `「${shortModelLabel(preferred.label)}」失败，已自动用「${shortModelLabel(cand.label)}」生成。` : null;
          return { ok: true, imageUrl, model: cand.id, fallbackNote: fallbackNote || null, attempts: attempts.length };
        } catch (e) {
          attempts.push({ model: cand.id, label: shortModelLabel(cand.label), error: String(e.message || e).replace(/^NOT_CONFIGURED:/, '').slice(0, 200) });
        }
      }
      const detail = attempts.map(a => `「${a.label}」：${a.error}`).join('；');
      return { ok: false, error: 'ALL_IMAGE_CHANNELS_FAILED', message: `图片生成失败，全部 ${attempts.length} 个渠道都试过了：${detail}`, attempts };
    }
    function prepareChat(me, b) {
      // auto：没发 model、发了 'auto'、或显式 auto=true → 走智能路由；
      // 明确选了模型 id（含未知 id 回落到默认模型）→ 尊重选择，只在未配置/失败时兜底。
      const autoRequested = b.model === AUTO_MODEL_ID || b.model === undefined || b.model === null || b.auto === true;
      const model = autoRequested ? DEFAULT_MODEL : (MODELS.find(m => m.id === b.model) || DEFAULT_MODEL);
      const tierRank = { free: 0, plus: 1, doubao: 2 }, planRank = { free: 0, plus: 1, doubao: 2 };
      const isTemp = b.temp === true;
      const msg = String(b.message || '');
      // 聊天里的图片意图：不走 LLM、不走聊天分层与聊天用量，改走图片生成（图片额度校验见下）。
      let imageIntent = null;
      const imageIntentRaw = detectImageIntent(msg);
      if (imageIntentRaw) {
        if (!isTemp && mediaCount(me.id, 'image') >= mediaLimit(me.plan, 'image')) return { err: { status: 429, body: { error: '本月图片额度已用完，请升级或等下月重置。' } } };
        const st0 = getSettings(me.id);
        const lang0 = ['zh', 'en', 'ja'].includes(st0.language) ? st0.language : 'zh';
        imageIntent = { prompt: imageIntentRaw.prompt || DEFAULT_IMAGE_PROMPT[lang0], hasSubject: imageIntentRaw.hasSubject, lang: lang0 };
      }
      if (!imageIntent && tierRank[model.tier] > planRank[me.plan]) return { err: { status: 403, body: { error: '该模型需要升级：免费账号请升级 Plus / 豆包高级后再用。' } } };
      if (!imageIntent && !isTemp && usageCount(me.id) >= monthlyLimit(me.plan, me.id)) return { err: { status: 429, body: { error: '本月额度已用完，请升级或等下月重置。' } } };
      const userKeys = loadUserKeys(me.id); // 用户自带 key（BYOK）：服务端没配时顶上
      const configured = configuredChatIds(userKeys);
      let usedModel = model, fallbackNote = null, routeNote = null, fastText = null, hedge = null;
      // 本地快答：任何选择都先算（算术/问候/时间/身份），命中就不调模型、毫秒级回。
      // 图片意图不走快答（“画一个1+1”之类也不能被算术快答劫持）。
      const fast = imageIntent ? null : fastAnswer(msg);
      if (fast !== null) {
        fastText = fast;
      } else if (!imageIntent && autoRequested) {
        // 智能路由只在自动档生效：简单/普通 → 最快已配置渠道；复杂 → 最强已配置模型。
        const route = routeChatModel(model.id, msg, me.plan, configured, MODELS, DEFAULT_MODEL_ID);
        if (route.kind === 'fast') fastText = route.text; // 防御：fastAnswer 已算过，正常不会走到
        else if (route.kind === 'routed') {
          usedModel = MODELS.find(m => m.id === route.modelId) || model;
          routeNote = route.routeNote;
          // 自动快路径：最快的两个已配置免费渠道对冲竞速（简单/普通问题才对冲，复杂问题走单强模型）
          const fastCands = FAST_FREE_IDS.map(id => MODELS.find(m => m.id === id)).filter(m => m && configured.includes(m.id) && m.tier === 'free');
          if (classifyQuestion(msg) !== 'complex' && fastCands.length >= 2 && fastCands[0].id === usedModel.id) hedge = fastCands.slice(0, 2);
        }
      }
      // 兜底：如果实际要用的模型没配 key，不要直接失败，自动用已配置的免费模型代答
      // （优先 Pollinations），并在回复里注明实际用的模型；全部 key 渠道都没配时落到
      // 免 key 的 AI Horde 文本（慢，社区模型），所以聊天基本不再报 503。
      if (!imageIntent && fastText === null && chatKeyMissing(usedModel, userKeys)) {
        const fb = pickFallbackChatModel(userKeys);
        if (!fb) return { err: { status: 503, body: { error: 'NOT_CONFIGURED', message: `该模型未配置：缺少 ${chatKeyMissing(usedModel, userKeys)}，请站长按 .env.example 填写对应的免费 / 付费密钥。` } } };
        fallbackNote = `你选的「${shortModelLabel(model.label)}」暂未配置，已自动用「${shortModelLabel(fb.label)}」代答。`;
        usedModel = fb;
      }
      // 个性化与历史开关（设置页真的生效）：昵称/自定义指令/记忆拼进 system prompt；
      // referenceHistory 关掉时不引用旧对话；saveHistory 关掉时不建会话、不写库（像临时聊天，但用量照计）。
      const st = getSettings(me.id);
      const noStore = isTemp || st.saveHistory === false;
      let convId = null, history = [];
      if (isTemp) {
        if (Array.isArray(b.history)) history = b.history
          .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
          .map(m => ({ role: m.role, content: String(m.content).slice(0, 8000) })).slice(-20);
      } else if (noStore) {
        history = []; // 不保存也不引用旧对话
      } else {
        convId = b.conversationId || (() => { const id = uid(); db.prepare('INSERT INTO conversations(id,user_id,title,created_at,updated_at) VALUES(?,?,?,?,?)').run(id, me.id, msg.slice(0, 20) || '新对话', now(), now()); return id; })();
        history = st.referenceHistory === false ? [] : db.prepare('SELECT role,content FROM messages WHERE conv_id=? ORDER BY created_at DESC LIMIT 20').all(convId).reverse();
        db.prepare('INSERT INTO messages(id,conv_id,role,content,model,created_at) VALUES(?,?,?,?,?,?)').run(uid(), convId, 'user', msg, usedModel.id, now());
      }
      return { model, usedModel, fallbackNote, routeNote, fastText, hedge, st, noStore, isTemp, convId, history, auto: autoRequested, message: msg, userKeys, imageIntent };
    }
    // 整段聊天尝试链：首选模型 → 兜底顺序；每次失败（503 未配置 / 超时 / 5xx / 429）换下一个；
    // 全部失败才报错。自动快路径第一次尝试用对冲竞速（hedgedCall）。
    async function attemptChatChain(prep, me, messages) {
      const userKeys = prep.userKeys || {};
      let persona = personalizationText(me.id);
      // 联网搜索：时效性问题先查公开搜索，把摘要拼进上下文再问模型（设置里可关；查不到就跳过）。
      if (prep.st.webSearch !== false && needsWebSearch(prep.message)) {
        try {
          const snips = await Promise.race([webSearchSnippets(prep.message), sleep(10000).then(() => '')]);
          if (snips) persona += '\n【联网搜索结果（仅供参考；涉及时效/事实请以搜索结果为准，并注明“据搜索”）】\n' + snips;
        } catch {}
      }
      const configuredIds = configuredChatIds(userKeys);
      // 复杂问题评审择优（仅自动档）：先并行最强两个 + 评审；失败则继续普通链。
      if (prep.auto && classifyQuestion(prep.message) === 'complex') {
        const judged = await answerComplexWithJudge(prep.message, messages, prep.st.thinking, persona, me.plan, configuredIds, userKeys);
        if (judged && judged.ok) return { ok: true, text: judged.text, thinking: judged.thinking || '', usedModel: judged.model, switchedNote: judged.model.id !== prep.usedModel.id ? `复杂问题已并行评审两个最强模型，选用了「${shortModelLabel(judged.model.label)}」的回答。` : null };
      }
      const candidates = chatFallbackOrder(prep.usedModel, me.plan, configuredIds, MODELS);
      const tried = new Set();
      let lastErr = null;
      for (const cand of candidates) {
        if (tried.has(cand.id)) continue;
        tried.add(cand.id);
        let r;
        if (prep.hedge && cand.id === prep.hedge[0].id) {
          const h = await hedgedCall(prep.hedge, messages, prep.st.thinking, persona, userKeys);
          for (const hm of prep.hedge) tried.add(hm.id);
          if (h.status === 200) return { ok: true, text: h.text, thinking: h.thinking || '', usedModel: h.model, switchedNote: h.model.id !== prep.usedModel.id ? `「${shortModelLabel(prep.usedModel.label)}」暂时不可用，已自动用「${shortModelLabel(h.model.label)}」代答。` : null };
          r = h; lastErr = h;
        } else {
          r = await callLLM(cand, messages, prep.st.thinking, persona, { userKeys }).catch(e => ({ status: 502, error: 'UPSTREAM_ERROR', message: String(e?.message || e).slice(0, 200) }));
          if (r.status === 200) return { ok: true, text: r.text, thinking: r.thinking || '', usedModel: cand, switchedNote: cand.id !== prep.usedModel.id ? `「${shortModelLabel(prep.usedModel.label)}」暂时不可用，已自动用「${shortModelLabel(cand.label)}」代答。` : null };
          lastErr = r;
        }
      }
      return { ok: false, err: lastErr || { status: 502, error: 'UPSTREAM_ERROR', message: '聊天失败：所有渠道都试过了。' } };
    }
    if (req.method === 'POST' && p === '/api/chat') {
      const b = await readBody(req);
      const prep = prepareChat(me, b);
      if (prep.err) return json(res, prep.err.status, prep.err.body);
      // 聊天里的图片意图：走图片生成（多渠道聚合），不占聊天额度、只计图片用量（临时聊天不计）。
      if (prep.imageIntent) {
        const out = await generateImageForUser(me.id, me.plan, IMAGE_MODELS[0], prep.imageIntent.prompt, null, !prep.isTemp);
        if (!out.ok) return json(res, 503, { error: out.error, message: out.message, conversationId: prep.convId });
        const caption = IMAGE_CAPTION[prep.imageIntent.lang] + prep.imageIntent.prompt;
        const content = caption + '\n\n![图片](' + out.imageUrl + ')';
        if (!prep.noStore) {
          db.prepare('INSERT INTO messages(id,conv_id,role,content,model,thinking,created_at) VALUES(?,?,?,?,?,?,?)').run(uid(), prep.convId, 'assistant', content, out.model, '', now());
          db.prepare('UPDATE conversations SET updated_at=? WHERE id=?').run(now(), prep.convId);
        }
        return json(res, 200, { conversationId: prep.convId, text: caption, imageUrl: out.imageUrl, model: out.model, imageIntent: true, fallbackNote: out.fallbackNote || null, temp: prep.isTemp });
      }
      const saveAssistant = (text, thinking, usedModel) => {
        if (!prep.noStore) {
          db.prepare('INSERT INTO messages(id,conv_id,role,content,model,thinking,created_at) VALUES(?,?,?,?,?,?,?)').run(uid(), prep.convId, 'assistant', text, usedModel.id, thinking || '', now());
          db.prepare('UPDATE conversations SET updated_at=? WHERE id=?').run(now(), prep.convId);
        }
        if (!prep.isTemp) bumpUsage(me.id);
      };
      // 本地快答：不调任何模型，毫秒级回；仍写历史、仍计一次用量（与普通回答同一口径）
      if (prep.fastText !== null) {
        saveAssistant(prep.fastText, '', { id: 'local-fast' });
        return json(res, 200, { conversationId: prep.convId, text: prep.fastText, thinking: '', model: 'local-fast', fast: true, fallbackNote: prep.fallbackNote || null, routeNote: prep.routeNote || null, temp: prep.isTemp });
      }
      const messages = [...prep.history, { role: 'user', content: String(b.message || '') }];
      const out = await attemptChatChain(prep, me, messages);
      if (!out.ok) return json(res, out.err.status || 502, { error: out.err.error, message: out.err.message, conversationId: prep.convId });
      saveAssistant(out.text, out.thinking, out.usedModel);
      return json(res, 200, { conversationId: prep.convId, text: out.text, thinking: out.thinking || '', model: out.usedModel.id, fallbackNote: prep.fallbackNote || out.switchedNote || null, routeNote: prep.routeNote || null, temp: prep.isTemp });
    }
    // ---- 流式聊天（SSE）：POST /api/chat/stream，与 /api/chat 同一份前置逻辑 ----
    // 事件：{ type: 'delta', text } 逐字增量；{ type: 'done', text, thinking, model, conversationId,
    // fallbackNote, routeNote, fast } 完成；{ type: 'error', message, partial } 失败。
    // 降级链：首选流失败（还没出字）→ 换下一个渠道流；流到一半断了 → 同渠道整段再试一次，
    // 成功则把完整回答当作带 replace 的 delta 发出（前端替换残缺内容）；全部失败才发 error 事件，
    // 前端收到 error 后再调一次整段 /api/chat（整段接口自己还有完整兜底链），不直接报错。
    if (req.method === 'POST' && p === '/api/chat/stream') {
      const b = await readBody(req);
      const prep = prepareChat(me, b);
      if (prep.err) return json(res, prep.err.status, prep.err.body);
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
      res.on('error', () => {}); // 客户端中途断开时，后续 res.write 不抛错、不崩服务
      const send = obj => { try { res.write('data: ' + JSON.stringify(obj) + '\n\n'); } catch {} };
      // 聊天里的图片意图（流式）：同样走图片生成，done 事件带 imageUrl，前端渲染成图片。
      if (prep.imageIntent) {
        const out = await generateImageForUser(me.id, me.plan, IMAGE_MODELS[0], prep.imageIntent.prompt, null, !prep.isTemp);
        if (!out.ok) { send({ type: 'error', message: out.message }); try { res.end(); } catch {} return; }
        const caption = IMAGE_CAPTION[prep.imageIntent.lang] + prep.imageIntent.prompt;
        const content = caption + '\n\n![图片](' + out.imageUrl + ')';
        if (!prep.noStore) {
          db.prepare('INSERT INTO messages(id,conv_id,role,content,model,thinking,created_at) VALUES(?,?,?,?,?,?,?)').run(uid(), prep.convId, 'assistant', content, out.model, '', now());
          db.prepare('UPDATE conversations SET updated_at=? WHERE id=?').run(now(), prep.convId);
        }
        send({ type: 'delta', text: caption });
        send({ type: 'done', text: caption, thinking: '', model: out.model, conversationId: prep.convId, imageUrl: out.imageUrl, imageIntent: true, fallbackNote: out.fallbackNote || null, temp: prep.isTemp });
        try { res.end(); } catch {}
        return;
      }
      const saveAssistant = (text, thinking, usedModel) => {
        if (!prep.noStore) {
          db.prepare('INSERT INTO messages(id,conv_id,role,content,model,thinking,created_at) VALUES(?,?,?,?,?,?,?)').run(uid(), prep.convId, 'assistant', text, usedModel.id, thinking || '', now());
          db.prepare('UPDATE conversations SET updated_at=? WHERE id=?').run(now(), prep.convId);
        }
        if (!prep.isTemp) bumpUsage(me.id);
      };
      const finish = (text, thinking, usedModel, extraNote) => {
        saveAssistant(text, thinking, usedModel);
        send({ type: 'done', text, thinking: thinking || '', model: usedModel.id, conversationId: prep.convId, fallbackNote: prep.fallbackNote || extraNote || null, routeNote: prep.routeNote || null, fast: prep.fastText !== null || undefined, temp: prep.isTemp });
        try { res.end(); } catch {}
      };
      if (prep.fastText !== null) {
        send({ type: 'delta', text: prep.fastText });
        return finish(prep.fastText, '', { id: 'local-fast' });
      }
      const messages = [...prep.history, { role: 'user', content: String(b.message || '') }];
      const persona = personalizationText(me.id);
      const candidates = chatFallbackOrder(prep.usedModel, me.plan, configuredChatIds(prep.userKeys || {}), MODELS);
      let lastErrMsg = '聊天失败：所有渠道都试过了。';
      let lastPartial = '';
      for (const cand of candidates) {
        let buf = '', gotAny = false;
        const r = await callLLMStream(cand, messages, prep.st.thinking, persona, d => { gotAny = true; buf += d; send({ type: 'delta', text: d }); }, { userKeys: prep.userKeys || {} }).catch(e => ({ status: 502, error: 'UPSTREAM_ERROR', message: String(e?.message || e).slice(0, 200) }));
        if (r.status === 200) {
          const note = cand.id !== prep.usedModel.id ? `「${shortModelLabel(prep.usedModel.label)}」暂时不可用，已自动用「${shortModelLabel(cand.label)}」代答。` : null;
          return finish(buf || r.text, r.thinking || '', cand, note);
        }
        lastErrMsg = r.message || lastErrMsg;
        if (gotAny) {
          // 流到一半断了：同渠道整段再试一次；成功则发完整回答让前端替换残缺内容
          lastPartial = buf;
          const whole = await callLLM(cand, messages, prep.st.thinking, persona, { userKeys: prep.userKeys || {} }).catch(e => ({ status: 502, error: 'UPSTREAM_ERROR', message: String(e?.message || e).slice(0, 200) }));
          if (whole.status === 200) {
            send({ type: 'delta', text: whole.text, replace: true });
            const note = cand.id !== prep.usedModel.id ? `「${shortModelLabel(prep.usedModel.label)}」暂时不可用，已自动用「${shortModelLabel(cand.label)}」代答。` : null;
            return finish(whole.text, whole.thinking || '', cand, note);
          }
          lastErrMsg = whole.message || lastErrMsg;
          break; // 已有残缺内容，别再换渠道添乱；交给前端整段兜底
        }
        // 还没出字就失败：换下一个渠道继续流
      }
      send({ type: 'error', message: lastErrMsg, partial: lastPartial });
      try { res.end(); } catch {}
      return;
    }
    // ---- 图片生成：多渠道聚合 + 失败自动换下一个渠道（和聊天/视频一样）----
    // Pollinations 免费 Classic 经常 503 限流 / 402 额度用完：失败就按顺序换渠道重试，
    // 全部失败才报错，报错里写清每个渠道和原因。分层（403）和月度额度（429）校验在前，不动。
    if (req.method === 'POST' && p === '/api/image') {
      const b = await readBody(req);
      const im = IMAGE_MODELS.find(m => m.id === b.model) || IMAGE_MODELS[0];
      const rank = { free: 0, plus: 1, doubao: 2 };
      if (rank[im.tier] > rank[me.plan]) return json(res, 403, { error: '该图片模型需要升级：免费账号请升级 Plus 后再用。' });
      if (mediaCount(me.id, 'image') >= mediaLimit(me.plan, 'image')) return json(res, 429, { error: '本月图片额度已用完，请升级或等下月重置。' });
      const prompt = String(b.prompt || '').trim();
      if (!prompt) return json(res, 400, { error: '请先输入图片描述' });
      // 参考照片：只接受自己的照片（按 id 查库），拼成站内绝对 URL 供 Pollinations img2img 取图。
      let refImageUrl = null;
      if (b.referencePhotoId) {
        const rp = db.prepare('SELECT path FROM reference_photos WHERE id=? AND user_id=?').get(String(b.referencePhotoId), me.id);
        if (rp) {
          const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost';
          const proto = (req.headers['x-forwarded-proto'] || 'http').split(',')[0];
          refImageUrl = `${proto}://${host}/${rp.path}`;
        }
      }
      const out = await generateImageForUser(me.id, me.plan, im, prompt, refImageUrl, true);
      if (!out.ok) return json(res, 503, { error: out.error, message: out.message });
      return json(res, 200, { imageUrl: out.imageUrl, model: out.model, fallbackNote: out.fallbackNote || null, attempts: out.attempts });
    }
    // ---- 视频生成：多渠道聚合 + 失败自动换下一个渠道 ----
    // 免费账号只能用免费渠道（智谱 CogVideoX-Flash、Magic Hour、Agnes Video 2.5 Flash），且每月限量；Plus / 豆包高级可用全部渠道。
    // 视频是异步长任务：规定时间内出结果直接返回，否则返回 202 + jobId，前端轮询 /api/video/job/:id。
    if (req.method === 'POST' && p === '/api/video') {
      const b = await readBody(req);
      const prompt = String(b.prompt || '').trim();
      if (!prompt) return json(res, 400, { error: '请先输入视频描述' });
      const seconds = [5, 10, 15, 20, 30].includes(+b.seconds) ? +b.seconds : 5;
      if (seconds !== 5 && me.plan !== 'doubao') return json(res, 403, { error: '超过 5 秒的视频需要豆包高级。' });
      if (mediaCount(me.id, 'video') >= mediaLimit(me.plan, 'video')) return json(res, 429, { error: '本月视频额度已用完，请升级或等下月重置。' });
      pruneVideoJobs();
      const allowed = VIDEO_CHANNELS.filter(ch => me.plan === 'free' ? ch.free : true);
      const configured = allowed.filter(ch => process.env[ch.keyEnv]);
      if (!configured.length) return json(res, 503, { error: 'NOT_CONFIGURED', message: '视频生成未配置：' + (me.plan === 'free'
        ? '免费视频渠道需要站长配置 ZHIPU_API_KEY（智谱 CogVideoX-Flash 免费）或 MAGIC_HOUR_API_KEY（Magic Hour 注册即送免费额度，无需绑卡）或 AGNES_API_KEY（Agnes 免费 key，Video 2.5 Flash 限时 $0，见 .env.example）。'
        : '请站长配置至少一个视频渠道密钥：ZHIPU_API_KEY（免费）/ MAGIC_HOUR_API_KEY（免费额度）/ AGNES_API_KEY（免费·限时）/ SILICONFLOW_API_KEY / REPLICATE_API_TOKEN / FAL_KEY / GEMINI_API_KEY / HF_TOKEN（见 .env.example）。') });
      const jobId = uid();
      const job = { id: jobId, status: 'processing', videoUrl: null, channel: null, attempts: [], error: null, createdAt: now() };
      videoJobs.set(jobId, job);
      const windowMs = Number(process.env.VIDEO_POLL_SECONDS || 120) * 1000;
      const done = runVideoChannels(jobId, me.id, prompt, seconds, configured);
      const raced = await Promise.race([
        done.then(url => ({ ok: true, url })),
        sleep(windowMs).then(() => ({ ok: false, timeout: true })),
      ]).catch(() => ({ ok: false, failed: true }));
      if (raced.ok) return json(res, 200, { videoUrl: raced.url, channel: job.channel, attempts: job.attempts.length, jobId });
      if (job.status === 'failed' || raced.failed) return json(res, 502, { error: 'UPSTREAM_ERROR', message: '视频生成失败：' + job.attempts.map(a => `${a.channel}（${a.error}）`).join('；'), attempts: job.attempts, jobId });
      return json(res, 202, { jobId, status: 'processing', channel: configured[0].id, message: '视频正在生成（真视频模型渲染通常需要 1-3 分钟），请稍候。' });
    }
    if (req.method === 'GET' && p.startsWith('/api/video/job/')) {
      const job = videoJobs.get(p.split('/')[4]);
      if (!job) return json(res, 404, { error: '任务不存在（服务器重启后任务会丢失）' });
      return json(res, 200, { jobId: job.id, status: job.status, videoUrl: job.videoUrl, channel: job.channel, attempts: job.attempts, error: job.error });
    }
    // ---- 生成的视频文件（HF / Veo 渠道下载后存到 uploads/，这里提供访问）----
    if (req.method === 'GET' && p.startsWith('/uploads/')) {
      const name = path.basename(p.slice(9));
      if (!/^[A-Za-z0-9._-]+$/.test(name) || !/\.(mp4|webm|png|jpg|jpeg)$/.test(name)) return json(res, 400, { error: 'invalid file' });
      const file = path.join(__dirname, 'uploads', name);
      if (!fs.existsSync(file)) return json(res, 404, { error: 'not found' });
      res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'video/mp4' });
      return fs.createReadStream(file).pipe(res);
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
      // 入口 HTML/JS/CSS 不缓存：部署后用户下次打开一定拿到最新代码。
      // 之前没有任何 Cache-Control，浏览器可能一直用缓存的旧 app.js，表现为
      // “修好了但用户那边还是旧行为”（2026-12-01 16:22 线上复核时默认模型/语言仍是旧表现的主因之一）。
      const headers = { 'content-type': MIME[path.extname(safe)] || 'application/octet-stream' };
      if (['.html', '.js', '.css'].includes(path.extname(safe))) headers['cache-control'] = 'no-store';
      res.writeHead(200, headers);
      return fs.createReadStream(safe).pipe(res);
    }
    return json(res, 404, { error: 'not found' });
  } catch (e) { console.error(e); return json(res, 500, { error: String(e.message || e) }); }
});
server.listen(PORT, () => console.log(`柯南AI 公开版 listening on ${PORT} provider=${process.env.LLM_PROVIDER || '(未配置)'}`));
