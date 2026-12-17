<p align="center">
  <img src="assets/brand/tikxel-logo.svg" alt="Tikxel UI logo" width="420" />
</p>

<p align="center">
  <strong>Atomic Tailwind CSS v4 source-first UI registry for WeChat Mini Programs (Skyline &amp; WebView) and Taro React.</strong>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/tikxel"><img alt="npm version" src="https://img.shields.io/npm/v/tikxel?style=flat-square&color=2563eb&logo=npm" /></a>
  <a href="https://github.com/tikxel/tikxel/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/tikxel/tikxel/ci.yml?style=flat-square&label=CI" /></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/github/license/tikxel/tikxel?style=flat-square" /></a>
  <a href="https://tikxel.github.io/ui"><img alt="Documentation" src="https://img.shields.io/badge/docs-tikxel.github.io%2Fui-0f172a?style=flat-square" /></a>
  <a href="https://tikxel.github.io/ui/r/index.json"><img alt="Registry items" src="https://img.shields.io/badge/registry-101%20items-14b8a6?style=flat-square" /></a>
  <a href="https://tikxel.github.io/ui/components/"><img alt="Public components" src="https://img.shields.io/badge/components-95%20public-0d9488?style=flat-square" /></a>
  <a href="https://tikxel.github.io/ui/llms.txt"><img alt="AI Ready" src="https://img.shields.io/badge/AI-llms.txt%20%2B%20JSON%20CLI-2563eb?style=flat-square" /></a>
</p>

<p align="center">
  <strong>English</strong>
  ·
  <a href="README.zh-CN.md">简体中文</a>
  ·
  <a href="https://tikxel.github.io/ui">Website &amp; Docs</a>
  ·
  <a href="https://tikxel.github.io/ui/components/">95 Components</a>
  ·
  <a href="CHANGELOG.md">Changelog</a>
</p>

# Tikxel

**Tikxel** is a shadcn-inspired, atomic **Tailwind CSS v4** component registry designed strictly for **WeChat Mini Program Skyline mode**, while remaining 100% compatible with **WebView** and **Taro React / H5**.

Instead of locking your app into an opaque black-box UI dependency, the [`tikxel`](https://www.npmjs.com/package/tikxel) CLI copies editable TypeScript component source, semantic design tokens, Taro primitives, and atomic utilities straight into your codebase — backed by a SHA-256 source lockfile (`tikxel.lock.json`) for safe, conflict-aware upgrades.

## Key Capabilities

- **Strictly Skyline-First, WebView-Compatible**: Every one of the 95 components is mechanically checked by CI guardrails (`check:ui:skyline`) for explicit flex directions (`flex-row`/`flex-col`), zero CSS Grid, zero flex `<Text>`, WXSS-safe shadows (`.tikxel-shadow`), native `Pressable` touch feedback, and app-tree `Layer` overlays.
- **Atomic Tailwind CSS v4 Architecture**: Built on `@theme static`, semantic HSL tokens (`bg-background`, `text-foreground`, `bg-primary`, `border-border`), 6 built-in themes (`default`, `dark`, `ocean`, `emerald`, `violet`, `warm`), `cva` variant recipes, `data-slot` anatomy, and a mobile-aware `tailwind-merge` (`cn()`) helper.
- **Source Ownership + Safe Upgrades**: Copy source directly into your repo with `tikxel add`, preview changes with `tikxel diff`, and upgrade safely with `tikxel update` without ever silently overwriting local edits.
- **Dual Host Targets (`taro` & `vpt`)**: Works out-of-the-box with standard Taro 4 (`@tarojs/components`) and `vite-plugin-taro` (`--target vpt`) with automatic `rem → rpx` scaling (`1rem = 32rpx`) and optional H5 normalization (`tikxel-h5.css`).
- **AI-Native by Design**: Ships with `AGENTS.md`, `CLAUDE.md`, `.cursor/rules/tikxel.mdc`, auto-generated `llms.txt`, `llms-full.txt`, `r/catalog.json`, `r/schema.json`, and structured `--json` CLI output (`tikxel list --json`, `tikxel info <name> --json`, `tikxel doctor --json`).

## Quick Start

Run from the root of any Taro React or VPT WeChat mini-program project:

```bash
# 1. Initialize tikxel.json, semantic tokens, and cn()
npx tikxel init --cwd . --yes

# 2. Add components (automatically resolves registry dependencies)
npx tikxel add button card dialog input --cwd .

# Or install all 95 public UI components
npx tikxel add --all --cwd .

# 3. Verify Skyline/WebView compatibility, dependencies, and imports
npx tikxel doctor --cwd .
```

Import the generated token stylesheet once from your global CSS entry:

```css
@import "tailwindcss";
@import "./styles/tikxel.css";
```

## CLI Reference (`tikxel`)

Published on npm as [`tikxel`](https://www.npmjs.com/package/tikxel) (Node.js `>= 20`):

| Command | Description |
| --- | --- |
| `tikxel init [--target taro\|vpt] [--cwd .] [--yes]` | Create `tikxel.json`, `tikxel.lock.json`, `src/lib/cn.ts`, and `src/styles/tikxel.css`. |
| `tikxel add <component... \| --all> [--cwd .]` | Copy component source and resolve all `registryDependencies`. |
| `tikxel update [--dry-run \| --check] [--force] [--cwd .]` | Atomically upgrade managed sources while protecting local modifications. |
| `tikxel diff [component...] [--json] [--cwd .]` | Show differences between local files and the current registry snapshot. |
| `tikxel info <component> [--json]` | Inspect component metadata, files, dependencies, and Skyline/WebView flags. |
| `tikxel list [--category <name>] [--search <term>] [--json]` | List or search available registry items, filterable by category or keyword. |
| `tikxel doctor [--json] [--cwd .]` | Check Skyline/WebView rules, CSS entry, dependencies, lockfile, and local imports. |
| `tikxel --version` | Print the installed CLI version. |

## Component Taxonomy (95 Public Components)

| Category | Count | Examples |
| --- | ---: | --- |
| **Actions** | 6 | `button`, `button-group`, `fab`, `toggle`, `toggle-group`, `swipe-action` |
| **Forms & Inputs** | 22 | `input`, `textarea`, `checkbox`, `switch`, `radio-group`, `select`, `combobox`, `date-picker`, `slider`, `rate`, `input-otp`, `image-picker` |
| **Layout & Structure** | 11 | `card`, `flex`, `grid`, `scroll-area`, `safe-area`, `resizable`, `separator`, `divider`, `collapsible`, `aspect-ratio`, `direction` |
| **Navigation** | 12 | `nav-bar`, `tab-bar`, `tabs`, `segmented-control`, `sidebar`, `breadcrumb`, `pagination`, `steps`, `command`, `menubar`, `navigation-menu`, `indexes` |
| **Overlays & Dialogs** | 13 | `dialog`, `alert-dialog`, `sheet`, `drawer`, `action-sheet`, `popover`, `tooltip`, `dropdown-menu`, `context-menu`, `hover-card`, `modal`, `curtain`, `float-layout` |
| **Feedback & Status** | 12 | `alert`, `toast`, `sonner`, `message`, `notice-bar`, `progress`, `skeleton`, `spinner`, `loading`, `activity-indicator`, `load-more`, `empty` |
| **Data Display** | 19 | `avatar`, `badge`, `tag`, `table`, `data-table`, `data-list`, `list`, `item`, `calendar`, `carousel`, `chart`, `accordion`, `timeline`, `countdown`, `icon`, `image`, `kbd`, `article`, `typography` |

Browse live interactive previews and source code at <https://tikxel.github.io/ui/components/>.

## Repository Architecture

```text
tikxel/
├── packages/
│   ├── ui/               # Canonical Tailwind v4 + Skyline/WebView UI source, tokens, primitives & tests
│   ├── registry/         # Registry builder, Zod schemas, JSON Schema, AI catalog & llms.txt generator
│   └── cli/              # npm package `tikxel` (CLI + self-contained versioned registry snapshot)
├── apps/
│   └── miniprogram/      # Taro React WeChat mini-program verification playground (Skyline + WebView)
├── docs/
│   ├── en/               # English technical documentation (default)
│   └── zh-CN/            # Chinese technical documentation
├── scripts/              # Mechanical CI guardrails (boundaries, components, tailwind, skyline)
├── assets/brand/         # Tikxel vector brand assets
├── AGENTS.md             # Canonical AI coding agent contract
├── CLAUDE.md             # Claude Code entry rules
├── DESIGN.md             # Visual & token governance specification (EN)
├── DESIGN.zh-CN.md       # Visual & token governance specification (ZH)
└── .cursor/rules/        # Cursor IDE guardrails
```

The standalone documentation website & public registry is hosted in [`tikxel/ui`](https://github.com/tikxel/ui) and deployed to <https://tikxel.github.io/ui>.

## Local Development & Verification

```bash
pnpm install
pnpm typecheck          # TypeScript checks across all packages
pnpm test               # Unit & contract tests across ui, registry, cli
pnpm check:ui           # Boundaries, component coverage, Tailwind & Skyline guardrails
pnpm registry:build     # Emit r/*.json, schema.json, catalog.json, llms.txt, llms-full.txt
pnpm build:cli          # Compile CLI and bundle versioned registry snapshot
pnpm build:miniprogram  # Build Taro WeChat mini-program verification playground
```

## Documentation Index

| Topic | English (Default) | 简体中文 |
| --- | --- | --- |
| Website & Explorer | <https://tikxel.github.io/ui> | <https://tikxel.github.io/ui/zh/> |
| Design System & Tokens | [`DESIGN.md`](DESIGN.md) | [`DESIGN.zh-CN.md`](DESIGN.zh-CN.md) |
| Architecture | [`docs/en/ARCHITECTURE.md`](docs/en/ARCHITECTURE.md) | [`docs/zh-CN/ARCHITECTURE.md`](docs/zh-CN/ARCHITECTURE.md) |
| Skyline & WebView Guide | [`docs/en/SKYLINE_AND_WEBVIEW.md`](docs/en/SKYLINE_AND_WEBVIEW.md) | [`docs/zh-CN/SKYLINE_AND_WEBVIEW.md`](docs/zh-CN/SKYLINE_AND_WEBVIEW.md) |
| Developer Guide | [`docs/en/DEVELOPER_GUIDE.md`](docs/en/DEVELOPER_GUIDE.md) | [`docs/zh-CN/DEVELOPER_GUIDE.md`](docs/zh-CN/DEVELOPER_GUIDE.md) |
| UI Rules | [`docs/en/UI_RULES.md`](docs/en/UI_RULES.md) | [`docs/zh-CN/UI_RULES.md`](docs/zh-CN/UI_RULES.md) |
| AI Coding Guide | [`docs/en/AI_GUIDE.md`](docs/en/AI_GUIDE.md) | [`docs/zh-CN/AI_GUIDE.md`](docs/zh-CN/AI_GUIDE.md) |
| Test Plan | [`docs/en/TEST_PLAN.md`](docs/en/TEST_PLAN.md) | [`docs/zh-CN/TEST_PLAN.md`](docs/zh-CN/TEST_PLAN.md) |
| Releasing & npm Automation | [`docs/en/RELEASING.md`](docs/en/RELEASING.md) | [`docs/zh-CN/RELEASING.md`](docs/zh-CN/RELEASING.md) |

## License

MIT © 2026 [Tikxel](https://github.com/tikxel). See [`LICENSE`](LICENSE).
