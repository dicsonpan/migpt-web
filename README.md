# MiGPT-Next Web

小米音箱接入 Google Gemini 的 Web 配置面板，基于 [MiGPT-Next](https://github.com/idootop/migpt-next)。

## 功能

- 可视化配置小米账号、音箱设备
- 预填 Google Gemini OpenAI 兼容接口，只需填入 API Key
- 支持切换 Gemini 2.5 Flash / Pro 等模型
- 自定义系统提示词、触发关键词、上下文长度
- 实时查看运行日志
- 支持环境变量自动启动（适合服务器部署）

## 部署方式

### 方式一：Render（推荐，免费）

1. Fork 本项目到你的 GitHub
2. 在 [Render](https://render.com) 创建账号，选择 "New Web Service"
3. 连接你的 GitHub 仓库
4. Render 会自动检测 `render.yaml` 配置
5. 添加环境变量（见下方），点击部署

部署后设置一个免费的 cron 保活服务（防止 15 分钟休眠）：
- 访问 [cron-job.org](https://cron-job.org)，创建一个每 14 分钟访问 `https://你的域名/api/health` 的定时任务

### 方式二：Fly.io

```bash
# 安装 flyctl
brew install flyctl

# 登录
fly auth login

# 创建并部署
fly launch --name migpt-web
fly secrets set MI_USER_ID=xxx MI_PASSWORD=xxx MI_DID=xxx GEMINI_API_KEY=xxx
fly deploy
```

### 方式三：本地运行

```bash
npm install
npm run dev
```

打开 http://localhost:3000 在网页上填写配置即可。

## 环境变量（服务器部署用）

在 Render / Fly.io 上部署时，通过环境变量配置可实现开机自动启动：

| 变量名 | 必填 | 说明 |
|--------|------|------|
| `MI_USER_ID` | ✅ | 小米 ID（数字） |
| `MI_PASSWORD` | ✅* | 小米账号密码 |
| `MI_PASS_TOKEN` | ✅* | passToken（与密码二选一） |
| `MI_DID` | ✅ | 音箱在米家中的名称 |
| `GEMINI_API_KEY` | ✅ | Google AI Studio API Key |
| `GEMINI_MODEL` | ❌ | 模型名称，默认 gemini-2.5-flash-preview-05-20 |
| `GEMINI_BASE_URL` | ❌ | API 地址，默认 Google Gemini |
| `SYSTEM_PROMPT` | ❌ | 系统提示词 |
| `HISTORY_MAX_LENGTH` | ❌ | 历史消息数，默认 10 |
| `CALL_AI_KEYWORDS` | ❌ | 触发关键词，逗号分隔，默认 "请,你" |

> *密码和 passToken 至少填一个

## 获取 Google Gemini API Key

1. 访问 [Google AI Studio](https://aistudio.google.com/apikey)
2. 创建 API Key
3. 填入环境变量或网页配置

## 获取小米账号信息

- **小米 ID**：小米账号 → 个人信息 → 小米 ID（一串数字）
- **音箱名称**：米家 App 中设备的名称
- **passToken**：密码登录失败时，参考 [这里](https://github.com/idootop/migpt-next/issues/4) 获取
