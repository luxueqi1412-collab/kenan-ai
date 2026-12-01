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
function bumpMedia(userId, kind) {
  db.prepare(`INSERT INTO usage_media(user_id,month,kind,count) VALUES(?,?,?,1)
    ON CONFLICT(user_id,month,kind) DO UPDATE SET count=count+1`).run(userId, monthKey(), kind);
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function fetchWithTimeout(url, opts = {}, ms = 60000) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  try { return await fetch(url, { ...opts, signal: c.signal }); }
  finally { clearTimeout(t); }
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

// 默认模型：Pollinations（OPENAI_API_KEY，Railway 上已配、线上已验证能聊天）。
// 之前默认是 MODELS[0]（Groq GPT-OSS 120B），Railway 没配 GROQ_API_KEY 时新用户
// 一打开就发不出消息（503 缺少 GROQ_API_KEY），所以默认必须走已配置的渠道。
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
function pickFallbackChatModel() {
  const cands = MODELS.filter(m => m.tier === 'free' && !chatKeyMissing(m));
  return cands.find(m => m.id === DEFAULT_MODEL_ID) || cands[0] || null;
}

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
function chatKeyMissing(model) {
  if (model.keyEnv && !process.env[model.keyEnv]) return model.keyEnv;
  if (model.provider === 'openai-compatible' && !process.env.OPENAI_BASE_URL) return 'OPENAI_BASE_URL';
  if (model.provider === 'cloudflare' && !process.env.CLOUDFLARE_ACCOUNT_ID) return 'CLOUDFLARE_ACCOUNT_ID';
  return null;
}
async function postJson(url, headers, body, ms = 60000) {
  const r = await fetchWithTimeout(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) }, ms);
  const j = await r.json().catch(() => ({}));
  return { r, j };
}
async function callLLM(model, messages, thinking) {
  const sys = [{ role: 'system', content: thinking === 'ultra'
    ? '你是一个推理能力很强的 AI 助手。回答前先分步深度思考，思考过程用简短中文写在 <thinking> 里，再给出准确、完整、有条理的答案。'
    : '你是一个有帮助的 AI 助手，回答准确简洁。' }];
  const body = [...sys, ...messages];
  const missing = chatKeyMissing(model);
  if (missing) return { status: 503, error: 'NOT_CONFIGURED', message: `该模型未配置：缺少 ${missing}（见 .env.example）。` };
  const provider = model.provider;
  if (provider === 'groq') {
    const base = (process.env.GROQ_BASE_URL || 'https://api.groq.com').replace(/\/$/, '');
    const { r, j } = await postJson(`${base}/openai/v1/chat/completions`, { Authorization: `Bearer ${process.env.GROQ_API_KEY}` }, { model: model.upstream, messages: body, temperature: 0.7 });
    if (!r.ok) return { status: r.status, error: 'UPSTREAM_ERROR', message: j?.error?.message || `Groq 返回 ${r.status}` };
    return { status: 200, text: j.choices?.[0]?.message?.content || '', thinking: j.choices?.[0]?.message?.reasoning_content || '' };
  }
  if (provider === 'gemini') {
    const base = (process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com').replace(/\/$/, '');
    const contents = body.filter(x => x.role !== 'system').map(x => ({ role: x.role === 'assistant' ? 'model' : 'user', parts: [{ text: x.content }] }));
    const { r, j } = await postJson(`${base}/v1beta/models/${model.upstream}:generateContent?key=${process.env.GEMINI_API_KEY}`, {}, { contents, systemInstruction: { parts: [{ text: body[0].content }] } });
    if (!r.ok) return { status: r.status, error: 'UPSTREAM_ERROR', message: j?.error?.message || `Gemini 返回 ${r.status}` };
    return { status: 200, text: j.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '', thinking: '' };
  }
  if (provider === 'openrouter') {
    const base = (process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai').replace(/\/$/, '');
    const { r, j } = await postJson(`${base}/api/v1/chat/completions`, { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`, 'X-Title': 'KenanAI' }, { model: model.upstream, messages: body, temperature: 0.7 });
    if (!r.ok) return { status: r.status, error: 'UPSTREAM_ERROR', message: j?.error?.message || `OpenRouter 返回 ${r.status}` };
    return { status: 200, text: j.choices?.[0]?.message?.content || '', thinking: j.choices?.[0]?.message?.reasoning_content || '' };
  }
  if (provider === 'deepseek') {
    const base = (process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com').replace(/\/$/, '');
    const { r, j } = await postJson(`${base}/chat/completions`, { Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}` }, { model: model.upstream, messages: body, temperature: 0.7 });
    if (!r.ok) return { status: r.status, error: 'UPSTREAM_ERROR', message: j?.error?.message || `DeepSeek 返回 ${r.status}` };
    return { status: 200, text: j.choices?.[0]?.message?.content || '', thinking: j.choices?.[0]?.message?.reasoning_content || '' };
  }
  if (provider === 'cloudflare') {
    // Cloudflare Workers AI 的 OpenAI 兼容端点：https://api.cloudflare.com/client/v4/accounts/{account_id}/ai/v1/chat/completions。
    const base = (process.env.CLOUDFLARE_BASE_URL || `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}`).replace(/\/$/, '');
    const { r, j } = await postJson(`${base}/ai/v1/chat/completions`, { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}` }, { model: model.upstream, messages: body, temperature: 0.7 });
    if (!r.ok) return { status: r.status, error: 'UPSTREAM_ERROR', message: j?.error?.message || j?.errors?.[0]?.message || `Cloudflare 返回 ${r.status}` };
    return { status: 200, text: j.choices?.[0]?.message?.content || '', thinking: j.choices?.[0]?.message?.reasoning_content || '' };
  }
  if (provider === 'openai-compatible') {
    const base = process.env.OPENAI_BASE_URL.replace(/\/$/, '');
    const { r, j } = await postJson(`${base}/chat/completions`, { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }, { model: model.upstream, messages: body, temperature: 0.7 });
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
    const headers = compat.keyEnv ? { Authorization: `Bearer ${process.env[compat.keyEnv]}` } : {};
    const { r, j } = await postJson(`${base}/chat/completions`, headers, { model: model.upstream, messages: body, temperature: 0.7 });
    if (!r.ok) return { status: r.status, error: 'UPSTREAM_ERROR', message: j?.error?.message || `${compat.label} 返回 ${r.status}` };
    return { status: 200, text: j.choices?.[0]?.message?.content || '', thinking: j.choices?.[0]?.message?.reasoning_content || '' };
  }
  return { status: 503, error: 'NOT_CONFIGURED', message: '该模型未配置：未知的 provider。' };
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
async function callImageModel(im, prompt) {
  if (im.provider === 'pollinations') {
    const key = process.env.POLLINATIONS_API_KEY;
    if (im.id !== 'flux' && !key) throw new Error('NOT_CONFIGURED:该图片模型未配置：请站长在服务器环境变量里填入 POLLINATIONS_API_KEY 并充值余额。');
    const base = (process.env.POLLINATIONS_IMAGE_BASE_URL || 'https://image.pollinations.ai').replace(/\/$/, '');
    const size = key ? 1024 : 768; // 免 key 的 Classic 接口最大 768
    const url = `${base}/prompt/${encodeURIComponent(prompt)}?model=${im.upstream}&width=${size}&height=${size}${key ? '&nologo=true&token=' + encodeURIComponent(key) : ''}`;
    const r = await fetchWithTimeout(url, {}, 60000);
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
    if (req.method === 'GET' && p === '/api/health') return json(res, 200, { ok: true, name: '柯南AI 公开版', llm_provider: process.env.LLM_PROVIDER || null, llm_configured: !!(process.env.GROQ_API_KEY || process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY || process.env.OPENROUTER_API_KEY || process.env.DEEPSEEK_API_KEY || process.env.CEREBRAS_API_KEY || process.env.NVIDIA_API_KEY || process.env.CHATANYWHERE_API_KEY || process.env.COHERE_API_KEY || process.env.AGNES_API_KEY || process.env.ZHIPU_API_KEY || process.env.SILICONFLOW_API_KEY || process.env.GLHF_API_KEY || process.env.SAMBANOVA_API_KEY || process.env.CLOUDFLARE_API_TOKEN), image_configured: true, video_configured: VIDEO_CHANNELS.some(ch => !!process.env[ch.keyEnv]), video_channels: VIDEO_CHANNELS.map(ch => ({ id: ch.id, label: ch.label, tier: ch.tier, free: ch.free, configured: !!process.env[ch.keyEnv] })), image_models: IMAGE_MODELS.map(m => ({ id: m.id, label: m.label, tier: m.tier, configured: m.id === 'flux' || m.id === 'horde-sd' ? true : m.provider === 'cloudflare' ? !!(process.env.CLOUDFLARE_API_TOKEN && process.env.CLOUDFLARE_ACCOUNT_ID) : m.provider === 'zhipu' ? !!process.env.ZHIPU_API_KEY : m.provider === 'agnes' ? !!process.env.AGNES_API_KEY : !!process.env.POLLINATIONS_API_KEY })), oauth_configured: { wechat: !!process.env.WECHAT_APPID, qq: !!process.env.QQ_APPID, google: !!process.env.GOOGLE_CLIENT_ID }, sms_configured: !!(process.env.ALIYUN_ACCESS_KEY_ID || process.env.TENCENT_SMS_SECRET_ID) });
    if (req.method === 'GET' && p === '/api/models') return json(res, 200, { models: MODELS, imageModels: IMAGE_MODELS, videoChannels: VIDEO_CHANNELS.map(ch => ({ id: ch.id, label: ch.label, tier: ch.tier, free: ch.free, configured: !!process.env[ch.keyEnv] })) });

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
      const model = MODELS.find(m => m.id === b.model) || DEFAULT_MODEL;
      const tierRank = { free: 0, plus: 1, doubao: 2 }, planRank = { free: 0, plus: 1, doubao: 2 };
      if (tierRank[model.tier] > planRank[me.plan]) return json(res, 403, { error: '该模型需要升级：免费账号请升级 Plus / 豆包高级后再用。' });
      // 临时聊天（temp=true）：不建会话、不写库、不计用量；多轮上下文由客户端随请求带来（history），服务端只做校验和截断。
      const isTemp = b.temp === true;
      if (!isTemp && usageCount(me.id) >= monthlyLimit(me.plan)) return json(res, 429, { error: '本月额度已用完，请升级或等下月重置。' });
      // 兜底：如果用户选的模型没配 key，不要直接失败，自动用已配置的免费模型代答
      // （优先 Pollinations），并在回复里注明实际用的模型；全部 key 渠道都没配时落到
      // 免 key 的 AI Horde 文本（慢，社区模型），所以聊天基本不再报 503。
      // 注意：兜底前不建空对话、不写用户消息，代答成功后再按实际用的模型写库。
      let usedModel = model, fallbackNote = null;
      if (chatKeyMissing(usedModel)) {
        const fb = pickFallbackChatModel();
        if (!fb) return json(res, 503, { error: 'NOT_CONFIGURED', message: `该模型未配置：缺少 ${chatKeyMissing(usedModel)}，请站长按 .env.example 填写对应的免费 / 付费密钥。` });
        fallbackNote = `你选的「${shortModelLabel(model.label)}」暂未配置，已自动用「${shortModelLabel(fb.label)}」代答。`;
        usedModel = fb;
      }
      let convId = null, history = [];
      if (isTemp) {
        if (Array.isArray(b.history)) history = b.history
          .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
          .map(m => ({ role: m.role, content: String(m.content).slice(0, 8000) })).slice(-20);
      } else {
        convId = b.conversationId || (() => { const id = uid(); db.prepare('INSERT INTO conversations(id,user_id,title,created_at,updated_at) VALUES(?,?,?,?,?)').run(id, me.id, String(b.message || '').slice(0, 20) || '新对话', now(), now()); return id; })();
        history = db.prepare('SELECT role,content FROM messages WHERE conv_id=? ORDER BY created_at DESC LIMIT 20').all(convId).reverse();
        db.prepare('INSERT INTO messages(id,conv_id,role,content,model,created_at) VALUES(?,?,?,?,?,?)').run(uid(), convId, 'user', b.message, usedModel.id, now());
      }
      const r = await callLLM(usedModel, [...history, { role: 'user', content: b.message }], getSettings(me.id).thinking);
      if (r.status !== 200) return json(res, r.status, { error: r.error, message: r.message, conversationId: convId });
      if (!isTemp) {
        db.prepare('INSERT INTO messages(id,conv_id,role,content,model,thinking,created_at) VALUES(?,?,?,?,?,?,?)').run(uid(), convId, 'assistant', r.text, usedModel.id, r.thinking || '', now());
        db.prepare('UPDATE conversations SET updated_at=? WHERE id=?').run(now(), convId);
        bumpUsage(me.id);
      }
      return json(res, 200, { conversationId: convId, text: r.text, thinking: r.thinking || '', model: usedModel.id, fallbackNote: fallbackNote || null, temp: isTemp });
    }
    // ---- 图片生成：Pollinations 真接口；Flux 免 key 可用，Seedream / Nano Banana 要 Plus + 付费余额 ----
    if (req.method === 'POST' && p === '/api/image') {
      const b = await readBody(req);
      const im = IMAGE_MODELS.find(m => m.id === b.model) || IMAGE_MODELS[0];
      const rank = { free: 0, plus: 1, doubao: 2 };
      if (rank[im.tier] > rank[me.plan]) return json(res, 403, { error: '该图片模型需要升级：免费账号请升级 Plus 后再用。' });
      if (mediaCount(me.id, 'image') >= mediaLimit(me.plan, 'image')) return json(res, 429, { error: '本月图片额度已用完，请升级或等下月重置。' });
      const prompt = String(b.prompt || '').trim();
      if (!prompt) return json(res, 400, { error: '请先输入图片描述' });
      try {
        const imageUrl = await callImageModel(im, prompt);
        bumpMedia(me.id, 'image');
        return json(res, 200, { imageUrl, model: im.id });
      } catch (e) {
        const msg = String(e.message || e);
        if (msg.startsWith('NOT_CONFIGURED:')) return json(res, 503, { error: 'NOT_CONFIGURED', message: msg.slice('NOT_CONFIGURED:'.length) });
        return json(res, 502, { error: 'UPSTREAM_ERROR', message: msg.startsWith('图片服务') ? msg : '图片服务请求失败：' + msg });
      }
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
      res.writeHead(200, { 'content-type': MIME[path.extname(safe)] || 'application/octet-stream' });
      return fs.createReadStream(safe).pipe(res);
    }
    return json(res, 404, { error: 'not found' });
  } catch (e) { console.error(e); return json(res, 500, { error: String(e.message || e) }); }
});
server.listen(PORT, () => console.log(`柯南AI 公开版 listening on ${PORT} provider=${process.env.LLM_PROVIDER || '(未配置)'}`));
