# vis-story-app

一个轻量级的「故事 → 漫画 / 视频」生成应用：用 LLM 进行剧本/分镜/对白生成，并串联文生图、视频模型快速产出可编辑的漫画分镜或短视频草稿。项目同时提供 Web 端与浏览器扩展，方便从网页内容一键采集灵感并生成。

> 现状：仓库已完成 monorepo 基础工程、统一 UI（shadcn 风格组件）、以及基于 Vercel AI SDK 的 `/api/chat` 流式对话 Demo。文生图/视频生成相关能力会在此基础上扩展（README 中包含建议的目录与接口形态）。

## 你可以用它做什么

- **快速生成漫画分镜**：输入一句梗概 → 生成角色设定、场景设定、分镜脚本（每格的画面描述 + 镜头语言 + 台词）→ 调用文生图生成每格关键帧 → 导出为可编辑的分镜稿。
- **快速生成短视频草稿**：输入主题/脚本 → 生成镜头序列（shot list）→ 生成关键帧/参考图 → 调用视频模型生成片段 → 拼接字幕/旁白/配乐（可选）。
- **浏览器扩展采集灵感**：从网页文字/选中内容快速转成 prompt（可扩展为「一键生成分镜」或「继续写」）。

## Monorepo 结构

- `apps/web`：Web 应用（React + Vite + TailwindCSS + shadcn 风格 UI + Vercel AI SDK UI）
- `apps/extension`：浏览器扩展（Manifest V3，React + Vite + TailwindCSS + shadcn 风格 UI）
- `packages/ui`：共享 UI 组件与 `cn()` 工具（shadcn 组件风格）
- `api/chat.ts`：Vercel Serverless Function（Edge Runtime），流式 `/api/chat`

## 技术栈

- 构建：Vite + TypeScript + pnpm workspace + Turborepo
- UI：React + TailwindCSS + shadcn 风格组件（Radix + CVA）
- AI：Vercel AI SDK（`ai` / `@ai-sdk/openai` / `@ai-sdk/react`）
- 部署：Vercel（API 放在 `api/*`）

## 快速开始

### 1) 安装依赖

```bash
pnpm install
```

### 2) 配置环境变量

```bash
cp .env.example .env
```

`OPENAI_API_KEY` 为必填（用于 `/api/chat`）。

### 3) 本地启动（推荐）

本项目的 `/api/*` 是 Vercel 风格的 Serverless Functions，本地开发推荐用 `vercel dev` 拉起 API：

```bash
pnpm dlx vercel@latest dev
```

默认会在 `http://localhost:3000` 提供 `/api/chat`。

### 4) 启动 Web

```bash
pnpm dev:web
```

Web 开发服务器默认 `http://localhost:5173`，并将 `/api/*` 代理到 `http://localhost:3000`。

### 5) 启动 Extension（开发热更新）

```bash
pnpm dev:extension
```

在 Chrome 中打开 `chrome://extensions` → 开启「开发者模式」→「加载已解压的扩展程序」→ 选择 `apps/extension/dist`。

扩展默认请求 `http://localhost:3000/api/chat`；可通过 `apps/extension/.env` 配置：

```bash
VITE_API_BASE_URL=http://localhost:3000
```

## 部署到 Vercel

1. 将仓库导入 Vercel
2. 在 Vercel 项目的 Environment Variables 配置 `OPENAI_API_KEY`
3. 部署后：Web / Extension 可使用同一套 `/api/*`（扩展用 `VITE_API_BASE_URL` 指向线上域名）

## 规划中的能力（建议的接口与模块）

> 下面是建议形态，方便你后续按模块迭代；你也可以用同样的 Vercel AI SDK 统一管理不同 provider。

- **分镜生成（LLM）**
  - `POST /api/storyboard`：输入主题/梗概/角色约束 → 输出结构化分镜（JSON：scene/shot/panel/dialogue）
- **文生图**
  - `POST /api/image`：输入单格画面描述（含风格/角色一致性约束）→ 输出图片 URL（或直接返回 blob）
- **视频生成**
  - `POST /api/video`：输入 shot 描述 + 参考图 → 输出视频 URL（异步任务 + 轮询/回调）
- **资产与项目管理**
  - `POST /api/projects` / `GET /api/projects/:id`：保存脚本、分镜、图片、视频与元数据（可先用本地存储/云存储）

## 常用命令

- `pnpm dev`：并行启动 workspace 的 dev（按 turbo 配置）
- `pnpm dev:web`：只启动 Web
- `pnpm dev:extension`：只启动扩展
- `pnpm typecheck`：全仓库 TS 类型检查
- `pnpm build`：构建 Web 与扩展

## 备注

- 当前 Demo 使用 `api/chat.ts` 中的 `openai("gpt-4o-mini")`，你可以按需替换为其它模型或 provider。
- 扩展的 `host_permissions` 已包含 `http://localhost:3000/*` 与 `https://*/*`，上线前建议收敛权限范围。
