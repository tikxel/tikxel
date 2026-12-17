# Releasing & npm Publishing

> Language: **English** · [简体中文](../zh-CN/RELEASING.md)

The `tikxel` CLI package (located at `packages/cli`, bundling the complete versioned registry snapshot) is published to npmjs under the **`tikxel`** organization as package name **`tikxel`**.

## Automated Release via GitHub Actions

`.github/workflows/publish.yml` automatically verifies and publishes `tikxel` to npmjs when you push a version tag `vX.Y.Z` (or trigger `workflow_dispatch` manually in GitHub Actions):

1. Update `"version"` in `packages/cli/package.json` and update `CHANGELOG.md`.
2. Commit and push to `main`.
3. Create and push the matching tag:
   ```bash
   git tag v0.1.1
   git push origin v0.1.1
   ```
4. GitHub Actions validates `typecheck`, `test`, `check:ui`, `registry:build`, `build:cli`, verifies the git tag matches `packages/cli/package.json`, and publishes `tikxel` directly via npm **OIDC Trusted Publishing** (`id-token: write`, no long-lived `NPM_TOKEN` secret required).

## Syncing the Standalone Website (`tikxel/ui`)

After updating components or releasing a new version, regenerate the website registry and `llms.txt` snapshot:

```bash
pnpm --filter @tikxel/registry build -- --out ../../ui/public/r --llms ../../ui/public
```
