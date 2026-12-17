# Architecture

> Language: **English** · [简体中文](../zh-CN/ARCHITECTURE.md)

Tikxel applies lessons from modern Tailwind-derived UI ecosystems (**shadcn/ui**, **Base UI**, **Catalyst**, and **Tailwind CSS v4**) to the unique runtime constraints of WeChat Mini Programs.

## Core Design Principles

1. **Source Ownership Over Black-Box Packages**: Rather than shipping an opaque runtime bundle that breaks when mini-program toolchains evolve, Tikxel distributes clean, editable TypeScript source files via the `tikxel` CLI.
2. **Single Source of Truth (DRY)**:
   - `packages/ui/src/styles/tokens.css` owns all semantic colors, typography scales, touch metrics, radii, and Skyline-safe shadows.
   - `packages/ui/src/lib/size.ts` maps public `size` props (`sm | md | lg`) to statically discoverable Tailwind utilities.
   - `packages/registry/src/manifest.ts` + `packages/registry/src/categories.ts` drive registry JSON, JSON Schema, AI catalogs, `llms.txt`, and website metadata.
3. **Host Abstraction via Primitive Bridge (DIP)**:
   - Every UI component imports host nodes exclusively through `packages/ui/src/primitives/taro.ts`.
   - When installing with `--target vpt`, the CLI rewrites `@tarojs/components` → `virtual:taro/components` and `@tarojs/taro` → `virtual:taro/api` in one place (`packages/cli/src/layout.ts`).
4. **Atomic, Conflict-Safe Upgrades**:
   - `tikxel.lock.json` stores SHA-256 digests of every managed file.
   - `tikxel update` plans the entire dependency graph before writing a single byte; any unforced local modification aborts cleanly with zero partial writes.
5. **Mechanical Guardrails Over Tribal Knowledge**:
   - Four automated scripts (`check-ui-boundaries`, `check-ui-components`, `check-ui-tailwind`, `check-ui-skyline`) continuously verify every component in CI.

## Layering & Dependency Direction

```text
apps/miniprogram (Playground) ──▶ packages/ui (Canonical Source)
                                        ▲
packages/registry (Manifest/Schema) ────┘
        ▲
packages/cli (`tikxel` npm package — bundles release snapshot)
        ▲
tikxel/ui (Standalone docs website & public /r/*.json CDN on GitHub Pages)
```
