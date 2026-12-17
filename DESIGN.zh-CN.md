# Tikxel 设计规范与视觉治理

> 语言：[English](DESIGN.md) · **简体中文**

本文档定义 **Tikxel** 的视觉、语义 Token、移动端尺度与交互治理规范，用于保持 `packages/ui`、`packages/registry`、`apps/miniprogram` 与官网文档在微信小程序 **Skyline**、**WebView** 与 **H5** 上的一致性。

## 设计定位

Tikxel 是触控优先、原子化的移动端组件底座：克制、规范、Token 驱动，并在源码安装后极易二次定制。它融合了 **shadcn/ui** 的语义 Token 清晰度与 **微信小程序 Skyline + Taro React** 的严格布局与 WXSS 边界。

## 语义化 Token 词汇表

所有表面与控件统一采用 `packages/ui/src/styles/tokens.css` 中的紧凑 HSL 语义词表：

```text
background / foreground
card / card-foreground
popover / popover-foreground
primary / primary-foreground
secondary / secondary-foreground
muted / muted-foreground
accent / accent-foreground
destructive / destructive-foreground
border / input / ring
```

反馈类组件（`alert`、`toast`、`message`、`sonner`）可使用配套的 4 组语义反馈类（`.tikxel-surface-info`、`.tikxel-surface-success`、`.tikxel-surface-warning`、`.tikxel-surface-destructive`），在亮色与暗色主题下均由 `--tikxel-*` 变量驱动。

## 移动端设计尺度（`1rem = 32rpx`）

微信小程序构建（`rem2rpx: true`）与 H5 共用同一套 Tailwind v4 标尺：

- **7 级字号体系**：
  - `text-2xs`：`0.625rem`（`20rpx`）— 元信息与紧凑徽标
  - `text-xs`：`0.6875rem`（`22rpx`）— 辅助说明与脚注
  - `text-sm`：`0.75rem`（`24rpx`）— 次级内容与标签
  - `text-base`：`0.8125rem`（`26rpx`）— 默认正文
  - `text-md`：`0.875rem`（`28rpx`）— 卡片标题与强调文本
  - `text-lg`：`0.9375rem`（`30rpx`）— 分区标题
  - `text-xl`：`1.0625rem`（`34rpx`）— 页面标题
- **4 级控件触控尺度**：
  - `control-xs`：`1.5rem`（`48rpx`）— 行内微控件
  - `control-sm`：`1.75rem`（`56rpx`）— 紧凑控件
  - `control-md`：`2.25rem`（`72rpx`）— 标准输入框与次按钮
  - `control-lg`：`2.75rem`（`88rpx`）— 主行动按钮与弹窗操作区
- **圆角体系**：`radius-sm`、`radius-md`（`--radius: 0.5rem`）、`radius-lg`、`radius-xl`、`radius-2xl`。
- **阴影与层级**：统一使用 `.tikxel-shadow` 与 `.tikxel-fab-shadow`，避免 Tailwind v4 多层 `shadow-*` 生成 `color-mix()` 导致 Skyline 渲染失效。

## 内置主题

在页面根节点同时挂载 `.tikxel-theme` 与任意主题类即可实时切换：

- `.theme-default` — 经典冷静钴蓝基线主题
- `.dark` / `.theme-dark` — 高对比度深色模式
- `.theme-ocean` — 海洋蓝灰文档与业务主题
- `.theme-emerald` — 清新翡翠绿主题
- `.theme-violet` — 紫罗兰创意主题
- `.theme-warm` — 温暖陶土产品主题

## 组件结构与槽位契约

借鉴现代 Tailwind v4 UI 架构经验：

1. 提供语义 `data-slot` 标记（如 `data-slot="card"`、`data-slot="badge"`、`data-slot="input"`、`data-slot="layer-content"`）。
2. 通过 `data-state`、`data-disabled`、`data-invalid`、`data-loading`、`data-size` 暴露交互状态。
3. 导出 `cva` 变体函数（`buttonVariants`、`badgeVariants`、`tagVariants`、`alertVariants`、`controlButtonVariants`）方便业务复用样式配方。
4. 所有弹层组件（`Dialog`、`AlertDialog`、`Sheet`、`Drawer`、`ActionSheet`、`Modal`、`Curtain`）基于应用树 `Layer` 与 `popover` 表面 Token 实现。

## Skyline 与 WebView 双引擎规则

- 每个 `flex` / `inline-flex` 容器必须显式声明 `flex-row` 或 `flex-col`。
- 禁止在 `<Text>` 上使用 `flex` / `inline-flex`，需要弹性容器时使用 `<Box>`。
- 使用 `gap-*` 替代 `space-x-*` / `space-y-*` 和 `divide-*`。
- 使用 `border-*` 替代 `ring-*`。
- 使用 `<Pressable hoverClass="...">` 替代 CSS `hover:` / `active:`。
- 推荐主操作触控高度为 `72rpx`–`88rpx`（`min-h-control-md` / `min-h-control-lg`），相邻按钮间距为 `16rpx`–`24rpx`。
