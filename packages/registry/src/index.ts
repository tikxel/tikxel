// Build relocatable registry items, AI catalog metadata, and llms.txt documentation from canonical sources.
import { readFileSync } from "node:fs"
import { readFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { categoryLabels, getComponentCategory } from "./categories.js"
import { publicComponentNames, registryItems, type RegistryItem } from "./manifest.js"
import {
  registryCatalogSchema,
  registryIndexSchema,
  registryItemSchema,
  type BuiltRegistryCatalog,
  type BuiltRegistryIndex,
  type BuiltRegistryItem
} from "./schema.js"

const homepage = "https://tikxel.github.io/ui"
const registrySchemaUrl = `${homepage}/r/schema.json`
const repoRoot = path.resolve(fileURLToPath(new URL("../../..", import.meta.url)))

function readPackageVersion(): string {
  return JSON.parse(readFileSync(path.join(repoRoot, "packages/cli/package.json"), "utf8")).version
}

function transformContent(filePath: string, content: string) {
  if (!filePath.startsWith("components/ui/")) return content
  const inPrimitive = filePath.startsWith("components/ui/primitives/")
  return content.replace(/(\bfrom\s+["'])\.\.\/(lib|primitives)(?=\/|["'])/g, (_, prefix, folder) => {
    const target = folder === "lib" ? "lib" : "components/ui/primitives"
    const relative = path.posix.relative(path.posix.dirname(filePath), target)
    if (folder === "primitives" && inPrimitive) return prefix + "."
    return prefix + (relative.startsWith(".") ? relative : "./" + relative)
  })
}

function extractExports(source: string): string[] {
  const names = new Set<string>()
  for (const match of source.matchAll(/\bexport\s+(?:async\s+)?(?:function|const|class)\s+([A-Z][A-Za-z0-9_]*|[a-z][A-Za-z0-9_]*Variants)/g)) {
    if (match[1]) names.add(match[1])
  }
  for (const match of source.matchAll(/\bexport\s*\{([^}]+)\}/g)) {
    const body = match[1] ?? ""
    for (const part of body.split(",")) {
      const cleaned = part.trim().split(/\s+as\s+/).pop()?.trim()
      if (cleaned && /^[A-Za-z][A-Za-z0-9_]*$/.test(cleaned) && !cleaned.startsWith("type ")) {
        names.add(cleaned)
      }
    }
  }
  return [...names].sort()
}

export function getRegistryItem(name: string): RegistryItem | undefined {
  return registryItems.find((item) => item.name === name)
}

export function getRegistryItemNames(): string[] {
  return registryItems.map((item) => item.name)
}

export function resolveRegistryDependencies(names: string[]): RegistryItem[] {
  const resolved = new Map<string, RegistryItem>()

  function visit(name: string) {
    if (resolved.has(name)) {
      return
    }

    const item = getRegistryItem(name)
    if (!item) {
      throw new Error(`Unknown registry item: ${name}`)
    }

    for (const dependency of item.registryDependencies ?? []) {
      visit(dependency)
    }

    resolved.set(name, item)
  }

  for (const name of names) {
    visit(name)
  }

  return [...resolved.values()]
}

export async function buildRegistryItem(item: RegistryItem): Promise<BuiltRegistryItem> {
  const files = await Promise.all(
    item.files.map(async (file) => {
      const content = await readFile(path.join(repoRoot, file.source), "utf8")
      return {
        content: transformContent(file.path, content),
        path: file.path,
        type: file.type
      }
    })
  )

  const category = getComponentCategory(item.name)

  return registryItemSchema.parse({
    $schema: registrySchemaUrl,
    category,
    dependencies: item.dependencies,
    description: item.description,
    docsUrl: category ? `${homepage}/components/?name=${item.name}` : undefined,
    files,
    name: item.name,
    registryDependencies: item.registryDependencies,
    skylineSafe: true,
    title: item.title,
    type: item.type,
    webviewSafe: true
  })
}

export function buildRegistryIndex(): BuiltRegistryIndex {
  return registryIndexSchema.parse({
    $schema: registrySchemaUrl,
    homepage,
    name: "tikxel",
    version: readPackageVersion(),
    items: registryItems.map((item) => {
      const category = getComponentCategory(item.name)
      return {
        category,
        description: item.description,
        docsUrl: category ? `${homepage}/components/?name=${item.name}` : undefined,
        name: item.name,
        registryDependencies: item.registryDependencies,
        skylineSafe: true,
        title: item.title,
        type: item.type,
        webviewSafe: true
      }
    })
  })
}

export async function buildRegistryCatalog(): Promise<BuiltRegistryCatalog> {
  const publicSet = new Set<string>(publicComponentNames)
  const uiItems = registryItems.filter((item) => item.type === "registry:ui" && publicSet.has(item.name))

  const items = await Promise.all(
    uiItems.map(async (item) => {
      const category = getComponentCategory(item.name)
      if (!category) {
        throw new Error(`Missing category mapping for public component: ${item.name}`)
      }
      const primarySource = await readFile(path.join(repoRoot, item.files[0]!.source), "utf8")
      return {
        category,
        description: item.description,
        docsUrl: `${homepage}/components/?name=${item.name}`,
        exports: extractExports(primarySource),
        files: item.files.map((file) => file.path),
        installCommand: `npx tikxel add ${item.name}`,
        name: item.name,
        registryDependencies: item.registryDependencies ?? [],
        skylineSafe: true,
        title: item.title,
        webviewSafe: true
      }
    })
  )

  return registryCatalogSchema.parse({
    $schema: registrySchemaUrl,
    componentCount: items.length,
    homepage,
    items,
    name: "tikxel",
    registryItemCount: registryItems.length,
    version: readPackageVersion()
  })
}

export function buildLlmsTxt(): string {
  const version = readPackageVersion()
  return `# Tikxel UI

> Atomic Tailwind CSS v4 source-first UI registry for WeChat Mini Programs (Skyline & WebView) and Taro React.

Version: ${version}
Website: ${homepage}
Repository: https://github.com/tikxel/tikxel
npm CLI: \`npx tikxel\` / \`pnpm dlx tikxel\`

## Quick Start

\`\`\`bash
npx tikxel init --cwd . --yes
npx tikxel add button card dialog input --cwd .
npx tikxel doctor --cwd .
\`\`\`

## Machine-Readable Endpoints

- Registry Index: ${homepage}/r/index.json
- Component Catalog (AI / MCP): ${homepage}/r/catalog.json
- Config JSON Schema: ${homepage}/r/schema.json
- Full Component Reference: ${homepage}/llms-full.txt

## Documentation

- [Quick Start](${homepage}/quick-start/)
- [Components (${publicComponentNames.length})](${homepage}/components/)
- [Skyline & WebView Architecture](${homepage}/skyline/)
- [Theming & Tokens](${homepage}/theme/)
- [CLI Reference](${homepage}/cli/)
- [Registry Contract](${homepage}/registry/)
- [AI Coding Guide](${homepage}/ai-coding/)
- [中文文档](${homepage}/zh/)

## Hard Constraints for AI Agents

1. Use \`@tarojs/components\` via \`primitives/taro.ts\` (auto-rewritten to \`virtual:taro/*\` for VPT). Never import \`@radix-ui/*\`, \`lucide-react\`, \`ReactDOM\`, \`window\`, \`document\`, or \`createPortal\`.
2. Skyline & WebView parity: ALWAYS write explicit \`flex-row\` or \`flex-col\` on every \`flex\` container (Skyline defaults to column, WebView defaults to row). Never use \`grid-cols-*\`, \`space-x-*\`, \`space-y-*\`, \`divide-*\`, \`translate-*\`, \`backdrop-blur\`, \`ring-*\`, Tailwind layered \`shadow-md/lg\`, \`hover:\`, or \`active:\`.
3. Never place \`display: flex\` on \`<Text>\` — wrap with \`<Box>\` instead.
4. Use semantic tokens (\`bg-background\`, \`text-foreground\`, \`bg-primary\`, \`border-border\`, \`tikxel-shadow\`) and \`data-slot\` / \`data-state\` / \`data-disabled\` / \`data-invalid\` attributes.
5. Run \`npx tikxel info <component> --json\` or \`npx tikxel doctor --json\` for structured diagnostics.
`
}

export async function buildLlmsFullTxt(): Promise<string> {
  const catalog = await buildRegistryCatalog()
  const sections: string[] = [
    buildLlmsTxt().trim(),
    "",
    "## Design Token Vocabulary",
    "",
    "- Surfaces: `bg-background`, `bg-card`, `bg-popover`, `bg-primary`, `bg-secondary`, `bg-muted`, `bg-accent`, `bg-destructive`",
    "- Foreground: `text-foreground`, `text-card-foreground`, `text-popover-foreground`, `text-primary-foreground`, `text-secondary-foreground`, `text-muted-foreground`, `text-accent-foreground`, `text-destructive-foreground`",
    "- Borders & Focus: `border-border`, `border-input`, `border-ring`, `border-destructive`",
    "- Mobile Typography Scale (1rem = 32rpx): `text-2xs` (20rpx), `text-xs` (22rpx), `text-sm` (24rpx), `text-base` (26rpx), `text-md` (28rpx), `text-lg` (30rpx), `text-xl` (34rpx)",
    "- Touch Control Scale: `control-xs` (48rpx), `control-sm` (56rpx), `control-md` (72rpx), `control-lg` (88rpx)",
    "- Themes: `theme-default`, `theme-dark` / `dark`, `theme-ocean`, `theme-emerald`, `theme-violet`, `theme-warm`",
    "",
    `## Complete Component Catalog (${catalog.componentCount} Public Components)`,
    ""
  ]

  for (const [categoryId, meta] of Object.entries(categoryLabels)) {
    const group = catalog.items.filter((item) => item.category === categoryId)
    sections.push(`### ${meta.en} (${group.length})`)
    sections.push("")
    for (const item of group) {
      const deps = item.registryDependencies.length ? ` | deps: ${item.registryDependencies.join(", ")}` : ""
      const exportsList = item.exports.length ? ` | exports: ${item.exports.join(", ")}` : ""
      sections.push(`- **${item.name}** (${item.title}): ${item.description} | install: \`${item.installCommand}\`${deps}${exportsList}`)
    }
    sections.push("")
  }

  return `${sections.join("\n").trim()}\n`
}
