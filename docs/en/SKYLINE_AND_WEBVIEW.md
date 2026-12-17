# Skyline & WebView Dual-Engine Guide

> Language: **English** · [简体中文](../zh-CN/SKYLINE_AND_WEBVIEW.md)

Tikxel is engineered strictly for WeChat Mini Program **Skyline** rendering mode while remaining 100% compatible with legacy **WebView** and **Taro H5**.

## Why Dual-Engine Parity Matters

WeChat's **Skyline** engine delivers native-grade 60fps gestures and lower memory overhead, but it implements a disciplined subset of CSS and layout semantics compared to WebView. Without explicit guardrails, standard Tailwind CSS v4 components break silently when switching between Skyline and WebView.

## Critical Differences Handled by Tikxel

| Area | WebView / Browser | WeChat Skyline | Tikxel Rule & Solution |
| --- | --- | --- | --- |
| Default `display: flex` axis | `flex-direction: row` | `flex-direction: column` | Every `flex` / `inline-flex` container explicitly declares `flex-row` or `flex-col` (enforced by `check:ui:skyline`). |
| `<Text>` layout | Can behave like block/flex | Pure inline text node | Never apply `flex` / `inline-flex` on `<Text>`; wrap in `<Box>` (`Badge`, `AvatarFallback`, etc.). |
| CSS Grid | Supported | Unsupported (`grid-cols-*` fails) | Use flex wrap + token column widths (`w-column-2`, `w-column-3`, `w-column-4`). |
| Tailwind v4 `shadow-*` & `ring-*` | Uses `color-mix()` & multi-var chains | Fails or clips in WXSS/Skyline | Use standard `.tikxel-shadow`, `.tikxel-fab-shadow`, and `border-*`. |
| `space-x-*` / `divide-*` | Uses `> :not(:last-child)` | Unreliable combinators | Always use `gap-*` and explicit borders. |
| `:hover` / `:active` | Browser pseudo-classes | Ignored on `<View>` | Use `<Pressable hoverClass="tikxel-pressable-hover">`. |
| Overlays / Portals | `ReactDOM.createPortal` | No browser DOM | App-tree `Layer` + `<LayerHost />` with `catchMove={true}` and `safe-area` utilities. |
| `ScrollView` | Basic overflow scroll | Requires `type="list"` / explicit axis | `<ScrollArea>` sets `type="list"`, `min-h-0 min-w-0`, and explicit `scrollY` / `scrollX`. |

## Enabling Skyline in Your Taro App

Add `lazyCodeLoading` and `rendererOptions.skyline` in `src/app.config.ts`:

```ts
export default defineAppConfig({
  lazyCodeLoading: "requiredComponents",
  rendererOptions: {
    skyline: {
      defaultDisplayBlock: true,
      defaultContentBox: true,
      tagNameStyleIsolation: "legacy",
      disableABTest: true
    }
  }
})
```

You can enable `renderer: "skyline"` globally or per-page while falling back safely to WebView on older WeChat clients.
