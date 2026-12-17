<p align="center">
  <img src="assets/brand/tikxel-logo.svg" alt="Tikxel UI 徽标" width="420" />
</p>

<p align="center">
  <strong>面向微信小程序（Skyline &amp; WebView 双引擎）与 Taro React 的原子化 Tailwind CSS v4 源码级 UI 组件库。</strong>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/tikxel"><img alt="npm version" src="https://img.shields.io/npm/v/tikxel?style=flat-square&color=2563eb&logo=npm" /></a>
  <a href="https://github.com/tikxel/tikxel/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/tikxel/tikxel/ci.yml?style=flat-square&label=CI" /></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/github/license/tikxel/tikxel?style=flat-square" /></a>
  <a href="https://tikxel.github.io/ui/zh/"><img alt="中文文档" src="https://img.shields.io/badge/docs-tikxel.github.io%2Fui-0f172a?style=flat-square" /></a>
  <a href="https://tikxel.github.io/ui/r/index.json"><img alt="Registry items" src="https://img.shields.io/badge/registry-101%20items-14b8a6?style=flat-square" /></a>
  <a href="https://tikxel.github.io/ui/zh/components/"><img alt="公开组件" src="https://img.shields.io/badge/components-95%20public-0d9488?style=flat-square" /></a>
  <a href="https://tikxel.github.io/ui/llms.txt"><img alt="AI Ready" src="https://img.shields.io/badge/AI-llms.txt%20%2B%20JSON%20CLI-2563eb?style=flat-square" /></a>
</p>

<p align="center">
  <a href="README.md">English</a>
  ·
  <strong>简体中文</strong>
  ·
  <a href="https://tikxel.github.io/ui/zh/">官方网站与文档</a>
  ·
  <a href="https://tikxel.github.io/ui/zh/components/">95 个组件</a>
  ·
  <a href="CHANGELOG.md">更新日志</a>
</p>

# Tikxel

**Tikxel** 是一套面向 **微信小程序 Skyline 渲染模式** 严格设计、同时 100% 兼容 **WebView** 与 **Taro React / H5** 的 shadcn 风格原子化 **Tailwind CSS v4** 源码分发组件库。

你无需长期受限于黑盒第三方组件包：通过 [`tikxel`](https://www.npmjs.com/package/tikxel) CLI 将可编辑的 TypeScript 组件源码、语义化设计 Token、Taro 原语桥接与原子化工具复制到业务仓库，并结合 `tikxel.lock.json` 的 SHA-256 指纹锁机制实现安全、防覆盖的原子升级。

## 核心能力

- **严格遵循 Skyline，全面兼容 WebView**：全部 95 个公开组件通过 CI 自动化门禁（`check:ui:skyline`）强制校验：所有 `flex` 容器显式声明主轴方向（`flex-row`/`flex-col`）、禁用 CSS Grid、禁用 `<Text>` 弹性容器、采用 WXSS 安全阴影（`.tikxel-shadow`）、原生 `Pressable` 按压反馈以及应用树 `Layer` 弹层体系。
- **原子化 Tailwind CSS v4 架构**：基于 `@theme static`、紧凑语义化 HSL Token（`bg-background`、`text-foreground`、`bg-primary`、`border-border`）、内置 6 套主题（`default`、`dark`、`ocean`、`emerald`、`violet`、`warm`）、导出式 `cva` 变体、`data-slot` 槽位解剖结构及移动端定制 `tailwind-merge`（`cn()`）。
- **源码所有权与安全升级**：使用 `tikxel add` 复制组件源码，使用 `tikxel diff` 对比本地修改，使用 `tikxel update` 原子升级——绝不会静默覆盖你的业务定制代码。
- **双宿主目标（`taro` 与 `vpt`）**：原生支持标准 Taro 4（`@tarojs/components`）与 `vite-plugin-taro`（`--target vpt`），自动完成 `rem → rpx`（`1rem = 32rpx`）换算并提供可选的 H5 宿主复位样式表（`tikxel-h5.css`）。
- **AI 原生友好**：仓库内置 `AGENTS.md`、`CLAUDE.md`、`.cursor/rules/tikxel.mdc`，由构建链路自动生成 `llms.txt`、`llms-full.txt`、`r/catalog.json`、`r/schema.json`，并提供 `--json` 结构化 CLI 输出供 AI Coding Agent 直接消费。

## 快速开始

在 Taro React 或 VPT 微信小程序项目根目录运行：

```bash
# 1. 初始化 tikxel.json、语义化 Token CSS 和 cn() 工具
npx tikxel init --cwd . --yes

# 2. 按需安装组件（自动解析并安装所有 registry 依赖）
npx tikxel add button card dialog input --cwd .

# 或一次性安装全部 95 个公开 UI 组件
npx tikxel add --all --cwd .

# 3. 检查 Skyline / WebView 兼容性、依赖与本地导入
npx tikxel doctor --cwd .
```

在全局样式入口中引入一次生成的 Token 文件：

```css
@import "tailwindcss";
@import "./styles/tikxel.css";
```

## CLI 命令总览（`tikxel`）

已发布至 npmjs 包 [`tikxel`](https://www.npmjs.com/package/tikxel)（要求 Node.js `>= 20`）：

| 命令 | 说明 |
| --- | --- |
| `tikxel init [--target taro\|vpt] [--cwd .] [--yes]` | 生成 `tikxel.json`、`tikxel.lock.json`、`src/lib/cn.ts` 与 `src/styles/tikxel.css`。 |
| `tikxel add <component... \| --all> [--cwd .]` | 复制组件源码并自动解析安装全部 `registryDependencies`。 |
| `tikxel update [--dry-run \| --check] [--force] [--cwd .]` | 原子升级受管源码并保护本地修改不被意外覆盖。 |
| `tikxel diff [component...] [--json] [--cwd .]` | 对比本地已安装文件与最新 registry 快照的差异。 |
| `tikxel info <component> [--json]` | 查看组件元信息、文件列表、依赖与 Skyline/WebView 兼容标记。 |
| `tikxel list [--category <name>] [--search <term>] [--json]` | 列出或搜索全部可安装组件，支持按分类、关键词筛选与 JSON 输出。 |
| `tikxel doctor [--json] [--cwd .]` | 检查 Skyline/WebView 规则、CSS 入口、依赖、锁文件与悬空导入。 |
| `tikxel --version` | 输出当前安装的 CLI 版本号。 |

## 仓库目录结构

```text
tikxel/
├── packages/
│   ├── ui/               # 权威 Tailwind v4 + Skyline/WebView 组件源码、Token、原语与单测
│   ├── registry/         # Registry 构建器、Zod 校验、JSON Schema、AI 目录与 llms.txt 生成器
│   └── cli/              # npmjs 发布包 `tikxel`（CLI + 内置版本化 registry 快照）
├── apps/
│   └── miniprogram/      # Taro React 微信小程序实机验证台（支持 Skyline + WebView）
├── docs/
│   ├── en/               # 英文技术文档（默认）
│   └── zh-CN/            # 中文技术文档
├── scripts/              # 自动化 CI 守卫脚本（边界、组件覆盖、Tailwind、Skyline）
├── assets/brand/         # Tikxel 矢量品牌资产
├── AGENTS.md             # AI 编程 Agent 权威规则手册
├── CLAUDE.md             # Claude Code 快捷规则入口
├── DESIGN.md             # 视觉与 Token 治理规范（英文）
├── DESIGN.zh-CN.md       # 视觉与 Token 治理规范（中文）
└── .cursor/rules/        # Cursor IDE 规则集
```

独立介绍网站与公开 Registry 托管于 [`tikxel/ui`](https://github.com/tikxel/ui)，线上访问地址：<https://tikxel.github.io/ui/zh/>。

## 本地开发与验证

```bash
pnpm install
pnpm typecheck          # 全仓 TypeScript 类型检查
pnpm test               # 运行 ui、registry、cli 全部单元测试与契约测试
pnpm check:ui           # 运行边界、组件覆盖、Tailwind 与 Skyline 四重守卫
pnpm registry:build     # 构建 r/*.json、schema.json、catalog.json、llms.txt、llms-full.txt
pnpm build:cli          # 编译 CLI 并打包内置版本化 registry 快照
pnpm build:miniprogram  # 构建 Taro 微信小程序验证台
```

## 文档导航

| 主题 | English（默认） | 简体中文 |
| --- | --- | --- |
| 官方网站与组件浏览器 | <https://tikxel.github.io/ui> | <https://tikxel.github.io/ui/zh/> |
| 设计规范与 Token 模型 | [`DESIGN.md`](DESIGN.md) | [`DESIGN.zh-CN.md`](DESIGN.zh-CN.md) |
| 架构与设计原则 | [`docs/en/ARCHITECTURE.md`](docs/en/ARCHITECTURE.md) | [`docs/zh-CN/ARCHITECTURE.md`](docs/zh-CN/ARCHITECTURE.md) |
| Skyline 与 WebView 双引擎指南 | [`docs/en/SKYLINE_AND_WEBVIEW.md`](docs/en/SKYLINE_AND_WEBVIEW.md) | [`docs/zh-CN/SKYLINE_AND_WEBVIEW.md`](docs/zh-CN/SKYLINE_AND_WEBVIEW.md) |
| 开发者指南 | [`docs/en/DEVELOPER_GUIDE.md`](docs/en/DEVELOPER_GUIDE.md) | [`docs/zh-CN/DEVELOPER_GUIDE.md`](docs/zh-CN/DEVELOPER_GUIDE.md) |
| UI 编码规则 | [`docs/en/UI_RULES.md`](docs/en/UI_RULES.md) | [`docs/zh-CN/UI_RULES.md`](docs/zh-CN/UI_RULES.md) |
| AI 编程与 Agent 接入指南 | [`docs/en/AI_GUIDE.md`](docs/en/AI_GUIDE.md) | [`docs/zh-CN/AI_GUIDE.md`](docs/zh-CN/AI_GUIDE.md) |
| 测试与验收计划 | [`docs/en/TEST_PLAN.md`](docs/en/TEST_PLAN.md) | [`docs/zh-CN/TEST_PLAN.md`](docs/zh-CN/TEST_PLAN.md) |
| 自动化发布指南 | [`docs/en/RELEASING.md`](docs/en/RELEASING.md) | [`docs/zh-CN/RELEASING.md`](docs/zh-CN/RELEASING.md) |

## 开源协议

MIT © 2026 [Tikxel](https://github.com/tikxel)，详见 [`LICENSE`](LICENSE)。
