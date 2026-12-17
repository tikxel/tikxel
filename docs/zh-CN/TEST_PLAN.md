# 测试与验收计划

> 语言：[English](../en/TEST_PLAN.md) · **简体中文**

## 自动化验证门禁

```bash
pnpm typecheck
pnpm test
pnpm check:ui
pnpm registry:build
pnpm build:cli
pnpm --filter tikxel test
pnpm build:miniprogram
```

## 微信开发者工具手工验收

1. 在微信开发者工具中打开 `apps/miniprogram`。
2. 分别在 **WebView** 与 **Skyline** 渲染模式下核对页面布局与交互表现。
3. 确认首页正确展示全部 95 个公开组件分类，主题切换器可实时切换主题。
4. 确认所有弹层组件（`Dialog`、`AlertDialog`、`Sheet`、`Drawer`、`ActionSheet`、`Popover`）正常弹出、关闭并适配安全区，无控制台报错。
5. 上传预览版前先执行 `pnpm upload:miniprogram -- --version <ver> --dry-run` 核对命令参数。
