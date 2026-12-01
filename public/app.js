// 柯南AI 公开版前端 —— 按 Muse 原版 artifact（chatgpttong-kuan-ai）界面复刻。
// 只调 server.js 已有的真实接口；没有后端支持的功能只做界面展示并明确提示，不假装可用。
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const svg = (p, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const I = {
  search: svg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>'),
  image: svg('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-3.5-3.5L6 23"/>'),
  books: svg('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'),
  sliders: svg('<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3"/><path d="M1 14h6M9 8h6M17 16h6"/>'),
  folder: svg('<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>'),
  globe: svg('<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>'),
  grid: svg('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>'),
  newChat: svg('<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/>', 20),
  gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>', 22),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  mic: svg('<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8"/>', 20),
  send: svg('<path d="M12 19V5M5 12l7-7 7 7"/>', 18),
  chevD: svg('<path d="M6 9l6 6 6-6"/>', 16),
  chevR: svg('<path d="M9 18l6-6-6-6"/>', 18),
  back: svg('<path d="M19 12H5M12 19l-7-7 7-7"/>', 22),
  x: svg('<path d="M18 6L6 18M6 6l12 12"/>', 16),
  check: svg('<path d="M20 6L9 17l-5-5"/>', 16),
  copy: svg('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>', 16),
  up: svg('<path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/>', 16),
  down: svg('<g transform="translate(0,24) scale(1,-1)"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></g>', 16),
  regen: svg('<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>', 16),
  share: svg('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>', 20),
  spark: svg('<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>', 14),
  bulb: svg('<path d="M12 2a7 7 0 0 1 7 7c0 2.4-1.2 4.2-2.6 5.6-.9.9-1.4 2.1-1.4 3.4H9c0-1.3-.5-2.5-1.4-3.4C6.2 13.2 5 11.4 5 9a7 7 0 0 1 7-7z"/><path d="M9 21h6"/>'),
  camera: svg('<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>'),
  file: svg('<path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M13 2v7h7"/>'),
  puzzle: svg('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>'),
  cap: svg('<path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/>', 24),
  pen: svg('<path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>', 20),
  lock: svg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', 18),
  logout: svg('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>', 20),
  bell: svg('<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>', 20),
  shield: svg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', 20),
  db: svg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>', 20),
  eye: svg('<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>', 20),
  clock: svg('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>', 20),
  wallet: svg('<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4z"/>', 20),
  key: svg('<path d="M21 2l-2 2m-7.6 7.6a5.5 5.5 0 1 1-7.78 7.78 5.5 5.5 0 0 1 7.78-7.78zm0 0L19 3.5m-3.5 3.5L18 9.5"/>', 20),
  gift: svg('<rect x="3" y="8" width="18" height="4"/><path d="M12 8v13M5 12v7h14v-7M12 8s-1.5-5-4.5-5C5 3 4 5 5.5 6.5 7 8 12 8 12 8zm0 0s1.5-5 4.5-5C19 3 20 5 18.5 6.5 17 8 12 8 12 8z"/>', 20),
  help: svg('<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>', 20),
  info: svg('<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>', 20),
  menu: svg('<path d="M3 6h18M3 12h18M3 18h18"/>'),
  wave: svg('<path d="M2 13a2 2 0 0 0 2-2V7a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0V4a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0v-4a2 2 0 0 1 2-2"/>', 18),
  code: svg('<path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/>', 20),
  msg: svg('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>', 20),
  phone: svg('<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>', 20),
  chart: svg('<path d="M3 3v18h18"/><path d="M7 15l4-6 4 3 5-8"/>', 20),
};

// ---------- 状态 ----------
let token = localStorage.getItem('kenan_token') || '';
let me = null, settings = {}, usage = null, logins = [], models = [], convs = [];
let imageModels = [], videoChannels = [];
let curModel = '', curImageModel = 'flux', convId = null, convTitle = '', mode = 'chat'; // chat | image | video
let tempMode = false, tempHistory = []; // 临时聊天：只存在内存里，不保存、不计用量
let adminToken = ''; // 管理后台登录后持有
let deepThink = false, searchOn = false, videoDur = 5, lastUserMsg = '';
let settingsStack = [];
const ACCENTS = { blue: '#2563eb', purple: '#7c5cff', green: '#10a37f', orange: '#ea580c', pink: '#db2777', red: '#dc2626', black: '#0d0d0d' };
const ACCENT_NAMES = { blue: '蓝', purple: '紫', green: '绿', orange: '橙', pink: '粉', red: '红', black: '黑' };

async function api(path, opts = {}) {
  const r = await fetch(path, { ...opts, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(opts.headers || {}) } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.message || j.error || ('请求失败 ' + r.status)); e.status = r.status; e.body = j; throw e; }
  return j;
}
function toast(msg, ms = 2600) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), ms);
}
function applyTheme() {
  const th = settings.theme || 'system';
  const dark = th === 'dark' || (th === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  if (settings.accent && ACCENTS[settings.accent]) document.documentElement.style.setProperty('--brand', ACCENTS[settings.accent]);
}
async function saveSettings(patch) {
  settings = { ...settings, ...patch };
  applyTheme();
  try { const d = await api('/api/me/settings', { method: 'POST', body: JSON.stringify(patch) }); settings = d.settings; applyTheme(); cacheLocal(); }
  catch (e) { toast('保存失败：' + e.message); }
}
// 本地缓存：刷新后先用上次的设置/模型画首屏，不等网络；账号数据回来后再用真实值重画。
function cacheLocal() {
  try {
    localStorage.setItem('kenan_settings', JSON.stringify(settings));
    if (curModel) localStorage.setItem('kenan_model', curModel);
  } catch {}
}
function loadCachedSettings() {
  try { return JSON.parse(localStorage.getItem('kenan_settings') || '{}') || {}; } catch { return {}; }
}
function logout() { localStorage.removeItem('kenan_token'); location.reload(); }
function toggleSidebar(open) {
  $('#sidebar').classList.toggle('open', open);
  $('#sbBackdrop').classList.toggle('show', open);
}

// ---------- 轻量 Markdown（无依赖） ----------
function md(src) {
  let s = esc(src);
  const blocks = [];
  s = s.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => {
    blocks.push(`<pre><div class="code-head"><span>${esc(lang || 'code')}</span><button data-copy-code="${blocks.length}">复制代码</button></div><code>${code.replace(/^\n|\n$/g, '')}</code></pre>`);
    return `\u0000${blocks.length - 1}\u0000`;
  });
  s = s.replace(/`([^`\n]+)`/g, '<code>$1</code>');
  s = s.replace(/^### (.*)$/gm, '<h3>$1</h3>').replace(/^## (.*)$/gm, '<h2>$1</h2>').replace(/^# (.*)$/gm, '<h1>$1</h1>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  s = s.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  s = s.replace(/^&gt; (.*)$/gm, '<blockquote>$1</blockquote>');
  s = s.replace(/^---$/gm, '<hr>');
  const lines = s.split('\n');
  let html = '', inUl = false, inOl = false, para = [];
  const flush = () => { if (para.length) { html += '<p>' + para.join('<br>') + '</p>'; para = []; } };
  const closeLists = () => { if (inUl) { html += '</ul>'; inUl = false; } if (inOl) { html += '</ol>'; inOl = false; } };
  for (const ln of lines) {
    const mUl = ln.match(/^[-*] (.*)$/), mOl = ln.match(/^\d+[.)] (.*)$/);
    if (ln.startsWith('\u0000')) { flush(); closeLists(); html += blocks[+ln.replace(/\u0000/g, '')] || ''; continue; }
    if (/^<(h[123]|pre|blockquote|hr)/.test(ln)) { flush(); closeLists(); html += ln; continue; }
    if (mUl) { flush(); if (!inUl) { closeLists(); html += '<ul>'; inUl = true; } html += '<li>' + mUl[1] + '</li>'; continue; }
    if (mOl) { flush(); if (!inOl) { closeLists(); html += '<ol>'; inOl = true; } html += '<li>' + mOl[1] + '</li>'; continue; }
    if (!ln.trim()) { flush(); closeLists(); continue; }
    para.push(ln);
  }
  flush(); closeLists();
  return html;
}

// ---------- 菜单 / 弹窗 ----------
function closeMenu() { $('#menuRoot').innerHTML = ''; }
function openMenu(html, anchor, cls = '') {
  const r = anchor.getBoundingClientRect();
  $('#menuRoot').innerHTML = `<div class="menu ${cls}" id="popMenu">${html}</div>`;
  const m = $('#popMenu');
  const mw = m.offsetWidth, mh = m.offsetHeight;
  let x = Math.min(r.left, innerWidth - mw - 8), y = r.bottom + 6;
  if (y + mh > innerHeight - 8) y = Math.max(8, r.top - mh - 6);
  m.style.left = Math.max(8, x) + 'px'; m.style.top = y + 'px';
  m.style.position = 'fixed';
}
document.addEventListener('click', e => {
  if (!e.target.closest('.menu') && !e.target.closest('#modelBtn') && !e.target.closest('#btnPlus')) closeMenu();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeMenu(); closeModal(); if ($('#settingsOverlay').style.display !== 'none') settingsBack(); }
});
function openModal(html, wide) {
  $('#modalRoot').innerHTML = `<div class="modal-backdrop" onclick="if(event.target===this)closeModal()"><div class="modal${wide ? ' wide' : ''}">${html}</div></div>`;
}
function closeModal() { $('#modalRoot').innerHTML = ''; }
function showCopied() { toast('已复制'); }

// ---------- 视图切换 ----------
function showView(v) {
  $('#app').style.display = v === 'chat' ? '' : 'none';
  $('#welcome').style.display = v === 'welcome' ? '' : 'none';
  $('#loginPage').style.display = v === 'login' ? '' : 'none';
  if (v === 'chat') toggleSidebar(false);
}

// ---------- 欢迎页 ----------
function renderWelcome() {
  showView('welcome');
  const last = localStorage.getItem('kenan_last_account') || '';
  const initial = last ? esc(last.trim()[0].toUpperCase()) : '';
  $('#welcomeBtns').innerHTML = `
    <button class="w-btn dark" onclick="showLogin(${last ? `'${esc(last)}'` : `''`})">
      ${last ? `<span class="w-av">${initial}</span><span><span class="w-t1">继续使用此账户</span><br><span class="w-t2">${esc(last)}</span></span>` : `<span style="flex:1;text-align:center">继续使用此账户</span>`}
    </button>
    <button class="w-btn light" onclick="oauthLogin('google')"><span style="font-weight:700"><span style="color:#4285F4">G</span><span style="color:#EA4335">o</span><span style="color:#FBBC05">o</span><span style="color:#4285F4">g</span><span style="color:#34A853">l</span><span style="color:#EA4335">e</span></span> 使用 Google 账户继续</button>
    <button class="w-btn light" onclick="showLogin('')">换种方式登录</button>`;
}
async function oauthLogin(kind) {
  try { const d = await api('/api/auth/oauth?kind=' + kind); toast('即将跳转到授权页…'); location.href = d.authorize_url; }
  catch (e) { toast(e.message); }
}

// ---------- 登录页 ----------
let loginMode = 'login'; // login | register
let loginTab = 'email';  // email | phone
function showLogin(prefill) {
  showView('login');
  renderLoginBox(prefill || '');
}
function renderLoginBox(prefill) {
  const isReg = loginMode === 'register';
  $('#loginBox').innerHTML = `
    <img class="avatar-md" src="/conan.jpg" alt="柯南AI">
    <h2>${isReg ? '创建账号' : '欢迎回来'}</h2>
    <p class="sub">${isReg ? '注册后即可开始聊天，记录按账号单独保存。' : '登录后继续你的对话'}</p>
    <div class="seg">
      <button class="${loginTab === 'email' ? 'on' : ''}" onclick="setLoginTab('email')">邮箱登录</button>
      <button class="${loginTab === 'phone' ? 'on' : ''}" onclick="setLoginTab('phone')">手机号验证码登录</button>
    </div>
    ${loginTab === 'email' ? `
      <input class="f-input" id="lgAcc" placeholder="邮箱地址" value="${esc(prefill)}">
      <input class="f-input" id="lgPw" type="password" placeholder="${isReg ? '设置密码（至少 6 位）' : '密码'}">
      ${isReg ? `<input class="f-input" id="lgName" placeholder="昵称（可选）">` : ''}
      <button class="btn-primary" onclick="doEmailAuth()">${isReg ? '注册并登录' : '登录'}</button>
      <p style="margin:16px 0 0"><a class="link-green" href="javascript:void(0)" onclick="toggleLoginMode()">${isReg ? '已有账号？直接登录' : '还没有账号？注册新账号'}</a></p>` : `
      <input class="f-input" id="lgPhone" placeholder="手机号（11 位）" inputmode="tel">
      <div class="code-row"><input class="f-input" id="lgCode" placeholder="6 位验证码" inputmode="numeric"><button class="code-btn" id="btnCode" onclick="sendPhoneCode()">获取验证码</button></div>
      <button class="btn-primary" onclick="doPhoneLogin()">登录</button>
      <p style="margin:16px 0 0"><a class="link-green" href="javascript:void(0)" onclick="setLoginTab('email')">改用邮箱登录</a></p>`}
    <div class="divider">或用以下方式登录</div>
    <button class="social-btn" onclick="oauthLogin('wechat')"><span class="s-ico" style="color:#07c160">${I.msg}</span>微信登录</button>
    <button class="social-btn" onclick="oauthLogin('qq')"><span class="s-ico" style="background:#12b7f5;color:#fff;border-radius:50%;font-size:12px;font-weight:700">QQ</span>QQ 登录</button>
    <button class="social-btn" onclick="oauthLogin('google')"><span class="s-ico" style="font-weight:700"><span style="color:#4285F4">G</span><span style="color:#EA4335">o</span><span style="color:#FBBC05">o</span><span style="color:#4285F4">g</span><span style="color:#34A853">l</span><span style="color:#EA4335">e</span></span>Google 登录</button>
    <p class="login-note">第三方授权不接触你的密码。验证码 5 分钟内有效，登录状态保持 30 天。<br>微信 / QQ / Google 登录与手机验证码登录需站长在服务器配好凭证后才可用，未配置时会明确提示。</p>`;
  $('#btnBackHome').onclick = () => renderWelcome();
}
function setLoginTab(t) { loginTab = t; renderLoginBox($('#lgAcc')?.value || ''); }
function toggleLoginMode() { loginMode = loginMode === 'login' ? 'register' : 'login'; renderLoginBox($('#lgAcc')?.value || ''); }
async function doEmailAuth() {
  const account = $('#lgAcc').value.trim(), password = $('#lgPw').value;
  if (!account || password.length < 6) return toast('账号或密码无效（密码至少 6 位）');
  try {
    const body = { account, password };
    if (loginMode === 'register' && $('#lgName').value.trim()) body.name = $('#lgName').value.trim();
    const d = await api(loginMode === 'register' ? '/api/auth/register' : '/api/auth/login', { method: 'POST', body: JSON.stringify(body) });
    token = d.token; localStorage.setItem('kenan_token', token); localStorage.setItem('kenan_last_account', account);
    if (d.isAdmin) toast('你是第一位注册用户，即站长。');
    location.reload();
  } catch (e) { toast(e.message); }
}
let codeTimer = null;
async function sendPhoneCode() {
  const phone = $('#lgPhone').value.trim();
  if (!/^\d{11}$/.test(phone)) return toast('请输入 11 位手机号');
  try { await api('/api/auth/phone-code', { method: 'POST', body: JSON.stringify({ phone }) }); toast('验证码已发送'); }
  catch (e) { toast(e.message); return; }
  const btn = $('#btnCode'); let n = 60; btn.disabled = true;
  clearInterval(codeTimer);
  codeTimer = setInterval(() => { n--; btn.textContent = n + ' 秒后重发'; if (n <= 0) { clearInterval(codeTimer); btn.disabled = false; btn.textContent = '获取验证码'; } }, 1000);
}
async function doPhoneLogin() {
  try { await api('/api/auth/phone-login', { method: 'POST', body: JSON.stringify({ phone: $('#lgPhone').value.trim(), code: $('#lgCode').value.trim() }) }); }
  catch (e) { toast(e.message); }
}

// ---------- 初始化 ----------
// 首屏不等网络：先用本地缓存画出界面，再并行拉取模型列表和账号数据（原来是串行等两段网络，内容分阶段慢慢出现）。
async function init() {
  $('#sbSearchBtn').innerHTML = I.search;
  $('#newChatIco').innerHTML = I.newChat;
  $('#btnGear').innerHTML = I.gear;
  $('#btnBurger').innerHTML = I.menu;
  $('#modelBtnChev').innerHTML = I.chevD;
  $('#btnShare').innerHTML = I.share;
  $('#btnAvatar').textContent = '';
  $('#btnPlus').innerHTML = I.plus;
  $('#btnMic').innerHTML = I.mic;
  $('#btnVoice').innerHTML = I.wave;
  $('#sendBtn').innerHTML = I.send;
  $('#btnBurger').onclick = () => toggleSidebar(true);
  $('#btnGear').onclick = () => openSettings();
  $('#btnAvatar').onclick = () => openSettings();
  $('#btnNewChat').onclick = () => { newChat(); toggleSidebar(false); };
  $('#sbSearchBtn').onclick = () => { const s = $('#sbSearch'); s.classList.toggle('open'); if (s.classList.contains('open')) $('#sbSearchInput').focus(); };
  $('#modelBtn').onclick = e => { e.stopPropagation(); openModelMenu(); };
  $('#btnPlus').onclick = e => { e.stopPropagation(); openPlusMenu(); };
  $('#btnShare').onclick = shareChat;
  $('#btnTemp').onclick = () => toggleTempChat();
  $('#btnMic').onclick = () => toggleVoiceInput();
  $('#btnVoice').onclick = () => toast('语音模式需站长配置语音接口');
  $('#chipImage').onclick = () => setMode(mode === 'image' ? 'chat' : 'image');
  $('#chipVideo').onclick = () => setMode(mode === 'video' ? 'chat' : 'video');
  $('#chipSearch').onclick = () => toast('公开版暂不支持网络搜索');
  $('#chipResearch').onclick = () => setDeepThink(!deepThink);
  $('#sendBtn').onclick = () => send();
  $('#settingsOverlay').addEventListener('click', e => { if (e.target === $('#settingsOverlay')) closeSettings(); });
  const input = $('#input');
  input.addEventListener('input', () => { autoGrow(); updateSendBtn(); });
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
  // 立即首屏：缓存的设置/模型先画出欢迎页或聊天空态（含问候与建议卡片），不等网络
  settings = loadCachedSettings();
  applyTheme();
  curModel = localStorage.getItem('kenan_model') || '';
  deepThink = settings.thinking === 'ultra';
  if (token) { showView('chat'); renderSidebar(); renderTopbar(); renderModeUI(); newChat(); }
  else { renderWelcome(); }
  // 并行拉取模型列表和账号数据
  const [mRes, meRes] = await Promise.allSettled([
    fetch('/api/models').then(r => r.json()),
    token ? api('/api/me') : Promise.resolve(null),
  ]);
  if (mRes.status === 'fulfilled') {
    models = mRes.value.models || [];
    imageModels = mRes.value.imageModels || [];
    videoChannels = mRes.value.videoChannels || [];
  }
  if (!token) return;
  if (meRes.status !== 'fulfilled') { renderWelcome(); return; }
  const d = meRes.value;
  me = d.user; settings = d.settings || {}; usage = d.usage; logins = d.logins || [];
  cacheLocal();
  applyTheme();
  // 思考强度默认改为轻量：只有用户明确选过超高才保留超高（服务端旧默认值是 ultra，这里做一次静默迁移）
  if (!localStorage.getItem('kenan_thinking_chosen') && settings.thinking === 'ultra') {
    settings.thinking = 'low';
    api('/api/me/settings', { method: 'POST', body: JSON.stringify({ thinking: 'low' }) })
      .then(r => { settings = r.settings; cacheLocal(); }).catch(() => {});
  }
  deepThink = settings.thinking === 'ultra';
  // 恢复上次选的模型（服务端设置优先，本地缓存兜底；被锁定的模型不恢复）
  // 新用户默认 Pollinations（线上已配 key、已验证能聊天），不要默认 Groq——
  // Railway 没配 GROQ_API_KEY 时新用户一打开就发不出消息。
  const savedModel = settings.model || localStorage.getItem('kenan_model') || '';
  const sm = models.find(m => m.id === savedModel);
  if (sm && !modelLocked(sm)) curModel = sm.id;
  else if (!models.some(m => m.id === curModel)) curModel = models.find(m => m.id === 'pollinations-openai')?.id || models[0]?.id || '';
  // 恢复上次选的图片模型（被锁定的不恢复）
  const savedImg = settings.imageModel || localStorage.getItem('kenan_image_model') || '';
  const sim = imageModels.find(m => m.id === savedImg);
  if (sim && !imageLocked(sim)) curImageModel = sim.id;
  else if (!imageModels.some(m => m.id === curImageModel)) curImageModel = imageModels[0]?.id || 'flux';
  enterChat();
}
function autoGrow() { const t = $('#input'); t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 200) + 'px'; }
// 语音输入（DSH Go 同款功能）：浏览器原生语音识别，无需站长配置、不走任何 key；
// 不支持的浏览器（Firefox / 旧版 Safari）隐藏麦克风按钮，点按无反应也不报错。
let recog = null, recogOn = false;
function toggleVoiceInput() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { toast('当前浏览器不支持语音输入，请用 Chrome / Edge 打开'); return; }
  if (recogOn && recog) { try { recog.stop(); } catch {} return; }
  const input = $('#input');
  const base = input.value ? input.value.replace(/\s+$/, '') + ' ' : '';
  recog = new SR();
  recog.lang = 'zh-CN';
  recog.interimResults = true;
  recog.continuous = false;
  recogOn = true;
  $('#btnMic').classList.add('rec');
  toast('正在聆听…说完会自动填入输入框');
  let finalText = '';
  recog.onresult = e => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const t = e.results[i][0].transcript;
      if (e.results[i].isFinal) finalText += t; else interim += t;
    }
    input.value = base + finalText + interim;
    input.dispatchEvent(new Event('input'));
  };
  const stop = () => { recogOn = false; $('#btnMic').classList.remove('rec'); };
  recog.onend = stop;
  recog.onerror = e => { stop(); if (e.error !== 'aborted' && e.error !== 'no-speech') toast('语音识别失败：' + e.error); };
  try { recog.start(); } catch { stop(); }
}
if (!(window.SpeechRecognition || window.webkitSpeechRecognition)) {
  const m = document.getElementById('btnMic'); if (m) m.style.display = 'none';
}
function updateSendBtn() {
  const has = $('#input').value.trim().length > 0;
  $('#sendBtn').style.display = has ? '' : 'none';
  $('#btnVoice').style.display = has ? 'none' : '';
}
init();

// ---------- 聊天主区 ----------
function enterChat() {
  showView('chat');
  renderSidebar();
  renderTopbar();
  renderModeUI();
  newChat();
  renderHistory();
}
function renderSidebar() {
  const items = [
    ['image', '图像', () => setMode('image')],
    ['books', '资料库', () => toast('公开版暂无资料库')],
    ['sliders', '自定义', () => openSettings('customize')],
    ['folder', '项目', () => toast('公开版暂不支持项目')],
    ['globe', 'Remote', () => toast('公开版暂不支持 Remote')],
    ['grid', '查看更多', () => toast('定时任务 / 插件：公开版暂未提供')],
  ];
  $('#sbNav').innerHTML = items.map(([k, label]) => `<button data-nav="${k}">${I[k]}<span>${label}</span></button>`).join('');
  $('#sbNav').querySelectorAll('button').forEach(b => b.onclick = () => { items.find(x => x[0] === b.dataset.nav)[2](); toggleSidebar(false); });
  const initial = (me?.name || me?.account || '?').trim()[0]?.toUpperCase() || '?';
  $('#btnAvatar').innerHTML = me?.avatar ? `<img src="${esc(me.avatar)}">` : initial;
}
function renderTopbar() {
  const m = models.find(x => x.id === curModel);
  $('#modelBtnLabel').textContent = m ? shortModelLabel(m) : 'ChatGPT';
  const pill = $('#plusPill');
  if (me?.plan === 'plus') { pill.className = 'plus-pill purple'; pill.innerHTML = `${I.spark} Plus`; }
  else if (me?.plan === 'doubao') {
    pill.className = 'plus-pill';
    const until = me?.plan_until ? new Date(me.plan_until) : null;
    pill.innerHTML = `${I.spark} 豆包高级${until ? ' · 到期 ' + (until.getMonth() + 1) + '月' + until.getDate() + '日' : ''}`;
  } else { pill.className = 'plus-pill'; pill.innerHTML = `${I.spark} 获取 Plus`; }
  pill.onclick = () => openSettings('plus');
}
function shortModelLabel(m) {
  return m.label.replace(/（.*）/g, '').replace(/\(.*\)/g, '').trim() || m.id;
}
function modelLocked(m) {
  if (!me) return false;
  const rank = { free: 0, plus: 1, doubao: 2 };
  return (rank[m.tier] || 0) > (rank[me.plan] || 0);
}
function imageLocked(m) {
  if (!me) return false;
  const rank = { free: 0, plus: 1, doubao: 2 };
  return (rank[m.tier] || 0) > (rank[me.plan] || 0);
}
function renderImageModels() {
  const row = $('#imgModelRow');
  if (!imageModels.length) { row.innerHTML = ''; return; }
  const tierName = { free: '免费', plus: 'Plus 专属', doubao: '豆包高级专属' };
  row.innerHTML = `<span>图片模型</span>` + imageModels.map(m => {
    const locked = imageLocked(m);
    return `<button class="dur-pill ${curImageModel === m.id ? 'on' : ''}" data-img="${m.id}">${esc(m.label.replace(/（.*）/g, ''))}${locked ? ' 🔒' : ''}</button>`;
  }).join('') + `<span>${imageModels.find(m => m.id === curImageModel)?.note || ''}</span>`;
  row.querySelectorAll('[data-img]').forEach(b => b.onclick = () => {
    const m = imageModels.find(x => x.id === b.dataset.img);
    if (imageLocked(m)) { toast('该图片模型需要升级'); openSettings(m.tier === 'doubao' ? 'doubao' : 'plus'); return; }
    curImageModel = m.id; renderImageModels();
    localStorage.setItem('kenan_image_model', m.id);
    saveSettings({ imageModel: m.id });
  });
}
function openModelMenu() {
  if (!models.length) return toast('模型列表加载中…');
  const tierName = { free: '免费', plus: 'Plus 专属', doubao: '豆包高级专属' };
  let html = '';
  for (const m of models) {
    const locked = modelLocked(m);
    html += `<button class="m-item" data-model="${m.id}">
      <span style="flex:1"><span class="m-name">${esc(shortModelLabel(m))}
        ${m.tier !== 'free' ? `<span class="badge ${m.tier === 'doubao' ? 'purple' : ''}">${tierName[m.tier]}</span>` : ''}
        ${locked ? `<span class="badge lock">锁定</span>` : ''}</span>
        <span class="m-desc">${esc(m.label)}${locked ? ' · 需升级后使用' : ''}</span></span>
      ${m.id === curModel ? `<span class="m-check">✓</span>` : ''}</button>`;
  }
  const th = settings.thinking || 'low';
  html += `<div class="menu-sec">思考强度</div><div class="think-row">${['low', 'standard', 'high', 'ultra'].map(t =>
    `<button class="think-pill ${th === t ? 'on' : ''}" data-think="${t}">${{ low: '低', standard: '标准', high: '高', ultra: '超高' }[t]}</button>`).join('')}</div>`;
  html += `<div class="menu-sec">免费账号可使用免费模型；Plus / 豆包高级模型需升级后使用。</div>`;
  openMenu(html, $('#modelBtn'), 'model-menu');
  $('#popMenu').querySelectorAll('[data-model]').forEach(b => b.onclick = () => {
    const m = models.find(x => x.id === b.dataset.model);
    closeMenu();
    if (modelLocked(m)) { toast('该模型需要升级'); openSettings(m.tier === 'doubao' ? 'doubao' : 'plus'); return; }
    curModel = m.id; renderTopbar();
    localStorage.setItem('kenan_model', m.id);
    saveSettings({ model: m.id });
  });
  $('#popMenu').querySelectorAll('[data-think]').forEach(b => b.onclick = async () => {
    closeMenu();
    localStorage.setItem('kenan_thinking_chosen', '1');
    await saveSettings({ thinking: b.dataset.think });
    deepThink = b.dataset.think === 'ultra';
    renderModeUI();
    toast('思考强度：' + ({ low: '低', standard: '标准', high: '高', ultra: '超高' })[b.dataset.think]);
  });
}
async function renderHistory() {
  try { const d = await api('/api/conversations'); convs = d.conversations || []; } catch { convs = []; }
  const q = ($('#sbSearchInput').value || '').trim();
  const list = q ? convs.filter(c => c.title.includes(q)) : convs;
  $('#history').innerHTML = list.length
    ? list.map(c => `<button class="hist-item ${c.id === convId ? 'active' : ''}" data-id="${c.id}" title="${esc(c.title)}">${esc(c.title)}</button>`).join('')
    : '<div class="sb-empty">暂无聊天记录</div>';
  $('#history').querySelectorAll('.hist-item').forEach(b => b.onclick = () => { openConv(b.dataset.id); toggleSidebar(false); });
}
function filterHistory() { renderHistory(); }
function newChat() {
  if (tempMode) { tempMode = false; tempHistory = []; renderTempUI(); }
  convId = null; convTitle = ''; lastUserMsg = '';
  $('#convTitle').textContent = '';
  renderEmpty();
}
// ---------- 临时聊天 ----------
function toggleTempChat() {
  if (!me) return toast('请先登录');
  if (tempMode) exitTempChat();
  else enterTempChat();
}
function enterTempChat() {
  tempMode = true; tempHistory = [];
  convId = null; convTitle = ''; lastUserMsg = '';
  $('#chat').innerHTML = '';
  renderEmpty();
  $('#chat').insertAdjacentHTML('afterbegin', `<div class="temp-note">临时聊天 · 消息不会保存到历史记录，也不计入本月用量；退出后不留任何记录</div>`);
  renderTempUI();
  toggleSidebar(false);
  toast('已进入临时聊天');
}
function exitTempChat() {
  if (!tempMode) return;
  tempMode = false; tempHistory = [];
  renderTempUI();
  newChat();
}
function renderTempUI() {
  $('#btnTemp').classList.toggle('on', tempMode);
  $('#convTitle').textContent = tempMode ? '临时聊天' : convTitle;
}
function renderEmpty() {
  const sug = settings.homeSuggestions !== false;
  $('#chat').innerHTML = sug ? `<div class="empty-suggest">
    <button class="sug-row" onclick="suggestLearn()">${I.cap}<span>学点知识</span></button>
    <button class="sug-row" onclick="suggestImage()">${I.image}<span>创建图像</span></button>
    <button class="sug-row" onclick="suggestWrite()">${I.pen}<span>撰写或编辑</span></button>
  </div>` : '';
}
function suggestLearn() { $('#input').value = '给我讲一个有趣又实用的知识点，要有例子'; updateSendBtn(); send(); }
function suggestImage() { setMode('image'); $('#input').focus(); }
function suggestWrite() { $('#input').value = '帮我撰写或编辑：'; autoGrow(); updateSendBtn(); $('#input').focus(); }
async function openConv(id) {
  if (tempMode) { tempMode = false; tempHistory = []; renderTempUI(); }
  convId = id;
  const c = convs.find(x => x.id === id);
  convTitle = c?.title || ''; $('#convTitle').textContent = convTitle;
  try {
    const d = await api('/api/conversations/' + id);
    $('#chat').innerHTML = d.messages.map(m => messageHtml(m, false)).join('');
    lastUserMsg = [...d.messages].reverse().find(m => m.role === 'user')?.content || '';
    bindMsgButtons();
    scrollBottom();
  } catch (e) { toast(e.message); }
  renderHistory();
}
function scrollBottom() { const s = $('#chatScroll'); s.scrollTop = s.scrollHeight; }

// ---------- 消息渲染 ----------
function messageHtml(m, isNew) {
  if (m.role === 'user') return `<div class="msg-row msg-user"><div class="bubble">${esc(m.content)}</div></div>`;
  const think = m.thinking ? `<div class="think-card" data-think-card>
      <button class="think-head" onclick="this.parentElement.classList.toggle('closed')"><span style="display:flex">${I.bulb}</span>思考过程<span class="chev">${I.chevD}</span></button>
      <div class="think-body">${esc(m.thinking)}</div></div>` : '';
  return `<div class="msg-row"><div class="msg-ai" data-ai-body>${think}<div data-md>${md(m.content)}</div></div>
    <div class="msg-actions">
      <button data-act="copy" title="复制">${I.copy}</button>
      <button data-act="like" title="点赞">${I.up}</button>
      <button data-act="dislike" title="点踩">${I.down}</button>
      <button data-act="regen" title="重新生成">${I.regen}</button>
    </div></div>`;
}
function bindMsgButtons() {
  document.querySelectorAll('#chat [data-copy-code]').forEach(b => b.onclick = async () => {
    const pre = b.closest('pre'); const code = pre?.querySelector('code')?.textContent || '';
    await copyText(code); b.textContent = '已复制'; setTimeout(() => b.textContent = '复制代码', 1500);
  });
  document.querySelectorAll('#chat .msg-actions').forEach(row => {
    const aiBody = row.parentElement.querySelector('[data-ai-body]');
    const text = aiBody?.innerText || '';
    row.querySelector('[data-act="copy"]').onclick = async e => { await copyText(text); e.currentTarget.innerHTML = I.check; setTimeout(() => e.currentTarget.innerHTML = I.copy, 1500); };
    row.querySelector('[data-act="like"]').onclick = e => { const b = e.currentTarget; b.classList.toggle('on'); row.querySelector('[data-act="dislike"]').classList.remove('on'); };
    row.querySelector('[data-act="dislike"]').onclick = e => { const b = e.currentTarget; b.classList.toggle('on'); row.querySelector('[data-act="like"]').classList.remove('on'); };
    row.querySelector('[data-act="regen"]').onclick = () => regenerate();
  });
}
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); toast('已复制'); }
  catch { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); toast('已复制'); }
}
async function regenerate() {
  if (!lastUserMsg) return toast('没有可重新生成的内容');
  const rows = document.querySelectorAll('#chat .msg-row');
  const lastAi = [...rows].reverse().find(r => r.querySelector('.msg-ai'));
  if (lastAi) lastAi.remove();
  await sendMessage(lastUserMsg, true);
}
function shareChat() {
  copyText(location.href);
}

// ---------- 模式 / 输入框 ----------
function setMode(m) {
  mode = m;
  const inp = $('#input');
  inp.placeholder = m === 'image' ? '描述你想生成的图片…' : m === 'video' ? '描述你想生成的视频，或点 + 上传图片做成视频…' : '给 ChatGPT 发送消息';
  $('#videoDur').style.display = m === 'video' ? '' : 'none';
  $('#imgModelRow').style.display = m === 'image' ? '' : 'none';
  if (m === 'video') renderVideoDur();
  if (m === 'image') renderImageModels();
  renderModeUI();
}
function setDeepThink(on) {
  deepThink = on;
  localStorage.setItem('kenan_thinking_chosen', '1');
  saveSettings({ thinking: on ? 'ultra' : 'standard' });
  renderModeUI();
  toast(on ? '已开启深入思考（超高）' : '已关闭深入思考');
}
function renderVideoDur() {
  const durs = [5, 10, 15, 20, 30];
  $('#videoDur').innerHTML = `<span>时长</span>` + durs.map(d =>
    `<button class="dur-pill ${videoDur === d ? 'on' : ''}" data-dur="${d}">${d} 秒</button>`).join('') +
    `<span>单个视频最长 30 秒（豆包高级）</span>` +
    (me?.plan !== 'doubao' ? `<a href="javascript:void(0)" onclick="openSettings('doubao')">升级</a>` : '');
  $('#videoDur').querySelectorAll('[data-dur]').forEach(b => b.onclick = () => {
    const d = +b.dataset.dur;
    if (d !== 5 && me?.plan !== 'doubao') { toast('超过 5 秒需要豆包高级'); openSettings('doubao'); return; }
    videoDur = d; renderVideoDur();
  });
}
function renderModeUI() {
  $('#chipImage').classList.toggle('on', mode === 'image');
  $('#chipVideo').classList.toggle('on', mode === 'video');
  $('#chipResearch').classList.toggle('on', deepThink);
  const chips = [];
  if (mode === 'image') chips.push(['图片', () => setMode('chat')]);
  if (mode === 'video') chips.push(['视频', () => setMode('chat')]);
  if (deepThink) chips.push(['深入思考', () => setDeepThink(false)]);
  $('#modeChips').innerHTML = chips.map(([label], i) => `<span class="mode-chip">${label}<button data-chip-x="${i}">✕</button></span>`).join('');
  $('#modeChips').querySelectorAll('[data-chip-x]').forEach(b => b.onclick = () => chips[+b.dataset.chipX][1]());
}
function openPlusMenu() {
  const html = `
    <button data-pm="photo">${'<span class="pm-ico">' + I.camera + '</span>'}<span>拍照</span></button>
    <button data-pm="image">${'<span class="pm-ico">' + I.image + '</span>'}<span>照片</span></button>
    <button data-pm="file">${'<span class="pm-ico">' + I.file + '</span>'}<span>文件</span></button>
    <button data-pm="plugin">${'<span class="pm-ico">' + I.puzzle + '</span>'}<span>插件</span></button>
    <button data-pm="think">${'<span class="pm-ico">' + I.bulb + '</span>'}<span>深入思考<span class="pm-sub"> ${deepThink ? '· 已开启' : ''}</span></span></button>`;
  openMenu(html, $('#btnPlus'), 'plus-menu');
  $('#popMenu').querySelectorAll('[data-pm]').forEach(b => b.onclick = () => {
    closeMenu();
    const k = b.dataset.pm;
    if (k === 'think') { setDeepThink(!deepThink); return; }
    if (k === 'plugin') return toast('公开版插件管理暂未开放');
    toast('公开版暂不支持上传（后端无上传接口）');
  });
}

// ---------- 发送 ----------
async function send() {
  const v = $('#input').value.trim();
  if (!v || !me) return;
  $('#input').value = ''; autoGrow(); updateSendBtn();
  $('#sendError').style.display = 'none';
  await sendMessage(v, false);
}
async function sendMessage(text, isRegen) {
  lastUserMsg = text;
  const chat = $('#chat');
  if (!isRegen) {
    if (!convId && chat.querySelector('.empty-suggest')) chat.innerHTML = '';
    chat.insertAdjacentHTML('beforeend', `<div class="msg-row msg-user"><div class="bubble">${esc(text)}</div></div>`);
  }
  const waitId = 'wait-' + Date.now();
  const waitText = mode === 'image' ? '正在生成图片…' : mode === 'video' ? '正在生成视频…' : (deepThink ? '正在深入思考…' : '思考中…');
  chat.insertAdjacentHTML('beforeend', `<div class="msg-row" id="${waitId}"><div class="wait-line"><span class="dots"><i></i><i></i><i></i></span>${waitText}</div></div>`);
  scrollBottom();
  $('#sendBtn').disabled = true;
  try {
    if (mode === 'image') {
      const d = await api('/api/image', { method: 'POST', body: JSON.stringify({ prompt: text, model: curImageModel }) });
      if (d.imageUrl) replaceWaitMedia(waitId, `<img src="${d.imageUrl}" alt="生成的图片">`, '图片已生成 · ' + (imageModels.find(m => m.id === (d.model || curImageModel))?.label || ''));
      else replaceWait(waitId, d.text || d.note || '图片已生成');
    } else if (mode === 'video') {
      let d;
      try {
        d = await api('/api/video', { method: 'POST', body: JSON.stringify({ prompt: text, seconds: videoDur }) });
      } catch (e) {
        // 202：视频还在生成，轮询任务直到完成
        if (e.status === 202 && e.body?.jobId) d = await pollVideoJob(e.body.jobId);
        else throw e;
      }
      if (d.videoUrl) replaceWaitMedia(waitId, `<video src="${d.videoUrl}" controls autoplay loop muted playsinline></video>`, '视频已生成 · ' + videoChannelLabel(d.channel) + (d.attempts ? ` · 中途换过 ${d.attempts} 个渠道` : ''));
      else replaceWait(waitId, d.text || d.note || '视频已生成');
    } else if (tempMode) {
      // 临时聊天：不建会话、不写库、不计用量；多轮上下文只放内存，随请求发给服务端
      if (!isRegen) tempHistory.push({ role: 'user', content: text });
      else tempHistory.pop(); // 重新生成：去掉上一条 AI 回复
      const hist = tempHistory.slice(0, -1);
      const d = await api('/api/chat', { method: 'POST', body: JSON.stringify({ message: text, model: curModel, temp: true, history: hist }) });
      tempHistory.push({ role: 'assistant', content: d.text });
      const row = document.getElementById(waitId);
      // 服务端兜底代答时，回复开头注明实际用的模型（只显示，不写入历史）
      await typewriter(row, { role: 'assistant', content: (d.fallbackNote ? '（' + d.fallbackNote + '）\n\n' : '') + d.text, thinking: d.thinking });
      // 不设 convId、不刷历史：临时聊天不在左侧出现
    } else {
      const d = await api('/api/chat', { method: 'POST', body: JSON.stringify({ message: text, model: curModel, conversationId: convId }) });
      convId = d.conversationId;
      if (!convTitle) { convTitle = text.slice(0, 20); $('#convTitle').textContent = convTitle; }
      const row = document.getElementById(waitId);
      await typewriter(row, { role: 'assistant', content: (d.fallbackNote ? '（' + d.fallbackNote + '）\n\n' : '') + d.text, thinking: d.thinking });
      renderHistory();
    }
  } catch (e) {
    const w = document.getElementById(waitId);
    if (w) w.innerHTML = `<div class="msg-ai"><p>发送失败：${esc(e.message)}</p></div>`;
    $('#sendError').textContent = '发送失败，请重试'; $('#sendError').style.display = '';
  }
  $('#sendBtn').disabled = false;
  scrollBottom();
}
function replaceWait(waitId, text) {
  const w = document.getElementById(waitId);
  if (!w) return;
  if (text == null) { w.outerHTML = ''; return; }
  w.outerHTML = messageHtml({ role: 'assistant', content: text }, false);
  bindMsgButtons();
}
// 图片 / 视频结果：直接渲染 <img> / <video>，而不是只显示一行文字
function replaceWaitMedia(waitId, mediaHtml, caption) {
  const w = document.getElementById(waitId);
  if (!w) return;
  w.outerHTML = `<div class="msg-row"><div class="msg-ai"><div class="media-result">${mediaHtml}</div>${caption ? `<div class="media-cap">${esc(caption)}</div>` : ''}</div></div>`;
}
// 视频是异步长任务：服务端返回 202 + jobId 后，每 5 秒查一次，直到完成或失败
async function pollVideoJob(jobId) {
  for (let i = 0; i < 48; i++) {
    await new Promise(r => setTimeout(r, 5000));
    const d = await api('/api/video/job/' + jobId);
    if (d.status === 'completed' && d.videoUrl) return d;
    if (d.status === 'failed') throw new Error('视频生成失败：' + (d.attempts || []).map(a => `${a.channel}（${a.error}）`).join('；'));
  }
  throw new Error('视频生成超时：请稍后刷新重试（任务 id：' + jobId + '）');
}
function videoChannelLabel(id) {
  return (videoChannels.find(c => c.id === id)?.label || id || '').replace(/（.*）/g, '');
}
async function typewriter(row, m) {
  const think = m.thinking ? `<div class="think-card" data-think-card>
      <button class="think-head" onclick="this.parentElement.classList.toggle('closed')"><span style="display:flex">${I.bulb}</span>思考过程<span class="chev">${I.chevD}</span></button>
      <div class="think-body">${esc(m.thinking)}</div></div>` : '';
  row.innerHTML = `<div class="msg-ai" data-ai-body>${think}<div data-md></div></div>
    <div class="msg-actions">
      <button data-act="copy" title="复制">${I.copy}</button>
      <button data-act="like" title="点赞">${I.up}</button>
      <button data-act="dislike" title="点踩">${I.down}</button>
      <button data-act="regen" title="重新生成">${I.regen}</button>
    </div>`;
  const body = row.querySelector('[data-md]');
  const full = m.content || '';
  const step = Math.max(6, Math.ceil(full.length / 90));
  for (let i = 0; i < full.length; i += step) {
    body.innerHTML = esc(full.slice(0, i + step)) + '<span class="cursor"></span>';
    scrollBottom();
    await new Promise(r => setTimeout(r, 18));
  }
  body.innerHTML = md(full);
  bindMsgButtons();
  scrollBottom();
}

// ---------- 设置页 ----------
const SET_ITEMS = [
  ['general', '常规', 'sliders'], ['usage', '用量', 'chart'], ['notifications', '通知', 'bell'],
  ['voice', '语音', 'mic'], ['safety', '安全与身心健康', 'shield'], ['security', '安全', 'lock'],
  ['codex', 'Codex', 'code'], ['remote', '远程控制', 'globe'], ['storage', '存储', 'db'],
  ['privacy', '隐私中心', 'eye'], ['history', '历史记录和数据', 'clock'], ['ads', '广告设置', 'msg'],
  ['connectors', '连接器', 'puzzle'], ['wallet', '钱包', 'wallet'], ['credentials', '安全凭证存储', 'key'],
  ['permissions', '权限', 'check'], ['channels', '消息渠道', 'msg'], ['devices', '设备', 'phone'],
  ['applock', '应用锁', 'lock'], ['referral', '兑现推荐码', 'gift'], ['help', '帮助与支持', 'help'],
  ['legal', '法律信息', 'info'], ['login-settings', '登录设置', 'key'], ['admin', '管理后台', 'shield'],
];
function openSettings(page) {
  settingsStack = [];
  $('#settingsOverlay').style.display = '';
  try { renderSettings(page || 'main'); }
  catch (e) { console.error(e); $('#settingsOverlay').style.display = 'none'; toast('设置打开失败：' + e.message); }
}
function closeSettings() {
  settingsStack = [];
  $('#settingsOverlay').style.display = 'none';
}
function settingsBack() {
  if (settingsStack.length) { settingsStack.pop(); renderSettings(settingsStack.pop() || 'main'); }
  else { $('#settingsOverlay').style.display = 'none'; settingsStack = []; }
}
function setTop(title, onBack) {
  return `<div class="set-top"><button class="icon-btn" onclick="settingsBack()">${I.back}</button><h2>${esc(title)}</h2><span class="ph"></span></div>`;
}
function renderSettings(page) {
  const el = $('#settingsInner');
  try {
    if (page !== 'main') settingsStack.push(page);
    if (page === 'main') return renderSettingsMain(el);
  const pages = {
    account: renderAccount, customize: renderCustomize, general: renderGeneral, usage: renderUsage,
    voice: renderVoice, notifications: renderNotifications, security: renderSecurity, storage: renderStorage,
    privacy: renderPrivacy, ads: renderAds, history: renderHistoryPage, 'login-settings': renderLoginSettings,
    plus: renderPlus, doubao: renderDoubao, admin: renderAdmin, 'change-password': renderChangePassword,
    safety: () => genericPage(el, '安全与身心健康', '公开版暂未提供此功能。'),
    codex: () => genericPage(el, 'Codex', '公开版暂未提供此功能。'),
    remote: () => genericPage(el, '远程控制', '公开版暂不支持 Remote 连接。'),
    connectors: () => genericPage(el, '连接器', '公开版暂未提供连接器。'),
    wallet: () => genericPage(el, '钱包', '公开版暂未提供钱包功能。'),
    credentials: () => genericPage(el, '安全凭证存储', '公开版暂未提供此功能。'),
    permissions: () => genericPage(el, '权限', '公开版暂未提供此功能。'),
    channels: () => genericPage(el, '消息渠道', '公开版暂未提供此功能。'),
    devices: () => genericPage(el, '设备', '公开版暂不支持设备管理。'),
    applock: () => genericPage(el, '应用锁', '公开版暂未提供应用锁。'),
    referral: () => genericPage(el, '兑现推荐码', '公开版暂未提供推荐码功能。'),
    help: () => genericPage(el, '帮助与支持', '遇到问题请联系站长。公开版说明见仓库 README。'),
    legal: () => genericPage(el, '法律信息', '柯南AI 公开版。服务由站长部署与运营。'),
  };
  // 注意：子页渲染函数必须拿到 el（之前这里漏传，导致 el 为 undefined、全部子页抛错：直接进子页是白屏，从列表进是点不动）。
  (pages[page] || (() => genericPage(el, page, '公开版暂未提供此功能。')))(el);
  } catch (e) {
    console.error(e);
    if (page !== 'main') settingsStack.pop();
    el.innerHTML = setTop('设置') + `<div class="set-card"><div class="kv"><div class="k">这个页面打不开</div><div class="v">${esc(e.message || '未知错误')}</div><button class="btn-wide" onclick="settingsBack()">返回</button></div></div>`;
    toast('页面加载失败：' + (e.message || '未知错误'));
  }
}
function genericPage(el, title, text) {
  el.innerHTML = setTop(title) + `<div class="set-card"><div class="kv"><div class="v">${esc(text)}</div></div></div>`;
}
function toggleHtml(key, on, cls = 'toggle') {
  return `<button class="${cls} ${on ? 'on' : ''}" data-toggle="${key}" aria-label="开关"></button>`;
}
function bindToggles(root, onChange) {
  root.querySelectorAll('[data-toggle]').forEach(b => b.onclick = async () => {
    const key = b.dataset.toggle;
    const on = !b.classList.contains('on');
    b.classList.toggle('on', on);
    await onChange(key, on);
  });
}
function renderSettingsMain(el) {
  const planLabel = me?.plan === 'plus' ? 'Plus' : me?.plan === 'doubao' ? '豆包高级' : '免费版';
  el.innerHTML = setTop('设置') + `
    <div class="set-card">
      <button class="set-row" onclick="renderSettings('account')">
        <span class="tb-avatar" style="width:40px;height:40px">${(me?.name || me?.account || '?')[0].toUpperCase()}</span>
        <span><span style="display:block">${esc(me?.name || me?.account || '')}</span><span style="display:block;font-size:13px;color:var(--dim)">${esc(me?.account || '')}</span></span>
        <span class="r-val">工作空间 · 个人</span><span class="r-arrow">${I.chevR}</span>
      </button>
      <button class="set-row" onclick="renderSettings('plus')">
        <span style="color:var(--purple)">✦</span><span class="upgrade-link">升级至 ChatGPT Plus</span><span class="r-val">${planLabel}</span><span class="r-arrow">${I.chevR}</span>
      </button>
    </div>
    <div class="set-card">
      <button class="set-row" onclick="renderSettings('customize')"><span><span style="display:block">自定义 ChatGPT</span><span style="display:block;font-size:13px;color:var(--dim)">个性、记忆、插件等</span></span><span class="r-arrow" style="margin-left:auto">${I.chevR}</span></button>
    </div>
    <div class="set-list" id="setList">
      ${SET_ITEMS.map(([k, label, ico]) => `<button class="set-row" data-item="${k}" onclick="renderSettings('${k}')"><span class="r-ico">${I[ico] || I.sliders}</span><span>${label}</span><span class="r-arrow" style="margin-left:auto">${I.chevR}</span></button>`).join('')}
    </div>
    <button class="btn-logout" onclick="logout()">退出登录</button>
    <div class="set-account-line">${esc(me?.account || '')}</div>
    <div class="set-search">${I.search}<input id="setSearchInput" placeholder="搜索设置" oninput="filterSettings(this.value)"></div>`;
}
function filterSettings(q) {
  document.querySelectorAll('#setList [data-item]').forEach(b => {
    b.style.display = b.textContent.includes(q) ? '' : 'none';
  });
}
function renderAccount(el) {
  el.innerHTML = setTop('账户') + `
    <div class="acct-hero"><span class="av-wrap">
      ${me?.avatar ? `<img src="${esc(me.avatar)}">` : `<img src="/conan.jpg" alt="头像">`}
      <button class="av-edit" onclick="avatarUpload()" title="更换头像">${I.pen}</button></span></div>
    <div class="set-card">
      <div class="set-row"><span>电子邮件</span><span class="r-val">${esc(me?.email || '未绑定')}</span></div>
      <div class="set-row"><span>年龄</span><span class="r-val">${esc(me?.age_group || '未设置')}</span></div>
      <div class="set-row"><span>订阅</span><span class="r-val">${me?.plan === 'plus' ? 'Plus' : me?.plan === 'doubao' ? '豆包高级' : '免费版'}${me?.plan_until ? ' · 至 ' + new Date(me.plan_until).toLocaleDateString() : ''}</span></div>
      <button class="set-row" onclick="renderSettings('plus')"><span style="color:var(--purple)">✦ 升级至 ChatGPT Plus</span><span class="r-arrow" style="margin-left:auto">${I.chevR}</span></button>
    </div>
    <div class="set-label">昵称</div>
    <div class="set-card"><div class="kv"><input class="f-input" id="nickInput" style="margin:0" value="${esc(settings.nickname || '')}" placeholder="昵称"><button class="btn-wide" onclick="saveNickname()">保存昵称</button></div></div>
    <div class="set-label">登录记录</div>
    <div class="set-card">${logins.length ? logins.map(l => `<div class="set-row"><span>${esc(l.method)}</span><span class="r-val">${esc(new Date(l.created_at).toLocaleString())}</span></div>`).join('') : '<div class="kv"><div class="v">暂无记录</div></div>'}</div>`;
}
async function saveNickname() { await saveSettings({ nickname: $('#nickInput').value.trim() }); toast('昵称已保存'); renderSidebar(); }
function renderChangePassword(el) {
  el.innerHTML = setTop('修改密码') + `
    <div class="set-card"><div class="kv">
      <div class="f-field"><label class="f-label" for="oldPw">当前密码</label>
        <input class="f-input" id="oldPw" type="password" autocomplete="current-password">
        <div class="f-err" id="errOld"></div></div>
      <div class="f-field"><label class="f-label" for="newPw">新密码</label>
        <input class="f-input" id="newPw" type="password" autocomplete="new-password">
        <div class="f-hint">新密码至少 6 个字符。</div>
        <div class="f-err" id="errNew"></div></div>
      <div class="f-field"><label class="f-label" for="newPw2">确认新密码</label>
        <input class="f-input" id="newPw2" type="password" autocomplete="new-password">
        <div class="f-err" id="errNew2"></div></div>
      <button class="btn-wide blue" id="btnSavePw" onclick="doChangePassword()">保存</button>
    </div></div>`;
  ['oldPw', 'newPw', 'newPw2'].forEach(id => {
    document.getElementById(id).addEventListener('input', () => clearPwError(id));
  });
}
function clearPwError(id) {
  const map = { oldPw: 'errOld', newPw: 'errNew', newPw2: 'errNew2' };
  const errEl = document.getElementById(map[id]);
  if (errEl) errEl.textContent = '';
  const inp = document.getElementById(id);
  if (inp) inp.classList.remove('err');
}
function setPwError(id, msg) {
  const map = { oldPw: 'errOld', newPw: 'errNew', newPw2: 'errNew2' };
  const errEl = document.getElementById(map[id]);
  if (errEl) errEl.textContent = msg;
  const inp = document.getElementById(id);
  if (inp) inp.classList.add('err');
}
async function doChangePassword() {
  const oldPassword = $('#oldPw').value, newPassword = $('#newPw').value, confirmPw = $('#newPw2').value;
  let bad = false;
  if (!oldPassword) { setPwError('oldPw', '请输入当前密码'); bad = true; }
  if (newPassword.length < 6) { setPwError('newPw', '新密码至少 6 个字符'); bad = true; }
  if (newPassword && newPassword !== confirmPw) { setPwError('newPw2', '两次输入的新密码不一致'); bad = true; }
  if (bad) return;
  const btn = $('#btnSavePw'); btn.disabled = true;
  try {
    await api('/api/auth/change-password', { method: 'POST', body: JSON.stringify({ oldPassword, newPassword }) });
    toast('密码已修改');
    renderSettings('security');
  } catch (e) {
    if (/原密码错误/.test(e.message)) setPwError('oldPw', '原密码错误，请重试');
    else toast(e.message);
  } finally { btn.disabled = false; }
}
async function avatarUpload() {
  const r = await api('/api/me/avatar', { method: 'POST', body: JSON.stringify({}) }).catch(e => ({ note: e.message }));
  toast(r.note || '头像上传接口尚未实现');
}
function renderCustomize(el) {
  el.innerHTML = setTop('自定义 ChatGPT') + `
    <div class="set-label">个性</div>
    <div class="set-card"><div class="kv"><div class="k">昵称</div><input class="f-input" id="nickInput2" style="margin:8px 0 0" value="${esc(settings.nickname || '')}" placeholder="希望 AI 怎么称呼你"><button class="btn-wide" onclick="saveSettings({nickname:document.querySelector('#nickInput2').value.trim()});toast('已保存')">保存</button></div></div>
    <div class="set-label">记忆</div>
    <div class="set-card"><div class="kv"><div class="v">记忆功能需站长配置记忆接口，公开版暂未开启。</div></div></div>
    <div class="set-label">插件</div>
    <div class="set-card">${['web-search 网络搜索', 'file-reader 文件阅读', 'image-edit 图片编辑', 'calendar 日历'].map(p => `<div class="set-row"><span>${p}</span><span class="r-val">已启用</span></div>`).join('')}</div>
    <div class="set-label">连接</div>
    <div class="set-card">
      <div class="set-row"><span>电子邮件</span><span class="r-val">未连接</span></div>
      <div class="set-row"><span>日历</span><span class="r-val">未连接</span></div>
      <div class="set-row"><span>联系人</span><span class="r-val">未连接</span></div>
      <div class="set-row"><span>钱包</span><span class="r-val">未连接</span></div>
      <div class="set-row"><span>位置</span><span class="r-val">未开启</span></div>
    </div>`;
}
function renderGeneral(el) {
  const th = settings.theme || 'system';
  el.innerHTML = setTop('常规') + `
    <div class="set-label">外观</div>
    <div class="set-card"><div class="kv"><div style="display:flex;gap:8px">${['system', 'light', 'dark'].map(t => `<button class="opt-pill ${th === t ? 'on' : ''}" data-theme-opt="${t}">${{ system: '系统', light: '浅色', dark: '深色' }[t]}</button>`).join('')}</div></div></div>
    <div class="set-label">强调色</div>
    <div class="set-card"><div class="kv"><div style="display:flex;gap:10px">${Object.entries(ACCENTS).map(([k, v]) => `<button class="color-dot ${settings.accent === k ? 'on' : ''}" data-accent="${k}" style="background:${v}" title="${ACCENT_NAMES[k]}"></button>`).join('')}</div></div></div>
    <div class="set-label">昵称</div>
    <div class="set-card"><div class="kv"><input class="f-input" id="nickInput3" style="margin:0" value="${esc(settings.nickname || '')}" placeholder="昵称"><button class="btn-wide" onclick="saveSettings({nickname:document.querySelector('#nickInput3').value.trim()});toast('已保存')">保存</button></div></div>
    <div class="set-label">应用语言</div>
    <div class="set-card"><div class="set-row"><span>简体中文</span><span class="r-val">当前语言</span></div><div class="set-row"><span style="color:var(--dim)">繁體中文 / English / 日本語</span><span class="r-val">公开版仅支持简体中文</span></div></div>
    <div class="set-label">参考照片</div>
    <div class="set-card"><div class="kv"><div class="v">公开版暂不支持上传参考照片。</div></div></div>
    <div class="set-card">
      <div class="set-row"><span>可视化回答</span>${toggleHtml('visualAnswer', settings.visualAnswer !== false)}</div>
      <div class="set-row"><span>首页建议</span>${toggleHtml('homeSuggestions', settings.homeSuggestions !== false)}</div>
      <div class="set-row"><span>网络搜索</span>${toggleHtml('webSearch', settings.webSearch !== false)}</div>
      <div class="set-row"><span>资料库搜索</span>${toggleHtml('librarySearch', settings.librarySearch !== false)}</div>
    </div>`;
  el.querySelectorAll('[data-theme-opt]').forEach(b => b.onclick = () => saveSettings({ theme: b.dataset.themeOpt }).then(() => renderGeneral(el)));
  el.querySelectorAll('[data-accent]').forEach(b => b.onclick = () => saveSettings({ accent: b.dataset.accent }).then(() => renderGeneral(el)));
  bindToggles(el, (k, on) => saveSettings({ [k]: on }));
}
function renderUsage(el) {
  const used = usage?.used || 0, limit = usage?.limit || 100;
  const pct = Math.min(100, Math.round(used / limit * 100));
  const planLabel = me?.plan === 'plus' ? 'Plus' : me?.plan === 'doubao' ? '豆包高级' : '免费版';
  el.innerHTML = setTop('用量') + `
    <div class="set-card"><div class="kv">
      <div class="k">${planLabel} · 本月 ${used} / ${limit}</div>
      <div class="usage-bar"><i style="width:${pct}%"></i></div>
      <div class="v">用量每月重置（本月 ${esc(usage?.month || '')}）。免费版每月 100 次，Plus 每月 1000 次，豆包高级 60000 额度。</div>
      <button class="btn-wide blue" onclick="renderSettings('plus')">升级至 Plus</button>
    </div></div>
    <div class="set-card"><div class="set-row"><span>历史对话</span><span class="r-val">${usage ? '' : ''}${convs.length} 个</span></div></div>`;
}
function renderVoice(el) {
  el.innerHTML = setTop('语音') + `
    <div class="set-label">语音模型</div>
    <div class="set-card"><div class="set-row"><span>Live</span><span class="r-val">当前</span></div></div>
    <div class="set-label">声音</div>
    <div class="set-card"><div class="set-row"><span>Rindō</span><span class="r-val">当前</span></div><div class="kv"><div class="v">输入框旁的麦克风已支持语音输入（浏览器原生语音识别，无需配置；Chrome / Edge 效果最好）。语音朗读与实时语音对话仍需站长配置语音接口，暂未开启。</div></div></div>
    <div class="set-card">
      <div class="set-row"><span>后台对话</span>${toggleHtml('backgroundChat', settings.backgroundChat !== false, 'toggleB')}</div>
      <div class="set-row"><span>设为默认助手</span>${toggleHtml('defaultAssistant', !!settings.defaultAssistant, 'toggleB')}</div>
    </div>`;
  bindToggles(el, (k, on) => saveSettings({ [k]: on }));
}
function renderNotifications(el) {
  el.innerHTML = setTop('通知') + `
    <div class="set-card">
      <div class="set-row"><span>新消息通知</span>${toggleHtml('notifyChat', settings.notifyChat !== false)}</div>
      <div class="set-row"><span>用量提醒</span>${toggleHtml('notifyUsage', settings.notifyUsage !== false)}</div>
    </div>
    <div class="set-card"><div class="kv"><div class="v">通知开关保存在账号设置中；公开版暂不推送系统通知。</div></div></div>`;
  bindToggles(el, (k, on) => saveSettings({ [k]: on }));
}
function renderSecurity(el) {
  el.innerHTML = setTop('安全') + `
    <div class="set-label">当前会话</div>
    <div class="set-card"><div class="set-row"><span>登录记录</span><span class="r-val">${logins.length} 条</span></div>
    <div class="set-row"><span>登录保持</span><span class="r-val">30 天</span></div></div>
    <div class="set-label">密码</div>
    <div class="set-card"><button class="set-row" onclick="renderSettings('change-password')"><span>修改密码</span><span class="r-arrow" style="margin-left:auto">${I.chevR}</span></button></div>
    <div class="set-label">其他</div>
    <div class="set-card">
      <div class="set-row"><span>通行密钥</span><span class="r-val">公开版暂不支持</span></div>
      <div class="set-row"><span>双重验证</span><span class="r-val">公开版暂不支持</span></div>
      <div class="set-row"><span>账号 PIN</span><span class="r-val">公开版暂不支持</span></div>
    </div>
    <button class="btn-wide" onclick="logout()">退出所有设备</button>`;
}
function renderStorage(el) {
  el.innerHTML = setTop('存储') + `
    <div class="set-card"><div class="kv">
      <div class="k">免费版 512 MB · Plus 20 GB</div>
      <div class="v">公开版按账号保存对话与设置；当前账号共有 ${convs.length} 个对话。长期运行建议站长配置 Turso 数据库，否则服务器重启可能丢失数据。</div>
    </div></div>
    <div class="set-card"><div class="set-row"><span>对话</span><span class="r-val">${convs.length} 个</span></div></div>`;
}
function renderPrivacy(el) {
  el.innerHTML = setTop('隐私中心') + `
    <div class="set-card"><div class="kv"><div class="k">清晰解答隐私问题，轻松掌控一切</div><div class="v">公开版数据保存在站长自己的服务器上，不会上传到第三方。聊天记录按账号单独保存。</div></div></div>
    <div class="set-label">了解并行动</div>
    <div class="set-card">
      <div class="set-row"><span>隐私过滤器</span><span class="r-val">约 8 分钟</span></div>
      <div class="set-row"><span>锁定模式</span><span class="r-val">约 5 分钟</span></div>
      <div class="set-row"><span>高级账户安全</span><span class="r-val">约 5 分钟</span></div>
    </div>
    <div class="set-label">资源</div>
    <div class="set-card">
      <div class="set-row"><span>隐私政策</span></div>
      <div class="set-row"><span>提交隐私请求</span></div>
      <div class="set-row"><span>帮助中心</span></div>
    </div>`;
}
function renderAds(el) {
  el.innerHTML = setTop('广告设置') + `
    <div class="set-card"><div class="set-row"><span>广告个性化</span>${toggleHtml('adPersonalization', settings.adPersonalization !== false)}</div></div>
    <div class="set-card"><div class="kv"><div class="v">公开版不展示广告；广告历史与主题为空。</div></div></div>
    <button class="btn-wide" style="color:#dc2626" onclick="localStorage.removeItem('kenan_ad_data');toast('广告数据已删除')">删除广告数据</button>`;
  bindToggles(el, (k, on) => saveSettings({ [k]: on }));
}
function renderHistoryPage(el) {
  el.innerHTML = setTop('历史记录和数据') + `
    <div class="set-card"><div class="set-row"><span>历史对话</span><span class="r-val">${convs.length} 个</span></div></div>
    <div class="set-card"><div class="kv"><div class="v">公开版暂不支持重命名、删除或导出对话。</div></div></div>`;
}
async function renderLoginSettings(el) {
  let h = null;
  try { h = await (await fetch('/api/health')).json(); } catch { }
  const pill = ok => ok ? '<span class="badge">已配置</span>' : '<span class="badge lock">未配置</span>';
  el.innerHTML = setTop('登录设置') + `
    <div class="set-label">服务配置状态（以服务器实际配置为准）</div>
    <div class="set-card">
      <div class="set-row"><span>聊天模型</span><span class="r-val">${h ? (h.llm_configured ? '已配置' : '未配置') : '未知'}</span></div>
      <div class="set-row"><span>图片生成</span><span class="r-val">${h ? (h.image_configured ? '已配置' : '未配置') : '未知'}</span></div>
      <div class="set-row"><span>视频生成</span><span class="r-val">${h ? (h.video_configured ? '已配置' : '未配置') : '未知'}</span></div>
      ${(h?.video_channels || []).map(ch => `<div class="set-row"><span>${esc(ch.label)}</span><span class="r-val">${ch.configured ? '已配置' : '未配置'}${ch.free ? ' · 免费额度' : ' · 付费'}</span></div>`).join('')}
      <div class="set-row"><span>微信登录</span><span class="r-val">${h ? (h.oauth_configured?.wechat ? '已配置' : '未配置') : '未知'}</span></div>
      <div class="set-row"><span>QQ 登录</span><span class="r-val">${h ? (h.oauth_configured?.qq ? '已配置' : '未配置') : '未知'}</span></div>
      <div class="set-row"><span>Google 登录</span><span class="r-val">${h ? (h.oauth_configured?.google ? '已配置' : '未配置') : '未知'}</span></div>
      <div class="set-row"><span>手机短信验证码</span><span class="r-val">${h ? (h.sms_configured ? '已配置' : '未配置') : '未知'}</span></div>
    </div>
    <div class="set-card"><div class="kv"><div class="v">以上配置需站长在服务器环境变量中填写对应的 API 密钥 / 应用凭证（见 .env.example），普通用户无法在此修改。</div></div></div>`;
}

// ---------- Plus / 豆包 ----------
function renderPlus(el) {
  el.innerHTML = setTop('获取 Plus') + `
    <div class="plus-hero"><h2>ChatGPT Plus</h2><p class="note">Fable 5.2 · GPT-5.5 · Opus 4.8 · Fusion 融合超强模型，每月 1000 次</p></div>
    <div class="set-card"><table class="plan-table">
      <tr><th></th><th>免费版</th><th>Plus ¥20/月</th></tr>
      <tr><td>每月次数</td><td>100 次</td><td>1000 次</td></tr>
      <tr><td>推理模型</td><td>免费模型</td><td>Fable 5.2 / GPT-5.5 / Opus 4.8 / Fusion</td></tr>
      <tr><td>思考强度</td><td>标准</td><td>超高</td></tr>
      <tr><td>图片生成</td><td>Flux · 每月 20 张</td><td>Seedream / Nano Banana · 每月 200 张</td></tr>
      <tr><td>视频生成</td><td>每月 3 条（免费渠道）</td><td>每月 30 条（Wan / LTX / Veo 多渠道聚合）</td></tr>
    </table></div>
    <button class="btn-wide blue" onclick="createOrder('plus','Plus ¥20/月')">升级至 Plus · ¥20/月</button>
    <button class="btn-wide" onclick="renderSettings('doubao')">看看豆包高级</button>
    <div class="set-card"><div class="kv"><div class="v">付款后由站长在管理后台确认开通。当前账号：${esc(me?.plan === 'plus' ? '已开通 Plus' : '免费版')}</div></div></div>`;
}
function renderDoubao(el) {
  el.innerHTML = setTop('豆包订阅') + `
    <div class="plus-hero"><h2>豆包高级</h2><p class="note">每月 60000 额度 · 工作任务 2.1 Pro · 图片 Seedream / Nano Banana · 视频 Wan / LTX / Veo 多渠道聚合（每月 100 条，单个视频最长 30 秒）</p></div>
    <div class="set-card"><table class="plan-table">
      <tr><th></th><th>连续包月</th><th>连续包年</th></tr>
      <tr><td>价格</td><td>¥500 / 月</td><td>¥5088 / 年</td></tr>
      <tr><td>每月额度</td><td>60000</td><td>60000</td></tr>
      <tr><td>高峰优先</td><td>是</td><td>是</td></tr>
    </table></div>
    <button class="btn-wide blue" onclick="createOrder('doubao_month','豆包高级 · 连续包月 ¥500')">连续包月 ¥500</button>
    <button class="btn-wide" onclick="createOrder('doubao_year','豆包高级 · 连续包年 ¥5088')">连续包年 ¥5088</button>
    <p class="note" style="text-align:center">视频走多渠道聚合（智谱 CogVideoX-Flash 免费 + Magic Hour 免费额度 + SiliconFlow Wan 2.2 + Replicate / fal / Veo 等），各渠道需站长配好 key；未配置的渠道会明确提示，不会假装能用。</p>`;
}
async function createOrder(plan, label) {
  try {
    const d = await api('/api/payments', { method: 'POST', body: JSON.stringify({ plan }) });
    openModal(`<h3>${esc(label)}</h3><p class="m-sub">${esc(d.note || '付款单已创建，状态待确认。')}</p>
      <div class="qr-box"><img src="/wechat-pay.jpg" alt="微信收款码"><p class="note">请用微信扫码付款（收款方为站长本人）</p></div>
      <p class="note" style="text-align:center">付款单号：${esc(d.id)}</p>
      <button class="btn-wide blue" onclick="closeModal();toast('已记录，请等待站长在管理后台确认开通')">我已付款</button>
      <button class="btn-wide" onclick="closeModal()">稍后再说</button>`);
  } catch (e) { toast(e.message); }
}

// ---------- 管理后台 ----------
function renderAdmin(el) {
  el.innerHTML = setTop('管理后台') + `
    <div class="set-card"><div class="kv">
      <div class="v">管理后台独立于普通账号，需站长设置的管理员密码（ADMIN_PASSWORD）。</div>
      <div id="adminLoginBox">
        <input class="f-input" id="apw" type="password" placeholder="管理员密码" style="margin-top:12px">
        <button class="btn-wide" onclick="adminLogin()">进入</button>
      </div>
      <div id="adminList" style="margin-top:12px"></div>
    </div></div>`;
}
const PLAN_NAMES = { plus: 'Plus', doubao_month: '豆包高级 · 连续包月', doubao_year: '豆包高级 · 连续包年' };
const PAY_STATUS = { pending: '待确认', approved: '已开通', rejected: '已拒绝' };
async function adminLogin() {
  try {
    const d = await api('/api/admin/login', { method: 'POST', body: JSON.stringify({ password: $('#apw').value }) });
    adminToken = d.adminToken;
    const box = $('#adminLoginBox');
    if (box) box.style.display = 'none'; // 登录成功后收起密码输入框
    await renderAdminList();
  } catch (e) { toast(e.message); }
}
// 重新拉取当前账号信息（套餐开通后刷新顶栏和设置里的套餐标签，不用整页刷新）
async function refreshMe() {
  try {
    const d = await api('/api/me');
    if (d?.user) { me = d.user; if (d.usage) usage = d.usage; renderTopbar(); }
  } catch (e) { /* 网络失败时保持旧显示，下次打开设置页再读 */ }
}
async function renderAdminList() {
  let list;
  try { list = await api('/api/admin/payments', { headers: { 'X-Admin-Token': adminToken } }); }
  catch (e) { return toast(e.message); }
  $('#adminList').innerHTML = (list.payments || []).map(x => {
    const who = x.payer_name || x.payer_account || '';
    const mail = x.payer_email || '';
    const whoLine = who && mail && mail !== who ? `${esc(who)}（${esc(mail)}）` : esc(who || mail || x.user_id);
    const when = new Date(x.created_at).toLocaleString('zh-CN', { hour12: false });
    const until = x.status === 'approved' && x.payer_plan_until ? ` · 开通至 ${new Date(x.payer_plan_until).toLocaleDateString('zh-CN')}` : '';
    return `<div class="admin-order">
      <div class="ao-who">${whoLine}</div>
      <div class="ao-line">${esc(PLAN_NAMES[x.plan] || x.plan)} · ¥${x.amount_cny} · ${esc(x.months)}个月 · ${esc(when)}</div>
      <div class="ao-line">状态：${esc(PAY_STATUS[x.status] || x.status)}${esc(until)}</div>
      ${x.status === 'pending' ? `<div class="ao-actions">
        <button class="opt-pill" onclick="approveOrder('${adminToken}','${x.id}')">确认开通</button>
        <button class="opt-pill danger" onclick="rejectOrder('${adminToken}','${x.id}')">拒绝 / 作废</button>
      </div>` : ''}
    </div>`;
  }).join('') || '暂无付款单';
}
async function approveOrder(tok, id) {
  let d;
  try { d = await api('/api/admin/approve', { method: 'POST', headers: { 'X-Admin-Token': tok }, body: JSON.stringify({ id }) }); }
  catch (e) { return toast(e.message); }
  toast('已开通' + (d.plan_until ? '，开通至 ' + new Date(d.plan_until).toLocaleDateString('zh-CN') : ''));
  await renderAdminList();
  await refreshMe(); // 开通的是当前登录账号时，套餐标签立刻变 Plus，不用刷新页面
}
async function rejectOrder(tok, id) {
  if (!confirm('确定把这张付款单作废吗？作废后该用户不会开通。')) return;
  try { await api('/api/admin/reject', { method: 'POST', headers: { 'X-Admin-Token': tok }, body: JSON.stringify({ id }) }); }
  catch (e) { return toast(e.message); }
  toast('已作废');
  await renderAdminList();
}
