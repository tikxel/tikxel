# Changelog

All notable changes to **Tikxel** will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.1] - 2026-12-17

### Added

- **`tikxel list --search <term>`**: Filter registry components by keyword across `name`, `title`, and `description` (compatible with `--category` and `--json`).
- **Typo Recovery Hints**: `tikxel info` and `tikxel add` now return close `"Did you mean: ...?"` suggestions when an unknown component slug is entered.
- **Stronger Skyline `tikxel doctor` Diagnostics**: Added WXSS/Skyline class checks for Tailwind v4 layered `shadow-*`, `ring-*`, `divide-[xy]-`, and `<Text>` flex containers under `config.aliases.components`.

### Changed

- **Keyless OIDC Trusted Publishing**: Switched `.github/workflows/publish.yml` to pure npm Trusted Publishing (`id-token: write`, removing `registry-url` token placeholder and `NODE_AUTH_TOKEN`).

## [0.1.0] - 2026-12-17

### Added

- **Tikxel Brand & Open-Source Monorepo**: Initial public release of Tikxel (`tikxel` CLI on npmjs, `@tikxel/ui`, `@tikxel/registry`, `@tikxel/miniprogram`).
- **95 Public Atomic Tailwind CSS v4 Components**: Full coverage across Actions, Forms & Inputs, Layout & Structure, Navigation, Overlays & Dialogs, Feedback & Status, and Data Display.
- **Skyline + WebView Dual-Engine Guardrails**:
  - Added automated `scripts/check-ui-skyline.mjs` enforcing explicit flex axes (`flex-row`/`flex-col`), zero CSS Grid, zero flex `<Text>`, WXSS-safe shadows (`.tikxel-shadow`), and zero desktop pseudo-variants.
  - Added `rendererOptions.skyline` and `lazyCodeLoading: "requiredComponents"` to `apps/miniprogram`.
  - Fixed `Layer.Root` explicit `flex-row` alignment, `Badge` and `AvatarFallback` `<Box>` flex wrappers, `Calendar` border focus state, and floating overlay shadows for Skyline parity.
- **Upgraded `tikxel` CLI**:
  - Added `tikxel add --all`, `tikxel diff [component...] [--json]`, `tikxel info <component> [--json]`, `tikxel list [--category <name>] [--json]`, `tikxel doctor [--json]`, and `tikxel --version`.
  - Atomic SHA-256 lockfile (`tikxel.lock.json`) with conflict protection, `--dry-run`, `--check`, and dual host adapters (`--target taro` and `--target vpt`).
- **Registry, JSON Schema & AI Support**:
  - Generated `r/index.json`, `r/schema.json` (JSON Schema Draft-07 for `tikxel.json`), `r/catalog.json`, `llms.txt`, and `llms-full.txt` directly from the canonical manifest.
  - Added `AGENTS.md`, `CLAUDE.md`, and `.cursor/rules/tikxel.mdc`.
- **Bilingual Documentation (English Default + Chinese)**: Complete documentation in `README.md` / `README.zh-CN.md`, `DESIGN.md` / `DESIGN.zh-CN.md`, `docs/en/`, `docs/zh-CN/`, and the standalone showcase site at <https://tikxel.github.io/ui>.
- **Automated npmjs Publishing**: Added `.github/workflows/publish.yml` for tag-driven and manual npm releases to the `tikxel` npm organization.
