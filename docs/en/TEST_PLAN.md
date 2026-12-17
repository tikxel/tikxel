# Test Plan

> Language: **English** · [简体中文](../zh-CN/TEST_PLAN.md)

## Automated Quality Gates

```bash
pnpm typecheck
pnpm test
pnpm check:ui
pnpm registry:build
pnpm build:cli
pnpm --filter tikxel test
pnpm build:miniprogram
```

## Manual Verification in WeChat Developer Tools

1. Open `apps/miniprogram` in WeChat Developer Tools.
2. Test both **WebView** and **Skyline** rendering modes in DevTools settings.
3. Verify `pages/index/index` renders all 95 public components across categories and switches themes cleanly.
4. Verify overlay components (`Dialog`, `AlertDialog`, `Sheet`, `Drawer`, `ActionSheet`, `Popover`) open, dismiss, and respect safe-area insets without console errors.
5. For preview uploads, run `pnpm upload:miniprogram -- --version <ver> --dry-run` before uploading.
