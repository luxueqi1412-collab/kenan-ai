// 柯南AI 公开版前端骨架：登录 / 对话 / 设置 / 订阅 / 管理后台。
// 注意：本骨架不包含 Muse 原应用的数据；部署后所有人都要重新注册。
let token = localStorage.getItem('kenan_token') || '';
let me = null, models = [], curModel = '', convId = null;
const $ = s => document.querySelector(s);
async function api(path, opts = {}) {
  const r = await fetch(path, { ...opts, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(opts.headers || {}) } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.message || j.error || ('请求失败 ' + r.status));
  return j;
}
async function init() {
  models = (await fetch('/api/models').then(r => r.json())).models;
  curModel = models[0].id;
  $('#modelLabel').innerHTML = '<select id="modelSel" onchange="curModel=this.value">' + models.map(m => `<option value="${m.id}">${m.label}${m.tier !== 'free' ? ' 🔒' : ''}</option>`).join('') + '</select>';
  if (!token) return loginView();
  try { const d = await api('/api/me'); me = d.user; renderHistory(); $('#chat').innerHTML = '<div class="msg">你好，我是柯南AI。先选模型、再发消息。免费版每月 100 次，Plus 1000 次，豆包高级 60000 额度。</div>'; }
  catch { loginView(); }
}
function loginView() {
  $('#chat').innerHTML = `<div class="panel"><h2>登录 柯南AI</h2>
  <div class="card"><input id="acc" placeholder="邮箱 / 账号" style="width:100%;padding:10px;margin:6px 0">
  <input id="pw" type="password" placeholder="密码（至少 6 位）" style="width:100%;padding:10px;margin:6px 0">
  <button onclick="doLogin()">登录</button> <button onclick="doRegister()">注册</button></div>
  <p class="muted">微信 / QQ / Google 登录、手机验证码登录：需站长在服务器配好 AppID / 短信凭证后才可用，未配置时按钮会明确提示。本骨架不含任何演示登录。</p>
  <p class="muted">公开版说明：聊天走站长配置的 Groq / Gemini 等标准 API；免费额度有限，超限会提示 429。</p></div>`;
}
async function doLogin() { try { const d = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ account: $('#acc').value, password: $('#pw').value }) }); token = d.token; localStorage.setItem('kenan_token', token); location.reload(); } catch (e) { alert(e.message); } }
async function doRegister() { try { const d = await api('/api/auth/register', { method: 'POST', body: JSON.stringify({ account: $('#acc').value, password: $('#pw').value }) }); token = d.token; localStorage.setItem('kenan_token', token); if (d.isAdmin) alert('你是第一位注册用户，即站长。管理后台需另设 ADMIN_PASSWORD。'); location.reload(); } catch (e) { alert(e.message); } }
function logout() { localStorage.removeItem('kenan_token'); location.reload(); }
async function renderHistory() { try { const d = await api('/api/conversations'); $('#history').innerHTML = d.conversations.map(c => `<button onclick="openConv('${c.id}')">${c.title}</button>`).join(''); } catch {} }
function newChat() { convId = null; $('#chat').innerHTML = ''; $('#panel').style.display = 'none'; $('#chat').style.display = ''; }
async function openConv(id) { convId = id; const d = await api('/api/conversations/' + id); $('#chat').innerHTML = d.messages.map(m => msgHtml(m)).join(''); }
function msgHtml(m) { return `<div class="msg ${m.role}">${m.thinking ? `<div class="thinking">思考过程：${m.thinking}</div>` : ''}<span>${m.content.replace(/</g, '&lt;')}</span></div>`; }
async function send() {
  const v = $('#input').value.trim(); if (!v) return;
  $('#input').value = ''; $('#sendBtn').disabled = true;
  $('#chat').innerHTML += `<div class="msg user"><span>${v.replace(/</g, '&lt;')}</span></div><div class="msg" id="wait">思考中…（深度思考模式）</div>`;
  try {
    const d = await api('/api/chat', { method: 'POST', body: JSON.stringify({ message: v, model: curModel, conversationId: convId }) });
    convId = d.conversationId; document.getElementById('wait').outerHTML = msgHtml({ role: 'assistant', content: d.text, thinking: d.thinking });
    renderHistory();
  } catch (e) { document.getElementById('wait').textContent = '发送失败：' + e.message; }
  $('#sendBtn').disabled = false;
}
function show(which) {
  const p = $('#panel'); p.style.display = ''; $('#chat').style.display = 'none'; $('#composer').style.display = 'none';
  if (which === 'settings') p.innerHTML = `<div class="panel"><h2>设置</h2>
    <div class="card"><h3>账户</h3><div class="row"><span>电子邮件</span><span>${me?.email || '未绑定'}</span></div><div class="row"><span>订阅</span><span>${me?.plan || ''}</span></div><div class="row" onclick="show('plus')"><span style="color:#7c3aed">升级至 Plus</span><span>›</span></div></div>
    <div class="card"><h3>常规</h3><p class="muted">外观 / 强调色 / 昵称 / 语言 / 网络搜索等按账号保存（接口 /api/me/settings 已接通）。</p></div>
    <div class="card"><h3>语音</h3><p class="muted">语音转文字走 Whisper 类接口、朗读走 TTS 接口，需站长配置后才可用。</p></div>
    <div class="card"><h3>安全 / 存储 / 隐私中心 / 广告设置</h3><p class="muted">会话数、用量、广告个性化开关等均按账号真实数据，见 /api/me。</p></div></div>`;
  if (which === 'plus') p.innerHTML = `<div class="panel"><h2>订阅 Plus</h2><div class="card"><p>Plus ¥20/月：最强推理模型、每月 1000 次、更高质量图片。</p><button onclick="pay('plus')">创建付款单（¥20）</button><p class="muted">付款后由站长在管理后台确认开通。</p></div></div>`;
  if (which === 'doubao') p.innerHTML = `<div class="panel"><h2>豆包订阅</h2><div class="card"><p>高级：每月 60000 额度；工作任务 2.1 Pro、图片 Seedream 5.0 Pro、视频 Seedance 2.5、单个视频最长 30 秒（视频模型需另配付费接口，见 CHECKLIST）。</p><button onclick="pay('doubao_month')">连续包月 ¥500</button> <button onclick="pay('doubao_year')">连续包年 ¥5088</button></div></div>`;
  if (which === 'admin') p.innerHTML = `<div class="panel"><h2>管理后台</h2><div class="card"><input id="apw" type="password" placeholder="管理员密码（ADMIN_PASSWORD）" style="width:100%;padding:10px"><button onclick="adminLogin()">进入</button><div id="adminList"></div></div></div>`;
}
async function pay(plan) { try { const d = await api('/api/payments', { method: 'POST', body: JSON.stringify({ plan }) }); alert(d.note); } catch (e) { alert(e.message); } }
async function adminLogin() {
  const d = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: $('#apw').value }) }).then(r => r.json());
  if (d.error) return alert(d.error);
  const list = await fetch('/api/admin/payments', { headers: { 'X-Admin-Token': d.adminToken } }).then(r => r.json());
  $('#adminList').innerHTML = list.payments.map(x => `<div class="row"><span>${x.plan} ¥${x.amount_cny} ${x.status}</span><button onclick="approve('${d.adminToken}','${x.id}')">通过开通</button></div>`).join('') || '暂无付款单';
}
async function approve(tok, id) { await fetch('/api/admin/approve', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Admin-Token': tok }, body: JSON.stringify({ id }) }); alert('已开通'); }
init();
