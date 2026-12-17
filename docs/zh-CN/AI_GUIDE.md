# AI 编程与 Agent 集成指南

> 语言：[English](../en/AI_GUIDE.md) · **简体中文**

Tikxel 从底层即面向 AI 编程助手（Claude Code、Codex、Cursor、Windsurf、Copilot、Antigravity）设计，消除幻觉与 Web-only 代码污染。

## 内置 AI 上下文资产

| 资产 | 位置 | 用途 |
| --- | --- | --- |
| `AGENTS.md` | 仓库根目录 | 通用 AI Agent 规范手册：架构边界、Skyline 约束与验收命令。 |
| `CLAUDE.md` | 仓库根目录 | Claude Code 快速入口规则。 |
| `.cursor/rules/tikxel.mdc` | `.cursor/rules/` | Cursor IDE 自动生效的 Skyline/Tailwind 规则集。 |
| `llms.txt` | `https://tikxel.github.io/ui/llms.txt` | 精简版 llms.txt 索引，列出文档入口、JSON 端点与硬约束。 |
| `llms-full.txt` | `https://tikxel.github.io/ui/llms-full.txt` | 完整 95 组件机器可读参考手册（含导出符号、依赖与安装命令）。 |
| `r/catalog.json` | `https://tikxel.github.io/ui/r/catalog.json` | 结构化 JSON 组件目录，方便 MCP Server 与自动化工具消费。 |
| `r/schema.json` | `https://tikxel.github.io/ui/r/schema.json` | `tikxel.json` 的 JSON Schema Draft-07 校验规范。 |

## 面向 AI 的结构化 CLI 工作流

AI Agent 可直接调用 `--json` 参数获取结构化数据，无需脆弱的正则解析：

```bash
# 按分类以 JSON 格式列出组件
npx tikxel list --category forms --json

# 查询组件完整元信息、文件列表与 Skyline/WebView 兼容标记
npx tikxel info date-picker --json

# 检查本地源码与最新 registry 的差异
npx tikxel diff --json --cwd .

# 执行 Skyline/WebView 规则与导入完整性诊断
npx tikxel doctor --json --cwd .
```
