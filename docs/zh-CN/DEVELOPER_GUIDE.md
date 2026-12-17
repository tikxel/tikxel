# 开发者指南

> 语言：[English](../en/DEVELOPER_GUIDE.md) · **简体中文**

## 在业务项目中快速接入

```bash
npx tikxel init --cwd . --yes
npx tikxel add button input card dialog --cwd .
npx tikxel doctor --cwd .
```

`tikxel init` 会生成：

- `tikxel.json` — 项目路径别名、宿主模式（`taro` 或 `vpt`）与 CSS 入口
- `tikxel.lock.json` — 受管文件的 SHA-256 指纹锁，用于安全升级
- `src/lib/cn.ts` 与 `src/lib/size.ts` — 移动端 Tailwind 合并与尺寸映射工具
- `src/styles/tikxel.css` 与 `src/styles/tikxel-h5.css` — 语义化 Tailwind v4 Token 与 H5 宿主复位样式表

在全局样式入口中引入一次 `tikxel.css`：

```css
@import "tailwindcss";
@import "./styles/tikxel.css";
```

## 安全升级组件源码

当 `tikxel` 发布新版本时，可按以下流程升级：

```bash
npx tikxel diff --cwd .
npx tikxel update --dry-run --cwd .
npx tikxel update --cwd .
```

在 CI 中可运行 `npx tikxel update --check --cwd .` 校验受管文件是否漂移。若存在业务本地修改，升级会自动中止以保护你的改动（除非显式传入 `--force`）。

## VPT 与双端模式

对于 `vite-plugin-taro` 项目，`tikxel init` 会自动识别（或显式指定 `--target vpt`）。全局只加载一次 `styles/tikxel.css`，H5 入口额外加载 `styles/tikxel-h5.css`。在页面根节点挂载 `.tikxel-theme`，并将业务品牌覆盖样式放在独立 CSS 文件中于组件样式之后加载。

## 参与仓库贡献

1. 同步更新 `packages/registry/src/manifest.ts` 与 `packages/registry/src/categories.ts`。
2. 按 `docs/zh-CN/UI_RULES.md` 在 `packages/ui/src/components/<name>.tsx` 实现组件。
3. 补齐 API 行为、`data-*` 状态属性、语义 Token 类与 Skyline/WebView 兼容测试。
4. 在 `apps/miniprogram` 中补充或更新对应 demo 页面。
5. 提交前运行完整验证套件。
