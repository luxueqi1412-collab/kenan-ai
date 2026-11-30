# 还缺用户提供的东西（清单）

> 代码里没有任何密钥、账号、域名。以下每项都必须由用户本人申请/填写，
> 不提供会怎样写在最后一列。

| # | 东西 | 去哪里申请 | 大概要花多少钱 | 不提供会怎样 |
|---|---|---|---|---|
| 1 | Groq API 密钥（聊天，首选） | GroqCloud 控制台，邮箱注册后在 API Keys 创建 | 免费；免费额度约 1000 请求/天、20 万 token/天（gpt-oss-120b） | 聊天返回 503“未配置”，别人打不开聊天 |
| 2 | Gemini API 密钥（聊天，备选） | Google AI Studio，用 Google 账号创建 | 免费；新项目额度很低 | 同上（备选，可不配） |
| 3 | Render 账号（托管） | render.com，用 GitHub 账号登录 | 免费；750 实例小时/月 | 没有公开网址，别人打不开 |
| 4 | GitHub 账号（放代码） | github.com，邮箱注册 | 免费 | Render 无法拉代码部署 |
| 5 | Turso 账号 + token（数据库，长期运行建议） | turso.tech，用 GitHub 登录 | 免费；5GB 存储 | 数据存在 Render 临时磁盘，重启/重部署可能丢失 |
| 6 | Pollinations API 密钥（图片） | enter.pollinations.ai，用 GitHub 登录后创建 key | 免费任务奖励额度起步；Seedream 等高级模型需付费 | 图片生成功能返回“未配置” |
| 7 | 视频服务 token（视频） | Replicate 等视频服务商 | 付费，按量计费（无可靠免费方案） | 视频生成功能返回“未配置”，不要用图片拼帧冒充 |
| 8 | 微信开放平台 AppID/AppSecret（微信登录） | 微信开放平台，需企业/实名认证 | 认证费约 300 元（以平台为准） | 微信扫码登录不可用，只能邮箱登录 |
| 9 | QQ 互联 AppID/AppSecret（QQ 登录） | QQ 互联，需实名认证 | 免费申请（以平台为准） | QQ 登录不可用 |
| 10 | Google OAuth Client ID/Secret（Google 登录） | Google Cloud Console | 免费 | Google 登录不可用 |
| 11 | 阿里云/腾讯云短信凭证（手机验证码） | 对应云厂商控制台 | 套餐包起步约几十元 | 手机验证码登录不可用 |
| 12 | 自定义域名（可选） | 域名注册商 | 约几十元/年起，需实名 | 可先用 Render 免费子域名，不影响使用 |

## 待开发（骨架 v0.1.0 之后，按顺序）

1. Turso 接入：把 `server.js` 里的本地 SQLite 换成 libSQL HTTP 客户端（需 Turso token 才能联调）。
2. 图片生成接通：Pollinations key 到位后补全 `/api/image` 调用并实测出图。
3. 头像上传：`/api/me/avatar` 目前只留了接口说明，需补 base64 入库 + `uploads/` 落盘。
4. 流式输出：现在聊天是整段返回后再显示；要改成 SSE 逐 token 流式，需上游支持流式。
5. 视频生成：等视频服务 token 到位后，按该服务商文档接入；免费路线不承诺。
6. 微信/QQ/Google OAuth 回调：凭证到位后补 `code → token → 建账号` 全流程并实测扫码登录。

## 特别提醒

- 原应用里的 Fable 5.2 / Opus 5.5 / 豆包 2.1 Pro / Seedream 5.0 Pro / Seedance 2.5
  是付费模型，没有免费额度；公开版免费起步只能跑 Groq/Gemini 的免费模型，
  想让别人用上那些最强模型，必须另买对应厂商的付费 API 额度。
- 免费额度是按“站长的一个 key、全站所有人共用”计的：Groq 免费每天约 1000 次请求，
  人一多当天就会被限流；要给很多人用，必须升级付费额度。
