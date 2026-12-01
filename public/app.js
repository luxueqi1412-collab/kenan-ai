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
let refPhotos = [], projects = [], curProject = null, curRefPhoto = null; // 参考照片 / 项目（资料库与项目分组用）
let imageModels = [], videoChannels = [];
let curModel = '', curImageModel = 'flux', convId = null, convTitle = '', mode = 'chat'; // chat | image | video
let tempMode = false, tempHistory = []; // 临时聊天：只存在内存里，不保存、不计用量
let adminToken = ''; // 管理后台登录后持有
let deepThink = false, searchOn = false, videoDur = 5, lastUserMsg = '';
let settingsStack = [];
const ACCENTS = { blue: '#2563eb', purple: '#7c5cff', green: '#10a37f', orange: '#ea580c', pink: '#db2777', red: '#dc2626', black: '#0d0d0d' };
// __I18N_START__
// 界面语言词典（zh/en/ja）：设置 → 常规 → 应用语言切换后整个界面立即变成对应语言，
// 选择保存在账号设置（服务端）+ 本地缓存，换设备登录也能保持。t(k) 取当前语言的文案，
// 缺失时回退简体中文。三语 key 必须一致（见 kenan-verify/test.js 的校验）。
const I18N = {
zh: {
  settings: '设置', general: '常规', usage: '用量', notifications: '通知', voice: '语音', safety_health: '安全与身心健康', security: '安全', codex: 'Codex', remote: '远程控制', storage: '存储', privacy: '隐私中心', history: '历史记录和数据', ads: '广告设置', connectors: '连接器', wallet: '钱包', credentials: '安全凭证存储', permissions: '权限', channels: '消息渠道', devices: '设备', applock: '应用锁', referral: '兑现推荐码', help: '帮助与支持', legal: '法律信息', login_settings: '登录设置', admin: '管理后台',
  new_chat: '聊天', search_chats: '搜索对话', temp_chat: '临时聊天', get_plus: '获取 Plus', send_message_ph: '给 ChatGPT 发送消息', img_ph: '描述你想生成的图片…', video_ph: '描述你想生成的视频，或点 + 上传图片做成视频…',
  chip_image: '图片', chip_video: '视频', chip_search: '搜索', chip_research: '深度研究', deep_thinking: '深入思考',
  disclaimer: 'ChatGPT 也可能会犯错。请核查重要信息。', thinking: '思考中…', deep_thinking_wait: '正在深入思考…', generating_image: '正在生成图片…', generating_video: '正在生成视频…',
  send_failed: '发送失败，请重试', temp_note: '临时聊天 · 消息不会保存到历史记录，也不计入本月用量；退出后不留任何记录', entered_temp: '已进入临时聊天', exited_temp: '已退出临时聊天',
  copied: '已复制', copy_code: '复制代码', thinking_process: '思考过程', learn: '学点知识', create_image: '创建图像', write_edit: '撰写或编辑',
  suggest_learn_text: '给我讲一个有趣又实用的知识点，要有例子', suggest_write_text: '帮我撰写或编辑：', no_regen: '没有可重新生成的内容',
  image_done: '图片已生成 · ', video_done: '视频已生成 · ', video_failed: '视频生成失败：', video_timeout: '视频生成超时：请稍后刷新重试（任务 id：',
  model_loading: '模型列表加载中…', thinking_strength: '思考强度', think_low: '低', think_standard: '标准', think_high: '高', think_ultra: '超高',
  free_note: '免费账号可使用免费模型；Plus / 豆包高级模型需升级后使用。', model_locked: '该模型需要升级', thinking_set: '思考强度：',
  model_auto: '自动', model_auto_desc: '自动选最快 / 最强的模型回答，简单问题快、复杂问题准', recommended: '推荐',
  free_tag: '免费', plus_tag: 'Plus 专属', doubao_tag: '豆包高级专属', locked_tag: '锁定', needs_upgrade: '需升级后使用',
  continue_account: '继续使用此账户', google_continue: '使用 Google 账户继续', other_login: '换种方式登录',
  welcome_back: '欢迎回来', create_account: '创建账号', register_note: '注册后即可开始聊天，记录按账号单独保存。', login_note: '登录后继续你的对话',
  email_login: '邮箱登录', phone_login: '手机号验证码登录', email_ph: '邮箱地址', pw_ph_login: '密码', pw_ph_register: '设置密码（至少 6 位）', nickname_opt: '昵称（可选）',
  login_btn: '登录', register_btn: '注册并登录', has_account: '已有账号？直接登录', no_account: '还没有账号？注册新账号',
  phone_ph: '手机号（11 位）', code_ph: '6 位验证码', get_code: '获取验证码', resend_in: ' 秒后重发', use_email: '改用邮箱登录',
  wechat_login: '微信登录', qq_login: 'QQ 登录', google_login: 'Google 登录', back_home: '← 主页',
  login_note2: '第三方授权不接触你的密码。验证码 5 分钟内有效，登录状态保持 30 天。微信 / QQ / Google 登录与手机验证码登录需站长在服务器配好凭证后才可用，未配置时会明确提示。',
  invalid_account: '账号或密码无效（密码至少 6 位）', invalid_phone: '请输入 11 位手机号', code_sent: '验证码已发送', first_user: '你是第一位注册用户，即站长。',
  settings_search: '搜索设置', workspace_personal: '工作空间 · 个人', upgrade_plus: '升级至 ChatGPT Plus', customize_chatgpt: '自定义 ChatGPT', customize_sub: '个性、记忆、插件等',
  logout: '退出登录', free_plan: '免费版', plus_plan: 'Plus', doubao_plan: '豆包高级',
  appearance: '外观', theme_system: '系统', theme_light: '浅色', theme_dark: '深色', accent: '强调色',
  accent_blue: '蓝', accent_purple: '紫', accent_green: '绿', accent_orange: '橙', accent_pink: '粉', accent_red: '红', accent_black: '黑',
  nickname: '昵称', nickname_ph: '昵称', nickname_ph2: '希望 AI 怎么称呼你', save: '保存', saved: '已保存', nickname_saved: '昵称已保存',
  app_language: '应用语言', current_language: '当前语言', lang_zh: '简体中文', lang_en: 'English', lang_ja: '日本語', lang_changed: '语言已切换',
  visual_answer: '可视化回答', home_suggestions: '首页建议', web_search: '网络搜索', library_search: '资料库搜索', reference_photo: '参考照片',
  reference_photo_note: '上传后，图片生成时可选用它作为参考图（走 Pollinations img2img）。', avatar: '头像', plus_monthly_label: 'Plus ¥20/月', doubao_month_label: '豆包高级 · 连续包月 ¥500', doubao_year_label: '豆包高级 · 连续包年 ¥5088', admin_note: '管理后台独立于普通账号，需站长设置的管理员密码（ADMIN_PASSWORD）。', admin_pw_ph: '管理员密码', admin_enter: '进入', admin_approve: '确认开通', admin_reject: '拒绝 / 作废', admin_reject_confirm: '确定把这张付款单作废吗？作废后该用户不会开通。', admin_approved: '已开通', admin_rejected: '已作废', admin_until: '开通至', months_unit: '个月', status_label: '状态', conn_setup_steps_detail: 'Google Cloud / Notion / Slack 官网免费创建应用 → 拿到 Client ID / Secret → 站长填进服务器环境变量后即可用 OAuth 连接。', conn_search_web_ph: '搜索，例如：北京天气', codex_prefix_gen: '请写出满足以下需求的代码，并给出简短说明：\n', codex_prefix_explain: '请逐段解释以下代码是做什么的、关键逻辑是什么：\n', codex_prefix_fix: '请找出以下代码的 Bug 并给出修复后的完整代码：\n', codex_prefix_optimize: '请优化以下代码（性能/可读性），并说明改了什么：\n', codex_prefix_test: '请为以下代码写出单元测试：\n',
  account: '账户', email: '电子邮件', not_bound: '未绑定', age: '年龄', not_set: '未设置', subscription: '订阅', until: '至',
  login_records: '登录记录', no_records: '暂无记录', change_avatar: '更换头像', avatar_saved: '头像已更换', avatar_failed: '换头像失败：',
  personality: '个性', about_you: '让 AI 了解你', about_you_ph: '比如：职业、兴趣、常用语言……（每次聊天都会告诉 AI）',
  response_style: 'AI 回复风格', response_style_ph: '比如：简洁明了、多举例子、用表格呈现……',
  memory: '记忆', memory_note: '保存的记忆会在每次聊天时告诉 AI（最多 50 条）。', memory_add_ph: '添加一条记忆，比如：我养了一只猫叫咪咪',
  add: '添加', memory_added: '记忆已保存', memory_deleted: '记忆已删除', memory_empty: '暂无保存的记忆',
  plugins: '插件', plugins_note: '开关保存在账号设置中。公开版尚未接通外部服务，插件能力暂不可用。',
  connections: '连接', not_connected: '未连接', not_enabled: '未开启',
  plugin_search: '网络搜索', plugin_files: '文件阅读', plugin_images: '图片编辑', plugin_calendar: '日历',
  conn_email: '电子邮件', conn_calendar: '日历', conn_contacts: '联系人', conn_wallet: '钱包', conn_location: '位置',
  this_month: '本月', usage_reset_note: '用量每月重置。免费版每月 100 次，Plus 每月 1000 次，豆包高级 60000 额度。', history_chats: '历史对话',
  voice_model: '语音模型', voice_choice: '声音', voice_current: '当前', voice_try: '试听', voice_lang: '朗读语言', voice_lang_auto: '跟随界面语言',
  read_aloud: '朗读回答', read_aloud_note: '开启后，每条 AI 回复旁会出现朗读按钮，点击用所选声音朗读。',
  voice_input_note: '输入框旁的麦克风已支持语音输入（浏览器原生语音识别，无需配置；Chrome / Edge 效果最好）。语音朗读使用浏览器自带语音，无需配置。',
  no_voices: '当前浏览器没有可用的朗读音色', voice_changed: '声音已切换',
  notify_chat: '新消息通知', notify_usage: '用量提醒',
  notify_note: '开启后，收到 AI 回复时若页面不在前台，会弹出浏览器通知（需允许通知权限）；用量用到 80% 时会提醒一次。开关保存在账号设置中。',
  notify_denied: '浏览器通知权限被拒绝，请在浏览器设置里允许', usage_80: '本月用量已用 80%，请留意',
  current_session: '当前会话', login_keep: '登录保持', days_30: '30 天', password: '密码', change_password: '修改密码',
  passkeys: '通行密钥', two_fa: '双重验证', account_pin: '账号 PIN', not_supported: '公开版暂不支持', logout_other: '退出其他设备', logged_out_others: '已退出其他设备',
  current_pw: '当前密码', new_pw: '新密码', confirm_pw: '确认新密码', new_pw_hint: '新密码至少 6 个字符。',
  enter_current: '请输入当前密码', pw_too_short: '新密码至少 6 个字符', pw_mismatch: '两次输入的新密码不一致', pw_wrong: '原密码错误，请重试', pw_changed: '密码已修改',
  storage_note: '公开版按账号保存对话与设置。', storage_quota: '免费版 512 MB · Plus 20 GB', chats: '对话',
  privacy_intro: '清晰解答隐私问题，轻松掌控一切', privacy_note: '公开版数据保存在站长自己的服务器上，不会上传到第三方。聊天记录按账号单独保存。',
  learn_act: '了解并行动', privacy_filter: '隐私过滤器', lock_mode: '锁定模式', adv_security: '高级账户安全', resources: '资源',
  privacy_policy: '隐私政策', privacy_request: '提交隐私请求', help_center: '帮助中心',
  save_history: '保存历史记录', save_history_note: '关掉后，新对话不会保存到历史记录（像临时聊天），但用量照计。',
  ref_history: '引用聊天记录', ref_history_note: '关掉后，AI 回答时不引用同一对话里的旧消息。',
  improve_model: '用对话改进模型', improve_model_note: '公开版不会拿你的对话训练模型；开关只作偏好记录。',
  delete_all: '删除全部对话', delete_all_confirm: '确定删除全部对话吗？删除后无法恢复。', deleted_all: '已删除全部对话',
  export_data: '导出数据', exported: '数据已导出', delete_account: '删除账号',
  delete_account_warn: '删除账号会永久清除你的对话、设置、记忆和订阅记录，无法恢复。请输入当前密码确认。',
  delete_account_confirm: '确定要删除账号吗？', account_deleted: '账号已删除', wrong_password: '密码错误',
  ad_personalization: '广告个性化', ad_note: '公开版不展示广告；广告历史与主题为空。', delete_ad_data: '删除广告数据', ad_data_deleted: '广告数据已删除',
  service_status: '服务配置状态（以服务器实际配置为准）', chat_model: '聊天模型', image_gen: '图片生成', video_gen: '视频生成',
  configured: '已配置', not_configured: '未配置', free_quota: '免费额度', paid: '付费', sms_login: '手机短信验证码', unknown: '未知',
  login_settings_note: '以上配置需站长在服务器环境变量中填写对应的 API 密钥 / 应用凭证（见 .env.example），普通用户无法在此修改。',
  safety_note: 'AI 只是工具，不是人。遇到困难时请和信任的人聊聊，或联系专业机构。连续使用很久时，记得起来活动、喝水、休息。',
  safety_tip1: '不要把身份证号、银行卡密码等敏感信息发给 AI。', safety_tip2: 'AI 的回答可能出错，重要决定请多方核实。', safety_tip3: '如果感到焦虑或低落，请及时寻求身边人或专业人士的帮助。',
  not_available: '公开版暂未提供此功能。', get_plus_title: '获取 Plus', plus_sub: 'Fable 5.2 · GPT-5.5 · Opus 4.8 · Fusion 融合超强模型，每月 1000 次',
  upgrade_plus_btn: '升级至 Plus · ¥20/月', see_doubao: '看看豆包高级', doubao_title: '豆包订阅', monthly: '连续包月 ¥500', yearly: '连续包年 ¥5088',
  save_failed: '保存失败：', settings_open_failed: '设置打开失败：', page_failed: '页面加载失败：', page_unopenable: '这个页面打不开',
  search_not_supported: '公开版暂不支持网络搜索', voice_need_config: '语音模式需站长配置语音接口',
  voice_unsupported: '当前浏览器不支持语音输入，请用 Chrome / Edge 打开', voice_listening: '正在聆听…说完会自动填入输入框', voice_failed: '语音识别失败：',
  upload_not_supported: '公开版暂不支持上传（后端无上传接口）', plugin_not_open: '公开版插件管理暂未开放',
  deep_on: '已开启深入思考（超高）', deep_off: '已关闭深入思考', need_upgrade_sec: '超过 5 秒需要豆包高级',
  photo: '拍照', photo_file: '照片', file: '文件', plugin: '插件', think: '深入思考', think_on: '· 已开启',
  enabled: '已启用', read_aloud_btn: '朗读', stop_reading: '停止朗读', confirm: '确定', cancel: '取消',
  nav_image: '图像', nav_library: '资料库', nav_customize: '自定义', nav_projects: '项目', nav_more: '查看更多',
  na_library: '公开版暂无资料库', na_projects: '公开版暂不支持项目', na_remote: '公开版暂不支持 Remote', na_more: '定时任务 / 插件：公开版暂未提供',
  please_login: '请先登录', no_chats_yet: '暂无聊天记录', or_login: '或用以下方式登录', duration: '时长', seconds: '秒',
  video_max: '单个视频最长 30 秒（豆包高级）', image_model: '图片模型', switched_prefix: ' · 中途换过 ', switched_suffix: ' 个渠道',
  help_text: '遇到问题请联系站长。公开版说明见仓库 README。', legal_text: '柯南AI 公开版。服务由站长部署与运营。',
  expires: '到期',
  copy_btn: '复制', like_btn: '点赞', dislike_btn: '点踩', regen_btn: '重新生成', upgrade: '升级', back: '返回',
  records: '条', other: '其他', monthly_times: '每月次数', reasoning_models: '推理模型', plus_note: '付款后由站长在管理后台确认开通。',
  price: '价格', monthly_quota: '每月额度', peak_priority: '高峰优先',
  oauth_redirect: '即将跳转到授权页…', unknown_error: '未知错误', toggle_label: '开关',
  order_created: '付款单已创建，状态待确认。', scan_pay: '请用微信扫码付款（收款方为站长本人）', order_no: '付款单号：',
  paid_btn: '我已付款', later_btn: '稍后再说', paid_noted: '已记录，请等待站长在管理后台确认开通',
  codex_title: 'Codex 代码助手', codex_note: '用对话方式写代码、解释代码、修 Bug、写测试。回答会流式输出。', codex_prompt_ph: '描述你要的代码…', codex_gen: '生成代码', codex_explain: '解释代码', codex_fix: '修复 Bug', codex_optimize: '优化代码', codex_test: '写测试', codex_result: '结果', codex_run: '运行', remote_title: '远程控制', remote_note: '在其他设备上打开下方地址登录，即可远程继续使用本账号。', remote_url: '本站地址', remote_copy: '复制地址', remote_qr: '扫码打开', remote_devices: '已登录设备', remote_logout_all: '退出其他设备', connectors_note: '连接器把外部服务接到聊天里。网络搜索已内置；GitHub 可用个人访问令牌（PAT）连接；其他服务需要 OAuth 授权，暂需站长配置。', conn_websearch: '网络搜索', conn_websearch_desc: '内置：DuckDuckGo + 维基百科，免配置，时效性问题自动联网。', conn_test: '测试', conn_test_ok: '搜索正常', conn_test_fail: '搜索失败', conn_github: 'GitHub', conn_github_desc: '用个人访问令牌（PAT）连接，可在聊天里搜索公开仓库。', conn_github_token_ph: '粘贴 GitHub PAT（classic，public_repo 权限即可）', conn_save: '保存并连接', conn_connected: '已连接', conn_disconnect: '断开', conn_github_free: '免费申请：GitHub → Settings → Developer settings → Personal access tokens → Generate new token（classic，勾选 public_repo），无需绑卡。', conn_oauth_note: '需要 OAuth 授权（站长配置后可用）：', conn_drive_desc: 'Google Drive 文件读写', conn_notion_desc: 'Notion 笔记读写', conn_slack_desc: 'Slack 消息收发', conn_setup_steps: '免费开通步骤', conn_search_repo_ph: '搜索公开仓库，例如：facebook/react', conn_search: '搜索', conn_no_results: '没有找到相关仓库', wallet_plan: '当前套餐', wallet_usage: '本月用量', wallet_orders: '我的付款单', wallet_no_orders: '暂无付款单', wallet_order_status: '状态', wallet_pending: '待确认', wallet_approved: '已开通', wallet_rejected: '已作废', wallet_upgrade: '升级 Plus / 豆包高级', cred_note: '填你自己的免费 key：服务端没配的渠道会用你的 key 顶上，聊天模型会显示为已配置。密钥 AES 加密保存，永不回显明文。', cred_saved: '密钥已保存', cred_deleted: '密钥已删除', cred_server: '站长已配', cred_you: '你已配置', cred_not_configured: '未配置', cred_key_ph: '粘贴密钥', cred_save: '保存', cred_delete: '删除', cred_github_note: 'GitHub PAT 只用于连接器（仓库搜索），不参与聊天。', cred_free_where: '免费 key 申请入口：', cred_free_groq: 'Groq：console.groq.com 免费注册', cred_free_cerebras: 'Cerebras：cloud.cerebras.ai 免费注册', cred_free_gemini: 'Gemini：aistudio.google.com 免费 key', cred_free_zhipu: '智谱：open.bigmodel.cn 免费注册', cred_free_cohere: 'Cohere：dashboard.cohere.com 试用 key（仅评估/开发用）', cred_free_agnes: 'Agnes：agnes.ai 免费 key（限时 $0）', perm_note: '浏览器权限状态。点“请求”可向浏览器申请；拒绝后需在浏览器地址栏左侧的权限设置里改。', perm_notifications: '通知', perm_microphone: '麦克风', perm_camera: '相机', perm_granted: '已允许', perm_denied: '已拒绝', perm_prompt: '未询问', perm_request: '请求', perm_requested: '已发起请求，请看浏览器提示', chan_note: '消息渠道：新消息通知走浏览器通知；用量提醒走页面内提示。邮件渠道需要站长配置发信服务后才可用。', chan_browser: '浏览器通知', chan_inpage: '页面内提示', chan_email: '邮件通知', chan_test_notify: '发送一条测试通知', chan_test_sent: '测试通知已发送', chan_email_note: '邮件渠道暂未配置（需站长配置发信服务）。', dev_note: '最近登录记录。看到不认识的设备，请点“退出其他设备”立即吊销。', dev_current: '当前设备', dev_unknown: '未知设备', applock_note: '开启后，每次打开本站（或闲置超过设定时间）都要输入 PIN 才能进入。PIN 只存在本账号，忘记 PIN 可退出登录后重新登录。', applock_enable: '开启应用锁', applock_minutes: '闲置多久后上锁', applock_minutes_unit: '分钟', applock_set_pin: '设置 PIN（4–8 位数字）', applock_change_pin: '修改 PIN', applock_old_pin: '原 PIN', applock_new_pin: '新 PIN', applock_lock_now: '立即上锁', applock_pin_saved: 'PIN 已设置', applock_unlock: '输入 PIN 解锁', applock_wrong_pin: 'PIN 错误', applock_forgot: '忘记 PIN？退出登录', ref_note: '把你的推荐码发给朋友：对方注册时填你的码，双方各得额度奖励；每成功邀请 1 人，你每月多 50 次聊天额度，上限 +500。', ref_code: '我的推荐码', ref_invited: '已邀请', ref_people: '人', ref_bonus: '每月奖励额度', ref_copy: '复制推荐码', ref_share: '分享文案', ref_share_text: '来用柯南AI吧，注册时填我的推荐码', ref_copied: '推荐码已复制', twofa_title: '双重验证（TOTP）', twofa_note: '开启后，登录时除密码外还要输入验证器 App 里的 6 位验证码。支持 Google Authenticator / Microsoft Authenticator 等。', twofa_setup: '获取密钥', twofa_secret: '密钥（手动输入）', twofa_scan: '用验证器 App 扫码', twofa_code_ph: '输入 6 位验证码', twofa_enable: '开启双重验证', twofa_enabled: '已开启', twofa_disable: '关闭双重验证', twofa_disabled: '已关闭双重验证', twofa_enabled_ok: '双重验证已开启', twofa_wrong: '验证码错误', pin_title: '账号 PIN', pin_note: 'PIN 用于应用锁（4–8 位数字）。', pin_set: '设置 PIN', pin_change: '修改 PIN', pin_set_ok: 'PIN 已设置', pin_not_set: '未设置', passkey_note: '通行密钥（Passkeys）暂不支持：浏览器端 WebAuthn 需要站长配置域名校验，本公开版未接入。', library: '资料库', library_note: '生成的图片和视频都会自动存到这里。', library_empty: '还没有生成任何图片或视频', library_delete: '删除', library_deleted: '已删除', projects: '项目', project_new: '新建项目', project_name_ph: '项目名称', project_created: '项目已创建', project_deleted: '项目已删除', project_all: '全部对话', project_none: '未分组', project_assign: '移到项目', voice_chat: '实时语音对话', voice_chat_note: '开启后，对 AI 说话 → 自动发给 AI → AI 回答后自动朗读。点麦克风开始说话。', voice_chat_on: '语音对话已开启', voice_listening: '正在听…', applock_locked: '应用已锁定', applock_enter_pin: '输入 PIN 继续', ref_upload: '上传参考照片', ref_uploaded: '参考照片已上传', ref_use: '用这张图生成', ref_delete: '删除', ref_none: '还没有参考照片', ref_pick: '选择参考照片', ref_none_use: '不使用参考照片', twofa_login_title: '双重验证', twofa_login_note: '请输入验证器 App 里的 6 位验证码', twofa_login_btn: '验证并登录', more_menu: '更多', more_help: '帮助', more_legal: '法律信息', more_settings: '设置', more_library: '资料库', github_search_ph: '搜索公开仓库，例如：facebook/react', reference_photo_note: '上传后，图片生成时可选用它作为参考图（走 Pollinations img2img）。',
},
en: {
  settings: 'Settings', general: 'General', usage: 'Usage', notifications: 'Notifications', voice: 'Speech', safety_health: 'Safety and well-being', security: 'Security', codex: 'Codex', remote: 'Remote control', storage: 'Storage', privacy: 'Privacy center', history: 'Chat history and data', ads: 'Ad settings', connectors: 'Connectors', wallet: 'Wallet', credentials: 'Credential storage', permissions: 'Permissions', channels: 'Message channels', devices: 'Devices', applock: 'App lock', referral: 'Redeem referral code', help: 'Help and support', legal: 'Legal', login_settings: 'Login settings', admin: 'Admin panel',
  new_chat: 'New chat', search_chats: 'Search chats', temp_chat: 'Temporary chat', get_plus: 'Get Plus', send_message_ph: 'Message ChatGPT', img_ph: 'Describe the image you want…', video_ph: 'Describe the video you want, or tap + to upload an image…',
  chip_image: 'Image', chip_video: 'Video', chip_search: 'Search', chip_research: 'Deep research', deep_thinking: 'Deep thinking',
  disclaimer: 'ChatGPT can make mistakes. Check important info.', thinking: 'Thinking…', deep_thinking_wait: 'Thinking deeply…', generating_image: 'Generating image…', generating_video: 'Generating video…',
  send_failed: 'Failed to send, please retry', temp_note: 'Temporary chat · Messages won’t be saved to history or count toward monthly usage; nothing remains after you exit', entered_temp: 'Temporary chat started', exited_temp: 'Temporary chat ended',
  copied: 'Copied', copy_code: 'Copy code', thinking_process: 'Thinking process', learn: 'Learn something', create_image: 'Create image', write_edit: 'Write or edit',
  suggest_learn_text: 'Tell me an interesting and useful fact, with examples', suggest_write_text: 'Help me write or edit: ', no_regen: 'Nothing to regenerate',
  image_done: 'Image generated · ', video_done: 'Video generated · ', video_failed: 'Video generation failed: ', video_timeout: 'Video generation timed out, please refresh and retry later (job: ',
  model_loading: 'Loading models…', thinking_strength: 'Thinking strength', think_low: 'Low', think_standard: 'Standard', think_high: 'High', think_ultra: 'Ultra',
  free_note: 'Free accounts can use free models; Plus / Doubao Pro models require an upgrade.', model_locked: 'This model requires an upgrade', thinking_set: 'Thinking strength: ',
  model_auto: 'Auto', model_auto_desc: 'Auto-picks the fastest / strongest model: fast for simple questions, strong for complex ones', recommended: 'Recommended',
  free_tag: 'Free', plus_tag: 'Plus only', doubao_tag: 'Doubao Pro only', locked_tag: 'Locked', needs_upgrade: 'Requires upgrade',
  continue_account: 'Continue with this account', google_continue: 'Continue with Google', other_login: 'Log in another way',
  welcome_back: 'Welcome back', create_account: 'Create account', register_note: 'After registering you can start chatting; history is saved per account.', login_note: 'Log in to continue your chats',
  email_login: 'Email login', phone_login: 'Phone code login', email_ph: 'Email address', pw_ph_login: 'Password', pw_ph_register: 'Set password (at least 6 chars)', nickname_opt: 'Nickname (optional)',
  login_btn: 'Log in', register_btn: 'Register and log in', has_account: 'Already have an account? Log in', no_account: 'No account yet? Create one',
  phone_ph: 'Phone number (11 digits)', code_ph: '6-digit code', get_code: 'Get code', resend_in: 's to resend', use_email: 'Use email login instead',
  wechat_login: 'Log in with WeChat', qq_login: 'Log in with QQ', google_login: 'Log in with Google', back_home: '← Home',
  login_note2: 'Third-party login never touches your password. Codes are valid for 5 minutes; login lasts 30 days. WeChat / QQ / Google and phone-code login require the admin to configure credentials on the server; you’ll be told clearly if they aren’t set up.',
  invalid_account: 'Invalid account or password (at least 6 chars)', invalid_phone: 'Please enter an 11-digit phone number', code_sent: 'Code sent', first_user: 'You’re the first registered user — the site admin.',
  settings_search: 'Search settings', workspace_personal: 'Workspace · Personal', upgrade_plus: 'Upgrade to ChatGPT Plus', customize_chatgpt: 'Customize ChatGPT', customize_sub: 'Personality, memory, plugins, and more',
  logout: 'Log out', free_plan: 'Free', plus_plan: 'Plus', doubao_plan: 'Doubao Pro',
  appearance: 'Appearance', theme_system: 'System', theme_light: 'Light', theme_dark: 'Dark', accent: 'Accent color',
  accent_blue: 'Blue', accent_purple: 'Purple', accent_green: 'Green', accent_orange: 'Orange', accent_pink: 'Pink', accent_red: 'Red', accent_black: 'Black',
  nickname: 'Nickname', nickname_ph: 'Nickname', nickname_ph2: 'What should the AI call you?', save: 'Save', saved: 'Saved', nickname_saved: 'Nickname saved',
  app_language: 'App language', current_language: 'Current language', lang_zh: 'Simplified Chinese', lang_en: 'English', lang_ja: '日本語', lang_changed: 'Language changed',
  visual_answer: 'Visual answers', home_suggestions: 'Home suggestions', web_search: 'Web search', library_search: 'Library search', reference_photo: 'Reference photos',
  reference_photo_note: 'After uploading, you can pick it as a reference when generating images (via Pollinations img2img).', avatar: 'Avatar', plus_monthly_label: 'Plus ¥20/month', doubao_month_label: 'Doubao Pro · Monthly ¥500', doubao_year_label: 'Doubao Pro · Yearly ¥5088', admin_note: 'The admin panel is separate from regular accounts and needs the admin password set by the site admin (ADMIN_PASSWORD).', admin_pw_ph: 'Admin password', admin_enter: 'Enter', admin_approve: 'Approve', admin_reject: 'Reject', admin_reject_confirm: 'Are you sure you want to void this payment order? The user will not be activated.', admin_approved: 'Activated', admin_rejected: 'Voided', admin_until: 'Activated until', months_unit: ' months', status_label: 'Status', conn_setup_steps_detail: 'Create a free app on Google Cloud / Notion / Slack, get the Client ID / Secret, and ask the site admin to add them to the server environment variables to enable OAuth.', conn_search_web_ph: 'Search, e.g. Beijing weather', codex_prefix_gen: 'Write code that meets the following requirements, with a brief explanation:\n', codex_prefix_explain: 'Explain step by step what this code does and what the key logic is:\n', codex_prefix_fix: 'Find the bugs in this code and give the complete fixed code:\n', codex_prefix_optimize: 'Optimize this code (performance / readability) and explain what you changed:\n', codex_prefix_test: 'Write unit tests for this code:\n',
  account: 'Account', email: 'Email', not_bound: 'Not linked', age: 'Age', not_set: 'Not set', subscription: 'Subscription', until: 'until',
  login_records: 'Login history', no_records: 'No records yet', change_avatar: 'Change avatar', avatar_saved: 'Avatar updated', avatar_failed: 'Failed to change avatar: ',
  personality: 'Personality', about_you: 'What should ChatGPT know about you?', about_you_ph: 'e.g. your job, interests, preferred language… (sent to the AI with every chat)',
  response_style: 'How should ChatGPT respond?', response_style_ph: 'e.g. be concise, give examples, use tables…',
  memory: 'Memory', memory_note: 'Saved memories are shared with the AI in every chat (up to 50).', memory_add_ph: 'Add a memory, e.g. I have a cat named Mimi',
  add: 'Add', memory_added: 'Memory saved', memory_deleted: 'Memory deleted', memory_empty: 'No saved memories yet',
  plugins: 'Plugins', plugins_note: 'Toggles are saved to your account. The public version hasn’t connected external services yet, so plugin features aren’t available.',
  connections: 'Connections', not_connected: 'Not connected', not_enabled: 'Not enabled',
  plugin_search: 'Web search', plugin_files: 'File reading', plugin_images: 'Image editing', plugin_calendar: 'Calendar',
  conn_email: 'Email', conn_calendar: 'Calendar', conn_contacts: 'Contacts', conn_wallet: 'Wallet', conn_location: 'Location',
  this_month: 'This month', usage_reset_note: 'Usage resets monthly. Free: 100/month, Plus: 1000/month, Doubao Pro: 60000 credits.', history_chats: 'Chat history',
  voice_model: 'Voice model', voice_choice: 'Voice', voice_current: 'Current', voice_try: 'Preview', voice_lang: 'Spoken language', voice_lang_auto: 'Follow app language',
  read_aloud: 'Read replies aloud', read_aloud_note: 'When on, every AI reply gets a read-aloud button that reads it with the selected voice.',
  voice_input_note: 'The mic next to the input supports voice input (browser speech recognition, no setup needed; best in Chrome / Edge). Read-aloud uses your browser’s built-in voices, no setup needed.',
  no_voices: 'No read-aloud voices available in this browser', voice_changed: 'Voice changed',
  notify_chat: 'New message notifications', notify_usage: 'Usage alerts',
  notify_note: 'When on, you’ll get a browser notification when an AI reply arrives while the tab is in the background (notification permission required); you’ll be alerted once when usage reaches 80%. Saved to your account.',
  notify_denied: 'Browser notification permission was denied; please allow it in browser settings', usage_80: 'Monthly usage has reached 80%',
  current_session: 'Current session', login_keep: 'Login duration', days_30: '30 days', password: 'Password', change_password: 'Change password',
  passkeys: 'Passkeys', two_fa: 'Two-factor authentication', account_pin: 'Account PIN', not_supported: 'Not supported in the public version', logout_other: 'Log out other devices', logged_out_others: 'Other devices logged out',
  current_pw: 'Current password', new_pw: 'New password', confirm_pw: 'Confirm new password', new_pw_hint: 'New password must be at least 6 characters.',
  enter_current: 'Please enter your current password', pw_too_short: 'New password must be at least 6 characters', pw_mismatch: 'New passwords don’t match', pw_wrong: 'Current password is wrong, please retry', pw_changed: 'Password changed',
  storage_note: 'The public version stores chats and settings per account.', storage_quota: 'Free 512 MB · Plus 20 GB', chats: 'Chats',
  privacy_intro: 'Clear answers to privacy questions, full control', privacy_note: 'Public version data stays on the admin’s own server and is never uploaded to third parties. Chat history is stored per account.',
  learn_act: 'Learn and act', privacy_filter: 'Privacy filter', lock_mode: 'Lock mode', adv_security: 'Advanced account security', resources: 'Resources',
  privacy_policy: 'Privacy policy', privacy_request: 'Submit a privacy request', help_center: 'Help center',
  save_history: 'Save chat history', save_history_note: 'When off, new chats won’t be saved to history (like temporary chat), but usage still counts.',
  ref_history: 'Reference chat history', ref_history_note: 'When off, the AI won’t refer to earlier messages in the same chat.',
  improve_model: 'Improve the model with your chats', improve_model_note: 'The public version never trains on your chats; this toggle is just a saved preference.',
  delete_all: 'Delete all chats', delete_all_confirm: 'Delete all chats? This can’t be undone.', deleted_all: 'All chats deleted',
  export_data: 'Export data', exported: 'Data exported', delete_account: 'Delete account',
  delete_account_warn: 'Deleting your account permanently removes your chats, settings, memories and subscription records. This can’t be undone. Enter your current password to confirm.',
  delete_account_confirm: 'Are you sure you want to delete your account?', account_deleted: 'Account deleted', wrong_password: 'Wrong password',
  ad_personalization: 'Ad personalization', ad_note: 'The public version shows no ads; ad history and topics are empty.', delete_ad_data: 'Delete ad data', ad_data_deleted: 'Ad data deleted',
  service_status: 'Service status (as configured on the server)', chat_model: 'Chat models', image_gen: 'Image generation', video_gen: 'Video generation',
  configured: 'Configured', not_configured: 'Not configured', free_quota: 'Free quota', paid: 'Paid', sms_login: 'SMS code login', unknown: 'Unknown',
  login_settings_note: 'These require the admin to fill in API keys / app credentials in server environment variables (see .env.example); regular users can’t change them here.',
  safety_note: 'AI is a tool, not a person. When things are hard, talk to someone you trust or a professional. If you’ve been using it for a long time, get up, move, drink some water and rest.',
  safety_tip1: 'Don’t send sensitive info like ID numbers or bank passwords to the AI.', safety_tip2: 'AI answers can be wrong — verify important decisions from multiple sources.', safety_tip3: 'If you feel anxious or low, reach out to people around you or a professional promptly.',
  not_available: 'Not available in the public version.', get_plus_title: 'Get Plus', plus_sub: 'Fable 5.2 · GPT-5.5 · Opus 4.8 · Fusion, 1000 chats/month',
  upgrade_plus_btn: 'Upgrade to Plus · ¥20/month', see_doubao: 'See Doubao Pro', doubao_title: 'Doubao subscription', monthly: 'Monthly ¥500', yearly: 'Yearly ¥5088',
  save_failed: 'Failed to save: ', settings_open_failed: 'Failed to open settings: ', page_failed: 'Failed to load page: ', page_unopenable: 'This page can’t be opened',
  search_not_supported: 'Web search isn’t supported in the public version', voice_need_config: 'Voice mode needs the admin to configure a voice service',
  voice_unsupported: 'This browser doesn’t support voice input; please use Chrome / Edge', voice_listening: 'Listening… your words will be filled in when you finish', voice_failed: 'Voice recognition failed: ',
  upload_not_supported: 'Uploads aren’t supported in the public version (no backend endpoint)', plugin_not_open: 'Plugin management isn’t available in the public version',
  deep_on: 'Deep thinking on (Ultra)', deep_off: 'Deep thinking off', need_upgrade_sec: 'Over 5 seconds requires Doubao Pro',
  photo: 'Take photo', photo_file: 'Photo', file: 'File', plugin: 'Plugin', think: 'Deep thinking', think_on: '· On',
  enabled: 'Enabled', read_aloud_btn: 'Read aloud', stop_reading: 'Stop reading', confirm: 'OK', cancel: 'Cancel',
  nav_image: 'Image', nav_library: 'Library', nav_customize: 'Customize', nav_projects: 'Projects', nav_more: 'See more',
  na_library: 'No library in the public version', na_projects: 'Projects aren’t supported in the public version', na_remote: 'Remote isn’t supported in the public version', na_more: 'Scheduled tasks / plugins: not available in the public version',
  please_login: 'Please log in first', no_chats_yet: 'No chats yet', or_login: 'Or log in with', duration: 'Duration', seconds: 's',
  video_max: 'Max 30 seconds per video (Doubao Pro)', image_model: 'Image model', switched_prefix: ' · switched ', switched_suffix: ' channels',
  help_text: 'Having trouble? Contact the site admin. See the repo README for public version notes.', legal_text: 'KenanAI public version. Operated by the site admin.',
  expires: 'until',
  copy_btn: 'Copy', like_btn: 'Like', dislike_btn: 'Dislike', regen_btn: 'Regenerate', upgrade: 'Upgrade', back: 'Back',
  records: 'records', other: 'Other', monthly_times: 'Monthly chats', reasoning_models: 'Reasoning models', plus_note: 'After payment, the admin confirms and activates it in the admin panel.',
  price: 'Price', monthly_quota: 'Monthly quota', peak_priority: 'Peak priority',
  oauth_redirect: 'Redirecting to authorization…', unknown_error: 'Unknown error', toggle_label: 'Toggle',
  order_created: 'Payment order created, awaiting confirmation.', scan_pay: 'Please scan with WeChat to pay (payee is the site admin)', order_no: 'Order no.: ',
  paid_btn: 'I’ve paid', later_btn: 'Later', paid_noted: 'Noted — please wait for the admin to confirm and activate it',
  codex_title: 'Codex Code Assistant', codex_note: 'Write, explain, fix and test code by chatting. Answers stream live.', codex_prompt_ph: 'Describe the code you want…', codex_gen: 'Generate code', codex_explain: 'Explain code', codex_fix: 'Fix bug', codex_optimize: 'Optimize code', codex_test: 'Write tests', codex_result: 'Result', codex_run: 'Run', remote_title: 'Remote control', remote_note: 'Open the address below on another device and sign in to continue remotely.', remote_url: 'Site address', remote_copy: 'Copy address', remote_qr: 'Scan to open', remote_devices: 'Signed-in devices', remote_logout_all: 'Sign out other devices', connectors_note: 'Connectors bring external services into chat. Web search is built in; GitHub connects with a personal access token (PAT); other services need OAuth, which the admin must configure.', conn_websearch: 'Web search', conn_websearch_desc: 'Built in: DuckDuckGo + Wikipedia, no setup. Time-sensitive questions search the web automatically.', conn_test: 'Test', conn_test_ok: 'Search works', conn_test_fail: 'Search failed', conn_github: 'GitHub', conn_github_desc: 'Connect with a personal access token (PAT) to search public repos in chat.', conn_github_token_ph: 'Paste a GitHub PAT (classic, public_repo scope is enough)', conn_save: 'Save & connect', conn_connected: 'Connected', conn_disconnect: 'Disconnect', conn_github_free: 'Free: GitHub → Settings → Developer settings → Personal access tokens → Generate new token (classic, check public_repo). No card needed.', conn_oauth_note: 'Needs OAuth (available after the admin configures it):', conn_drive_desc: 'Google Drive file access', conn_notion_desc: 'Notion notes access', conn_slack_desc: 'Slack messaging', conn_setup_steps: 'Free setup steps', conn_search_repo_ph: 'Search public repos, e.g. facebook/react', conn_search: 'Search', conn_no_results: 'No repos found', wallet_plan: 'Current plan', wallet_usage: 'This month’s usage', wallet_orders: 'My payment orders', wallet_no_orders: 'No payment orders yet', wallet_order_status: 'Status', wallet_pending: 'Pending', wallet_approved: 'Activated', wallet_rejected: 'Rejected', wallet_upgrade: 'Upgrade to Plus / Doubao', cred_note: 'Add your own free keys: channels the server hasn’t configured will use yours, and models will show as configured. Keys are AES-encrypted and never shown in plain text.', cred_saved: 'Key saved', cred_deleted: 'Key deleted', cred_server: 'Configured by admin', cred_you: 'Configured by you', cred_not_configured: 'Not configured', cred_key_ph: 'Paste key', cred_save: 'Save', cred_delete: 'Delete', cred_github_note: 'A GitHub PAT is only used by the connector (repo search), not for chat.', cred_free_where: 'Where to get free keys:', cred_free_groq: 'Groq: free sign-up at console.groq.com', cred_free_cerebras: 'Cerebras: free sign-up at cloud.cerebras.ai', cred_free_gemini: 'Gemini: free key at aistudio.google.com', cred_free_zhipu: 'Zhipu: free sign-up at open.bigmodel.cn', cred_free_cohere: 'Cohere: trial key at dashboard.cohere.com (eval/dev only)', cred_free_agnes: 'Agnes: free key at agnes.ai (limited-time $0)', perm_note: 'Browser permission states. Tap “Request” to ask the browser; if denied, change it in the browser’s site permission settings.', perm_notifications: 'Notifications', perm_microphone: 'Microphone', perm_camera: 'Camera', perm_granted: 'Granted', perm_denied: 'Denied', perm_prompt: 'Not asked', perm_request: 'Request', perm_requested: 'Request sent — check the browser prompt', chan_note: 'Message channels: new-message alerts use browser notifications; usage alerts appear in-page. Email needs the admin to configure a mail service first.', chan_browser: 'Browser notifications', chan_inpage: 'In-page alerts', chan_email: 'Email notifications', chan_test_notify: 'Send a test notification', chan_test_sent: 'Test notification sent', chan_email_note: 'Email channel not configured yet (admin needs to set up a mail service).', dev_note: 'Recent sign-ins. If you see an unfamiliar device, tap “Sign out other devices” to revoke it now.', dev_current: 'This device', dev_unknown: 'Unknown device', applock_note: 'When on, you’ll need your PIN to open the site (or after being idle longer than the set time). The PIN belongs to this account; if forgotten, sign out and sign in again.', applock_enable: 'Enable app lock', applock_minutes: 'Lock after idle', applock_minutes_unit: 'min', applock_set_pin: 'Set PIN (4–8 digits)', applock_change_pin: 'Change PIN', applock_old_pin: 'Current PIN', applock_new_pin: 'New PIN', applock_lock_now: 'Lock now', applock_pin_saved: 'PIN set', applock_unlock: 'Enter PIN to unlock', applock_wrong_pin: 'Wrong PIN', applock_forgot: 'Forgot PIN? Sign out', ref_note: 'Share your referral code: when a friend signs up with it, you both get bonus quota — +50 chats/month per successful invite, up to +500.', ref_code: 'My referral code', ref_invited: 'Invited', ref_people: 'people', ref_bonus: 'Monthly bonus quota', ref_copy: 'Copy code', ref_share: 'Share text', ref_share_text: 'Try KenanAI — use my referral code when you sign up: ', ref_copied: 'Code copied', twofa_title: 'Two-factor auth (TOTP)', twofa_note: 'When on, sign-in also needs a 6-digit code from an authenticator app. Works with Google / Microsoft Authenticator.', twofa_setup: 'Get secret key', twofa_secret: 'Secret (enter manually)', twofa_scan: 'Scan with your authenticator app', twofa_code_ph: 'Enter the 6-digit code', twofa_enable: 'Enable 2FA', twofa_enabled: 'Enabled', twofa_disable: 'Disable 2FA', twofa_disabled: '2FA disabled', twofa_enabled_ok: '2FA enabled', twofa_wrong: 'Wrong code', pin_title: 'Account PIN', pin_note: 'PIN is used for app lock (4–8 digits).', pin_set: 'Set PIN', pin_change: 'Change PIN', pin_set_ok: 'PIN set', pin_not_set: 'Not set', passkey_note: 'Passkeys are not supported yet: WebAuthn needs domain verification configured by the admin, which this public build doesn’t have.', library: 'Library', library_note: 'Generated images and videos are saved here automatically.', library_empty: 'No images or videos yet', library_delete: 'Delete', library_deleted: 'Deleted', projects: 'Projects', project_new: 'New project', project_name_ph: 'Project name', project_created: 'Project created', project_deleted: 'Project deleted', project_all: 'All chats', project_none: 'Ungrouped', project_assign: 'Move to project', voice_chat: 'Voice conversation', voice_chat_note: 'When on: speak to the AI → it sends automatically → the AI’s reply is read aloud. Tap the mic to talk.', voice_chat_on: 'Voice conversation on', voice_listening: 'Listening…', applock_locked: 'App locked', applock_enter_pin: 'Enter your PIN to continue', ref_upload: 'Upload reference photo', ref_uploaded: 'Reference photo uploaded', ref_use: 'Generate with this photo', ref_delete: 'Delete', ref_none: 'No reference photos yet', ref_pick: 'Choose a reference photo', ref_none_use: 'No reference photo', twofa_login_title: 'Two-factor authentication', twofa_login_note: 'Enter the 6-digit code from your authenticator app', twofa_login_btn: 'Verify & sign in', more_menu: 'More', more_help: 'Help', more_legal: 'Legal', more_settings: 'Settings', more_library: 'Library', github_search_ph: 'Search public repos, e.g. facebook/react', reference_photo_note: 'After uploading, you can pick it as a reference when generating images (via Pollinations img2img).',
},
ja: {
  settings: '設定', general: '一般', usage: '使用量', notifications: '通知', voice: '音声', safety_health: '安全とウェルビーイング', security: 'セキュリティ', codex: 'Codex', remote: 'リモートコントロール', storage: 'ストレージ', privacy: 'プライバシーセンター', history: '履歴とデータ', ads: '広告設定', connectors: 'コネクタ', wallet: 'ウォレット', credentials: '認証情報ストレージ', permissions: '権限', channels: 'メッセージチャンネル', devices: 'デバイス', applock: 'アプリロック', referral: '紹介コードを使う', help: 'ヘルプとサポート', legal: '法務情報', login_settings: 'ログイン設定', admin: '管理画面',
  new_chat: '新しいチャット', search_chats: 'チャットを検索', temp_chat: '一時チャット', get_plus: 'Plusを取得', send_message_ph: 'ChatGPTにメッセージを送る', img_ph: '生成したい画像を説明…', video_ph: '生成したい動画を説明するか、+で画像をアップロード…',
  chip_image: '画像', chip_video: '動画', chip_search: '検索', chip_research: 'ディープリサーチ', deep_thinking: '深く考える',
  disclaimer: 'ChatGPTは間違えることがあります。大切な情報は確認してください。', thinking: '考え中…', deep_thinking_wait: '深く考えています…', generating_image: '画像を生成中…', generating_video: '動画を生成中…',
  send_failed: '送信に失敗しました。もう一度お試しください', temp_note: '一時チャット · メッセージは履歴に保存されず、月間使用量にもカウントされません。終了後は記録は残りません', entered_temp: '一時チャットを開始しました', exited_temp: '一時チャットを終了しました',
  copied: 'コピーしました', copy_code: 'コードをコピー', thinking_process: '思考プロセス', learn: '何か学ぶ', create_image: '画像を作成', write_edit: '書く・編集する',
  suggest_learn_text: '面白くて役に立つ知識を、例を交えて教えて', suggest_write_text: '書く・編集するのを手伝って：', no_regen: '再生成できる内容がありません',
  image_done: '画像を生成しました · ', video_done: '動画を生成しました · ', video_failed: '動画の生成に失敗しました：', video_timeout: '動画生成がタイムアウトしました。後で更新して再試行してください（タスク：',
  model_loading: 'モデル一覧を読み込み中…', thinking_strength: '思考の強さ', think_low: '低', think_standard: '標準', think_high: '高', think_ultra: 'ウルトラ',
  free_note: '無料アカウントは無料モデルを利用できます。Plus / 豆包高級モデルはアップグレードが必要です。', model_locked: 'このモデルはアップグレードが必要です', thinking_set: '思考の強さ：',
  model_auto: '自動', model_auto_desc: '最速・最強のモデルを自動選択：簡単な質問は速く、難しい質問は正確に', recommended: 'おすすめ',
  free_tag: '無料', plus_tag: 'Plus専用', doubao_tag: '豆包高級専用', locked_tag: 'ロック中', needs_upgrade: 'アップグレード後に利用可能',
  continue_account: 'このアカウントで続ける', google_continue: 'Googleアカウントで続ける', other_login: '別の方法でログイン',
  welcome_back: 'おかえりなさい', create_account: 'アカウントを作成', register_note: '登録後すぐにチャットできます。履歴はアカウントごとに保存されます。', login_note: 'ログインしてチャットを続ける',
  email_login: 'メールでログイン', phone_login: '電話番号認証でログイン', email_ph: 'メールアドレス', pw_ph_login: 'パスワード', pw_ph_register: 'パスワードを設定（6文字以上）', nickname_opt: 'ニックネーム（任意）',
  login_btn: 'ログイン', register_btn: '登録してログイン', has_account: 'アカウントをお持ちですか？ログイン', no_account: 'アカウントがまだありませんか？新規作成',
  phone_ph: '電話番号（11桁）', code_ph: '6桁の認証コード', get_code: '認証コードを取得', resend_in: '秒後に再送信', use_email: 'メールでログインに切り替え',
  wechat_login: 'WeChatでログイン', qq_login: 'QQでログイン', google_login: 'Googleでログイン', back_home: '← ホーム',
  login_note2: 'サードパーティ認証ではパスワードは扱いません。認証コードは5分間有効で、ログイン状態は30日間保持されます。WeChat / QQ / Googleログインと電話番号認証は、管理者がサーバーで認証情報を設定した後に利用できます。未設定の場合は明確に表示されます。',
  invalid_account: 'アカウントまたはパスワードが無効です（6文字以上）', invalid_phone: '11桁の電話番号を入力してください', code_sent: '認証コードを送信しました', first_user: 'あなたは最初の登録ユーザーです。管理者です。',
  settings_search: '設定を検索', workspace_personal: 'ワークスペース · 個人', upgrade_plus: 'ChatGPT Plusにアップグレード', customize_chatgpt: 'ChatGPTをカスタマイズ', customize_sub: '個性、記憶、プラグインなど',
  logout: 'ログアウト', free_plan: '無料版', plus_plan: 'Plus', doubao_plan: '豆包高級',
  appearance: '外観', theme_system: 'システム', theme_light: 'ライト', theme_dark: 'ダーク', accent: 'アクセントカラー',
  accent_blue: '青', accent_purple: '紫', accent_green: '緑', accent_orange: 'オレンジ', accent_pink: 'ピンク', accent_red: '赤', accent_black: '黒',
  nickname: 'ニックネーム', nickname_ph: 'ニックネーム', nickname_ph2: 'AIに何と呼ばれたいですか', save: '保存', saved: '保存しました', nickname_saved: 'ニックネームを保存しました',
  app_language: 'アプリの言語', current_language: '現在の言語', lang_zh: '簡体字中国語', lang_en: 'English', lang_ja: '日本語', lang_changed: '言語を変更しました',
  visual_answer: 'ビジュアル回答', home_suggestions: 'ホームのおすすめ', web_search: 'Web検索', library_search: 'ライブラリ検索', reference_photo: '参考写真',
  reference_photo_note: 'アップロード後、画像生成時に参考として選べます（Pollinations img2img）。', avatar: 'アバター', plus_monthly_label: 'Plus ¥20/月', doubao_month_label: '豆包プロ・月額 ¥500', doubao_year_label: '豆包プロ・年額 ¥5088', admin_note: '管理パネルは一般アカウントとは別で、サイト管理者が設定した管理者パスワード（ADMIN_PASSWORD）が必要です。', admin_pw_ph: '管理者パスワード', admin_enter: '入る', admin_approve: '承認する', admin_reject: '拒否する', admin_reject_confirm: 'この支払い注文を無効にしますか？無効にすると、このユーザーは有効化されません。', admin_approved: '有効化しました', admin_rejected: '無効化しました', admin_until: '有効期限', months_unit: 'か月', status_label: 'ステータス', conn_setup_steps_detail: 'Google Cloud / Notion / Slack の公式サイトで無料アプリを作成し、Client ID / Secret を取得して、サイト管理者にサーバーの環境変数へ設定してもらうと OAuth 接続が使えます。', conn_search_web_ph: '検索（例：北京の天気）', codex_prefix_gen: '以下の要件を満たすコードを書き、簡単な説明を付けてください：\n', codex_prefix_explain: '以下のコードが何をしているか、重要なロジックは何かを段落ごとに説明してください：\n', codex_prefix_fix: '以下のコードのバグを見つけ、修正後の完全なコードを提示してください：\n', codex_prefix_optimize: '以下のコードを最適化し（性能・可読性）、変更内容を説明してください：\n', codex_prefix_test: '以下のコードの単体テストを書いてください：\n',
  account: 'アカウント', email: 'メールアドレス', not_bound: '未連携', age: '年齢', not_set: '未設定', subscription: 'サブスクリプション', until: 'まで',
  login_records: 'ログイン履歴', no_records: '記録がありません', change_avatar: 'アバターを変更', avatar_saved: 'アバターを変更しました', avatar_failed: 'アバターの変更に失敗しました：',
  personality: '個性', about_you: 'AIに知ってほしいこと', about_you_ph: '例：職業、趣味、よく使う言語……（毎回のチャットでAIに伝えます）',
  response_style: 'AIの回答スタイル', response_style_ph: '例：簡潔に、例を多く、表で示す……',
  memory: '記憶', memory_note: '保存した記憶は毎回のチャットでAIに伝えられます（最大50件）。', memory_add_ph: '記憶を追加。例：猫を飼っていて名前はミミ',
  add: '追加', memory_added: '記憶を保存しました', memory_deleted: '記憶を削除しました', memory_empty: '保存した記憶はまだありません',
  plugins: 'プラグイン', plugins_note: 'スイッチはアカウント設定に保存されます。公開版では外部サービスに未接続のため、プラグイン機能はまだ利用できません。',
  connections: '接続', not_connected: '未接続', not_enabled: '有効になっていません',
  plugin_search: 'Web検索', plugin_files: 'ファイル読み取り', plugin_images: '画像編集', plugin_calendar: 'カレンダー',
  conn_email: 'メール', conn_calendar: 'カレンダー', conn_contacts: '連絡先', conn_wallet: 'ウォレット', conn_location: '位置',
  this_month: '今月', usage_reset_note: '使用量は毎月リセットされます。無料版は月100回、Plusは月1000回、豆包高級は60000クレジット。', history_chats: 'チャット履歴',
  voice_model: '音声モデル', voice_choice: '声', voice_current: '現在', voice_try: '試聴', voice_lang: '読み上げ言語', voice_lang_auto: 'アプリの言語に従う',
  read_aloud: '返信を読み上げる', read_aloud_note: 'オンにすると、AIの各返信に読み上げボタンが表示され、選択した声で読み上げます。',
  voice_input_note: '入力欄横のマイクは音声入力に対応しています（ブラウザ標準の音声認識、設定不要。Chrome / Edgeが最適）。読み上げはブラウザ内蔵の音声を使い、設定は不要です。',
  no_voices: 'このブラウザには読み上げ音声がありません', voice_changed: '声を変更しました',
  notify_chat: '新しいメッセージの通知', notify_usage: '使用量アラート',
  notify_note: 'オンにすると、タブがバックグラウンドのときにAIからの返信があるとブラウザ通知が表示されます（通知の許可が必要です）。使用量が80%に達したときに一度お知らせします。設定はアカウントに保存されます。',
  notify_denied: 'ブラウザの通知権限が拒否されました。ブラウザ設定で許可してください', usage_80: '今月の使用量が80%に達しました',
  current_session: '現在のセッション', login_keep: 'ログイン保持期間', days_30: '30日', password: 'パスワード', change_password: 'パスワードを変更',
  passkeys: 'パスキー', two_fa: '二段階認証', account_pin: 'アカウントPIN', not_supported: '公開版では未対応', logout_other: '他のデバイスからログアウト', logged_out_others: '他のデバイスからログアウトしました',
  current_pw: '現在のパスワード', new_pw: '新しいパスワード', confirm_pw: '新しいパスワード（確認）', new_pw_hint: '新しいパスワードは6文字以上です。',
  enter_current: '現在のパスワードを入力してください', pw_too_short: '新しいパスワードは6文字以上です', pw_mismatch: '新しいパスワードが一致しません', pw_wrong: '現在のパスワードが違います。もう一度お試しください', pw_changed: 'パスワードを変更しました',
  storage_note: '公開版ではチャットと設定をアカウントごとに保存しています。', storage_quota: '無料版 512MB · Plus 20GB', chats: 'チャット',
  privacy_intro: 'プライバシーの疑問に明確に答え、すべてを管理できます', privacy_note: '公開版のデータは管理者自身のサーバーに保存され、第三者にアップロードされることはありません。チャット履歴はアカウントごとに保存されます。',
  learn_act: '知って行動する', privacy_filter: 'プライバシーフィルター', lock_mode: 'ロックモード', adv_security: '高度なアカウントセキュリティ', resources: 'リソース',
  privacy_policy: 'プライバシーポリシー', privacy_request: 'プライバシー請求を提出', help_center: 'ヘルプセンター',
  save_history: 'チャット履歴を保存', save_history_note: 'オフにすると、新しいチャットは履歴に保存されません（一時チャットと同様）。使用量はカウントされます。',
  ref_history: 'チャット履歴を参照する', ref_history_note: 'オフにすると、AIは同じチャット内の以前のメッセージを参照しません。',
  improve_model: 'チャットでモデルを改善する', improve_model_note: '公開版ではチャットを学習に使うことはありません。このスイッチは設定として保存されるだけです。',
  delete_all: 'すべてのチャットを削除', delete_all_confirm: 'すべてのチャットを削除しますか？元に戻せません。', deleted_all: 'すべてのチャットを削除しました',
  export_data: 'データをエクスポート', exported: 'データをエクスポートしました', delete_account: 'アカウントを削除',
  delete_account_warn: 'アカウントを削除すると、チャット、設定、記憶、サブスクリプション記録が永久に消去され、元に戻せません。現在のパスワードを入力して確認してください。',
  delete_account_confirm: 'アカウントを削除してもよろしいですか？', account_deleted: 'アカウントを削除しました', wrong_password: 'パスワードが違います',
  ad_personalization: '広告のパーソナライズ', ad_note: '公開版では広告は表示されません。広告履歴とトピックは空です。', delete_ad_data: '広告データを削除', ad_data_deleted: '広告データを削除しました',
  service_status: 'サービス設定状況（サーバーの実際の設定）', chat_model: 'チャットモデル', image_gen: '画像生成', video_gen: '動画生成',
  configured: '設定済み', not_configured: '未設定', free_quota: '無料枠', paid: '有料', sms_login: 'SMS認証コード', unknown: '不明',
  login_settings_note: '上記の設定は、管理者がサーバー環境変数に対応するAPIキー/アプリ認証情報を入力する必要があります（.env.example参照）。一般ユーザーはここで変更できません。',
  safety_note: 'AIはツールであり、人ではありません。つらいときは信頼できる人に話すか、専門機関に連絡してください。長時間使い続けるときは、立ち上がって体を動かし、水を飲んで休みましょう。',
  safety_tip1: '身分証番号や銀行のパスワードなどの機密情報をAIに送らないでください。', safety_tip2: 'AIの回答は間違えることがあります。大切な決定は複数の情報源で確認してください。', safety_tip3: '不安や落ち込みを感じたら、周りの人や専門家に早めに相談してください。',
  not_available: '公開版ではこの機能は提供されていません。', get_plus_title: 'Plusを取得', plus_sub: 'Fable 5.2 · GPT-5.5 · Opus 4.8 · Fusion、月1000回',
  upgrade_plus_btn: 'Plusにアップグレード · ¥20/月', see_doubao: '豆包高級を見る', doubao_title: '豆包サブスクリプション', monthly: '月額 ¥500', yearly: '年額 ¥5088',
  save_failed: '保存に失敗しました：', settings_open_failed: '設定を開けませんでした：', page_failed: 'ページの読み込みに失敗しました：', page_unopenable: 'このページを開けません',
  search_not_supported: '公開版ではWeb検索に対応していません', voice_need_config: '音声モードは管理者による音声サービスの構成が必要です',
  voice_unsupported: 'このブラウザは音声入力に対応していません。Chrome / Edgeで開いてください', voice_listening: '聞いています…話し終えると入力欄に自動で入力されます', voice_failed: '音声認識に失敗しました：',
  upload_not_supported: '公開版ではアップロードに対応していません（バックエンドの接口がありません）', plugin_not_open: '公開版ではプラグイン管理は利用できません',
  deep_on: '深い思考をオンにしました（ウルトラ）', deep_off: '深い思考をオフにしました', need_upgrade_sec: '5秒を超えるには豆包高級が必要です',
  photo: '写真を撮る', photo_file: '写真', file: 'ファイル', plugin: 'プラグイン', think: '深く考える', think_on: '· オン',
  enabled: '有効', read_aloud_btn: '読み上げる', stop_reading: '読み上げを停止', confirm: 'OK', cancel: 'キャンセル',
  nav_image: '画像', nav_library: 'ライブラリ', nav_customize: 'カスタマイズ', nav_projects: 'プロジェクト', nav_more: 'もっと見る',
  na_library: '公開版にはライブラリがありません', na_projects: '公開版ではプロジェクトに対応していません', na_remote: '公開版ではリモートに対応していません', na_more: '定期タスク / プラグイン：公開版では提供されていません',
  please_login: 'まずログインしてください', no_chats_yet: 'チャットはまだありません', or_login: 'または以下でログイン', duration: '長さ', seconds: '秒',
  video_max: '1本の動画は最大30秒（豆包高級）', image_model: '画像モデル', switched_prefix: ' · ', switched_suffix: '回チャンネルを切り替え',
  help_text: 'お困りの場合は管理者にお問い合わせください。公開版の説明はリポジトリのREADMEをご覧ください。', legal_text: '柯南AI 公開版。管理者が運営しています。',
  expires: 'まで',
  copy_btn: 'コピー', like_btn: 'いいね', dislike_btn: 'よくない', regen_btn: '再生成', upgrade: 'アップグレード', back: '戻る',
  records: '件', other: 'その他', monthly_times: '月間回数', reasoning_models: '推論モデル', plus_note: 'お支払い後、管理者が管理画面で確認して有効化します。',
  price: '価格', monthly_quota: '月間クレジット', peak_priority: 'ピーク時優先',
  oauth_redirect: '認証ページに移動します…', unknown_error: '不明なエラー', toggle_label: '切り替え',
  order_created: '支払い注文を作成しました。確認待ちです。', scan_pay: 'WeChatでスキャンしてお支払いください（受取人はサイト管理者です）', order_no: '注文番号：',
  paid_btn: '支払い済み', later_btn: '後で', paid_noted: '記録しました。管理者の確認と有効化をお待ちください',
  codex_title: 'Codex コードアシスタント', codex_note: 'チャットでコードを書く・解説する・修正する・テストを書く。回答はストリーミング表示されます。', codex_prompt_ph: '作りたいコードを説明…', codex_gen: 'コード生成', codex_explain: 'コード解説', codex_fix: 'バグ修正', codex_optimize: '最適化', codex_test: 'テスト作成', codex_result: '結果', codex_run: '実行', remote_title: 'リモートコントロール', remote_note: '他のデバイスで下のアドレスを開いてログインすると、リモートで続けられます。', remote_url: 'サイトアドレス', remote_copy: 'アドレスをコピー', remote_qr: 'QRで開く', remote_devices: 'ログイン中のデバイス', remote_logout_all: '他のデバイスからログアウト', connectors_note: 'コネクターは外部サービスをチャットに接続します。ウェブ検索は内蔵済み、GitHub は個人アクセストークン（PAT）で接続できます。その他は OAuth 認可が必要で、管理者の設定が必要です。', conn_websearch: 'ウェブ検索', conn_websearch_desc: '内蔵：DuckDuckGo + Wikipedia、設定不要。時事の質問は自動で検索します。', conn_test: 'テスト', conn_test_ok: '検索は正常です', conn_test_fail: '検索に失敗しました', conn_github: 'GitHub', conn_github_desc: '個人アクセストークン（PAT）で接続し、チャットから公開リポジトリを検索できます。', conn_github_token_ph: 'GitHub PAT を貼り付け（classic、public_repo 権限で可）', conn_save: '保存して接続', conn_connected: '接続済み', conn_disconnect: '切断', conn_github_free: '無料：GitHub → Settings → Developer settings → Personal access tokens → Generate new token（classic、public_repo にチェック）。カード不要。', conn_oauth_note: 'OAuth 認可が必要です（管理者が設定後に利用可）：', conn_drive_desc: 'Google Drive のファイル読み書き', conn_notion_desc: 'Notion ノートの読み書き', conn_slack_desc: 'Slack メッセージ送受信', conn_setup_steps: '無料で開通する手順', conn_search_repo_ph: '公開リポジトリを検索（例：facebook/react）', conn_search: '検索', conn_no_results: 'リポジトリが見つかりませんでした', wallet_plan: '現在のプラン', wallet_usage: '今月の使用量', wallet_orders: '支払い注文', wallet_no_orders: '注文はまだありません', wallet_order_status: '状態', wallet_pending: '確認待ち', wallet_approved: '有効化済み', wallet_rejected: '無効', wallet_upgrade: 'Plus / 豆包高级へアップグレード', cred_note: '自分の無料キーを登録：サーバー未設定のチャンネルはあなたのキーを使い、モデルは設定済みと表示されます。キーは AES 暗号化され、平文で表示されません。', cred_saved: 'キーを保存しました', cred_deleted: 'キーを削除しました', cred_server: '管理者が設定済み', cred_you: 'あなたが設定済み', cred_not_configured: '未設定', cred_key_ph: 'キーを貼り付け', cred_save: '保存', cred_delete: '削除', cred_github_note: 'GitHub PAT はコネクター（リポジトリ検索）専用で、チャットには使いません。', cred_free_where: '無料キーの取得先：', cred_free_groq: 'Groq：console.groq.com で無料登録', cred_free_cerebras: 'Cerebras：cloud.cerebras.ai で無料登録', cred_free_gemini: 'Gemini：aistudio.google.com で無料キー', cred_free_zhipu: '智谱：open.bigmodel.cn で無料登録', cred_free_cohere: 'Cohere：dashboard.cohere.com のトライアルキー（評価/開発用）', cred_free_agnes: 'Agnes：agnes.ai の無料キー（期間限定 $0）', perm_note: 'ブラウザの権限状態。「リクエスト」でブラウザに許可を求められます。拒否した場合はブラウザのサイト権限設定で変更してください。', perm_notifications: '通知', perm_microphone: 'マイク', perm_camera: 'カメラ', perm_granted: '許可済み', perm_denied: '拒否', perm_prompt: '未確認', perm_request: 'リクエスト', perm_requested: 'リクエストしました。ブラウザの表示を確認してください', chan_note: 'メッセージチャンネル：新着通知はブラウザ通知、利用量アラートはページ内表示です。メールは管理者が送信サービスを設定後に利用できます。', chan_browser: 'ブラウザ通知', chan_inpage: 'ページ内アラート', chan_email: 'メール通知', chan_test_notify: 'テスト通知を送る', chan_test_sent: 'テスト通知を送信しました', chan_email_note: 'メールチャンネルは未設定です（管理者の送信サービス設定が必要です）。', dev_note: '最近のログイン記録。見覚えのないデバイスがあれば「他のデバイスからログアウト」で即座に無効化できます。', dev_current: 'このデバイス', dev_unknown: '不明なデバイス', applock_note: 'オンにすると、サイトを開くたび（または設定時間以上放置後）に PIN が必要になります。PIN はこのアカウント専用です。忘れた場合はログアウトして再ログインしてください。', applock_enable: 'アプリロックを有効化', applock_minutes: '放置後にロックするまでの時間', applock_minutes_unit: '分', applock_set_pin: 'PIN を設定（4〜8 桁の数字）', applock_change_pin: 'PIN を変更', applock_old_pin: '現在の PIN', applock_new_pin: '新しい PIN', applock_lock_now: '今すぐロック', applock_pin_saved: 'PIN を設定しました', applock_unlock: 'PIN を入力してロック解除', applock_wrong_pin: 'PIN が違います', applock_forgot: 'PIN を忘れた場合：ログアウト', ref_note: '紹介コードを友達に共有：登録時にコードを入力すると双方にボーナスが付きます。招待 1 人につき月 +50 回、上限 +500 回です。', ref_code: '紹介コード', ref_invited: '招待済み', ref_people: '人', ref_bonus: '月間ボーナス回数', ref_copy: 'コードをコピー', ref_share: '共有文案', ref_share_text: '柯南AI を使ってみて。登録時に紹介コードを入力してね：', ref_copied: 'コードをコピーしました', twofa_title: '二段階認証（TOTP）', twofa_note: 'オンにすると、ログイン時にパスワードに加えて認証アプリの 6 桁コードが必要になります。Google / Microsoft Authenticator に対応。', twofa_setup: 'キーを取得', twofa_secret: 'シークレット（手動入力）', twofa_scan: '認証アプリで QR を読み取る', twofa_code_ph: '6 桁のコードを入力', twofa_enable: '二段階認証を有効化', twofa_enabled: '有効', twofa_disable: '二段階認証を無効化', twofa_disabled: '二段階認証を無効化しました', twofa_enabled_ok: '二段階認証を有効化しました', twofa_wrong: 'コードが違います', pin_title: 'アカウント PIN', pin_note: 'PIN はアプリロック用です（4〜8 桁の数字）。', pin_set: 'PIN を設定', pin_change: 'PIN を変更', pin_set_ok: 'PIN を設定しました', pin_not_set: '未設定', passkey_note: 'パスキーは未対応です。WebAuthn は管理者によるドメイン設定が必要で、この公開版には未導入です。', library: 'ライブラリ', library_note: '生成した画像と動画は自動でここに保存されます。', library_empty: '画像や動画はまだありません', library_delete: '削除', library_deleted: '削除しました', projects: 'プロジェクト', project_new: '新規プロジェクト', project_name_ph: 'プロジェクト名', project_created: 'プロジェクトを作成しました', project_deleted: 'プロジェクトを削除しました', project_all: 'すべてのチャット', project_none: '未分類', project_assign: 'プロジェクトへ移動', voice_chat: '音声会話', voice_chat_note: 'オンにすると、話しかける → 自動送信 → AI の回答を自動で読み上げます。マイクをタップして話してください。', voice_chat_on: '音声会話をオンにしました', voice_listening: '聞いています…', applock_locked: 'アプリはロックされています', applock_enter_pin: 'PIN を入力して続ける', ref_upload: '参考写真をアップロード', ref_uploaded: '参考写真をアップロードしました', ref_use: 'この写真で生成', ref_delete: '削除', ref_none: '参考写真はまだありません', ref_pick: '参考写真を選択', ref_none_use: '参考写真を使わない', twofa_login_title: '二段階認証', twofa_login_note: '認証アプリの 6 桁コードを入力してください', twofa_login_btn: '確認してログイン', more_menu: 'その他', more_help: 'ヘルプ', more_legal: '法律情報', more_settings: '設定', more_library: 'ライブラリ', github_search_ph: '公開リポジトリを検索（例：facebook/react）', reference_photo_note: 'アップロード後、画像生成時に参考として選べます（Pollinations img2img）。',
},
};
// __I18N_END__
// 当前语言（settings.language，zh/en/ja；非法值回退 zh）
function curLang() { return ['zh', 'en', 'ja'].includes(settings.language) ? settings.language : 'zh'; }
// 日期按当前界面语言格式化（之前多处写死 'zh-CN'，切到日语后日期仍是中文格式）。
function localeStr(date, opts) { const loc = curLang() === 'zh' ? 'zh-CN' : curLang() === 'ja' ? 'ja-JP' : 'en-US'; return new Date(date).toLocaleString(loc, opts || { hour12: false }); }
function localeDate(date) { const loc = curLang() === 'zh' ? 'zh-CN' : curLang() === 'ja' ? 'ja-JP' : 'en-US'; return new Date(date).toLocaleDateString(loc); }
function t(k) { const l = curLang(); return (I18N[l] && I18N[l][k] !== undefined ? I18N[l][k] : I18N.zh[k] !== undefined ? I18N.zh[k] : k); }
// 应用语言：改 <html lang> + 静态文案 + 重画侧边栏/顶栏/输入区/设置页（不清空当前对话）。
// 在 init 首屏和每次保存语言后调用。
let currentSettingsPage = 'main';
function applyLanguage() {
  const l = curLang();
  document.documentElement.lang = l === 'zh' ? 'zh-CN' : l === 'ja' ? 'ja' : 'en';
  const setText = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
  const setPh = (id, txt) => { const el = document.getElementById(id); if (el) el.placeholder = txt; };
  setText('btnNewChat', t('new_chat'));
  setPh('sbSearchInput', t('search_chats'));
  setText('btnTemp', t('temp_chat'));
  setText('chipImage', t('chip_image'));
  setText('chipVideo', t('chip_video'));
  setText('chipSearch', t('chip_search'));
  setText('chipResearch', t('chip_research'));
  document.querySelectorAll('.disclaimer').forEach(el => el.textContent = t('disclaimer'));
  if (me) { renderSidebar(); renderTopbar(); renderModeUI(); setMode(mode); }
  if (tempMode) renderTempUI();
  const chatEl = $('#chat');
  if (chatEl && chatEl.querySelector('.empty-suggest')) renderEmpty(); // 只重画空态建议，不碰当前对话、不退临时聊天
  if ($('#settingsOverlay').style.display !== 'none') renderSettings(currentSettingsPage);
}
// 切换语言：保存到账号（服务端）+ 本地缓存，立即全界面生效
async function setLanguage(lang) {
  if (!['zh', 'en', 'ja'].includes(lang)) return;
  await saveSettings({ language: lang });
  applyLanguage();
  toast(t('lang_changed'));
}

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
  // 本地优先：先写缓存、再立即应用语言，哪怕接口失败或渲染中途抛错，
  // 刷新后语言也已是新值（之前 cacheLocal() 只在 POST 成功分支、applyLanguage() 在 try 外，
  // 任何一次失败都会导致“切换完刷新就还原”）。
  cacheLocal();
  if ('language' in patch) { try { applyLanguage(); } catch (e) { console.warn('applyLanguage failed', e); } }
  try { const d = await api('/api/me/settings', { method: 'POST', body: JSON.stringify(patch) }); settings = d.settings; applyTheme(); if ('language' in patch) applyLanguage(); cacheLocal(); }
  catch (e) { toast(t('save_failed') + e.message); }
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
    blocks.push(`<pre><div class="code-head"><span>${esc(lang || 'code')}</span><button data-copy-code="${blocks.length}">${t('copy_code')}</button></div><code>${code.replace(/^\n|\n$/g, '')}</code></pre>`);
    return `\u0000${blocks.length - 1}\u0000`;
  });
  s = s.replace(/`([^`\n]+)`/g, '<code>$1</code>');
  s = s.replace(/^### (.*)$/gm, '<h3>$1</h3>').replace(/^## (.*)$/gm, '<h2>$1</h2>').replace(/^# (.*)$/gm, '<h1>$1</h1>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  // 图片语法（聊天图片意图返回的 ![图片](url)）：必须在链接替换之前，否则链接正则会把图片吃掉。
  s = s.replace(/!\[([^\]]*)\]\((https?:[^)\s]+|data:image\/[^)\s]+)\)/g, '<img src="$2" alt="$1" style="max-width:100%;border-radius:8px">');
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
function showCopied() { toast(t('copied')); }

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
      ${last ? `<span class="w-av">${initial}</span><span><span class="w-t1">${t('continue_account')}</span><br><span class="w-t2">${esc(last)}</span></span>` : `<span style="flex:1;text-align:center">${t('continue_account')}</span>`}
    </button>
    <button class="w-btn light" onclick="oauthLogin('google')"><span style="font-weight:700"><span style="color:#4285F4">G</span><span style="color:#EA4335">o</span><span style="color:#FBBC05">o</span><span style="color:#4285F4">g</span><span style="color:#34A853">l</span><span style="color:#EA4335">e</span></span> ${t('google_continue')}</button>
    <button class="w-btn light" onclick="showLogin('')">${t('other_login')}</button>`;
}
async function oauthLogin(kind) {
  try { const d = await api('/api/auth/oauth?kind=' + kind); toast(t('oauth_redirect')); location.href = d.authorize_url; }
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
    <h2>${isReg ? t('create_account') : t('welcome_back')}</h2>
    <p class="sub">${isReg ? t('register_note') : t('login_note')}</p>
    <div class="seg">
      <button class="${loginTab === 'email' ? 'on' : ''}" onclick="setLoginTab('email')">${t('email_login')}</button>
      <button class="${loginTab === 'phone' ? 'on' : ''}" onclick="setLoginTab('phone')">${t('phone_login')}</button>
    </div>
    ${loginTab === 'email' ? `
      <input class="f-input" id="lgAcc" placeholder="${t('email_ph')}" value="${esc(prefill)}">
      <input class="f-input" id="lgPw" type="password" placeholder="${isReg ? t('pw_ph_register') : t('pw_ph_login')}">
      ${isReg ? `<input class="f-input" id="lgName" placeholder="${t('nickname_opt')}">` : ''}
      ${isReg ? `<input class="f-input" id="lgRef" placeholder="${t('ref_code')}（${t('ref_invited')}）">` : ''}
      <button class="btn-primary" onclick="doEmailAuth()">${isReg ? t('register_btn') : t('login_btn')}</button>
      <p style="margin:16px 0 0"><a class="link-green" href="javascript:void(0)" onclick="toggleLoginMode()">${isReg ? t('has_account') : t('no_account')}</a></p>` : `
      <input class="f-input" id="lgPhone" placeholder="${t('phone_ph')}" inputmode="tel">
      <div class="code-row"><input class="f-input" id="lgCode" placeholder="${t('code_ph')}" inputmode="numeric"><button class="code-btn" id="btnCode" onclick="sendPhoneCode()">${t('get_code')}</button></div>
      <button class="btn-primary" onclick="doPhoneLogin()">${t('login_btn')}</button>
      <p style="margin:16px 0 0"><a class="link-green" href="javascript:void(0)" onclick="setLoginTab('email')">${t('use_email')}</a></p>`}
    <div class="divider">${t('or_login')}</div>
    <button class="social-btn" onclick="oauthLogin('wechat')"><span class="s-ico" style="color:#07c160">${I.msg}</span>${t('wechat_login')}</button>
    <button class="social-btn" onclick="oauthLogin('qq')"><span class="s-ico" style="background:#12b7f5;color:#fff;border-radius:50%;font-size:12px;font-weight:700">QQ</span>${t('qq_login')}</button>
    <button class="social-btn" onclick="oauthLogin('google')"><span class="s-ico" style="font-weight:700"><span style="color:#4285F4">G</span><span style="color:#EA4335">o</span><span style="color:#FBBC05">o</span><span style="color:#4285F4">g</span><span style="color:#34A853">l</span><span style="color:#EA4335">e</span></span>${t('google_login')}</button>
    <p class="login-note">${t('login_note2')}</p>`;
  $('#btnBackHome').onclick = () => renderWelcome();
}
function setLoginTab(t) { loginTab = t; renderLoginBox($('#lgAcc')?.value || ''); }
function toggleLoginMode() { loginMode = loginMode === 'login' ? 'register' : 'login'; renderLoginBox($('#lgAcc')?.value || ''); }
async function doEmailAuth() {
  const account = $('#lgAcc').value.trim(), password = $('#lgPw').value;
  if (!account || password.length < 6) return toast(t('invalid_account'));
  try {
    const body = { account, password };
    if (loginMode === 'register' && $('#lgName').value.trim()) body.name = $('#lgName').value.trim();
    if (loginMode === 'register' && $('#lgRef')?.value.trim()) body.referralCode = $('#lgRef').value.trim();
    const d = await api(loginMode === 'register' ? '/api/auth/register' : '/api/auth/login', { method: 'POST', body: JSON.stringify(body) });
    // 双重验证已开启：不发正式 token，先输 6 位验证码
    if (d.need2fa) return show2faStep(d.tempToken);
    token = d.token; localStorage.setItem('kenan_token', token); localStorage.setItem('kenan_last_account', account);
    if (d.isAdmin) toast(t('first_user'));
    location.reload();
  } catch (e) { toast(e.message); }
}
// 登录第二步：双重验证（TOTP 6 位码）
function show2faStep(tempToken) {
  $('#loginBox').innerHTML = `
    <img class="avatar-md" src="/conan.jpg" alt="柯南AI">
    <h2>${t('twofa_login_title')}</h2>
    <p class="sub">${t('twofa_login_note')}</p>
    <input class="f-input" id="lg2fa" inputmode="numeric" maxlength="6" placeholder="${t('twofa_code_ph')}">
    <button class="btn-primary" onclick="doLogin2fa('${esc(tempToken)}')">${t('twofa_login_btn')}</button>
    <p style="margin:16px 0 0"><a class="link-green" href="javascript:void(0)" onclick="renderLoginBox('')">${t('back')}</a></p>`;
}
async function doLogin2fa(tempToken) {
  const code = $('#lg2fa').value.trim();
  if (!code) return;
  try {
    const d = await api('/api/auth/login-2fa', { method: 'POST', body: JSON.stringify({ tempToken, code }) });
    token = d.token; localStorage.setItem('kenan_token', token);
    location.reload();
  } catch (e) { toast(e.message || t('twofa_wrong')); }
}
let codeTimer = null;
async function sendPhoneCode() {
  const phone = $('#lgPhone').value.trim();
  if (!/^\d{11}$/.test(phone)) return toast(t('invalid_phone'));
  try { await api('/api/auth/phone-code', { method: 'POST', body: JSON.stringify({ phone }) }); toast(t('code_sent')); }
  catch (e) { toast(e.message); return; }
  const btn = $('#btnCode'); let n = 60; btn.disabled = true;
  clearInterval(codeTimer);
  codeTimer = setInterval(() => { n--; btn.textContent = n + t('resend_in'); if (n <= 0) { clearInterval(codeTimer); btn.disabled = false; btn.textContent = t('get_code'); } }, 1000);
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
  $('#btnVoice').onclick = () => toast(t('voice_need_config'));
  $('#chipImage').onclick = () => setMode(mode === 'image' ? 'chat' : 'image');
  $('#chipVideo').onclick = () => setMode(mode === 'video' ? 'chat' : 'video');
  $('#chipSearch').onclick = () => toast(t('search_not_supported'));
  $('#chipResearch').onclick = () => setDeepThink(!deepThink);
  $('#sendBtn').onclick = () => send();
  $('#settingsOverlay').addEventListener('click', e => { if (e.target === $('#settingsOverlay')) closeSettings(); });
  // 跟随系统主题：系统深浅色变化时，主题选“系统”的用户界面实时跟着变
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if ((settings.theme || 'system') === 'system') applyTheme(); });
  const input = $('#input');
  input.addEventListener('input', () => { autoGrow(); updateSendBtn(); });
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
  // 立即首屏：缓存的设置/模型先画出欢迎页或聊天空态（含问候与建议卡片），不等网络
  settings = loadCachedSettings();
  applyTheme();
  applyLanguage(); // 先用缓存的语言画首屏（默认简体中文）
  curModel = localStorage.getItem('kenan_model') || 'auto';
  deepThink = settings.thinking === 'ultra';
  if (token) { showView('chat'); renderSidebar(); renderTopbar(); renderModeUI(); newChat(); }
  else { renderWelcome(); }
  // 并行拉取模型列表和账号数据
  const [mRes, meRes] = await Promise.allSettled([
    fetch('/api/models', token ? { headers: { Authorization: 'Bearer ' + token } } : undefined).then(r => r.json()), // 带 token 才能让 BYOK（用户自己的 key）算进 configured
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
  if (d.userKeyProviders) me.userKeyProviders = d.userKeyProviders; me.totpEnabled = !!d.totpEnabled; me.pinSet = !!d.pinSet;
  cacheLocal();
  applyTheme();
  applyLanguage(); // 服务端语言（含换设备登录）覆盖缓存后重画界面
  // 思考强度默认改为轻量：只有用户明确选过超高才保留超高（服务端旧默认值是 ultra，这里做一次静默迁移）
  if (!localStorage.getItem('kenan_thinking_chosen') && settings.thinking === 'ultra') {
    settings.thinking = 'low';
    api('/api/me/settings', { method: 'POST', body: JSON.stringify({ thinking: 'low' }) })
      .then(r => { settings = r.settings; cacheLocal(); }).catch(() => {});
  }
  deepThink = settings.thinking === 'ultra';
  // 恢复上次选的模型（服务端设置优先，本地缓存兜底；被锁定或未配置的不恢复）。
  // 默认是“自动”（服务端按问题自动路由最快/最强模型）；明确选过某个模型才恢复它。
  const savedModel = settings.model || localStorage.getItem('kenan_model') || '';
  curModel = (!savedModel || savedModel === 'auto') ? 'auto' : pickInitialModelId(models, savedModel, curModel, modelLocked);
  if (curModel && curModel !== savedModel) {
    localStorage.setItem('kenan_model', curModel);
    api('/api/me/settings', { method: 'POST', body: JSON.stringify({ model: curModel }) })
      .then(d => { settings = d.settings; cacheLocal(); }).catch(() => {});
  }
  // 恢复上次选的图片模型（被锁定或未配置的不恢复；同理修正后写回）
  const savedImg = settings.imageModel || localStorage.getItem('kenan_image_model') || '';
  curImageModel = pickInitialImageModelId(imageModels, savedImg, curImageModel, imageLocked);
  if (curImageModel && curImageModel !== savedImg) {
    localStorage.setItem('kenan_image_model', curImageModel);
    api('/api/me/settings', { method: 'POST', body: JSON.stringify({ imageModel: curImageModel }) })
      .then(d => { settings = d.settings; cacheLocal(); }).catch(() => {});
  }
  enterChat();
  loadProjects(); // 项目列表供侧边栏过滤用
  // 应用锁：开启且已设 PIN 时，打开页面先锁住
  if (settings.appLock && me?.pinSet) showAppLock();
  resetIdleTimer();
}
function autoGrow() { const t = $('#input'); t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 200) + 'px'; }
// 语音输入（DSH Go 同款功能）：浏览器原生语音识别，无需站长配置、不走任何 key；
// 不支持的浏览器（Firefox / 旧版 Safari）隐藏麦克风按钮，点按无反应也不报错。
let recog = null, recogOn = false;
function toggleVoiceInput() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { toast(t('voice_unsupported')); return; }
  if (recogOn && recog) { try { recog.stop(); } catch {} return; }
  const input = $('#input');
  const base = input.value ? input.value.replace(/\s+$/, '') + ' ' : '';
  recog = new SR();
  // 语音识别语言：跟语音设置里的朗读语言（auto 则跟界面语言），不再写死中文
  const langMap = { zh: 'zh-CN', en: 'en-US', ja: 'ja-JP' };
  recog.lang = settings.voiceLang && settings.voiceLang !== 'auto' ? (langMap[settings.voiceLang] || 'zh-CN') : (langMap[curLang()] || 'zh-CN');
  recog.interimResults = true;
  recog.continuous = false;
  recogOn = true;
  $('#btnMic').classList.add('rec');
  toast(t('voice_listening'));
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
  const stop = () => {
    recogOn = false; $('#btnMic').classList.remove('rec');
    // 实时语音对话：说完自动发送（不用再点发送键）
    if (settings.voiceChat && finalText.trim()) { input.value = finalText.trim(); send(); }
  };
  recog.onend = stop;
  recog.onerror = e => { stop(); if (e.error !== 'aborted' && e.error !== 'no-speech') toast(t('voice_failed') + e.error); };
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
    ['image', t('nav_image'), () => setMode('image')],
    ['books', t('nav_library'), () => openLibrary()],
    ['sliders', t('nav_customize'), () => openSettings('customize')],
    ['folder', t('nav_projects'), () => openProjects()],
    ['globe', 'Remote', () => openSettings('remote')],
    ['grid', t('nav_more'), () => openMoreMenu()],
  ];
  $('#sbNav').innerHTML = items.map(([k, label]) => `<button data-nav="${k}">${I[k]}<span>${label}</span></button>`).join('');
  $('#sbNav').querySelectorAll('button').forEach(b => b.onclick = () => { items.find(x => x[0] === b.dataset.nav)[2](); toggleSidebar(false); });
  const initial = (me?.name || me?.account || '?').trim()[0]?.toUpperCase() || '?';
  $('#btnAvatar').innerHTML = me?.avatar ? `<img src="${esc(me.avatar)}">` : initial;
}
function renderTopbar() {
  ensureCurModelValid(); // 顶栏每次重画都校验：当前模型未配置就自动切到已配置的
  const m = models.find(x => x.id === curModel);
  $('#modelBtnLabel').textContent = curModel === 'auto' ? t('model_auto') : (m ? shortModelLabel(m) : 'ChatGPT');
  const pill = $('#plusPill');
  if (me?.plan === 'plus') { pill.className = 'plus-pill purple'; pill.innerHTML = `${I.spark} Plus`; }
  else if (me?.plan === 'doubao') {
    pill.className = 'plus-pill';
    const until = me?.plan_until ? new Date(me.plan_until) : null;
    const loc = curLang() === 'zh' ? 'zh-CN' : curLang() === 'ja' ? 'ja-JP' : 'en-US';
    pill.innerHTML = `${I.spark} ${t('doubao_plan')}${until ? ' · ' + t('expires') + ' ' + until.toLocaleDateString(loc) : ''}`;
  } else { pill.className = 'plus-pill'; pill.innerHTML = `${I.spark} ${t('get_plus')}`; }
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
// __PICK_INITIAL_MODEL_START__
// 纯函数：按 /api/models 的 configured 挑页面加载时的初始模型（可单元测试，见 kenan-verify/test.js）。
// 规则：存过的选择（服务端设置/本地缓存）只有“未锁定且已配置”才恢复；否则切到第一个
// 已配置的免费模型，聊天优先 Pollinations；一个都没配就返回列表第一项（发消息时服务端兜底）。
// locked(m) 由调用方传入（按当前套餐判断 tier 锁定）。configured 缺失时按已配置处理（兼容旧数据）。
function pickInitialModelId(models, savedId, curId, locked) {
  const usable = id => { const m = (models || []).find(x => x.id === id); return (m && !locked(m) && m.configured !== false) ? m : null; };
  const picked = usable(savedId) || usable(curId)
    || (models || []).find(m => m.id === 'pollinations-openai' && !locked(m) && m.configured !== false)
    || (models || []).find(m => m.tier === 'free' && !locked(m) && m.configured !== false);
  return picked?.id || (models && models[0] ? models[0].id : '');
}
function pickInitialImageModelId(imageModels, savedId, curId, locked) {
  const usable = id => { const m = (imageModels || []).find(x => x.id === id); return (m && !locked(m) && m.configured !== false) ? m : null; };
  const picked = usable(savedId) || usable(curId)
    || (imageModels || []).find(m => m.tier === 'free' && !locked(m) && m.configured !== false);
  return picked?.id || (imageModels && imageModels[0] ? imageModels[0].id : 'flux');
}
// __PICK_INITIAL_MODEL_END__
// 页面加载后 / 顶栏每次重画时校验当前模型：已存选择若未配置或被锁定，自动切到
// 第一个已配置的免费模型（优先 Pollinations）并写回本地 + 服务端。
// 根因（2026-12-01 16:22 线上实测）：测试账号在 15:26 验证里选过 Cohere，
// settings.model / kenan_model 都存了它；pickInitialModelId 虽然会拒绝未配置的已存选择，
// 但恢复路径之后没有任何二次校验，顶栏也不校验，于是默认仍是未配置的 Cohere，
// 发消息全靠服务端兜底（Pollinations 代答）才回。
function ensureCurModelValid() {
  if (!models.length || !me || curModel === 'auto') return;
  const m = models.find(x => x.id === curModel);
  if (m && !modelLocked(m) && m.configured !== false) return;
  const next = pickInitialModelId(models, '', '', modelLocked);
  if (!next || next === curModel) return;
  curModel = next;
  localStorage.setItem('kenan_model', next);
  saveSettings({ model: next });
}
function renderImageModels() {
  const row = $('#imgModelRow');
  if (!imageModels.length) { row.innerHTML = ''; return; }
  row.innerHTML = `<span>${t('image_model')}</span>` + imageModels.map(m => {
    const locked = imageLocked(m);
    return `<button class="dur-pill ${curImageModel === m.id ? 'on' : ''}" data-img="${m.id}">${esc(m.label.replace(/（.*）/g, ''))}${locked ? ' 🔒' : ''}</button>`;
  }).join('') + `<span>${imageModels.find(m => m.id === curImageModel)?.note || ''}</span>` + `<span style="margin-left:8px">${t('ref_pick')}：</span><select id="refPhotoSel" style="border:1px solid var(--border);border-radius:8px;padding:4px 6px;background:var(--bg);color:var(--fg)"><option value="">${t('ref_none_use')}</option></select>`;
  renderRefPhotoOptions();
  const sel = document.getElementById('refPhotoSel');
  if (sel) sel.onchange = () => { curRefPhoto = sel.value || null; };
  row.querySelectorAll('[data-img]').forEach(b => b.onclick = () => {
    const m = imageModels.find(x => x.id === b.dataset.img);
    if (imageLocked(m)) { toast(t('model_locked')); openSettings(m.tier === 'doubao' ? 'doubao' : 'plus'); return; }
    curImageModel = m.id; renderImageModels();
    localStorage.setItem('kenan_image_model', m.id);
    saveSettings({ imageModel: m.id });
  });
}
function openModelMenu() {
  if (!models.length) return toast(t('model_loading'));
  const tierName = { free: t('free_tag'), plus: t('plus_tag'), doubao: t('doubao_tag') };
  let html = `<button class="m-item" data-model="auto">
      <span style="flex:1"><span class="m-name">${t('model_auto')} <span class="badge">${t('recommended')}</span></span>
        <span class="m-desc">${esc(t('model_auto_desc'))}</span></span>
      ${curModel === 'auto' ? `<span class="m-check">✓</span>` : ''}</button>`;
  for (const m of models) {
    const locked = modelLocked(m);
    html += `<button class="m-item" data-model="${m.id}">
      <span style="flex:1"><span class="m-name">${esc(shortModelLabel(m))}
        ${m.tier !== 'free' ? `<span class="badge ${m.tier === 'doubao' ? 'purple' : ''}">${tierName[m.tier]}</span>` : ''}
        ${locked ? `<span class="badge lock">${t('locked_tag')}</span>` : ''}
        ${m.configured === false ? `<span class="badge lock">${t('not_configured')}</span>` : ''}</span>
        <span class="m-desc">${esc(m.label)}${locked ? ' · ' + t('needs_upgrade') : ''}</span></span>
      ${m.id === curModel ? `<span class="m-check">✓</span>` : ''}</button>`;
  }
  const th = settings.thinking || 'low';
  html += `<div class="menu-sec">${t('thinking_strength')}</div><div class="think-row">${['low', 'standard', 'high', 'ultra'].map(tk =>
    `<button class="think-pill ${th === tk ? 'on' : ''}" data-think="${tk}">${t('think_' + tk)}</button>`).join('')}</div>`;
  html += `<div class="menu-sec">${t('free_note')}</div>`;
  openMenu(html, $('#modelBtn'), 'model-menu');
  $('#popMenu').querySelectorAll('[data-model]').forEach(b => b.onclick = () => {
    closeMenu();
    if (b.dataset.model === 'auto') {
      curModel = 'auto'; renderTopbar();
      localStorage.setItem('kenan_model', 'auto');
      saveSettings({ model: 'auto' });
      return;
    }
    const m = models.find(x => x.id === b.dataset.model);
    if (!m) return;
    if (modelLocked(m)) { toast(t('model_locked')); openSettings(m.tier === 'doubao' ? 'doubao' : 'plus'); return; }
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
    toast(t('thinking_set') + t('think_' + b.dataset.think));
  });
}
async function renderHistory() {
  try { const d = await api('/api/conversations'); convs = d.conversations || []; } catch { convs = []; }
  const q = ($('#sbSearchInput').value || '').trim();
  let list = q ? convs.filter(c => c.title.includes(q)) : convs;
  if (curProject) list = list.filter(c => c.project_id === curProject); // 项目过滤
  const projBar = projects.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;padding:0 12px 6px"><button class="opt-pill ${!curProject ? 'on' : ''}" onclick="setCurProject(null)">${t('project_all')}</button>${projects.map(p => `<button class="opt-pill ${curProject === p.id ? 'on' : ''}" onclick="setCurProject('${p.id}')">${esc(p.name)}</button>`).join('')}</div>` : '';
  $('#history').innerHTML = projBar + (list.length
    ? list.map(c => `<button class="hist-item ${c.id === convId ? 'active' : ''}" data-id="${c.id}" title="${esc(c.title)}">${esc(c.title)}</button>`).join('')
    : '<div class="sb-empty">' + t('no_chats_yet') + '</div>');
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
  if (!me) return toast(t('please_login'));
  if (tempMode) exitTempChat();
  else enterTempChat();
}
function enterTempChat() {
  tempMode = true; tempHistory = [];
  convId = null; convTitle = ''; lastUserMsg = '';
  $('#chat').innerHTML = '';
  renderEmpty();
  $('#chat').insertAdjacentHTML('afterbegin', `<div class="temp-note">${t('temp_note')}</div>`);
  renderTempUI();
  toggleSidebar(false);
  toast(t('entered_temp'));
}
function exitTempChat() {
  if (!tempMode) return;
  tempMode = false; tempHistory = [];
  renderTempUI();
  newChat();
}
function renderTempUI() {
  $('#btnTemp').classList.toggle('on', tempMode);
  $('#convTitle').textContent = tempMode ? t('temp_chat') : convTitle;
}
function renderEmpty() {
  const sug = settings.homeSuggestions !== false;
  $('#chat').innerHTML = sug ? `<div class="empty-suggest">
    <button class="sug-row" onclick="suggestLearn()">${I.cap}<span>${t('learn')}</span></button>
    <button class="sug-row" onclick="suggestImage()">${I.image}<span>${t('create_image')}</span></button>
    <button class="sug-row" onclick="suggestWrite()">${I.pen}<span>${t('write_edit')}</span></button>
  </div>` : '';
}
function suggestLearn() { $('#input').value = t('suggest_learn_text'); updateSendBtn(); send(); }
function suggestImage() { setMode('image'); $('#input').focus(); }
function suggestWrite() { $('#input').value = t('suggest_write_text'); autoGrow(); updateSendBtn(); $('#input').focus(); }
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
      <button class="think-head" onclick="this.parentElement.classList.toggle('closed')"><span style="display:flex">${I.bulb}</span>${t('thinking_process')}<span class="chev">${I.chevD}</span></button>
      <div class="think-body">${esc(m.thinking)}</div></div>` : '';
  return `<div class="msg-row"><div class="msg-ai" data-ai-body>${think}<div data-md>${md(m.content)}</div></div>
    <div class="msg-actions">
      <button data-act="copy" title="${t('copy_btn')}">${I.copy}</button>
      <button data-act="like" title="${t('like_btn')}">${I.up}</button>
      <button data-act="dislike" title="${t('dislike_btn')}">${I.down}</button>
      <button data-act="regen" title="${t('regen_btn')}">${I.regen}</button>
      ${settings.readAloud ? `<button data-act="read" title="${t('read_aloud_btn')}">${I.wave}</button>` : ''}
    </div></div>`;
}
function bindMsgButtons() {
  document.querySelectorAll('#chat [data-copy-code]').forEach(b => b.onclick = async () => {
    const pre = b.closest('pre'); const code = pre?.querySelector('code')?.textContent || '';
    await copyText(code); b.textContent = t('copied'); setTimeout(() => b.textContent = t('copy_code'), 1500);
  });
  document.querySelectorAll('#chat .msg-actions').forEach(row => {
    const aiBody = row.parentElement.querySelector('[data-ai-body]');
    const text = aiBody?.innerText || '';
    row.querySelector('[data-act="copy"]').onclick = async e => { await copyText(text); e.currentTarget.innerHTML = I.check; setTimeout(() => e.currentTarget.innerHTML = I.copy, 1500); };
    row.querySelector('[data-act="like"]').onclick = e => { const b = e.currentTarget; b.classList.toggle('on'); row.querySelector('[data-act="dislike"]').classList.remove('on'); };
    row.querySelector('[data-act="dislike"]').onclick = e => { const b = e.currentTarget; b.classList.toggle('on'); row.querySelector('[data-act="like"]').classList.remove('on'); };
    row.querySelector('[data-act="regen"]').onclick = () => regenerate();
    const readBtn = row.querySelector('[data-act="read"]');
    if (readBtn) readBtn.onclick = () => speakText(text);
  });
}
async function copyText(txt) {
  try { await navigator.clipboard.writeText(txt); toast(t('copied')); }
  catch { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); toast(t('copied')); }
}
// 朗读回答（语音设置里选的声音 + 朗读语言；浏览器自带语音合成，无需配置）
function speakText(text) {
  if (!('speechSynthesis' in window)) return toast(t('no_voices'));
  const synth = window.speechSynthesis;
  if (synth.speaking) { synth.cancel(); return; }
  const clean = String(text || '').replace(/[#*`>\[\]()]/g, ' ').slice(0, 2000);
  if (!clean.trim()) return;
  const u = new SpeechSynthesisUtterance(clean);
  const langMap = { zh: 'zh-CN', en: 'en-US', ja: 'ja-JP' };
  const wantLang = settings.voiceLang && settings.voiceLang !== 'auto' ? langMap[settings.voiceLang] : langMap[curLang()];
  u.lang = wantLang || 'zh-CN';
  const voices = synth.getVoices();
  const picked = voices.find(v => v.name === settings.voice) || voices.find(v => (v.lang || '').startsWith((u.lang || '').slice(0, 2)));
  if (picked) u.voice = picked;
  synth.speak(u);
}
async function regenerate() {
  if (!lastUserMsg) return toast(t('no_regen'));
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
  inp.placeholder = m === 'image' ? t('img_ph') : m === 'video' ? t('video_ph') : t('send_message_ph');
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
  toast(on ? t('deep_on') : t('deep_off'));
}
function renderVideoDur() {
  const durs = [5, 10, 15, 20, 30];
  $('#videoDur').innerHTML = `<span>${t('duration')}</span>` + durs.map(d =>
    `<button class="dur-pill ${videoDur === d ? 'on' : ''}" data-dur="${d}">${d} ${t('seconds')}</button>`).join('') +
    `<span>${t('video_max')}</span>` +
    (me?.plan !== 'doubao' ? `<a href="javascript:void(0)" onclick="openSettings('doubao')">${t('upgrade')}</a>` : '');
  $('#videoDur').querySelectorAll('[data-dur]').forEach(b => b.onclick = () => {
    const d = +b.dataset.dur;
    if (d !== 5 && me?.plan !== 'doubao') { toast(t('need_upgrade_sec')); openSettings('doubao'); return; }
    videoDur = d; renderVideoDur();
  });
}
function renderModeUI() {
  $('#chipImage').classList.toggle('on', mode === 'image');
  $('#chipVideo').classList.toggle('on', mode === 'video');
  $('#chipResearch').classList.toggle('on', deepThink);
  const chips = [];
  if (mode === 'image') chips.push([t('chip_image'), () => setMode('chat')]);
  if (mode === 'video') chips.push([t('chip_video'), () => setMode('chat')]);
  if (deepThink) chips.push([t('deep_thinking'), () => setDeepThink(false)]);
  $('#modeChips').innerHTML = chips.map(([label], i) => `<span class="mode-chip">${label}<button data-chip-x="${i}">✕</button></span>`).join('');
  $('#modeChips').querySelectorAll('[data-chip-x]').forEach(b => b.onclick = () => chips[+b.dataset.chipX][1]());
}
function openPlusMenu() {
  const html = `
    <button data-pm="photo">${'<span class="pm-ico">' + I.camera + '</span>'}<span>${t('photo')}</span></button>
    <button data-pm="image">${'<span class="pm-ico">' + I.image + '</span>'}<span>${t('photo_file')}</span></button>
    <button data-pm="file">${'<span class="pm-ico">' + I.file + '</span>'}<span>${t('file')}</span></button>
    <button data-pm="plugin">${'<span class="pm-ico">' + I.puzzle + '</span>'}<span>${t('plugin')}</span></button>
    <button data-pm="think">${'<span class="pm-ico">' + I.bulb + '</span>'}<span>${t('think')}<span class="pm-sub"> ${deepThink ? t('think_on') : ''}</span></span></button>`;
  openMenu(html, $('#btnPlus'), 'plus-menu');
  $('#popMenu').querySelectorAll('[data-pm]').forEach(b => b.onclick = () => {
    closeMenu();
    const k = b.dataset.pm;
    if (k === 'think') { setDeepThink(!deepThink); return; }
    if (k === 'plugin') return toast(t('plugin_not_open'));
    toast(t('upload_not_supported'));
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
// 流式聊天：POST /api/chat/stream，读 SSE 逐字回调；出错/未完成时抛错，调用方整段兜底
async function streamChat(payload, onDelta) {
  const r = await fetch('/api/chat/stream', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(payload) });
  if (!r.ok) { const j = await r.json().catch(() => ({})); const e = new Error(j.message || j.error || ('请求失败 ' + r.status)); e.status = r.status; e.body = j; throw e; }
  const reader = r.body.getReader();
  const dec = new TextDecoder();
  let buf = '', done = null, sawError = null;
  for (;;) {
    const { value, done: rd } = await reader.read();
    if (rd) break;
    buf += dec.decode(value, { stream: true });
    let idx;
    while ((idx = buf.indexOf('\n\n')) >= 0) {
      const raw = buf.slice(0, idx); buf = buf.slice(idx + 2);
      for (const line of raw.split('\n')) {
        if (!line.startsWith('data:')) continue;
        let ev; try { ev = JSON.parse(line.slice(5).trim()); } catch { continue; }
        if (ev.type === 'delta') onDelta(ev);
        else if (ev.type === 'done') done = ev;
        else if (ev.type === 'error') sawError = ev;
      }
    }
  }
  if (done) return done;
  throw new Error((sawError && sawError.message) || t('send_failed'));
}
// 聊天主入口：先走流式逐字显示；流中断/失败时整段 /api/chat 兜底一次，不直接报错。
// 返回最终数据（done 事件或整段接口的 JSON），含 text / thinking / model / conversationId /
// fallbackNote / routeNote / fast。
// 聊天图片意图：服务端返回 imageUrl 时把气泡换成图片（与“图片”按钮的展示一致）。
function renderImageDone(row, d) {
  const cap = d.text || '';
  row.outerHTML = `<div class="msg-row"><div class="msg-ai"><div class="media-result"><img src="${esc(d.imageUrl)}" alt="${t('chip_image')}"></div>${cap ? `<div class="media-cap">${esc(cap)}</div>` : ''}</div></div>`;
  if (d.fallbackNote) toast(d.fallbackNote, 4000);
  scrollBottom();
}
async function chatWithStream(payload, row) {
  let full = '', thinking = '', dirty = false, timer = null;
  const notePrefix = d => (d.fallbackNote ? '（' + d.fallbackNote + '）\n\n' : '') + (d.routeNote ? '（' + d.routeNote + '）\n\n' : '');
  const flush = () => {
    if (!dirty || !row.isConnected) return;
    dirty = false;
    row.innerHTML = aiRowHtml(md(full), thinking);
    bindMsgButtons();
    scrollBottom();
  };
  try {
    const done = await streamChat(payload, ev => {
      if (ev.replace) full = ev.text || '';
      else full += ev.text || '';
      dirty = true;
      if (!timer) timer = setInterval(flush, 80);
    });
    if (timer) { clearInterval(timer); timer = null; }
    // 图片意图：流式 done 带 imageUrl，直接渲染成图片，不走文字气泡。
    if (done.imageUrl) { renderImageDone(row, done); return done; }
    full = done.text || full; thinking = done.thinking || '';
    row.innerHTML = aiRowHtml(md(notePrefix(done) + full), thinking);
    bindMsgButtons();
    scrollBottom();
    return done;
  } catch (e) {
    if (timer) { clearInterval(timer); timer = null; }
    // 流式失败 → 整段接口兜底一次（服务端整段链自己还会换渠道重试）
    const d = await api('/api/chat', { method: 'POST', body: JSON.stringify(payload) });
    if (d.imageUrl) { renderImageDone(row, d); return d; }
    await typewriter(row, { role: 'assistant', content: notePrefix(d) + d.text, thinking: d.thinking });
    return d;
  }
}
async function sendMessage(text, isRegen) {
  lastUserMsg = text;
  const chat = $('#chat');
  if (!isRegen) {
    if (!convId && chat.querySelector('.empty-suggest')) chat.innerHTML = '';
    chat.insertAdjacentHTML('beforeend', `<div class="msg-row msg-user"><div class="bubble">${esc(text)}</div></div>`);
  }
  const waitId = 'wait-' + Date.now();
  const waitText = mode === 'image' ? t('generating_image') : mode === 'video' ? t('generating_video') : (deepThink ? t('deep_thinking_wait') : t('thinking'));
  chat.insertAdjacentHTML('beforeend', `<div class="msg-row" id="${waitId}"><div class="wait-line"><span class="dots"><i></i><i></i><i></i></span>${waitText}</div></div>`);
  scrollBottom();
  $('#sendBtn').disabled = true;
  try {
    if (mode === 'image') {
      const d = await api('/api/image', { method: 'POST', body: JSON.stringify({ prompt: text, model: curImageModel, referencePhotoId: curRefPhoto || undefined }) });
      if (d.imageUrl) {
        replaceWaitMedia(waitId, `<img src="${d.imageUrl}" alt="${t('chip_image')}">`, t('image_done') + (imageModels.find(m => m.id === (d.model || curImageModel))?.label || ''));
        if (d.fallbackNote) toast(d.fallbackNote, 4000); // 换过渠道时告诉用户实际用的哪个
      }
      else replaceWait(waitId, d.text || d.note || t('image_done'));
    } else if (mode === 'video') {
      let d;
      try {
        d = await api('/api/video', { method: 'POST', body: JSON.stringify({ prompt: text, seconds: videoDur }) });
      } catch (e) {
        // 202：视频还在生成，轮询任务直到完成
        if (e.status === 202 && e.body?.jobId) d = await pollVideoJob(e.body.jobId);
        else throw e;
      }
      if (d.videoUrl) replaceWaitMedia(waitId, `<video src="${d.videoUrl}" controls autoplay loop muted playsinline></video>`, t('video_done') + videoChannelLabel(d.channel) + (d.attempts ? t('switched_prefix') + d.attempts + t('switched_suffix') : ''));
      else replaceWait(waitId, d.text || d.note || t('video_done'));
    } else if (tempMode) {
      // 临时聊天：不建会话、不写库、不计用量；多轮上下文只放内存，随请求发给服务端
      if (!isRegen) tempHistory.push({ role: 'user', content: text });
      else tempHistory.pop(); // 重新生成：去掉上一条 AI 回复
      const hist = tempHistory.slice(0, -1);
      const row = document.getElementById(waitId);
      const d = await chatWithStream({ message: text, model: curModel, temp: true, history: hist }, row);
      tempHistory.push({ role: 'assistant', content: d.text });
      maybeNotifyReply(d.text);
      if (settings.voiceChat) speakText(d.text); // 实时语音对话：回答完自动朗读
      // 不设 convId、不刷历史：临时聊天不在左侧出现
    } else {
      const row = document.getElementById(waitId);
      const d = await chatWithStream({ message: text, model: curModel, conversationId: convId }, row);
      convId = d.conversationId;
      if (!convTitle && convId) { convTitle = text.slice(0, 20); $('#convTitle').textContent = convTitle; }
      maybeNotifyReply(d.text);
      if (settings.voiceChat) speakText(d.text); // 实时语音对话：回答完自动朗读
      refreshMe().then(() => maybeNotifyUsage()); // 刷新用量后看是否到 80% 提醒线
      renderHistory();
    }
  } catch (e) {
    const w = document.getElementById(waitId);
    if (w) w.innerHTML = `<div class="msg-ai"><p>${t('send_failed')}：${esc(e.message)}</p></div>`;
    $('#sendError').textContent = t('send_failed'); $('#sendError').style.display = '';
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
    if (d.status === 'failed') throw new Error(t('video_failed') + (d.attempts || []).map(a => `${a.channel}（${a.error}）`).join('；'));
  }
  throw new Error(t('video_timeout') + jobId + '）');
}
function videoChannelLabel(id) {
  return (videoChannels.find(c => c.id === id)?.label || id || '').replace(/（.*）/g, '');
}
// AI 回答行的 HTML（typewriter 整段动画与流式逐字共用同一份结构）
function aiRowHtml(inner, thinking) {
  const think = thinking ? `<div class="think-card" data-think-card>
      <button class="think-head" onclick="this.parentElement.classList.toggle('closed')"><span style="display:flex">${I.bulb}</span>${t('thinking_process')}<span class="chev">${I.chevD}</span></button>
      <div class="think-body">${esc(thinking)}</div></div>` : '';
  return `<div class="msg-ai" data-ai-body>${think}<div data-md>${inner}</div></div>
    <div class="msg-actions">
      <button data-act="copy" title="${t('copy_btn')}">${I.copy}</button>
      <button data-act="like" title="${t('like_btn')}">${I.up}</button>
      <button data-act="dislike" title="${t('dislike_btn')}">${I.down}</button>
      <button data-act="regen" title="${t('regen_btn')}">${I.regen}</button>
      ${settings.readAloud ? `<button data-act="read" title="${t('read_aloud_btn')}">${I.wave}</button>` : ''}
    </div>`;
}
async function typewriter(row, m) {
  row.innerHTML = aiRowHtml('', m.thinking);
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
// 设置项：key 对应 I18N 词典（切换语言后列表自动变语言）
const SET_ITEMS = [
  ['general', 'sliders'], ['usage', 'chart'], ['notifications', 'bell'],
  ['voice', 'mic'], ['safety', 'shield'], ['security', 'lock'],
  ['codex', 'code'], ['remote', 'globe'], ['storage', 'db'],
  ['privacy', 'eye'], ['history', 'clock'], ['ads', 'msg'],
  ['connectors', 'puzzle'], ['wallet', 'wallet'], ['credentials', 'key'],
  ['permissions', 'check'], ['channels', 'msg'], ['devices', 'phone'],
  ['applock', 'lock'], ['referral', 'gift'], ['help', 'help'],
  ['legal', 'info'], ['login-settings', 'key'], ['admin', 'shield'],
];
const SET_LABEL_KEY = { general: 'general', usage: 'usage', notifications: 'notifications', voice: 'voice', safety: 'safety_health', security: 'security', codex: 'codex', remote: 'remote', storage: 'storage', privacy: 'privacy', history: 'history', ads: 'ads', connectors: 'connectors', wallet: 'wallet', credentials: 'credentials', permissions: 'permissions', channels: 'channels', devices: 'devices', applock: 'applock', referral: 'referral', help: 'help', legal: 'legal', 'login-settings': 'login_settings', admin: 'admin' };
function openSettings(page) {
  settingsStack = [];
  $('#settingsOverlay').style.display = '';
  try { renderSettings(page || 'main'); }
  catch (e) { console.error(e); $('#settingsOverlay').style.display = 'none'; toast(t('settings_open_failed') + e.message); }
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
  currentSettingsPage = page || 'main';
  try {
    // 语言切换会重画当前页：不重复入栈，否则 settingsBack 要多按一次才回到上一页。
    if (page !== 'main' && settingsStack[settingsStack.length - 1] !== page) settingsStack.push(page);
    if (page === 'main') return renderSettingsMain(el);
  const pages = {
    account: renderAccount, customize: renderCustomize, general: renderGeneral, usage: renderUsage,
    voice: renderVoice, notifications: renderNotifications, security: renderSecurity, storage: renderStorage,
    privacy: renderPrivacy, ads: renderAds, history: renderHistoryPage, 'login-settings': renderLoginSettings,
    plus: renderPlus, doubao: renderDoubao, admin: renderAdmin, 'change-password': renderChangePassword,
    safety: renderSafety,
    codex: renderCodex,
    remote: renderRemote,
    connectors: renderConnectors,
    wallet: renderWallet,
    credentials: renderCredentials,
    permissions: renderPermissions,
    channels: renderChannels,
    devices: renderDevices,
    applock: renderApplock,
    referral: renderReferral,
    help: () => genericPage(el, t('help'), t('help_text')),
    legal: () => genericPage(el, t('legal'), t('legal_text')),
  };
  // 注意：子页渲染函数必须拿到 el（之前这里漏传，导致 el 为 undefined、全部子页抛错：直接进子页是白屏，从列表进是点不动）。
  (pages[page] || (() => genericPage(el, page, t('not_available'))))(el);
  } catch (e) {
    console.error(e);
    if (page !== 'main') settingsStack.pop();
    el.innerHTML = setTop(t('settings')) + `<div class="set-card"><div class="kv"><div class="k">${t('page_unopenable')}</div><div class="v">${esc(e.message || t('unknown_error'))}</div><button class="btn-wide" onclick="settingsBack()">${t('back')}</button></div></div>`;
    toast(t('page_failed') + (e.message || t('unknown_error')));
  }
}
function genericPage(el, title, text) {
  el.innerHTML = setTop(title) + `<div class="set-card"><div class="kv"><div class="v">${esc(text)}</div></div></div>`;
}
function toggleHtml(key, on, cls = 'toggle') {
  return `<button class="${cls} ${on ? 'on' : ''}" data-toggle="${key}" aria-label="${t('toggle_label')}"></button>`;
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
  const planLabel = me?.plan === 'plus' ? 'Plus' : me?.plan === 'doubao' ? t('doubao_plan') : t('free_plan');
  el.innerHTML = setTop(t('settings')) + `
    <div class="set-card">
      <button class="set-row" onclick="renderSettings('account')">
        <span class="tb-avatar" style="width:40px;height:40px">${(me?.name || me?.account || '?')[0].toUpperCase()}</span>
        <span><span style="display:block">${esc(me?.name || me?.account || '')}</span><span style="display:block;font-size:13px;color:var(--dim)">${esc(me?.account || '')}</span></span>
        <span class="r-val">${t('workspace_personal')}</span><span class="r-arrow">${I.chevR}</span>
      </button>
      <button class="set-row" onclick="renderSettings('plus')">
        <span style="color:var(--purple)">✦</span><span class="upgrade-link">${t('upgrade_plus')}</span><span class="r-val">${planLabel}</span><span class="r-arrow">${I.chevR}</span>
      </button>
    </div>
    <div class="set-card">
      <button class="set-row" onclick="renderSettings('customize')"><span><span style="display:block">${t('customize_chatgpt')}</span><span style="display:block;font-size:13px;color:var(--dim)">${t('customize_sub')}</span></span><span class="r-arrow" style="margin-left:auto">${I.chevR}</span></button>
    </div>
    <div class="set-list" id="setList">
      ${SET_ITEMS.map(([k, ico]) => `<button class="set-row" data-item="${k}" onclick="renderSettings('${k}')"><span class="r-ico">${I[ico] || I.sliders}</span><span>${t(SET_LABEL_KEY[k] || k)}</span><span class="r-arrow" style="margin-left:auto">${I.chevR}</span></button>`).join('')}
    </div>
    <button class="btn-logout" onclick="logout()">${t('logout')}</button>
    <div class="set-account-line">${esc(me?.account || '')}</div>
    <div class="set-search">${I.search}<input id="setSearchInput" placeholder="${t('settings_search')}" oninput="filterSettings(this.value)"></div>`;
}
function filterSettings(q) {
  document.querySelectorAll('#setList [data-item]').forEach(b => {
    b.style.display = b.textContent.includes(q) ? '' : 'none';
  });
}
function renderAccount(el) {
  const loc = curLang() === 'zh' ? 'zh-CN' : curLang() === 'ja' ? 'ja-JP' : 'en-US';
  el.innerHTML = setTop(t('account')) + `
    <div class="acct-hero"><span class="av-wrap">
      ${me?.avatar ? `<img src="${esc(me.avatar)}">` : `<img src="/conan.jpg" alt="${t('avatar')}">`}
      <button class="av-edit" onclick="avatarUpload()" title="${t('change_avatar')}">${I.pen}</button></span></div>
    <input type="file" id="avatarFile" accept="image/*" style="display:none">
    <div class="set-card">
      <div class="set-row"><span>${t('email')}</span><span class="r-val">${esc(me?.email || t('not_bound'))}</span></div>
      <div class="set-row"><span>${t('age')}</span><span class="r-val">${esc(me?.age_group || t('not_set'))}</span></div>
      <div class="set-row"><span>${t('subscription')}</span><span class="r-val">${me?.plan === 'plus' ? 'Plus' : me?.plan === 'doubao' ? t('doubao_plan') : t('free_plan')}${me?.plan_until ? ' · ' + t('until') + ' ' + new Date(me.plan_until).toLocaleDateString(loc) : ''}</span></div>
      <button class="set-row" onclick="renderSettings('plus')"><span style="color:var(--purple)">✦ ${t('upgrade_plus')}</span><span class="r-arrow" style="margin-left:auto">${I.chevR}</span></button>
    </div>
    <div class="set-label">${t('nickname')}</div>
    <div class="set-card"><div class="kv"><input class="f-input" id="nickInput" style="margin:0" value="${esc(settings.nickname || '')}" placeholder="${t('nickname_ph')}"><button class="btn-wide" onclick="saveNickname()">${t('save')} ${t('nickname')}</button></div></div>
    <div class="set-label">${t('login_records')}</div>
    <div class="set-card">${logins.length ? logins.map(l => `<div class="set-row"><span>${esc(l.method)}</span><span class="r-val">${esc(new Date(l.created_at).toLocaleString(loc))}</span></div>`).join('') : '<div class="kv"><div class="v">' + t('no_records') + '</div></div>'}</div>`;
}
async function saveNickname() { await saveSettings({ nickname: $('#nickInput').value.trim() }); toast(t('nickname_saved')); renderSidebar(); }
function renderChangePassword(el) {
  el.innerHTML = setTop(t('change_password')) + `
    <div class="set-card"><div class="kv">
      <div class="f-field"><label class="f-label" for="oldPw">${t('current_pw')}</label>
        <input class="f-input" id="oldPw" type="password" autocomplete="current-password">
        <div class="f-err" id="errOld"></div></div>
      <div class="f-field"><label class="f-label" for="newPw">${t('new_pw')}</label>
        <input class="f-input" id="newPw" type="password" autocomplete="new-password">
        <div class="f-hint">${t('new_pw_hint')}</div>
        <div class="f-err" id="errNew"></div></div>
      <div class="f-field"><label class="f-label" for="newPw2">${t('confirm_pw')}</label>
        <input class="f-input" id="newPw2" type="password" autocomplete="new-password">
        <div class="f-err" id="errNew2"></div></div>
      <button class="btn-wide blue" id="btnSavePw" onclick="doChangePassword()">${t('save')}</button>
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
  if (!oldPassword) { setPwError('oldPw', t('enter_current')); bad = true; }
  if (newPassword.length < 6) { setPwError('newPw', t('pw_too_short')); bad = true; }
  if (newPassword && newPassword !== confirmPw) { setPwError('newPw2', t('pw_mismatch')); bad = true; }
  if (bad) return;
  const btn = $('#btnSavePw'); btn.disabled = true;
  try {
    // 服务端改密码后会吊销其他设备的 token 并返回当前会话的新 token，换上它保持登录
    const d = await api('/api/auth/change-password', { method: 'POST', body: JSON.stringify({ oldPassword, newPassword }) });
    if (d.token) { token = d.token; localStorage.setItem('kenan_token', token); }
    toast(t('pw_changed'));
    renderSettings('security');
  } catch (e) {
    if (/原密码错误/.test(e.message)) setPwError('oldPw', t('pw_wrong'));
    else toast(e.message);
  } finally { btn.disabled = false; }
}
// 换头像：选图后在浏览器里缩放到 128px 再传给服务端（POST /api/me/avatar），换设备登录也显示
async function avatarUpload() {
  const input = document.getElementById('avatarFile');
  if (!input) return;
  input.onchange = async () => {
    const file = input.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          const c = document.createElement('canvas');
          const s = Math.min(img.width, img.height), sx = (img.width - s) / 2, sy = (img.height - s) / 2;
          c.width = 128; c.height = 128;
          c.getContext('2d').drawImage(img, sx, sy, s, s, 0, 0, 128, 128);
          resolve(c.toDataURL('image/jpeg', 0.85));
        };
        img.onerror = () => reject(new Error('bad image'));
        const r = new FileReader();
        r.onload = () => { img.src = String(r.result); };
        r.onerror = () => reject(new Error('read failed'));
        r.readAsDataURL(file);
      });
      const d = await api('/api/me/avatar', { method: 'POST', body: JSON.stringify({ avatar: dataUrl }) });
      me.avatar = d.avatar;
      toast(t('avatar_saved'));
      renderAccount($('#settingsInner'));
      renderSidebar();
    } catch (e) { toast(t('avatar_failed') + e.message); }
    input.value = '';
  };
  input.click();
}
function renderCustomize(el) {
  el.innerHTML = setTop(t('customize_chatgpt')) + `
    <div class="set-label">${t('personality')}</div>
    <div class="set-card"><div class="kv">
      <div class="k">${t('nickname')}</div>
      <input class="f-input" id="nickInput2" style="margin:8px 0 0" value="${esc(settings.nickname || '')}" placeholder="${t('nickname_ph2')}">
      <div class="k" style="margin-top:12px">${t('about_you')}</div>
      <textarea class="f-input" id="customInstr" rows="3" style="margin:8px 0 0;resize:vertical" placeholder="${t('about_you_ph')}">${esc(settings.customInstructions || '')}</textarea>
      <div class="k" style="margin-top:12px">${t('response_style')}</div>
      <textarea class="f-input" id="respStyle" rows="3" style="margin:8px 0 0;resize:vertical" placeholder="${t('response_style_ph')}">${esc(settings.responseStyle || '')}</textarea>
      <button class="btn-wide" onclick="saveCustomize()">${t('save')}</button>
    </div></div>
    <div class="set-label">${t('memory')}</div>
    <div class="set-card"><div class="kv"><div class="v">${t('memory_note')}</div>
      <div id="memList"></div>
      <div style="display:flex;gap:8px;margin-top:8px"><input class="f-input" id="memInput" style="margin:0;flex:1" placeholder="${t('memory_add_ph')}"><button class="btn-wide" style="width:auto;margin:0;padding:0 16px" onclick="addMemory()">${t('add')}</button></div>
    </div></div>
    <div class="set-label">${t('plugins')}</div>
    <div class="set-card" id="pluginList"><div class="kv"><div class="v">${t('plugins_note')}</div></div></div>
    <div class="set-label">${t('connections')}</div>
    <div class="set-card">
      <div class="set-row"><span>${t('conn_email')}</span><span class="r-val">${t('not_connected')}</span></div>
      <div class="set-row"><span>${t('conn_calendar')}</span><span class="r-val">${t('not_connected')}</span></div>
      <div class="set-row"><span>${t('conn_contacts')}</span><span class="r-val">${t('not_connected')}</span></div>
      <div class="set-row"><span>${t('conn_wallet')}</span><span class="r-val">${t('not_connected')}</span></div>
      <div class="set-row"><span>${t('conn_location')}</span><span class="r-val">${t('not_enabled')}</span></div>
    </div>`;
  loadMemories();
  loadPlugins();
}
async function saveCustomize() {
  await saveSettings({
    nickname: document.querySelector('#nickInput2').value.trim(),
    customInstructions: document.querySelector('#customInstr').value.trim(),
    responseStyle: document.querySelector('#respStyle').value.trim(),
  });
  toast(t('saved'));
}
async function loadMemories() {
  const box = document.getElementById('memList');
  if (!box) return;
  try {
    const d = await api('/api/me/memories');
    const list = d.memories || [];
    box.innerHTML = list.length ? list.map(m => `<div class="set-row"><span style="flex:1">${esc(m.text)}</span><button class="opt-pill danger" onclick="deleteMemory('${m.id}')">✕</button></div>`).join('') : `<div class="v">${t('memory_empty')}</div>`;
  } catch (e) { box.innerHTML = `<div class="v">${esc(e.message)}</div>`; }
}
async function addMemory() {
  const inp = document.getElementById('memInput');
  const text = inp.value.trim();
  if (!text) return;
  try { await api('/api/me/memories', { method: 'POST', body: JSON.stringify({ text }) }); inp.value = ''; toast(t('memory_added')); loadMemories(); }
  catch (e) { toast(e.message); }
}
async function deleteMemory(id) {
  try { await api('/api/me/memories/' + id, { method: 'DELETE' }); toast(t('memory_deleted')); loadMemories(); }
  catch (e) { toast(e.message); }
}
const PLUGIN_LABELS = { 'web-search': 'plugin_search', 'file-reader': 'plugin_files', 'image-edit': 'plugin_images', 'calendar': 'plugin_calendar' };
async function loadPlugins() {
  const box = document.getElementById('pluginList');
  if (!box) return;
  try {
    const d = await api('/api/me/plugins');
    const list = d.plugins || [];
    box.innerHTML = list.map(p => `<div class="set-row"><span>${t(PLUGIN_LABELS[p.key] || p.key)}</span>${toggleHtml('plugin:' + p.key, !!p.enabled)}</div>`).join('')
      + `<div class="kv"><div class="v">${t('plugins_note')}</div></div>`;
    box.querySelectorAll('[data-toggle]').forEach(b => b.onclick = async () => {
      const key = b.dataset.toggle.slice('plugin:'.length);
      const on = !b.classList.contains('on');
      b.classList.toggle('on', on);
      try { await api('/api/me/plugins', { method: 'POST', body: JSON.stringify({ key, enabled: on }) }); }
      catch (e) { b.classList.toggle('on', !on); toast(e.message); }
    });
  } catch (e) { box.innerHTML = `<div class="kv"><div class="v">${esc(e.message)}</div></div>`; }
}
function renderGeneral(el) {
  const th = settings.theme || 'system';
  const lang = curLang();
  el.innerHTML = setTop(t('general')) + `
    <div class="set-label">${t('appearance')}</div>
    <div class="set-card"><div class="kv"><div style="display:flex;gap:8px">${['system', 'light', 'dark'].map(tk => `<button class="opt-pill ${th === tk ? 'on' : ''}" data-theme-opt="${tk}">${t('theme_' + tk)}</button>`).join('')}</div></div></div>
    <div class="set-label">${t('accent')}</div>
    <div class="set-card"><div class="kv"><div style="display:flex;gap:10px">${Object.entries(ACCENTS).map(([k, v]) => `<button class="color-dot ${settings.accent === k ? 'on' : ''}" data-accent="${k}" style="background:${v}" title="${t('accent_' + k)}"></button>`).join('')}</div></div></div>
    <div class="set-label">${t('nickname')}</div>
    <div class="set-card"><div class="kv"><input class="f-input" id="nickInput3" style="margin:0" value="${esc(settings.nickname || '')}" placeholder="${t('nickname_ph')}"><button class="btn-wide" onclick="saveSettings({nickname:document.querySelector('#nickInput3').value.trim()});toast(t('saved'))">${t('save')}</button></div></div>
    <div class="set-label">${t('app_language')}</div>
    <div class="set-card"><div class="kv"><div style="display:flex;gap:8px">${[['zh', t('lang_zh')], ['en', t('lang_en')], ['ja', t('lang_ja')]].map(([code, label]) => `<button class="opt-pill ${lang === code ? 'on' : ''}" data-lang-opt="${code}">${label}</button>`).join('')}</div><div class="v" style="margin-top:8px">${t('current_language')}：${{ zh: t('lang_zh'), en: t('lang_en'), ja: t('lang_ja') }[lang]}</div></div></div>
    <div class="set-label">${t('reference_photo')}</div>
    <div class="set-card"><div class="kv"><div class="v">${t('reference_photo_note')}</div>
      <div id="refPhotoList" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"></div>
      <div style="display:flex;gap:8px;margin-top:8px"><button class="btn-wide" style="margin:0" onclick="document.getElementById('refPhotoFile').click()">${t('ref_upload')}</button></div>
      <input type="file" id="refPhotoFile" accept="image/*" style="display:none">
    </div></div>
    <div class="set-card">
      <div class="set-row"><span>${t('visual_answer')}</span>${toggleHtml('visualAnswer', settings.visualAnswer !== false)}</div>
      <div class="set-row"><span>${t('home_suggestions')}</span>${toggleHtml('homeSuggestions', settings.homeSuggestions !== false)}</div>
      <div class="set-row"><span>${t('web_search')}</span>${toggleHtml('webSearch', settings.webSearch !== false)}</div>
      <div class="set-row"><span>${t('library_search')}</span>${toggleHtml('librarySearch', settings.librarySearch !== false)}</div>
    </div>`;
  el.querySelectorAll('[data-theme-opt]').forEach(b => b.onclick = () => saveSettings({ theme: b.dataset.themeOpt }).then(() => renderGeneral(el)));
  el.querySelectorAll('[data-lang-opt]').forEach(b => b.onclick = () => setLanguage(b.dataset.langOpt));
  el.querySelectorAll('[data-accent]').forEach(b => b.onclick = () => saveSettings({ accent: b.dataset.accent }).then(() => renderGeneral(el)));
  bindToggles(el, (k, on) => saveSettings({ [k]: on }));
  const file = document.getElementById('refPhotoFile');
  if (file) file.onchange = () => uploadRefPhoto(file, () => renderGeneral(el));
  loadRefPhotos();
}
// 参考照片：上传（浏览器内压到 1024px、转 JPEG 后传 data URI）、列表、删除。
async function loadRefPhotos() {
  const box = document.getElementById('refPhotoList');
  if (!box) return;
  try {
    const r = await api('/api/me/reference-photos');
    refPhotos = r.photos || [];
    box.innerHTML = refPhotos.length ? refPhotos.map(p => `<span style="position:relative;display:inline-block"><img src="${esc(p.url)}" style="width:72px;height:72px;object-fit:cover;border-radius:8px"><button onclick="deleteRefPhoto('${p.id}')" style="position:absolute;top:2px;right:2px;background:#0008;color:#fff;border:0;border-radius:50%;width:20px;height:20px;cursor:pointer">×</button></span>`).join('') : `<span class="v">${t('ref_none')}</span>`;
  } catch { box.innerHTML = ''; }
}
async function uploadRefPhoto(fileInput, done) {
  const f = fileInput.files?.[0];
  if (!f) return;
  try {
    const img = new Image();
    img.src = URL.createObjectURL(f);
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; });
    const scale = Math.min(1, 1024 / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const data = c.toDataURL('image/jpeg', 0.85);
    const r = await api('/api/me/reference-photos', { method: 'POST', body: JSON.stringify({ image: data }) });
    if (r.error) throw new Error(r.error);
    toast(t('ref_uploaded'));
    if (done) done();
  } catch (e) { toast(e.message || t('send_failed')); }
  fileInput.value = '';
}
async function deleteRefPhoto(id) {
  await api('/api/me/reference-photos/' + id, { method: 'DELETE' });
  refPhotos = refPhotos.filter(p => p.id !== id);
  if (currentSettingsPage === 'general') renderGeneral(document.getElementById('settingsInner'));
  toast(t('ref_delete'));
}
async function renderRefPhotoOptions() {
  const sel = document.getElementById('refPhotoSel');
  if (!sel) return;
  try {
    const r = await api('/api/me/reference-photos');
    refPhotos = r.photos || [];
    sel.innerHTML = `<option value="">${t('ref_none_use')}</option>` + refPhotos.map(p => `<option value="${p.id}" ${curRefPhoto === p.id ? 'selected' : ''}>${t('ref_use')} ${p.id.slice(0, 6)}</option>`).join('');
  } catch {}
}
// ---------- 资料库 / 项目 / 更多 ----------
// 资料库：服务端自动存的生成图片/视频（/api/me/media），可查看、可删除。
function openLibrary() {
  if (!me) return toast(t('please_login'));
  openModal(`<h3>${esc(t('library'))}</h3><p class="m-sub">${esc(t('library_note'))}</p><div id="libGrid" style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px"></div><button class="btn-wide" onclick="closeModal()">${t('back')}</button>`, true);
  loadMedia();
}
async function loadMedia() {
  const box = document.getElementById('libGrid');
  if (!box) return;
  try {
    const r = await api('/api/me/media');
    const items = r.media || [];
    box.innerHTML = items.length ? items.map(m => `<div style="position:relative">${m.kind === 'video' ? `<video src="${esc(m.url)}" controls style="width:100%;border-radius:8px"></video>` : `<img src="${esc(m.url)}" style="width:100%;border-radius:8px">`}<div class="v" style="font-size:12px">${esc(m.prompt || '')}</div><button class="btn-wide" style="margin:4px 0 0" onclick="deleteMedia('${m.id}')">${t('library_delete')}</button></div>`).join('') : `<div class="v">${t('library_empty')}</div>`;
  } catch { box.innerHTML = `<div class="v">${t('send_failed')}</div>`; }
}
async function deleteMedia(id) {
  await api('/api/me/media/' + id, { method: 'DELETE' });
  toast(t('library_deleted'));
  loadMedia();
}
// 项目：对话分组（/api/me/projects），侧边栏按项目过滤对话。
async function loadProjects() {
  try { const r = await api('/api/me/projects'); projects = r.projects || []; } catch { projects = []; }
  return projects;
}
function openProjects() {
  if (!me) return toast(t('please_login'));
  openModal(`<h3>${esc(t('projects'))}</h3>
    <div id="projList"></div>
    <div style="display:flex;gap:8px;margin-top:12px"><input class="f-input" id="projName" style="margin:0;flex:1" placeholder="${t('project_name_ph')}"><button class="btn-wide blue" style="margin:0;width:auto" onclick="createProject()">${t('project_new')}</button></div>
    <button class="btn-wide" onclick="closeModal()">${t('back')}</button>`, true);
  renderProjList();
}
async function renderProjList() {
  await loadProjects();
  const box = document.getElementById('projList');
  if (!box) return;
  box.innerHTML = `<button class="set-row" style="width:100%" onclick="setCurProject(null);closeModal()">${t('project_all')}</button>` + projects.map(p => `<div class="set-row" style="display:flex;justify-content:space-between;align-items:center"><button style="flex:1;text-align:left;background:none;border:0;cursor:pointer" onclick="setCurProject('${p.id}');closeModal()">${esc(p.name)}</button><button class="opt-pill danger" onclick="deleteProject('${p.id}')">${t('library_delete')}</button></div>`).join('');
}
async function createProject() {
  const name = document.getElementById('projName')?.value?.trim();
  if (!name) return;
  const r = await api('/api/me/projects', { method: 'POST', body: JSON.stringify({ name }) });
  if (r.error) return toast(r.error);
  toast(t('project_created'));
  renderProjList();
}
async function deleteProject(id) {
  await api('/api/me/projects/' + id, { method: 'DELETE' });
  if (curProject === id) curProject = null;
  toast(t('project_deleted'));
  renderProjList();
  renderHistory();
}
function setCurProject(id) { curProject = id; renderHistory(); }
function openMoreMenu() {
  openModal(`<h3>${esc(t('more_menu'))}</h3>
    <div class="set-card">
      <button class="set-row" onclick="closeModal();openLibrary()"><span>${t('more_library')}</span><span class="r-arrow" style="margin-left:auto">${I.chevR}</span></button>
      <button class="set-row" onclick="closeModal();openSettings('help')"><span>${t('more_help')}</span><span class="r-arrow" style="margin-left:auto">${I.chevR}</span></button>
      <button class="set-row" onclick="closeModal();openSettings('legal')"><span>${t('more_legal')}</span><span class="r-arrow" style="margin-left:auto">${I.chevR}</span></button>
      <button class="set-row" onclick="closeModal();openSettings()"><span>${t('more_settings')}</span><span class="r-arrow" style="margin-left:auto">${I.chevR}</span></button>
    </div>
    <button class="btn-wide" onclick="closeModal()">${t('back')}</button>`);
}
// ---------- 设置页：Codex ----------
// Codex 代码助手：用流式聊天（/api/chat/stream）+ 代码类提示词前缀，支持生成/解释/修复/优化/写测试。
let codexBusy = false;
function renderCodex(el) {
  el.innerHTML = setTop(t('codex_title')) + `
    <div class="set-card"><div class="kv"><div class="v">${t('codex_note')}</div></div></div>
    <div class="set-card"><div class="kv">
      <textarea class="f-input" id="codexInput" rows="5" style="margin:0" placeholder="${t('codex_prompt_ph')}"></textarea>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
        <button class="opt-pill" onclick="codexRun('gen')">${t('codex_gen')}</button>
        <button class="opt-pill" onclick="codexRun('explain')">${t('codex_explain')}</button>
        <button class="opt-pill" onclick="codexRun('fix')">${t('codex_fix')}</button>
        <button class="opt-pill" onclick="codexRun('optimize')">${t('codex_optimize')}</button>
        <button class="opt-pill" onclick="codexRun('test')">${t('codex_test')}</button>
      </div>
    </div></div>
    <div class="set-label">${t('codex_result')}</div>
    <div class="set-card"><div id="codexOut" class="kv"><div class="v">—</div></div></div>`;
}
async function codexRun(kind) {
  if (codexBusy) return;
  const input = document.getElementById('codexInput');
  const text = (input?.value || '').trim();
  if (!text) return toast(t('codex_prompt_ph'));
  const prefix = {
    gen: t('codex_prefix_gen'),
    explain: t('codex_prefix_explain'),
    fix: t('codex_prefix_fix'),
    optimize: t('codex_prefix_optimize'),
    test: t('codex_prefix_test'),
  }[kind] || '';
  const out = document.getElementById('codexOut');
  codexBusy = true;
  let full = '';
  try {
    // 流式：逐字累积进结果区；流失败则整段接口兜底一次
    try {
      await streamChat({ message: prefix + text, model: curModel }, ev => {
        if (ev.replace) full = ev.text || '';
        else full += ev.text || '';
        if (out) out.innerHTML = `<div class="msg-ai">${md(full)}</div>`;
      });
    } catch {
      const d = await api('/api/chat', { method: 'POST', body: JSON.stringify({ message: prefix + text, model: curModel }) });
      full = d.text || '';
    }
    if (out) out.innerHTML = `<div class="msg-ai">${md(full || t('send_failed'))}</div><div style="display:flex;gap:8px;margin-top:8px"><button class="btn-wide" style="margin:0" onclick="copyText(this.dataset.txt)" data-txt="${esc(full || '')}">${t('copy_btn')}</button></div>`;
  } catch (e) {
    if (out) out.innerHTML = `<div class="v">${esc(e.message || t('send_failed'))}</div>`;
  } finally { codexBusy = false; }
}
// ---------- 设置页：远程控制 ----------
function renderRemote(el) {
  const url = location.origin;
  el.innerHTML = setTop(t('remote_title')) + `
    <div class="set-card"><div class="kv"><div class="v">${t('remote_note')}</div></div></div>
    <div class="set-card"><div class="kv">
      <div class="k">${t('remote_url')}</div>
      <div class="v" style="word-break:break-all">${esc(url)}</div>
      <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">
        <button class="btn-wide blue" style="margin:0;width:auto" onclick="copyText('${esc(url)}');toast(t('copied'))">${t('remote_copy')}</button>
      </div>
      <div class="v" style="margin-top:8px">${t('remote_qr')}</div>
      <img src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(url)}" style="width:180px;height:180px;border-radius:8px" alt="QR">
    </div></div>
    <div class="set-label">${t('remote_devices')}</div>
    <div class="set-card"><div class="kv"><div class="v">${(logins || []).length ? logins.slice(0, 5).map(l => `${esc(l.method || '')} · ${localeStr(l.created_at)}${l.ip ? ' · ' + esc(l.ip) : ''}`).join('<br>') : t('no_records')}</div></div>
    <button class="btn-wide" onclick="logoutOtherDevices()">${t('remote_logout_all')}</button></div>`;
}
// ---------- 设置页：连接器 ----------
function renderConnectors(el) {
  el.innerHTML = setTop(t('connectors')) + `
    <div class="set-card"><div class="kv"><div class="v">${t('connectors_note')}</div></div></div>
    <div class="set-label">${t('conn_websearch')}</div>
    <div class="set-card"><div class="kv"><div class="v">${t('conn_websearch_desc')}</div>
      <div style="display:flex;gap:8px;margin-top:8px"><input class="f-input" id="connSearchInput" style="margin:0;flex:1" placeholder="${t('conn_search_web_ph')}"><button class="btn-wide blue" style="margin:0;width:auto" onclick="testWebSearch()">${t('conn_test')}</button></div>
      <div id="connSearchOut" class="v" style="margin-top:8px"></div>
    </div></div>
    <div class="set-label">${t('conn_github')}</div>
    <div class="set-card"><div class="kv"><div class="v">${t('conn_github_desc')}</div><div class="v">${t('conn_github_free')}</div>
      <div style="display:flex;gap:8px;margin-top:8px"><input class="f-input" id="githubPat" style="margin:0;flex:1" type="password" placeholder="${t('conn_github_token_ph')}"><button class="btn-wide blue" style="margin:0;width:auto" onclick="saveGithubPat()">${t('conn_save')}</button></div>
      <div id="githubStatus" class="v" style="margin-top:8px"></div>
      <div style="display:flex;gap:8px;margin-top:8px"><input class="f-input" id="githubSearch" style="margin:0;flex:1" placeholder="${t('github_search_ph')}"><button class="btn-wide" style="margin:0;width:auto" onclick="searchGithub()">${t('conn_search')}</button></div>
      <div id="githubSearchOut" style="margin-top:8px"></div>
    </div></div>
    <div class="set-label">${t('conn_oauth_note')}</div>
    <div class="set-card">
      <div class="set-row"><span>Google Drive</span><span class="r-val">${t('conn_drive_desc')} · ${t('not_connected')}</span></div>
      <div class="set-row"><span>Notion</span><span class="r-val">${t('conn_notion_desc')} · ${t('not_connected')}</span></div>
      <div class="set-row"><span>Slack</span><span class="r-val">${t('conn_slack_desc')} · ${t('not_connected')}</span></div>
      <div class="kv"><div class="v">${t('conn_setup_steps')}：${t('conn_setup_steps_detail')}</div></div>
    </div>`;
  refreshGithubStatus();
}
async function testWebSearch() {
  const q = document.getElementById('connSearchInput')?.value?.trim() || '北京天气';
  const out = document.getElementById('connSearchOut');
  if (out) out.textContent = t('thinking');
  try {
    const r = await api('/api/search', { method: 'POST', body: JSON.stringify({ query: q }) });
    if (out) out.innerHTML = r.snippets ? esc(r.snippets).replace(/\n/g, '<br>') : t('conn_test_fail');
    if (r.snippets) toast(t('conn_test_ok'));
  } catch (e) { if (out) out.textContent = t('conn_test_fail') + '：' + e.message; }
}
async function saveGithubPat() {
  const key = document.getElementById('githubPat')?.value?.trim() || '';
  if (!key) return;
  try {
    const r = await api('/api/me/keys', { method: 'POST', body: JSON.stringify({ provider: 'github', key }) });
    if (r.error) throw new Error(r.error);
    toast(t('cred_saved'));
    document.getElementById('githubPat').value = '';
    refreshGithubStatus();
  } catch (e) { toast(e.message); }
}
async function refreshGithubStatus() {
  const box = document.getElementById('githubStatus');
  if (!box) return;
  try {
    const keys = await api('/api/me/keys');
    const gh = (keys.keys || []).find(k => k.provider === 'github');
    if (!gh?.userConfigured) { box.textContent = t('cred_not_configured'); return; }
    const v = await api('/api/connectors/github/verify', { method: 'POST', body: JSON.stringify({}) });
    box.innerHTML = v.ok ? `${t('conn_connected')}：${esc(v.login)}（${v.publicRepos} ${t('records')}） <button class="opt-pill danger" onclick="deleteUserKey('github');refreshGithubStatus()">${t('conn_disconnect')}</button>` : t('conn_test_fail') + '：' + esc(v.error || '');
  } catch (e) { box.textContent = t('conn_test_fail') + '：' + e.message; }
}
async function searchGithub() {
  const q = document.getElementById('githubSearch')?.value?.trim();
  const out = document.getElementById('githubSearchOut');
  if (!q || !out) return;
  out.textContent = t('thinking');
  try {
    const r = await api('/api/connectors/github/search', { method: 'POST', body: JSON.stringify({ query: q }) });
    if (r.error) throw new Error(r.error);
    out.innerHTML = (r.repos || []).length ? r.repos.map(x => `<div class="kv" style="margin-bottom:8px"><div class="k"><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.fullName)}</a> ★${x.stars}</div><div class="v">${esc(x.description)}</div></div>`).join('') : t('conn_no_results');
  } catch (e) { out.textContent = e.message; }
}
// ---------- 设置页：钱包 ----------
function renderWallet(el) {
  el.innerHTML = setTop(t('wallet')) + `
    <div class="set-card"><div class="kv">
      <div class="k">${t('wallet_plan')}</div><div class="v">${me?.plan === 'plus' ? 'Plus' : me?.plan === 'doubao' ? t('doubao_plan') : t('free_plan')}${me?.plan_until ? ' · ' + t('until') + ' ' + localeDate(me.plan_until) : ''}</div>
      <div class="k">${t('wallet_usage')}</div><div class="v">${usage?.used || 0} / ${usage?.limit || 100}</div>
    </div></div>
    <div class="set-label">${t('wallet_orders')}</div>
    <div class="set-card"><div id="walletOrders"><div class="v">${t('thinking')}</div></div></div>
    <button class="btn-wide blue" onclick="renderSettings('plus')">${t('wallet_upgrade')}</button>`;
  loadWalletOrders();
}
async function loadWalletOrders() {
  const box = document.getElementById('walletOrders');
  if (!box) return;
  try {
    const r = await api('/api/me/payments');
    const list = r.payments || [];
    box.innerHTML = list.length ? list.map(o => `<div class="kv" style="margin-bottom:8px"><div class="k">${esc(planName(o.plan))} · ¥${o.amount_cny}</div><div class="v">${t('wallet_order_status')}：${o.status === 'approved' ? t('wallet_approved') : o.status === 'rejected' ? t('wallet_rejected') : t('wallet_pending')}${o.approved_at ? ' · ' + localeDate(o.approved_at) : ''}</div></div>`).join('') : `<div class="v">${t('wallet_no_orders')}</div>`;
  } catch { box.innerHTML = `<div class="v">${t('send_failed')}</div>`; }
}
// ---------- 设置页：安全凭证存储（BYOK） ----------
const USER_KEY_LABELS = { groq: 'Groq', cerebras: 'Cerebras', gemini: 'Gemini', openrouter: 'OpenRouter', deepseek: 'DeepSeek', chatanywhere: 'ChatAnywhere', cohere: 'Cohere', agnes: 'Agnes', zhipu: '智谱', siliconflow: 'SiliconFlow', glhf: 'glhf.chat', sambanova: 'SambaNova', nvidia: 'NVIDIA', cloudflare: 'Cloudflare', pollinations: 'Pollinations', github: 'GitHub' };
function renderCredentials(el) {
  el.innerHTML = setTop(t('credentials')) + `
    <div class="set-card"><div class="kv"><div class="v">${t('cred_note')}</div><div class="v">${t('cred_github_note')}</div></div></div>
    <div class="set-card"><div class="kv"><div class="k">${t('cred_free_where')}</div>
      <div class="v">${t('cred_free_groq')}<br>${t('cred_free_cerebras')}<br>${t('cred_free_gemini')}<br>${t('cred_free_zhipu')}<br>${t('cred_free_cohere')}<br>${t('cred_free_agnes')}</div>
    </div></div>
    <div id="credList"><div class="set-card"><div class="v">${t('thinking')}</div></div></div>`;
  loadCredentials();
}
async function loadCredentials() {
  const box = document.getElementById('credList');
  if (!box) return;
  try {
    const r = await api('/api/me/keys');
    box.innerHTML = (r.keys || []).map(k => `<div class="set-card"><div class="kv">
      <div class="k">${esc(USER_KEY_LABELS[k.provider] || k.provider)}</div>
      <div class="v">${k.userConfigured ? t('cred_you') : k.configured ? t('cred_server') : t('cred_not_configured')}</div>
      <div style="display:flex;gap:8px;margin-top:8px"><input class="f-input" id="key-${k.provider}" style="margin:0;flex:1" type="password" placeholder="${t('cred_key_ph')}"><button class="btn-wide blue" style="margin:0;width:auto" onclick="saveUserKey('${k.provider}')">${t('cred_save')}</button>${k.userConfigured ? `<button class="btn-wide" style="margin:0;width:auto" onclick="deleteUserKey('${k.provider}')">${t('cred_delete')}</button>` : ''}</div>
    </div></div>`).join('');
  } catch { box.innerHTML = `<div class="v">${t('send_failed')}</div>`; }
}
async function saveUserKey(provider) {
  const key = document.getElementById('key-' + provider)?.value?.trim() || '';
  if (!key) return;
  try {
    const r = await api('/api/me/keys', { method: 'POST', body: JSON.stringify({ provider, key }) });
    if (r.error) throw new Error(r.error);
    toast(t('cred_saved'));
    await refreshMe();
    // 刷新模型列表：刚配的 key 让对应模型立刻变已配置
    try { const m = await fetch('/api/models', { headers: { Authorization: 'Bearer ' + token } }).then(x => x.json()); models = m.models || models; imageModels = m.imageModels || imageModels; } catch {}
    loadCredentials();
  } catch (e) { toast(e.message); }
}
async function deleteUserKey(provider) {
  await api('/api/me/keys/' + provider, { method: 'DELETE' });
  toast(t('cred_deleted'));
  await refreshMe();
  if (currentSettingsPage === 'credentials') loadCredentials();
  if (currentSettingsPage === 'connectors') refreshGithubStatus();
}
// ---------- 设置页：权限 ----------
function renderPermissions(el) {
  el.innerHTML = setTop(t('permissions')) + `
    <div class="set-card"><div class="kv"><div class="v">${t('perm_note')}</div></div></div>
    <div class="set-card" id="permList"><div class="v">${t('thinking')}</div></div>`;
  loadPermissions();
}
async function loadPermissions() {
  const box = document.getElementById('permList');
  if (!box) return;
  const rows = [
    ['notifications', t('perm_notifications')],
    ['microphone', t('perm_microphone')],
    ['camera', t('perm_camera')],
  ];
  const states = {};
  for (const [name] of rows) {
    try {
      if (navigator.permissions?.query) states[name] = (await navigator.permissions.query({ name })).state;
      else states[name] = 'prompt';
    } catch { states[name] = 'prompt'; }
  }
  const label = s => s === 'granted' ? t('perm_granted') : s === 'denied' ? t('perm_denied') : t('perm_prompt');
  box.innerHTML = rows.map(([name, lab]) => `<div class="set-row"><span>${lab}</span><span class="r-val">${label(states[name])}</span><button class="opt-pill" onclick="requestPerm('${name}')">${t('perm_request')}</button></div>`).join('');
}
async function requestPerm(name) {
  try {
    if (name === 'notifications' && 'Notification' in window) await Notification.requestPermission();
    if (name === 'microphone' || name === 'camera') {
      const stream = await navigator.mediaDevices.getUserMedia(name === 'microphone' ? { audio: true } : { video: true });
      stream.getTracks().forEach(x => x.stop());
    }
    toast(t('perm_requested'));
  } catch (e) { toast(e.message); }
  loadPermissions();
}
// ---------- 设置页：消息渠道 ----------
function renderChannels(el) {
  el.innerHTML = setTop(t('channels')) + `
    <div class="set-card"><div class="kv"><div class="v">${t('chan_note')}</div></div></div>
    <div class="set-card">
      <div class="set-row"><span>${t('chan_browser')}</span>${toggleHtml('notifyChat', settings.notifyChat !== false)}</div>
      <div class="set-row"><span>${t('chan_inpage')}</span>${toggleHtml('notifyUsage', settings.notifyUsage !== false)}</div>
      <div class="set-row"><span>${t('chan_email')}</span><span class="r-val">${t('not_supported')}</span></div>
      <div class="kv"><div class="v">${t('chan_email_note')}</div></div>
      <button class="btn-wide" onclick="testNotify()">${t('chan_test_notify')}</button>
    </div>`;
  bindToggles(el, (k, on) => saveSettings({ [k]: on }));
}
async function testNotify() {
  try {
    if ('Notification' in window) {
      if (Notification.permission === 'default') await Notification.requestPermission();
      if (Notification.permission === 'granted') new Notification('柯南AI', { body: t('chan_test_sent') });
    }
    toast(t('chan_test_sent'));
  } catch (e) { toast(e.message); }
}
// ---------- 设置页：设备管理 ----------
function renderDevices(el) {
  el.innerHTML = setTop(t('devices')) + `
    <div class="set-card"><div class="kv"><div class="v">${t('dev_note')}</div></div></div>
    <div class="set-card">${(logins || []).length ? logins.map((l, i) => `<div class="set-row"><span>${esc(l.method || t('dev_unknown'))}${i === 0 ? ' · ' + t('dev_current') : ''}</span><span class="r-val">${localeStr(l.created_at)}${l.ip ? ' · ' + esc(l.ip) : ''}</span></div>${l.user_agent ? `<div class="kv"><div class="v" style="font-size:12px;word-break:break-all">${esc(l.user_agent)}</div></div>` : ''}`).join('') : `<div class="kv"><div class="v">${t('no_records')}</div></div>`}</div>
    <button class="btn-wide" onclick="logoutOtherDevices()">${t('logout_other')}</button>`;
}
// ---------- 设置页：应用锁 ----------
function renderApplock(el) {
  el.innerHTML = setTop(t('applock')) + `
    <div class="set-card"><div class="kv"><div class="v">${t('applock_note')}</div></div></div>
    <div class="set-card">
      <div class="set-row"><span>${t('applock_enable')}</span>${toggleHtml('appLock', !!settings.appLock)}</div>
      <div class="set-row"><span>${t('applock_minutes')}</span><span style="display:flex;gap:6px;align-items:center"><input class="f-input" id="applockMin" type="number" min="1" max="120" value="${settings.appLockMinutes || 5}" style="margin:0;width:70px"> ${t('applock_minutes_unit')}</span></div>
      <div class="kv"><div class="v">${t('pin_title')}：${me?.pinSet ? t('twofa_enabled') : t('pin_not_set')}</div></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <input class="f-input" id="applockPin" style="margin:0;flex:1;min-width:120px" type="password" inputmode="numeric" maxlength="8" placeholder="${t('applock_new_pin')}">
        <button class="btn-wide blue" style="margin:0;width:auto" onclick="saveApplockPin()">${me?.pinSet ? t('pin_change') : t('pin_set')}</button>
      </div>
    </div>
    <button class="btn-wide" onclick="lockNow()">${t('applock_lock_now')}</button>`;
  bindToggles(el, async (k, on) => {
    await saveSettings({ [k]: on });
    if (k === 'appLock' && on && !me?.pinSet) toast(t('pin_not_set'));
    resetIdleTimer();
  });
  const min = document.getElementById('applockMin');
  if (min) min.onchange = () => saveSettings({ appLockMinutes: Math.max(1, Math.min(120, +min.value || 5)) });
}
async function saveApplockPin() {
  const pin = document.getElementById('applockPin')?.value?.trim() || '';
  let oldPin = '';
  if (me?.pinSet) {
    oldPin = prompt(t('applock_old_pin')) || '';
    if (!oldPin) return;
  }
  try {
    const r = await api('/api/me/pin', { method: 'POST', body: JSON.stringify({ pin, oldPin }) });
    if (r.error) throw new Error(r.error);
    toast(t('applock_pin_saved'));
    await refreshMe();
    renderSettings('applock');
  } catch (e) { toast(e.message); }
}
// 应用锁：开启且已设 PIN 时，打开页面 / 闲置超时后要输 PIN 才能用。
let appLocked = false, idleTimer = null;
function resetIdleTimer() {
  if (idleTimer) clearTimeout(idleTimer);
  if (!settings.appLock || !me?.pinSet || appLocked) return;
  idleTimer = setTimeout(() => { if (token) showAppLock(); }, (settings.appLockMinutes || 5) * 60000);
}
['click', 'keydown', 'touchstart'].forEach(ev => document.addEventListener(ev, () => resetIdleTimer(), { passive: true }));
function showAppLock() {
  if (appLocked) return;
  appLocked = true;
  openModal(`<h3>${esc(t('applock_locked'))}</h3><p class="m-sub">${esc(t('applock_enter_pin'))}</p>
    <input class="f-input" id="unlockPin" type="password" inputmode="numeric" maxlength="8" placeholder="${t('applock_new_pin')}">
    <div id="unlockErr" class="v" style="color:#dc2626"></div>
    <button class="btn-wide blue" onclick="unlockApp()">${t('applock_unlock')}</button>
    <button class="btn-wide" onclick="closeModal();logout()">${t('applock_forgot')}</button>`);
}
async function unlockApp() {
  const pin = document.getElementById('unlockPin')?.value?.trim() || '';
  try {
    const r = await api('/api/me/pin/verify', { method: 'POST', body: JSON.stringify({ pin }) });
    if (r.error) throw new Error(r.error);
    appLocked = false;
    closeModal();
    resetIdleTimer();
  } catch {
    const err = document.getElementById('unlockErr');
    if (err) err.textContent = t('applock_wrong_pin');
  }
}
function lockNow() { if (me?.pinSet) showAppLock(); else toast(t('pin_not_set')); }
// ---------- 设置页：推荐码 ----------
function renderReferral(el) {
  el.innerHTML = setTop(t('referral')) + `
    <div class="set-card"><div class="kv"><div class="v">${t('ref_note')}</div></div></div>
    <div class="set-card"><div id="refBox"><div class="v">${t('thinking')}</div></div></div>`;
  loadReferral();
}
async function loadReferral() {
  const box = document.getElementById('refBox');
  if (!box) return;
  try {
    const r = await api('/api/me/referral');
    box.innerHTML = `
      <div class="k">${t('ref_code')}</div>
      <div class="v" style="font-size:24px;letter-spacing:2px">${esc(r.code || '')}</div>
      <div class="k" style="margin-top:8px">${t('ref_invited')}</div><div class="v">${r.count} ${t('ref_people')} · ${t('ref_bonus')} +${r.bonus}</div>
      <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
        <button class="btn-wide blue" style="margin:0;width:auto" onclick="copyText('${esc(r.code || '')}');toast(t('ref_copied'))">${t('ref_copy')}</button>
        <button class="btn-wide" style="margin:0;width:auto" onclick="copyText('${esc(t('ref_share_text'))}${esc(r.code || '')}');toast(t('copied'))">${t('ref_share')}</button>
      </div>`;
  } catch { box.innerHTML = `<div class="v">${t('send_failed')}</div>`; }
}
function renderUsage(el) {
  const used = usage?.used || 0, limit = usage?.limit || 100;
  const pct = Math.min(100, Math.round(used / limit * 100));
  const planLabel = me?.plan === 'plus' ? 'Plus' : me?.plan === 'doubao' ? t('doubao_plan') : t('free_plan');
  el.innerHTML = setTop(t('usage')) + `
    <div class="set-card"><div class="kv">
      <div class="k">${planLabel} · ${t('this_month')} ${used} / ${limit}</div>
      <div class="usage-bar"><i style="width:${pct}%"></i></div>
      <div class="v">${t('usage_reset_note')}${usage?.month ? '（' + esc(usage.month) + '）' : ''}</div>
      <button class="btn-wide blue" onclick="renderSettings('plus')">${t('upgrade_plus_btn')}</button>
    </div></div>
    <div class="set-card"><div class="set-row"><span>${t('history_chats')}</span><span class="r-val">${convs.length}</span></div></div>`;
}
function renderVoice(el) {
  el.innerHTML = setTop(t('voice')) + `
    <div class="set-label">${t('voice_model')}</div>
    <div class="set-card"><div class="set-row"><span>Live</span><span class="r-val">${t('voice_current')}</span></div></div>
    <div class="set-label">${t('voice_choice')}</div>
    <div class="set-card"><div class="kv">
      <select class="f-input" id="voiceSelect" style="margin:0"></select>
      <div style="display:flex;gap:8px;margin-top:8px"><button class="btn-wide" style="margin:0" onclick="previewVoice()">${t('voice_try')}</button></div>
      <div class="v" style="margin-top:8px">${t('voice_input_note')}</div>
    </div></div>
    <div class="set-label">${t('voice_lang')}</div>
    <div class="set-card"><div class="kv"><div style="display:flex;gap:8px;flex-wrap:wrap">${[['auto', t('voice_lang_auto')], ['zh', t('lang_zh')], ['en', t('lang_en')], ['ja', t('lang_ja')]].map(([code, label]) => `<button class="opt-pill ${(settings.voiceLang || 'auto') === code ? 'on' : ''}" data-vlang="${code}">${label}</button>`).join('')}</div></div></div>
    <div class="set-card">
      <div class="set-row"><span>${t('read_aloud')}</span>${toggleHtml('readAloud', !!settings.readAloud)}</div>
      <div class="kv"><div class="v">${t('read_aloud_note')}</div></div>
    </div>
    <div class="set-card">
      <div class="set-row"><span>${t('voice_chat')}</span>${toggleHtml('voiceChat', !!settings.voiceChat)}</div>
      <div class="kv"><div class="v">${t('voice_chat_note')}</div></div>
    </div>`;
  fillVoiceSelect();
  el.querySelectorAll('[data-vlang]').forEach(b => b.onclick = () => saveSettings({ voiceLang: b.dataset.vlang }).then(() => renderVoice(el)));
  bindToggles(el, (k, on) => saveSettings({ [k]: on }));
}
function fillVoiceSelect() {
  const sel = document.getElementById('voiceSelect');
  if (!sel) return;
  if (!('speechSynthesis' in window)) { sel.innerHTML = `<option>${t('no_voices')}</option>`; return; }
  const load = () => {
    const voices = window.speechSynthesis.getVoices();
    const cur = settings.voice || '';
    sel.innerHTML = voices.length
      ? voices.map(v => `<option value="${esc(v.name)}" ${v.name === cur ? 'selected' : ''}>${esc(v.name)}（${esc(v.lang)}）</option>`).join('')
      : `<option value="">${t('no_voices')}</option>`;
  };
  load();
  window.speechSynthesis.onvoiceschanged = load;
  sel.onchange = async () => { await saveSettings({ voice: sel.value }); toast(t('voice_changed')); };
}
async function previewVoice() {
  const sel = document.getElementById('voiceSelect');
  if (sel?.value) await saveSettings({ voice: sel.value });
  const sample = { zh: '你好，我是柯南AI。', en: 'Hello, I am KenanAI.', ja: 'こんにちは、私は柯南AIです。' }[curLang()] || '你好，我是柯南AI。';
  speakText(sample);
}
function renderNotifications(el) {
  el.innerHTML = setTop(t('notifications')) + `
    <div class="set-card">
      <div class="set-row"><span>${t('notify_chat')}</span>${toggleHtml('notifyChat', settings.notifyChat !== false)}</div>
      <div class="set-row"><span>${t('notify_usage')}</span>${toggleHtml('notifyUsage', settings.notifyUsage !== false)}</div>
    </div>
    <div class="set-card"><div class="kv"><div class="v">${t('notify_note')}</div></div></div>`;
  bindToggles(el, async (k, on) => {
    await saveSettings({ [k]: on });
    if (on && k === 'notifyChat' && 'Notification' in window && Notification.permission === 'default') {
      const p = await Notification.requestPermission().catch(() => 'denied');
      if (p === 'denied') toast(t('notify_denied'));
    }
  });
}
// AI 回复后通知（设置 → 通知）：页面不在前台时弹浏览器通知；用量到 80% 提醒一次
let usageWarned = false;
function maybeNotifyReply(text) {
  if (settings.notifyChat === false) return;
  if (!document.hidden || !('Notification' in window) || Notification.permission !== 'granted') return;
  try { new Notification('ChatGPT', { body: String(text || '').slice(0, 120) }); } catch {}
}
function maybeNotifyUsage() {
  if (settings.notifyUsage === false || usageWarned) return;
  if (usage && usage.limit && usage.used / usage.limit >= 0.8) { usageWarned = true; toast(t('usage_80'), 4000); }
}
function renderSecurity(el) {
  el.innerHTML = setTop(t('security')) + `
    <div class="set-label">${t('current_session')}</div>
    <div class="set-card"><div class="set-row"><span>${t('login_records')}</span><span class="r-val">${logins.length} ${t('records')}</span></div>
    <div class="set-row"><span>${t('login_keep')}</span><span class="r-val">${t('days_30')}</span></div></div>
    <div class="set-label">${t('password')}</div>
    <div class="set-card"><button class="set-row" onclick="renderSettings('change-password')"><span>${t('change_password')}</span><span class="r-arrow" style="margin-left:auto">${I.chevR}</span></button></div>
    <div class="set-label">${t('other')}</div>
    <div class="set-card">
      <div class="set-row"><span>${t('passkeys')}</span><span class="r-val">${t('not_supported')}</span></div>
      <div class="kv"><div class="v">${t('passkey_note')}</div></div>
    </div>
    <div class="set-label">${t('twofa_title')}</div>
    <div class="set-card"><div class="kv"><div class="v">${t('twofa_note')}</div></div>
      <div class="set-row"><span>${t('two_fa')}</span><span class="r-val">${me?.totpEnabled ? t('twofa_enabled') : t('not_set')}</span></div>
      <div id="twofaBox"></div>
      ${me?.totpEnabled
        ? `<div style="display:flex;gap:8px;margin-top:8px"><button class="btn-wide" style="margin:0" onclick="disable2fa()">${t('twofa_disable')}</button></div>`
        : `<div style="display:flex;gap:8px;margin-top:8px"><button class="btn-wide blue" style="margin:0" onclick="setup2fa()">${t('twofa_setup')}</button></div>`}
    </div>
    <div class="set-label">${t('pin_title')}</div>
    <div class="set-card"><div class="kv"><div class="v">${t('pin_note')}</div></div>
      <div class="set-row"><span>${t('account_pin')}</span><span class="r-val">${me?.pinSet ? t('twofa_enabled') : t('pin_not_set')}</span></div>
      <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">
        <input class="f-input" id="pinInput" style="margin:0;flex:1;min-width:120px" type="password" inputmode="numeric" maxlength="8" placeholder="${t('applock_new_pin')}">
        <button class="btn-wide blue" style="margin:0;width:auto" onclick="setPin()">${me?.pinSet ? t('pin_change') : t('pin_set')}</button>
      </div>
    </div>
    <button class="btn-wide" onclick="logoutOtherDevices()">${t('logout_other')}</button>`;
}
// 双重验证：setup 拿密钥 + 二维码 → 输入 6 位码 enable；disable 需登录密码。
let totpSecret = '';
async function setup2fa() {
  try {
    const r = await api('/api/me/2fa/setup', { method: 'POST', body: JSON.stringify({}) });
    totpSecret = r.secret || '';
    const box = document.getElementById('twofaBox');
    if (box) box.innerHTML = `<div class="kv"><div class="v">${t('twofa_scan')}</div>
      <img src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(r.otpauthUrl)}" style="width:180px;height:180px;border-radius:8px" alt="QR">
      <div class="v">${t('twofa_secret')}：<code>${esc(r.secret)}</code></div>
      <div style="display:flex;gap:8px;margin-top:8px"><input class="f-input" id="twofaCode" style="margin:0;flex:1" inputmode="numeric" maxlength="6" placeholder="${t('twofa_code_ph')}"><button class="btn-wide blue" style="margin:0;width:auto" onclick="enable2fa()">${t('twofa_enable')}</button></div></div>`;
  } catch (e) { toast(e.message); }
}
async function enable2fa() {
  const code = document.getElementById('twofaCode')?.value?.trim() || '';
  try {
    const r = await api('/api/me/2fa/enable', { method: 'POST', body: JSON.stringify({ code }) });
    if (r.error) throw new Error(r.error);
    toast(t('twofa_enabled_ok'));
    await refreshMe();
    renderSettings('security');
  } catch (e) { toast(e.message || t('twofa_wrong')); }
}
async function disable2fa() {
  const pw = prompt(t('pw_ph_login'));
  if (pw === null) return;
  try {
    const r = await api('/api/me/2fa/disable', { method: 'POST', body: JSON.stringify({ password: pw }) });
    if (r.error) throw new Error(r.error);
    toast(t('twofa_disabled'));
    await refreshMe();
    renderSettings('security');
  } catch (e) { toast(e.message); }
}
async function setPin() {
  const pin = document.getElementById('pinInput')?.value?.trim() || '';
  let oldPin = '';
  if (me?.pinSet) {
    oldPin = prompt(t('applock_old_pin')) || '';
    if (!oldPin) return;
  }
  try {
    const r = await api('/api/me/pin', { method: 'POST', body: JSON.stringify({ pin, oldPin }) });
    if (r.error) throw new Error(r.error);
    toast(t('pin_set_ok'));
    await refreshMe();
    renderSettings('security');
  } catch (e) { toast(e.message); }
}
async function logoutOtherDevices() {
  try {
    // 服务端把 token_version +1，其他设备的旧 token 立即失效；当前会话换新 token 保持登录
    const d = await api('/api/auth/logout-all', { method: 'POST', body: JSON.stringify({}) });
    if (d.token) { token = d.token; localStorage.setItem('kenan_token', token); }
    toast(t('logged_out_others'));
  } catch (e) { toast(e.message); }
}
function renderStorage(el) {
  el.innerHTML = setTop(t('storage')) + `
    <div class="set-card"><div class="kv">
      <div class="k">${t('storage_quota')}</div>
      <div class="v">${t('storage_note')}${t('history_chats')} ${convs.length}。</div>
    </div></div>
    <div class="set-card"><div class="set-row"><span>${t('chats')}</span><span class="r-val">${convs.length}</span></div></div>`;
}
function renderPrivacy(el) {
  el.innerHTML = setTop(t('privacy')) + `
    <div class="set-card"><div class="kv"><div class="k">${t('privacy_intro')}</div><div class="v">${t('privacy_note')}</div></div></div>
    <div class="set-label">${t('learn_act')}</div>
    <div class="set-card">
      <button class="set-row" onclick="renderSettings('history')"><span>${t('history')}</span><span class="r-arrow" style="margin-left:auto">${I.chevR}</span></button>
      <button class="set-row" onclick="renderSettings('security')"><span>${t('adv_security')}</span><span class="r-arrow" style="margin-left:auto">${I.chevR}</span></button>
      <button class="set-row" onclick="renderSettings('ads')"><span>${t('ad_personalization')}</span><span class="r-arrow" style="margin-left:auto">${I.chevR}</span></button>
    </div>
    <div class="set-label">${t('resources')}</div>
    <div class="set-card">
      <button class="set-row" onclick="showPrivacyPolicy()"><span>${t('privacy_policy')}</span><span class="r-arrow" style="margin-left:auto">${I.chevR}</span></button>
      <button class="set-row" onclick="renderSettings('history')"><span>${t('privacy_request')}</span><span class="r-arrow" style="margin-left:auto">${I.chevR}</span></button>
      <button class="set-row" onclick="renderSettings('help')"><span>${t('help_center')}</span><span class="r-arrow" style="margin-left:auto">${I.chevR}</span></button>
    </div>`;
}
function showPrivacyPolicy() {
  openModal(`<h3>${esc(t('privacy_policy'))}</h3><p class="m-sub">${esc(t('privacy_note'))}</p>
    <p class="m-sub">${esc(t('delete_account_warn'))}</p>
    <button class="btn-wide blue" onclick="closeModal();renderSettings('history')">${t('history')}</button>
    <button class="btn-wide" onclick="closeModal()">${t('cancel')}</button>`);
}
function renderSafety(el) {
  el.innerHTML = setTop(t('safety_health')) + `
    <div class="set-card"><div class="kv"><div class="v">${t('safety_note')}</div></div></div>
    <div class="set-card">
      <div class="set-row"><span>${t('safety_tip1')}</span></div>
      <div class="set-row"><span>${t('safety_tip2')}</span></div>
      <div class="set-row"><span>${t('safety_tip3')}</span></div>
    </div>
    <div class="set-card"><button class="set-row" onclick="renderSettings('history')"><span>${t('history')}</span><span class="r-arrow" style="margin-left:auto">${I.chevR}</span></button></div>`;
}
function renderAds(el) {
  el.innerHTML = setTop(t('ads')) + `
    <div class="set-card"><div class="set-row"><span>${t('ad_personalization')}</span>${toggleHtml('adPersonalization', settings.adPersonalization !== false)}</div></div>
    <div class="set-card"><div class="kv"><div class="v">${t('ad_note')}</div></div></div>
    <button class="btn-wide" style="color:#dc2626" onclick="localStorage.removeItem('kenan_ad_data');toast(t('ad_data_deleted'))">${t('delete_ad_data')}</button>`;
  bindToggles(el, (k, on) => saveSettings({ [k]: on }));
}
function renderHistoryPage(el) {
  el.innerHTML = setTop(t('history')) + `
    <div class="set-card"><div class="set-row"><span>${t('history_chats')}</span><span class="r-val">${convs.length}</span></div></div>
    <div class="set-card">
      <div class="set-row"><span>${t('save_history')}</span>${toggleHtml('saveHistory', settings.saveHistory !== false)}</div>
      <div class="kv"><div class="v">${t('save_history_note')}</div></div>
      <div class="set-row"><span>${t('ref_history')}</span>${toggleHtml('referenceHistory', settings.referenceHistory !== false)}</div>
      <div class="kv"><div class="v">${t('ref_history_note')}</div></div>
      <div class="set-row"><span>${t('improve_model')}</span>${toggleHtml('improveModel', !!settings.improveModel)}</div>
      <div class="kv"><div class="v">${t('improve_model_note')}</div></div>
    </div>
    <button class="btn-wide" onclick="exportMyData()">${t('export_data')}</button>
    <button class="btn-wide" style="color:#dc2626" onclick="deleteAllChats()">${t('delete_all')}</button>
    <button class="btn-wide" style="color:#dc2626" onclick="deleteMyAccount()">${t('delete_account')}</button>`;
  bindToggles(el, (k, on) => saveSettings({ [k]: on }));
}
async function exportMyData() {
  try {
    const d = await api('/api/me/export');
    const blob = new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'kenan-ai-export-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    toast(t('exported'));
  } catch (e) { toast(e.message); }
}
async function deleteAllChats() {
  if (!confirm(t('delete_all_confirm'))) return;
  try {
    await api('/api/conversations', { method: 'DELETE' });
    convs = []; convId = null; convTitle = '';
    renderHistory(); newChat();
    toast(t('deleted_all'));
    renderSettings('history');
  } catch (e) { toast(e.message); }
}
async function deleteMyAccount() {
  if (!confirm(t('delete_account_confirm'))) return;
  const pw = prompt(t('delete_account_warn'));
  if (pw === null) return;
  try {
    await api('/api/me/delete-account', { method: 'POST', body: JSON.stringify({ password: pw }) });
    toast(t('account_deleted'));
    logout();
  } catch (e) { toast(e.message); }
}
async function renderLoginSettings(el) {
  let h = null;
  try { h = await (await fetch('/api/health')).json(); } catch { }
  const pill = ok => ok ? '<span class="badge">' + t('configured') + '</span>' : '<span class="badge lock">' + t('not_configured') + '</span>';
  el.innerHTML = setTop(t('login_settings')) + `
    <div class="set-label">${t('service_status')}</div>
    <div class="set-card">
      <div class="set-row"><span>${t('chat_model')}</span><span class="r-val">${h ? (h.llm_configured ? t('configured') : t('not_configured')) : t('unknown')}</span></div>
      <div class="set-row"><span>${t('image_gen')}</span><span class="r-val">${h ? (h.image_configured ? t('configured') : t('not_configured')) : t('unknown')}</span></div>
      <div class="set-row"><span>${t('video_gen')}</span><span class="r-val">${h ? (h.video_configured ? t('configured') : t('not_configured')) : t('unknown')}</span></div>
      ${(h?.video_channels || []).map(ch => `<div class="set-row"><span>${esc(ch.label)}</span><span class="r-val">${ch.configured ? t('configured') : t('not_configured')}${ch.free ? ' · ' + t('free_quota') : ' · ' + t('paid')}</span></div>`).join('')}
      <div class="set-row"><span>${t('wechat_login')}</span><span class="r-val">${h ? (h.oauth_configured?.wechat ? t('configured') : t('not_configured')) : t('unknown')}</span></div>
      <div class="set-row"><span>${t('qq_login')}</span><span class="r-val">${h ? (h.oauth_configured?.qq ? t('configured') : t('not_configured')) : t('unknown')}</span></div>
      <div class="set-row"><span>${t('google_login')}</span><span class="r-val">${h ? (h.oauth_configured?.google ? t('configured') : t('not_configured')) : t('unknown')}</span></div>
      <div class="set-row"><span>${t('sms_login')}</span><span class="r-val">${h ? (h.sms_configured ? t('configured') : t('not_configured')) : t('unknown')}</span></div>
    </div>
    <div class="set-card"><div class="kv"><div class="v">${t('login_settings_note')}</div></div></div>`;
}

// ---------- Plus / 豆包 ----------
function renderPlus(el) {
  el.innerHTML = setTop(t('get_plus_title')) + `
    <div class="plus-hero"><h2>ChatGPT Plus</h2><p class="note">${t('plus_sub')}</p></div>
    <div class="set-card"><table class="plan-table">
      <tr><th></th><th>${t('free_plan')}</th><th>${t('plus_monthly_label')}</th></tr>
      <tr><td>${t('monthly_times')}</td><td>100</td><td>1000</td></tr>
      <tr><td>${t('reasoning_models')}</td><td>${t('free_tag')}</td><td>Fable 5.2 / GPT-5.5 / Opus 4.8 / Fusion</td></tr>
      <tr><td>${t('thinking_strength')}</td><td>${t('think_standard')}</td><td>${t('think_ultra')}</td></tr>
      <tr><td>${t('image_gen')}</td><td>Flux · 20 / ${t('this_month')}</td><td>Seedream / Nano Banana · 200 / ${t('this_month')}</td></tr>
      <tr><td>${t('video_gen')}</td><td>3 / ${t('this_month')}（${t('free_quota')}）</td><td>30 / ${t('this_month')}</td></tr>
    </table></div>
    <button class="btn-wide blue" onclick="createOrder('plus', t('plus_monthly_label'))">${t('upgrade_plus_btn')}</button>
    <button class="btn-wide" onclick="renderSettings('doubao')">${t('see_doubao')}</button>
    <div class="set-card"><div class="kv"><div class="v">${t('plus_note')}${t('subscription')}：${esc(me?.plan === 'plus' ? 'Plus' : t('free_plan'))}</div></div></div>`;
}
function renderDoubao(el) {
  el.innerHTML = setTop(t('doubao_title')) + `
    <div class="plus-hero"><h2>${t('doubao_plan')}</h2><p class="note">${t('usage_reset_note')}</p></div>
    <div class="set-card"><table class="plan-table">
      <tr><th></th><th>${t('monthly')}</th><th>${t('yearly')}</th></tr>
      <tr><td>${t('price')}</td><td>¥500 / ${t('this_month')}</td><td>¥5088 / ${t('this_month')}</td></tr>
      <tr><td>${t('monthly_quota')}</td><td>60000</td><td>60000</td></tr>
      <tr><td>${t('peak_priority')}</td><td>✓</td><td>✓</td></tr>
    </table></div>
    <button class="btn-wide blue" onclick="createOrder('doubao_month', t('doubao_month_label'))">${t('monthly')}</button>
    <button class="btn-wide" onclick="createOrder('doubao_year', t('doubao_year_label'))">${t('yearly')}</button>
    <p class="note" style="text-align:center">${t('plus_note')}</p>`;
}
async function createOrder(plan, label) {
  try {
    const d = await api('/api/payments', { method: 'POST', body: JSON.stringify({ plan }) });
    openModal(`<h3>${esc(label)}</h3><p class="m-sub">${esc(d.note || t('order_created'))}</p>
      <div class="qr-box"><img src="/wechat-pay.jpg" alt="微信收款码"><p class="note">${t('scan_pay')}</p></div>
      <p class="note" style="text-align:center">${t('order_no')}${esc(d.id)}</p>
      <button class="btn-wide blue" onclick="closeModal();toast(t('paid_noted'))">${t('paid_btn')}</button>
      <button class="btn-wide" onclick="closeModal()">${t('later_btn')}</button>`);
  } catch (e) { toast(e.message); }
}

// ---------- 管理后台 ----------
function renderAdmin(el) {
  el.innerHTML = setTop(t('admin')) + `
    <div class="set-card"><div class="kv">
      <div class="v">${t('admin_note')}</div>
      <div id="adminLoginBox">
        <input class="f-input" id="apw" type="password" placeholder="${t('admin_pw_ph')}" style="margin-top:12px">
        <button class="btn-wide" onclick="adminLogin()">${t('admin_enter')}</button>
      </div>
      <div id="adminList" style="margin-top:12px"></div>
    </div></div>`;
}
// 套餐名/付款状态名用函数实时取词典（不能是加载时求值的 const，否则切语言后仍是旧语言）。
const planName = p => p === 'plus' ? 'Plus' : p === 'doubao_month' ? t('doubao_month_label') : p === 'doubao_year' ? t('doubao_year_label') : p;
const payStatusName = s => s === 'pending' ? t('wallet_pending') : s === 'approved' ? t('wallet_approved') : s === 'rejected' ? t('wallet_rejected') : s;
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
    if (d?.user) { me = d.user; if (d.usage) usage = d.usage; if (d.userKeyProviders) me.userKeyProviders = d.userKeyProviders; me.totpEnabled = !!d.totpEnabled; me.pinSet = !!d.pinSet; renderTopbar(); }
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
    const when = localeStr(x.created_at);
    const until = x.status === 'approved' && x.payer_plan_until ? ` · ${t('admin_until')} ${localeDate(x.payer_plan_until)}` : '';
    return `<div class="admin-order">
      <div class="ao-who">${whoLine}</div>
      <div class="ao-line">${esc(planName(x.plan))} · ¥${x.amount_cny} · ${esc(x.months)}${t('months_unit')} · ${esc(when)}</div>
      <div class="ao-line">${t('status_label')}：${esc(payStatusName(x.status))}${esc(until)}</div>
      ${x.status === 'pending' ? `<div class="ao-actions">
        <button class="opt-pill" onclick="approveOrder('${adminToken}','${x.id}')">${t('admin_approve')}</button>
        <button class="opt-pill danger" onclick="rejectOrder('${adminToken}','${x.id}')">${t('admin_reject')}</button>
      </div>` : ''}
    </div>`;
  }).join('') || t('wallet_no_orders');
}
async function approveOrder(tok, id) {
  let d;
  try { d = await api('/api/admin/approve', { method: 'POST', headers: { 'X-Admin-Token': tok }, body: JSON.stringify({ id }) }); }
  catch (e) { return toast(e.message); }
  toast(t('admin_approved') + (d.plan_until ? '，' + t('admin_until') + ' ' + localeDate(d.plan_until) : ''));
  await renderAdminList();
  await refreshMe(); // 开通的是当前登录账号时，套餐标签立刻变 Plus，不用刷新页面
}
async function rejectOrder(tok, id) {
  if (!confirm(t('admin_reject_confirm'))) return;
  try { await api('/api/admin/reject', { method: 'POST', headers: { 'X-Admin-Token': tok }, body: JSON.stringify({ id }) }); }
  catch (e) { return toast(e.message); }
  toast(t('admin_rejected'));
  await renderAdminList();
}
