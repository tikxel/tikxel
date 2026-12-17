# 架构与设计原则

> 语言：[English](../en/ARCHITECTURE.md) · **简体中文**

Tikxel 吸收了现代 Tailwind 衍生 UI 生态（**shadcn/ui**、**Base UI**、**Catalyst**、**Tailwind CSS v4**）的最佳架构经验，并针对微信小程序的运行时边界进行了深度工程化收敛。

## 核心架构原则

1. **源码所有权优先于黑盒依赖**：不将团队长期绑定在难以改造的第三方运行时组件包中，而是通过 `tikxel` CLI 直接分发清晰可编辑的 TypeScript 组件源码。
2. **单一事实来源（DRY）**：
   - `packages/ui/src/styles/tokens.css` 统一管理所有语义色、字号尺度、控件尺寸、圆角与 Skyline 安全阴影。
   - `packages/ui/src/lib/size.ts` 将公开 `size` 属性（`sm | md | lg`）映射为静态可扫描的 Tailwind 原子类。
   - `packages/registry/src/manifest.ts` 与 `packages/registry/src/categories.ts` 统一驱动 Registry JSON、JSON Schema、AI 目录、`llms.txt` 与文档站数据。
3. **宿主抽象与依赖倒置（DIP）**：
   - 所有组件统一经由 `packages/ui/src/primitives/taro.ts` 引用宿主原语。
   - 当以 `--target vpt` 安装时，CLI 仅在一处（`packages/cli/src/layout.ts`）将 `@tarojs/components` 重写为 `virtual:taro/components`，将 `@tarojs/taro` 重写为 `virtual:taro/api`。
4. **原子化、防覆盖升级**：
   - `tikxel.lock.json` 记录所有受管文件的 SHA-256 摘要。
   - `tikxel update` 在落盘前先完整计算变更计划；一旦检测到业务本地修改且未显式传入 `--force`，整个升级安全中止，绝不产生半成品写入。
5. **机械化门禁替代口头约定**：
   - 通过四套自动化守卫（`check-ui-boundaries`、`check-ui-components`、`check-ui-tailwind`、`check-ui-skyline`）在 CI 中持续把关。

## 模块分层与依赖方向

```text
apps/miniprogram (实机验证台) ──▶ packages/ui (权威组件源码)
                                        ▲
packages/registry (清单与 Schema) ──────┘
        ▲
packages/cli (`tikxel` npm 包 —— 内置版本化 registry 快照)
        ▲
tikxel/ui (独立官网与公开 /r/*.json GitHub Pages 托管)
```
