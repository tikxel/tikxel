# AI Coding & Agent Integration Guide

> Language: **English** · [简体中文](../zh-CN/AI_GUIDE.md)

Tikxel is engineered from the ground up to work reliably with AI coding agents (Claude Code, Codex, Cursor, Windsurf, Copilot, Antigravity).

## Built-In AI Context Artifacts

| Artifact | Location | Purpose |
| --- | --- | --- |
| `AGENTS.md` | Repo root | Universal agent handbook with architecture, Skyline constraints, and verification commands. |
| `CLAUDE.md` | Repo root | Fast-load Claude Code entry point. |
| `.cursor/rules/tikxel.mdc` | `.cursor/rules/` | Automatic Cursor IDE guardrails on UI/CLI files. |
| `llms.txt` | `https://tikxel.github.io/ui/llms.txt` | Concise llms.txt index of docs, endpoints, and hard constraints. |
| `llms-full.txt` | `https://tikxel.github.io/ui/llms-full.txt` | Complete 95-component reference with exports, dependencies, and install commands. |
| `r/catalog.json` | `https://tikxel.github.io/ui/r/catalog.json` | Structured JSON catalog for MCP servers and programmatic discovery. |
| `r/schema.json` | `https://tikxel.github.io/ui/r/schema.json` | JSON Schema Draft-07 for `tikxel.json` IDE validation. |

## Machine-Readable CLI Workflows

AI agents can inspect and audit projects with zero fragile text scraping:

```bash
# Discover components by category in JSON
npx tikxel list --category forms --json

# Inspect full component metadata, files, and Skyline/WebView flags
npx tikxel info date-picker --json

# Check local drift against the registry
npx tikxel diff --json --cwd .

# Run Skyline/WebView and import diagnostics
npx tikxel doctor --json --cwd .
```
