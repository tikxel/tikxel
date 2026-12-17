# UI Rules

> Language: **English** · [简体中文](../zh-CN/UI_RULES.md)

## Required

- Canonical shared UI components live in `packages/ui/src/components`.
- Consume host primitives exclusively via `packages/ui/src/primitives` (`@tarojs/components` bridged through `taro.ts`).
- Style exclusively with semantic token utilities (`bg-background`, `text-foreground`, `bg-primary`, `border-border`) and Skyline-safe Tailwind utilities.
- Define reusable variants with `class-variance-authority` (`cva`) and export variant recipes where helpful.
- Merge classes using `cn()` from `packages/ui/src/lib/cn.ts`.
- Expose `data-slot`, `data-state`, `data-disabled`, `data-invalid`, `data-loading`, and `data-size` attributes where applicable.
- Explicitly specify `flex-row` or `flex-col` on every `flex` / `inline-flex` container.
- Use `min-h-control-md` (`72rpx`) or `min-h-control-lg` (`88rpx`) for interactive touch controls.

## Forbidden Inside `packages/ui`

- `@radix-ui/*`, `@nutui/*`, `antd-mobile`, `vant`, `taro-ui`, `lucide-react`
- `window`, `document`, `ReactDOM`, `HTMLElement`, `createPortal`
- Raw hex colors inside JSX `className` strings
- `grid-cols-*`, `space-x-*`, `space-y-*`, `divide-x-*`, `divide-y-*`, `translate-*`, `backdrop-blur`
- Tailwind v4 layered `shadow-sm/md/lg/xl/2xl` (use `.tikxel-shadow`) or `ring-*` (use `border-*`)
- `hover:` or `active:` CSS pseudo-variants (use `<Pressable hoverClass="...">`)
- `flex` or `inline-flex` on `<Text>`
