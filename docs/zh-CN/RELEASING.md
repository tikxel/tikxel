# 自动化发布与 npm 发包指南

> 语言：[English](../en/RELEASING.md) · **简体中文**

`tikxel` CLI 包（位于 `packages/cli`，打包时自动内嵌完整版本化 registry 快照）发布至 npmjs 的 **`tikxel`** 组织下，包名为 **`tikxel`**。

## 通过 GitHub Actions 自动发布

仓库已配置 `.github/workflows/publish.yml`，推送 `vX.Y.Z` 标签或在 GitHub Actions 手动触发 `workflow_dispatch` 即可自动完成验证与发包：

1. 更新 `packages/cli/package.json` 中的 `version` 字段，并补充 `CHANGELOG.md`。
2. 提交并推送至 `main` 分支。
3. 创建并推送对应版本标签：
   ```bash
   git tag v0.1.1
   git push origin v0.1.1
   ```
4. GitHub Actions 将自动执行 `typecheck`、`test`、`check:ui`、`registry:build`、`build:cli`，校验标签与版本号一致后，通过 npm **OIDC Trusted Publishing**（`id-token: write`，无需长期 `NPM_TOKEN` 密钥）将 `tikxel` 自动发布到 npmjs。

## 同步独立官网仓库（`tikxel/ui`）

组件或版本更新后，可用一条命令重新生成官网的公开 Registry 与 `llms.txt` 资产：

```bash
pnpm --filter @tikxel/registry build -- --out ../../ui/public/r --llms ../../ui/public
```
