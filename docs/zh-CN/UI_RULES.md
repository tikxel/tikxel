# UI 编码规范

> 语言：[English](../en/UI_RULES.md) · **简体中文**

## 必须遵守

- 所有共享组件源码统一存放在 `packages/ui/src/components`。
- 宿主原语只能经由 `packages/ui/src/primitives`（通过 `taro.ts` 桥接 `@tarojs/components`）引入。
- 样式严格使用语义化 Token 类（`bg-background`、`text-foreground`、`bg-primary`、`border-border`）和 Skyline 安全原子类。
- 复用型组件变体使用 `class-variance-authority`（`cva`），并尽量导出 `*Variants` 供业务组合。
- 条件类名合并统一使用 `packages/ui/src/lib/cn.ts` 中的 `cn()`。
- 通过 `data-slot`、`data-state`、`data-disabled`、`data-invalid`、`data-loading`、`data-size` 暴露结构与交互状态。
- 每个 `flex` / `inline-flex` 容器必须显式声明 `flex-row` 或 `flex-col`。
- 交互控件优先采用 `min-h-control-md`（`72rpx`）或 `min-h-control-lg`（`88rpx`）触控高度。

## `packages/ui` 内严禁出现

- `@radix-ui/*`、`@nutui/*`、`antd-mobile`、`vant`、`taro-ui`、`lucide-react`
- `window`、`document`、`ReactDOM`、`HTMLElement`、`createPortal`
- JSX `className` 字符串中的裸十六进制色值
- `grid-cols-*`、`space-x-*`、`space-y-*`、`divide-x-*`、`divide-y-*`、`translate-*`、`backdrop-blur`
- Tailwind v4 多层 `shadow-sm/md/lg/xl/2xl`（改用 `.tikxel-shadow`）或 `ring-*`（改用 `border-*`）
- `hover:` 或 `active:` 伪类变体（改用 `<Pressable hoverClass="...">`）
- 在 `<Text>` 上使用 `flex` 或 `inline-flex`
