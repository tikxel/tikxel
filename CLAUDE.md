# CLAUDE.md

Read [`AGENTS.md`](./AGENTS.md) first for full architectural rules and verification commands.

## Quick Rules

- Canonical UI source lives in `packages/ui`. Registry contract lives in `packages/registry`. npm package `tikxel` lives in `packages/cli`.
- Strictly maintain **WeChat Skyline + WebView** parity: explicit `flex-row`/`flex-col` on every `flex` container, no `grid-cols-*`, no `space-x/y-*`, no `divide-*`, no `translate-*`, no `backdrop-blur`, no `ring-*`, no Tailwind `shadow-md/lg` (use `tikxel-shadow`), no `hover:`/`active:`, no flex `<Text>`.
- Never import Radix, lucide-react, ReactDOM, or browser DOM APIs inside `packages/ui`.
- Always run `pnpm typecheck && pnpm test && pnpm check:ui && pnpm registry:build && pnpm build:cli && pnpm build:miniprogram` before finishing.
