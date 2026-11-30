# 公开部署步骤（免费路线）

> 前提：以下步骤都需要用户本人的账号操作，**不要替用户注册、不要用别人的账号**。
> 部署完成后，公开版和 Muse 里的原应用是两个独立系统，数据不互通。

## 1. 准备代码仓库（免费）

1. 在 GitHub 注册账号（免费，邮箱即可）。
2. 新建一个私有仓库，把本目录 `kenan-ai-public/` 的内容推上去。**不要提交填好密钥的 `.env`**（已在 `.gitignore` 里）。

## 2. 申请聊天密钥（至少一个，免费）

**首选 Groq：**
1. 打开 GroqCloud（console.groq.com），用邮箱注册（免费，无需信用卡——以注册页为准）。
2. 在 API Keys 里创建一个 key，复制下来。
3. 记下免费额度：gpt-oss-120b 约 1000 请求/天、20 万 token/天（按组织计，超限 429）。

**备选 Gemini：**
1. 打开 Google AI Studio（aistudio.google.com），用 Google 账号登录。
2. 创建 API key，复制下来。新项目用 `gemini-3.8-flash` 或 `gemini-3.5-flash-lite`。

## 3. 申请数据库（免费，长期运行建议做）

1. 打开 Turso（turso.tech），用 GitHub 账号登录（免费）。
2. 创建一个数据库，拿到 `libsql://...` 地址和 auth token。
3. 把 `DATABASE_URL` / `TURSO_AUTH_TOKEN` 填进部署环境变量。
4. 注意：本骨架 v0.1.0 默认用本地 SQLite 文件；如果不配 Turso，Render 免费层重启/重部署会丢数据。Turso 的接入代码是下一步要补的（见 CHECKLIST“待开发”），本地 SQLite 先用于验证流程。

## 4. 部署到 Render（免费）

1. 打开 Render（render.com），用 GitHub 账号登录（免费，无需信用卡）。
2. New → Web Service → 选第 1 步的仓库；Render 会识别 `render.yaml`。
3. 在 Environment 里填：`JWT_SECRET`（随机长字符串）、`ADMIN_PASSWORD`（只有站长知道）、`LLM_PROVIDER=groq`、`GROQ_API_KEY`。
4. 部署完成后 Render 给一个免费子域名（形如 `https://kenan-ai-public.onrender.com`，具体由 Render 分配，**不要提前编造**）。
5. 首次访问：免费服务 15 分钟无流量会休眠，第一次打开约等 30–60 秒。

## 5. 部署后验证（必须逐项打勾）

- [ ] 打开网址能看到登录页
- [ ] 注册一个账号能登录（第一位即站长）
- [ ] 发一条消息能收到真实模型回复（不是“未配置”）
- [ ] 刷新后聊天记录还在
- [ ] 免费账号点 Plus 模型提示升级；创建付款单后管理后台能看到并通过开通

## 6. 自定义域名（可选，付费）

Render 免费层支持绑定自定义域名，但域名本身要另外购买（约几十元/年起，实名），并在域名商处做 DNS 解析。本步骤不做也完全可以先用 Render 的免费子域名。
