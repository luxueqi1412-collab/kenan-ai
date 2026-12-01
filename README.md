# 柯南AI · 公开版骨架（v0.1.0）

目标：把 Muse 里的“柯南AI”做成能发给别人用的公开版。**现状：骨架已完成并本地实测通过，但还没有公开网址。**

## 现在能做什么

- `npm start` 本地跑起来：注册、登录、建对话、保存聊天记录、设置、订阅页、付款单、管理后台（第一位注册用户是站长，另设 `ADMIN_PASSWORD`）。
- 聊天接口已接好标准 API：Groq（免费）、Gemini（免费）、任意 OpenAI 兼容接口。
- 没配密钥时，聊天/图片/视频/OAuth/短信一律返回中文“未配置”，不假装能用。

## 现在不能做什么（不要对外宣称能）

- **没有公开网址。** 本仓库没有部署到任何服务器，`npm start` 只在本地 `http://localhost:3000`。
- **没配密钥就不能聊天。** 免费额度跑的是 Groq `gpt-oss-120b` / Gemini Flash，不是原应用里的 Fable/Opus/豆包模型；那些模型名在代码里只是档位标记，只有接口真的提供时才可用。
- **视频生成已接入多渠道聚合。** 智谱 CogVideoX-Flash（免费）+ Magic Hour 免费额度（LTX 2.5）+ SiliconFlow Wan 2.2（注册赠金）+ Replicate / fal / Gemini Veo / Hugging Face 付费渠道依次尝试、失败自动换下一个；免费账号每月限 3 条且只走免费渠道。不要用图片拼帧假装是真视频。
- **原应用的数据带不过来。** 账号、聊天记录、付款记录都留在 Muse 里，公开版从空数据库开始，所有人重新注册。
- 微信/QQ/Google 扫码登录、短信验证码：需站长自己申请 AppID/AppSecret/短信凭证后才可用。

## 选定的免费路线（已查 2026-11-30 的公开额度，部署前请再核对控制台）

| 层 | 选型 | 免费额度 | 限制 |
|---|---|---|---|
| 托管 | Render 免费 Web 服务 | 750 实例小时/月，512MB | 15 分钟无流量休眠，唤醒约 30–60 秒；官方说不建议生产用 |
| 前端 | 同一服务直接托管 `public/`（零成本） | — | — |
| 数据库 | Turso 免费层（libSQL/SQLite） | 5GB 存储，5 亿行读/月、1000 万行写/月 | 需另申请 token；本骨架默认先用本地 SQLite 文件顶着，Render 磁盘是临时的 |
| 聊天 | Groq 免费（首选） | gpt-oss-120b：30 请求/分钟、1000 请求/天、20 万 token/天（按组织计） | 超限返回 429；不是最强推理模型 |
| 聊天备选 | Gemini 免费 | 新项目建议 gemini-3.8-flash / 3.5-flash-lite，额度以 AI Studio 为准，很低（Flash 约 5 请求/分钟、20 请求/天量级） | 免费数据可能被用于改进产品；额度不保证 |
| 图片 | Pollinations（需 key） | 任务奖励额度；FLUX.1 schnell 约 0.002 美元/张 | Seedream 等高级模型需付费；免费图可能带水印 |
| 视频 | 无免费可靠方案 | — | 需付费视频服务 |

## 模型分层（2026-12-01 调研，额度以各厂商官网为准）

免费档只放确实有免费额度的模型；Plus 档放 2026 年底真正最强的那批模型；视频只接真能出逼真会动视频的模型（带原生动作，带声音的优先），幻灯片、拼帧、图片平移一律不算视频。没配 key 的渠道返回 503“未配置”，不挂假名字、不伪造回答。

### 免费聊天模型（无需绑卡，全部要 key——除了 Pollinations 匿名和 AI Horde 文本免 key）

| 模型 | 渠道 | 免费额度 | 申请处 | key 环境变量 |
|---|---|---|---|---|
| GPT-OSS 120B / 20B、Qwen3 27B | Groq | 30 次/分钟、1000 次/天 | console.groq.com | GROQ_API_KEY |
| Gemini 3 Flash | Google AI Studio | 15 次/分钟、1500 次/天 | aistudio.google.com | GEMINI_API_KEY |
| Qwen3 235B、GPT-OSS 120B | Cerebras | 30 次/分钟、100万 tokens/天，约 3000 tokens/秒 | cloud.cerebras.ai | CEREBRAS_API_KEY |
| Nemotron 3 Ultra | NVIDIA NIM | 40 次/分钟 | build.nvidia.com（需手机验证） | NVIDIA_API_KEY |
| GPT-4o-mini | ChatAnywhere（GitHub 开源项目 chatanywhere/GPT_API_free，45.7k stars） | 200 次/天 | 绑定 GitHub 领 key | CHATANYWHERE_API_KEY |
| Gemma 4 31B、Nemotron 3 Super | OpenRouter `:free` | 20 次/分钟、50 次/天 | openrouter.ai/keys | OPENROUTER_API_KEY |
| Pollinations（GPT-OSS 120B） | Pollinations（GitHub 开源项目 pollinations/pollinations） | 匿名 100 次/天/IP | 无需 key；有 key 在 enter.pollinations.ai 领 | OPENAI_API_KEY |
| Command A、Command A+ | Cohere（试用 key，OpenAI 兼容端点） | 1000 次/月、20 次/分钟 | cohere.com 注册即自动发试用 key | COHERE_API_KEY |
| Agnes 3.0 Flash | Agnes AI（新加坡，OpenAI 兼容端点） | 免费 key $0 限时推广，文本 20 次/分钟 | platform.agnes-ai.com 注册领 key | AGNES_API_KEY |
| 匿名文本（社区小模型，最后兜底） | AI Horde（志愿者 GPU 池） | 匿名免 key，排队慢 | 无需 key（aihorde.net） | — |
| GLM-4.7-Flash、GLM-4-Flash | 智谱 BigModel（国内站） | 免费，200K 上下文 | open.bigmodel.cn | ZHIPU_API_KEY |
| Qwen3 32B | SiliconFlow（硅基流动） | 注册赠金 ¥14（国内站）/ $1（国际站） | siliconflow.cn | SILICONFLOW_API_KEY |
| Llama 3.1 70B、Mixtral 8x7B | glhf.chat | 免费不限量 | glhf.chat 邮箱注册 | GLHF_API_KEY |
| Llama 3.3 70B、GPT-OSS 120B | SambaNova | 每模型 20 次/天（另送 $5 新账号试用额度，90 天有效） | cloud.sambanova.ai | SAMBANOVA_API_KEY |
| Llama 3.3 70B、Llama 3.1 8B | Cloudflare Workers AI | 免费 10000 Neurons/天 | dash.cloudflare.com（需 API Token + Account ID） | CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID |
| 免费自动路由（openrouter/free） | OpenRouter | 在所有免费模型里自动选一个可用的 | openrouter.ai/keys | OPENROUTER_API_KEY |
| Nemotron 3 Ultra 550B、Nemotron 3 Nano Reasoning、Ernie 5.5 Flash、Nemotron 3.5 Lightning | OpenRouter `:free`（第 5 轮新增，2026-12-01 实测 `:free` 列表定价 0） | 20 次/分钟、50 次/天（免费列表会轮换，未上线时自动兜底） | openrouter.ai/keys | OPENROUTER_API_KEY |

### 第 5 轮：质量与全站功能（2026-12-01）

- **联网搜索（RAG-lite）**：问题含“最新/今天/新闻/价格”等时效词时，先查 DuckDuckGo 公开 HTML（已真实验证可用）+ 维基百科摘要（免 key），摘要拼进 system prompt 再回答；查不到就静默跳过。`POST /api/search` 可测试。
- **复杂问题评审择优**：自动档复杂问题并行调最强两个已配置模型，再用最快模型当评审二选一；评审失败/超时取第一个成功的，全程超时保护，失败回落普通兜底链。`COMPLEX_JUDGE=0` 可关闭。
- **BYOK（用户自带 key）**：设置 → 安全凭证存储，填自己的免费 key（Groq/Cerebras/Gemini/OpenRouter/DeepSeek/ChatAnywhere/Cohere/Agnes/智谱/SiliconFlow/glhf/SambaNova/NVIDIA/Cloudflare/Pollinations/GitHub），AES-256-GCM 加密存库；服务端没配的渠道用它顶上，模型立刻显示已配置。
- **双重验证（TOTP）**：设置 → 安全 → 双重验证，验证器 App 扫码开启；登录时多一步 6 位验证码。**通行密钥（Passkeys）未接**：WebAuthn 需站长配置域名校验，浏览器端无法完整验证，页面已如实说明。
- **应用锁 PIN**：设置 → 应用锁，4–8 位数字 PIN（哈希存库），开站/闲置超时后要输 PIN 才能用，忘记 PIN 可退出登录重登。
- **推荐码**：注册时发 6 位码，被推荐人填码绑定；每成功邀请 1 人 +50 次/月，上限 +500。注册页可填码，设置 → 兑现推荐码可查计数与奖励。
- **参考照片**：设置 → 常规上传（≤400KB），图片生成时可选作参考图，走 Pollinations img2img（已真实验证可用，失败自动去掉参考图重试）。
- **资料库 / 项目**：侧边栏资料库看已生成的图片/视频（自动存库）；项目可给对话分组、按项目过滤。
- **Codex 代码助手**：设置 → Codex，生成/解释/修复/优化/写测试，流式出结果。**远程控制**：设置 → 远程控制，本站地址 + 二维码 + 已登录设备。**连接器**：网络搜索（内置可测）、GitHub（PAT 连接 + 仓库搜索）、Google Drive/Notion/Slack 需 OAuth（站长配置后可用，页内有免费开通步骤）。**钱包**：套餐/用量/我的付款单。**权限**：通知/麦克风/相机真实状态 + 请求按钮。**消息渠道**：浏览器通知/页面内提示 + 测试通知。**设备**：登录记录（IP/UA）+ 退出其他设备。**实时语音对话**：设置 → 语音开启，说话自动发、回答自动朗读。
- **仍需用户自己申请**：微信/QQ/Google 登录、短信验证码（入口保留，页内说明免费申请路径）；各渠道免费 key（站长或用户填，见 `.env.example` 与凭证存储页的申请入口）。

### 付费聊天模型（Plus 档，对标/超过 ChatGPT，需站长充值）

| 模型 | 渠道 | 备注 |
|---|---|---|
| Fable 5.2（DRACO 最强单模型） | OpenRouter | anthropic/claude-fable-5.2 |
| GPT-5.5、Opus 4.8、Gemini 3.1 Pro、GPT-6.1 Sol | OpenRouter | 按量计费 |
| Fusion（多模型并行+评审合成，DRACO 超过所有单模型） | OpenRouter | openrouter/fusion |
| DeepSeek V4 Pro | DeepSeek 官方 | 新账号送约 500万 tokens（30 天有效） |

### 图片

Pollinations 真实代理：Flux 免费无需 key（每月上限：免费 20 张、Plus 200 张、豆包 2000 张，只计成功生成的）；Seedream / Nano Banana 需 Pollinations 付费余额。

第 2 轮新增免费图片渠道（免费档都可用）：Cloudflare FLUX.1-schnell（免费 10000 Neurons/天，约 57 张/天，需 CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID）；AI Horde（真正免费、**免 key**，志愿者 GPU 池，512x512 约 1–3 分钟，慢但无限免费兜底）；智谱 CogView-3-Flash（免费，需 ZHIPU_API_KEY）。

第 3 轮新增免费图片渠道：Agnes Image 2.1 Flash（免费 key $0 限时，1K 约 20 次/分钟，需 AGNES_API_KEY）。

### 视频聚合（依次尝试，额度用完/报错自动换下一个；异步任务，202 + 轮询）

| 渠道 | 模型 | 额度/价格 | 申请处 |
|---|---|---|---|
| 智谱（免费档，首位） | CogVideoX-Flash | 免费（无公布上限） | open.bigmodel.cn |
| Magic Hour（免费档） | LTX 2.5 480p | 注册即送免费额度，无需绑卡 | magichour.ai |
| Agnes（免费档，第 3 位） | Video 2.5 Flash | 免费 key $0 限时推广，视频 1 次/分钟 | platform.agnes-ai.com |
| Replicate（付费） | Wan 3.0 | 480p $0.025/秒、720p $0.05/秒、1080p $0.10/秒，需绑支付方式 | replicate.com |
| fal（付费） | LTX 2.5 | 1080p 约 $0.04–0.06/秒 | fal.ai |
| SiliconFlow（注册赠金） | Wan 2.2 | 注册赠金 ¥14/$1，约 $0.29/条 | siliconflow.cn |
| Gemini Veo（付费） | Veo 3.1 Fast（带声音） | Fast $0.10/秒、Lite $0.05/秒、Standard $0.40/秒，无免费层 | 与 Gemini 共用 key |
| Hugging Face（付费额度） | Wan 2.1 | 2026 年秋起免费额度已取消，必须买额度或开 PRO | huggingface.co/settings/tokens |

每月上限：免费 3 条（`VIDEO_FREE_MONTHLY`，设为 0 可关掉免费视频）、Plus 30 条、豆包 100 条；超过 5 秒的视频需豆包。不接的渠道：Kling/Pika/Luma/Runway 网页版免费额度和 Google Flow 都是网页版、没有可调 API；Pollinations 视频官方文档未公布 REST 形态。

### 调研过但未接入的 GitHub 开源免费 API 项目

- **OVHcloud AI Endpoints（2026-12-01 线上实测已下线，已从模型列表移除）**：曾按第三方目录称“匿名 2 次/分钟/IP/模型、免 key”。真实端点验证：① 带占位符 `Authorization: Bearer anonymous` → 403 "Forbidden: authentication failed"；② 不带 Authorization 头时匿名确实能进（`GET /v1/models` 返回 200、33 个模型），但聊天接口在共享出口 IP 下持续 429（95 秒空闲后、从未调过的模型仍 429）；③ 有 key 的档要 Public Cloud 项目 + 绑支付方式、按量计费。另：`Qwen3-32B` 这个模型 ID 在 OVH 上不存在（404 model_not_found），真实 ID 是 `Qwen3.8-27B`。零 key 兜底只走 Pollinations。
- **Puter（HeyPuter/puter，开源）**：浏览器端 puter.js 可免 key 调用 GPT-5.5、Claude Opus 5.5、Gemini 3.1 Pro 等 400+ 模型（User-Pays：每个用户自己的 Puter 账号承担费用，每月免费额度未公开数额）；但服务端 OpenAI 兼容端点（`api.puter.com/puterai/openai/v1`）免费账号调用会返回 `402 subscription_required`，必须开付费订阅，所以服务端无法用它做共享免费渠道。
- **gpt4free（xtekky/gpt4free）**：抓取式免费调用，不可靠且有合规风险，不接。
- **one-api / new-api（songquanpeng/one-api、Calcium-Ion/new-api）**：只是 API 网关，本身不提供免费额度，仍需自己配各家 key。
- **Mistral La Plateforme（2026-12-01 核实，已失效，不接）**：旧资料（2026 年 10 月前）称 Experiment/Free 档约 1B tokens/月、全部模型；但官方文档（docs.mistral.ai/admin/billing-usage/usage-limits）明确说 Free mode 不再含 API 用量，调接口返回 402（code 2314），需开通 pay-as-you-go；多家 2026-11-18–11-30 的核查称该变化发生于 2026-11-01–11-05。
- **Chutes（2026-12-01 核实，已失效，不接）**：官网定价页 FAQ 明确“目前不提供免费层”，免费层已于 2026-03-15 取消。
- **Together / Fireworks / Nebius（2026-12-01 核实，不接）**：Together 官方计费文档称无免费试用、首次充值最低 $15；Fireworks 只有 $1 一次性赠金，2026-12-01 真实端点验证：`POST /inference/v1/chat/completions` 用真实模型名返回 404，且官网定价页不提免费额度；Nebius 试用 $1 但开户必须绑卡（用户无卡）。
- **Hyperbolic（2026-12-01 核实，不接）**：官方文档称免费档账号不能调推理 API，需一次性存 $5 升 Pro；旧端点 `api.hyperbolic.xyz` 已下线（404）。
- **Novita AI（2026-12-01 核实，不接）**：Ling 3.0/3.1 Flash 在 Novita 官网标价 $0.06/$0.18、$0.30/$0.90 每百万 tokens（2026-11-30 核实，8 月的“限时免费”已结束），不是免费渠道；$0 的 Ling 变体只在 OpenRouter `:free` 里（`inclusionai/ling-3.0-flash:free`），OpenRouter 免费渠道本服务已有。Novita 新账号的 $100 沙箱券是一次性赠金，不算持续免费额度。
- **GitHub Models（2026-12-01 核实，已下线，已从模型列表移除）**：一家免费额度追踪器称其已于 2026-07-30 下线；真实端点验证：带/不带 token 请求 `models.github.ai/inference/models` 和 `/inference/chat/completions` 都只返回纯文本 `OK`（`Content-Type: text/plain`），不是 JSON API 响应。
- **Hugging Face Spaces ZeroGPU 视频**（Wan / CogVideoX 官方 Space）：浏览器里免费，但服务端 Gradio API 调用不可靠（Space 休眠、排队、ZeroGPU 可能要求登录），不接。
- 免费额度清单类项目（仅作调研参考，不提供接口）：`cheahjs/free-llm-api-resources`、`dirk-makerhafen/AgentOne` 的免费层调研文档。

### DSH Go 是什么（2026-12-01 查证）

DSH Go（GitHub：`ccch1mneyyy/dsh-go`，AGPL-3.0，约 35k stars，最新 v1.6.0）是真实存在的开源项目，但它**不是 AI 服务**，而是 DeepSeek Harness（DeepSeek 官方开源智能体框架，`deepseek-ai/deepseek-harness`，MIT，`npx @deepseek-ai/dsh web` 本地跑）的**非官方 Android 客户端**：在手机里装一个 Linux 环境跑 DSH 引擎，或远程连电脑上的 DSH；聊天界面支持切换模型、图片输入、语音输入、工具审批、插件。它不提供任何模型或免费 API，模型请求走用户自己配的提供方、按自己的账号计费。所以它没有可“接进来”的服务端接口。本公开版已把它的功能对应实现：**语音输入**用浏览器原生语音识别（输入框麦克风按钮，免费、无需 key，Chrome/Edge 可用）；图片输入和模型切换本来就有；工具审批/智能体模式需要另外跑 DSH 服务并配付费 DeepSeek key，本服务不接。

## 快速开始（本地）

```bash
cp .env.example .env   # 填 JWT_SECRET、ADMIN_PASSWORD、GROQ_API_KEY
npm start              # 打开 http://localhost:3000
```

部署步骤见 [DEPLOY.md](DEPLOY.md)；需要用户提供的东西见 [CHECKLIST.md](CHECKLIST.md)。
