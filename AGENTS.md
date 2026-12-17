# Tikxel Agent Guide

## Mission

Tikxel is an atomic Tailwind CSS v4, source-first UI registry and CLI for **WeChat Mini Programs (Skyline & WebView)** and **Taro React**. Components are distributed as editable source code through the `tikxel` CLI, never as an opaque third-party runtime dependency.

- Website & Docs: <https://tikxel.github.io/ui>
- Registry Index: <https://tikxel.github.io/ui/r/index.json>
- AI Catalog: <https://tikxel.github.io/ui/r/catalog.json>
- LLM Docs: <https://tikxel.github.io/ui/llms.txt> & <https://tikxel.github.io/ui/llms-full.txt>

## Required Reading Order

1. `README.md`
2. `DESIGN.md`
3. `docs/en/ARCHITECTURE.md`
4. `docs/en/SKYLINE_AND_WEBVIEW.md`
5. `docs/en/UI_RULES.md`
6. `packages/registry/src/manifest.ts`

## Architectural Boundaries

- `packages/ui` — Canonical shared UI source, Tailwind v4 tokens, Taro primitives, and unit tests.
- `packages/registry` — Public shadcn-compatible registry builder, Zod contracts, JSON Schema (`r/schema.json`), AI catalog (`r/catalog.json`), and `llms.txt` / `llms-full.txt` generator.
- `packages/cli` — Published to npmjs as **`tikxel`** (`init`, `add`, `update`, `diff`, `info`, `list`, `doctor`). Ships with a self-contained versioned registry snapshot.
- `apps/miniprogram` — Taro React WeChat mini-program runtime verification playground (Skyline & WebView ready).

## Hard Rules (Enforced by CI Guardrails)

1. **Zero browser/web UI lock-in**: Inside `packages/ui`, NEVER import `@radix-ui/*`, `@nutui/*`, `antd-mobile`, `vant`, `taro-ui`, `lucide-react`, `ReactDOM`, `createPortal`, `window`, `document`, or `HTMLElement`.
2. **Taro primitive bridge**: All host components must come through `packages/ui/src/primitives/taro.ts` so `--target vpt` can cleanly rewrite imports to `virtual:taro/*`.
3. **WeChat Skyline + WebView Dual-Engine Parity**:
   - ALWAYS declare an explicit flex axis (`flex-row` or `flex-col`) on every `flex` or `inline-flex` container. Skyline defaults flex to `column`, while WebView and H5 default to `row`.
   - NEVER place `display: flex` or `inline-flex` on `<Text>`. Wrap with `<Box>` instead.
   - NEVER use CSS Grid (`grid-cols-*`), `space-x-*`, `space-y-*`, `divide-x-*`, `divide-y-*`, `translate-*`, `backdrop-blur`, Tailwind v4 layered `shadow-sm/md/lg/xl`, `ring-*`, `hover:`, or `active:`.
   - Use `.tikxel-shadow` for elevated surfaces, `gap-*` for spacing, `border-*` for rings/outlines, and `Pressable`'s `hoverClass` for touch feedback.
   - Overlays MUST use app-tree `Layer` (`Layer.Root`, `Layer.Backdrop`, `Layer.Content`, `LayerHost`), never DOM portals.
4. **Semantic Tokens & Slot Anatomy**:
   - Keep the 7 text roles (`text-2xs`–`text-xl`) and 4 control metrics (`control-xs`–`control-lg`) defined in `packages/ui/src/styles/tokens.css` using `rem` (`1rem = 32rpx` in mini-program builds; native `rem` in H5).
   - Never hardcode raw hex colors inside component `className` strings.
   - Reflect state via `data-slot`, `data-state`, `data-disabled`, `data-invalid`, `data-loading`, and `data-size`.
5. **Source-Ownership & Lock Integrity**:
   - Never embed app-specific branding, routes, credentials, or domain themes inside `packages/ui` or `packages/registry`.
   - Consumer overrides belong in consumer wrappers or consumer theme stylesheets outside `tikxel.lock.json`.

## AI CLI Shortcuts

```bash
npx tikxel list --json
npx tikxel list --category overlays --json
npx tikxel info dialog --json
npx tikxel diff --json --cwd .
npx tikxel doctor --json --cwd .
```

## Required Verification Suite

Run every check before reporting completion:

```bash
pnpm typecheck
pnpm test
pnpm check:ui
pnpm registry:build
pnpm build:cli
pnpm build:miniprogram
```
