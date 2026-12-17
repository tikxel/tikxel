# Developer Guide

> Language: **English** · [简体中文](../zh-CN/DEVELOPER_GUIDE.md)

## Quick Start in Consumer Projects

```bash
npx tikxel init --cwd . --yes
npx tikxel add button input card dialog --cwd .
npx tikxel doctor --cwd .
```

`tikxel init` writes:

- `tikxel.json` — project aliases, host target (`taro` or `vpt`), and CSS entry path
- `tikxel.lock.json` — SHA-256 checksums of managed files for safe upgrades
- `src/lib/cn.ts` & `src/lib/size.ts` — Tailwind merge and mobile size helpers
- `src/styles/tikxel.css` & `src/styles/tikxel-h5.css` — semantic Tailwind v4 tokens and optional H5 host resets

Import `tikxel.css` once from your global stylesheet:

```css
@import "tailwindcss";
@import "./styles/tikxel.css";
```

## Safe Source Upgrades

When upgrading to a newer version of `tikxel`:

```bash
npx tikxel diff --cwd .
npx tikxel update --dry-run --cwd .
npx tikxel update --cwd .
```

Run `npx tikxel update --check --cwd .` in CI to verify managed source alignment. Local edits abort upgrades cleanly unless `--force` is explicitly provided.

## VPT & Dual-Target Setup

For `vite-plugin-taro` projects, `tikxel init` auto-detects `vite-plugin-taro` (or pass `--target vpt`). Load `styles/tikxel.css` globally and import `styles/tikxel-h5.css` only on the H5 entry. Apply `.tikxel-theme` on your page root, and maintain custom brand token overrides in a separate stylesheet loaded after `tikxel.css`.

## Contributing to This Monorepo

1. Update `packages/registry/src/manifest.ts` and `packages/registry/src/categories.ts`.
2. Implement component source in `packages/ui/src/components/<name>.tsx` following `docs/en/UI_RULES.md`.
3. Add unit tests covering API behavior, `data-*` state attributes, semantic token classes, and Skyline/WebView compatibility.
4. Add or update the playground demo in `apps/miniprogram`.
5. Run the full verification suite before submitting a PR.
