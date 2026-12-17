# Tikxel Design Guide

> Language: **English** · [简体中文](DESIGN.zh-CN.md)

This document defines the visual, token, and interaction governance layer for **Tikxel**. It keeps `packages/ui`, `packages/registry`, `apps/miniprogram`, and the documentation showcase aligned across WeChat Mini Program **Skyline**, **WebView**, and **H5**.

## Design Posture

Tikxel is a touch-first, atomic mobile component foundation: quiet, disciplined, token-driven, and effortless to customize after source installation. It synthesizes the semantic-token clarity of **shadcn/ui** with the strict layout and CSS constraints of **WeChat Skyline** and **Taro React**.

## Semantic Token Vocabulary

All surfaces and controls use the compact semantic HSL vocabulary defined in `packages/ui/src/styles/tokens.css`:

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

Feedback components (`alert`, `toast`, `message`, `sonner`) may additionally use the 4 dedicated feedback surface utilities (`.tikxel-surface-info`, `.tikxel-surface-success`, `.tikxel-surface-warning`, `.tikxel-surface-destructive`) backed by `--tikxel-*` variables in light and dark modes.

## Mobile Metric Scale (`1rem = 32rpx`)

Both WeChat mini-program builds (`rem2rpx: true`) and H5 share one Tailwind v4 scale:

- **Typography roles**:
  - `text-2xs`: `0.625rem` (`20rpx`) — compact metadata & badges
  - `text-xs`: `0.6875rem` (`22rpx`) — captions & helper text
  - `text-sm`: `0.75rem` (`24rpx`) — secondary labels & descriptions
  - `text-base`: `0.8125rem` (`26rpx`) — default body copy
  - `text-md`: `0.875rem` (`28rpx`) — emphasized labels & card titles
  - `text-lg`: `0.9375rem` (`30rpx`) — section titles
  - `text-xl`: `1.0625rem` (`34rpx`) — page titles
- **Touch control scale**:
  - `control-xs`: `1.5rem` (`48rpx`) — inline micro controls
  - `control-sm`: `1.75rem` (`56rpx`) — compact controls
  - `control-md`: `2.25rem` (`72rpx`) — standard fields & secondary buttons
  - `control-lg`: `2.75rem` (`88rpx`) — primary touch CTAs & dialogs
- **Radius scale**: `radius-sm`, `radius-md` (`--radius: 0.5rem`), `radius-lg`, `radius-xl`, `radius-2xl`.
- **Elevation**: Use `.tikxel-shadow` and `.tikxel-fab-shadow` instead of Tailwind v4 layered `shadow-*` utilities so Skyline WXSS renders consistently without `color-mix()`.

## Built-In Themes

Apply a theme class to the page root alongside `.tikxel-theme`:

- `.theme-default` — Neutral crisp cobalt baseline
- `.dark` / `.theme-dark` — High-contrast slate dark mode
- `.theme-ocean` — Cool blue-slate documentation & productivity palette
- `.theme-emerald` — Fresh botanical emerald palette
- `.theme-violet` — Studio indigo-violet palette
- `.theme-warm` — Editorial terracotta warm palette

## Component Anatomy & Slot Contract

Following modern Tailwind v4 UI standards:

1. Expose predictable `data-slot` markers (`data-slot="card"`, `data-slot="card-header"`, `data-slot="badge"`, `data-slot="input"`, `data-slot="layer-content"`).
2. Reflect interactive state through `data-state`, `data-disabled`, `data-invalid`, `data-loading`, and `data-size`.
3. Export `cva` variant recipes (`buttonVariants`, `badgeVariants`, `tagVariants`, `alertVariants`, `controlButtonVariants`) for consumer composition.
4. Render all overlays (`Dialog`, `AlertDialog`, `Sheet`, `Drawer`, `ActionSheet`, `Modal`, `Curtain`) through app-tree `Layer` and `popover` surface tokens.

## Skyline + WebView Layout Rules

- Always specify `flex-row` or `flex-col` alongside every `flex` or `inline-flex` utility.
- Never place `flex` or `inline-flex` on `<Text>`; wrap text in `<Box>`.
- Use `gap-*` instead of `space-x-*` / `space-y-*` or `divide-*`.
- Use `border-*` instead of `ring-*`.
- Use `<Pressable>` with `hoverClass` instead of CSS `hover:` / `active:` utilities.
- Prefer touch targets of `72rpx`–`88rpx` (`min-h-control-md` / `min-h-control-lg`) with `16rpx`–`24rpx` gap between sibling actions.
