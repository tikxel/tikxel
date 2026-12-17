// Parse CLI commands, detect host targets, inspect registry metadata, and report Skyline/WebView diagnostics.
import { readdir, readFile } from "node:fs/promises"
import path from "node:path"
import { configPath, defaultConfig, readConfig, type TikxelTarget } from "./config.js"
import { exists, readJsonFile } from "./fs.js"
import { listPublicUiComponents, readRegistryIndex, readRegistryItem } from "./registry.js"
import { diffSources, installSources, inspectLock } from "./install.js"
export { adaptContentForTarget } from "./layout.js"

type PackageJson = {
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  name?: string
  scripts?: Record<string, string>
}

export type CommandResult = {
  code: number
  lines: string[]
}

function ok(lines: string[] = []): CommandResult {
  return { code: 0, lines }
}

function fail(message: string): CommandResult {
  return { code: 1, lines: [message] }
}

export function parseFlags(argv: string[]) {
  const flags = new Map<string, string | boolean>()
  const rest: string[] = []

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]
    if (!arg?.startsWith("--")) {
      if (arg) rest.push(arg)
      continue
    }

    const key = arg.slice(2)
    const next = argv[index + 1]
    if (["cwd", "target", "category", "search", "query"].includes(key) && next && !next.startsWith("--")) {
      flags.set(key, next)
      index += 1
    } else {
      flags.set(key, true)
    }
  }

  return { flags, rest }
}

function getCwd(flags: Map<string, string | boolean>) {
  const cwd = flags.get("cwd")
  return path.resolve(typeof cwd === "string" ? cwd : process.cwd())
}

export async function detectProjectTarget(
  cwd: string,
  flags: Map<string, string | boolean>
): Promise<TikxelTarget> {
  const flagTarget = flags.get("target")
  if (flagTarget === "vpt" || flagTarget === "taro") {
    return flagTarget
  }

  const packageJson = await readJsonFile<PackageJson>(path.join(cwd, "package.json"), {})
  const allDeps = { ...packageJson.dependencies, ...packageJson.devDependencies }
  if (allDeps["vite-plugin-taro"]) {
    return "vpt"
  }

  return "taro"
}

export async function sourceCommand(command: "init" | "add" | "update", argv: string[]): Promise<CommandResult> {
  const { flags, rest } = parseFlags(argv)
  const cwd = getCwd(flags)
  const configured = await exists(configPath(cwd))
  if (!configured && command !== "init") return fail("Run tikxel init first.")

  const requested = command === "add" && flags.has("all")
    ? await listPublicUiComponents()
    : rest

  if (command === "add" && !requested.length) return fail("Usage: tikxel add <component... | --all> [--cwd .]")
  if (command !== "add" && rest.length) return fail("Use tikxel add to select components.")

  const targetFlag = flags.get("target")
  if (targetFlag !== undefined && targetFlag !== "vpt" && targetFlag !== "taro") return fail("Unknown --target.")

  const config = configured ? await readConfig(cwd) : defaultConfig
  const target = targetFlag ?? (configured ? config.target : undefined) ?? await detectProjectTarget(cwd, flags)
  return installSources({
    command, cwd, config, target, requested,
    force: flags.has("force"), dryRun: flags.has("dry-run"), check: flags.has("check")
  })
}

export const initCommand = (argv: string[]) => sourceCommand("init", argv)
export const addCommand = (argv: string[]) => sourceCommand("add", argv)
export const updateCommand = (argv: string[]) => sourceCommand("update", argv)

export async function listCommand(argv: string[] = []): Promise<CommandResult> {
  const { flags } = parseFlags(argv)
  const index = await readRegistryIndex()
  const category = flags.get("category")
  const rawSearch = flags.get("search") ?? flags.get("query")
  const query = typeof rawSearch === "string" ? rawSearch.trim().toLowerCase() : ""

  const items = index.items.filter((item) => {
    if (typeof category === "string" && item.category !== category) return false
    if (!query) return true
    return (
      item.name.toLowerCase().includes(query) ||
      item.title.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query)
    )
  })

  if (flags.has("json")) {
    return ok([JSON.stringify({ version: index.version, count: items.length, items }, null, 2)])
  }

  return ok(items.map((item) => `- ${item.name}`))
}

export async function infoCommand(argv: string[]): Promise<CommandResult> {
  const { flags, rest } = parseFlags(argv)
  const name = rest[0]
  if (!name) return fail("Usage: tikxel info <component> [--json]")

  const item = await readRegistryItem(name)
  const payload = {
    name: item.name,
    title: item.title,
    type: item.type,
    category: item.category ?? null,
    description: item.description,
    skylineSafe: item.skylineSafe ?? true,
    webviewSafe: item.webviewSafe ?? true,
    docsUrl: item.docsUrl ?? null,
    installCommand: `npx tikxel add ${item.name}`,
    dependencies: item.dependencies ?? {},
    registryDependencies: item.registryDependencies ?? [],
    files: item.files.map((file) => ({ path: file.path, type: file.type }))
  }

  if (flags.has("json")) {
    return ok([JSON.stringify(payload, null, 2)])
  }

  const lines = [
    `${item.title} (${item.name})`,
    item.description,
    `Type: ${item.type}${item.category ? ` | Category: ${item.category}` : ""}`,
    `Runtime: Skyline ${payload.skylineSafe ? "✓" : "✗"} · WebView ${payload.webviewSafe ? "✓" : "✗"}`,
    `Install: ${payload.installCommand}`,
    `Files: ${item.files.map((file) => file.path).join(", ")}`
  ]
  if (payload.registryDependencies.length > 0) {
    lines.push(`Registry dependencies: ${payload.registryDependencies.join(", ")}`)
  }
  if (Object.keys(payload.dependencies).length > 0) {
    lines.push(`npm dependencies: ${Object.keys(payload.dependencies).join(", ")}`)
  }
  if (payload.docsUrl) {
    lines.push(`Docs: ${payload.docsUrl}`)
  }
  return ok(lines)
}

export async function diffCommand(argv: string[]): Promise<CommandResult> {
  const { flags, rest } = parseFlags(argv)
  const cwd = getCwd(flags)
  if (!(await exists(configPath(cwd)))) return fail("Run tikxel init first.")

  const config = await readConfig(cwd)
  const target = config.target ?? await detectProjectTarget(cwd, flags)
  const result = await diffSources({ cwd, config, target, requested: rest })
  const changed = result.entries.filter((entry) => entry.status !== "unchanged")

  if (flags.has("json")) {
    return ok([JSON.stringify({ ...result, changedCount: changed.length }, null, 2)])
  }

  if (changed.length === 0) {
    return ok([`No differences against Tikxel ${result.version} (${result.target}).`])
  }

  const lines = [`Tikxel diff (${result.version}, ${result.target}):`]
  for (const entry of changed) {
    lines.push(`  [${entry.status}] ${entry.file} (+${entry.addedLines} / -${entry.removedLines})`)
  }
  return ok(lines)
}

async function collectSourceFiles(dir: string): Promise<string[]> {
  if (!(await exists(dir))) {
    return []
  }

  const entries = await readdir(dir, { withFileTypes: true })
  const files = await Promise.all(
    entries.map(async (entry) => {
      const entryPath = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        return collectSourceFiles(entryPath)
      }
      if (/\.(ts|tsx|js|jsx|css)$/.test(entry.name)) {
        return [entryPath]
      }
      return []
    })
  )

  return files.flat()
}

function getLocalImportSpecifiers(source: string) {
  return [
    ...source.matchAll(/\bfrom\s+["']([^"']+)["']/g),
    ...source.matchAll(/\bimport\s+["']([^"']+)["']/g),
    ...source.matchAll(/@import\s+url\(\s*(?:"([^"]+)"|'([^']+)'|([^)'"\s]+))\s*\)/g)
  ].flatMap((match) => {
    const specifier = match.slice(1).find(Boolean)
    return specifier?.startsWith(".") ? [specifier] : []
  })
}

async function resolvesLocalImport(sourceFile: string, specifier: string) {
  const normalized = path.join(path.dirname(sourceFile), specifier)
  const candidates = [
    normalized,
    `${normalized}.ts`,
    `${normalized}.tsx`,
    `${normalized}.js`,
    `${normalized}.jsx`,
    `${normalized}.css`,
    path.join(normalized, "index.ts"),
    path.join(normalized, "index.tsx"),
    path.join(normalized, "index.js"),
    path.join(normalized, "index.jsx")
  ]

  for (const candidate of candidates) {
    if (await exists(candidate)) {
      return true
    }
  }

  return false
}

export async function doctorCommand(argv: string[]): Promise<CommandResult> {
  const { flags } = parseFlags(argv)
  const cwd = getCwd(flags)
  const problems: string[] = await inspectLock(cwd)

  if (!(await exists(configPath(cwd)))) {
    problems.push("Missing tikxel.json. Run `tikxel init` first.")
  }

  let config = defaultConfig
  if (await exists(configPath(cwd))) {
    config = await readConfig(cwd)
    if (!(await exists(path.join(cwd, config.tailwind.css)))) {
      problems.push(`Missing Tailwind CSS entry: ${config.tailwind.css}`)
    }
  }

  const packageJson = await readJsonFile<PackageJson>(path.join(cwd, "package.json"), {})
  const allDeps = { ...packageJson.dependencies, ...packageJson.devDependencies }
  const requiredDeps =
    config.target === "vpt"
      ? ["vite-plugin-taro", "react"]
      : ["@tarojs/components", "@tarojs/taro", "react"]
  for (const dependency of requiredDeps) {
    if (!allDeps[dependency]) {
      problems.push(`Missing dependency: ${dependency}`)
    }
  }

  const forbidden = [
    "@radix-ui/",
    "lucide-react",
    "ReactDOM",
    "window.",
    "document.",
    "HTMLElement",
    "translate-",
    "backdrop-blur",
    "grid-cols-",
    "space-x-",
    "space-y-"
  ]
  const skylineClassHazards = [
    { label: "Tailwind layered shadow (use tikxel-shadow)", pattern: /(?:^|[\s"'`])shadow-(?:2xs|xs|sm|md|lg|xl|2xl)(?:$|[\s"'`])/ },
    { label: "Tailwind ring utility (use border-*)", pattern: /(?:^|[\s"'`])ring-(?:\d|primary|border|destructive)/ },
    { label: "divide-x/divide-y child combinator", pattern: /(?:^|[\s"'`])divide-[xy]-/ }
  ]
  const componentsRoot = path.join(cwd, config.aliases.components)
  const sourceRoots = [
    config.aliases.components,
    config.aliases.lib,
    config.aliases.styles
  ].map((root) => path.join(cwd, root))
  const sourceFiles = new Set((await Promise.all(sourceRoots.map((root) => collectSourceFiles(root)))).flat())

  for (const file of sourceFiles) {
    const content = await readFile(file, "utf8")
    const relativeFile = path.relative(cwd, file)
    for (const token of forbidden) {
      if (content.includes(token)) {
        problems.push(`Forbidden token ${token} in ${relativeFile}`)
      }
    }

    if (file.startsWith(`${componentsRoot}${path.sep}`) && /\.(ts|tsx)$/.test(file)) {
      for (const { label, pattern } of skylineClassHazards) {
        if (pattern.test(content)) {
          problems.push(`Skyline CSS hazard (${label}) in ${relativeFile}`)
        }
      }
      if (/<Text\b[^>]*className=[^>]*[\s"'`](?:inline-)?flex(?=[\s"'`])/.test(content)) {
        problems.push(`Skyline <Text> cannot use flex/inline-flex in ${relativeFile}`)
      }
    }

    for (const specifier of getLocalImportSpecifiers(content)) {
      if (!(await resolvesLocalImport(file, specifier))) {
        problems.push(`Dangling local import ${specifier} in ${relativeFile}`)
      }
    }
  }

  if (flags.has("json")) {
    return {
      code: problems.length > 0 ? 1 : 0,
      lines: [
        JSON.stringify(
          {
            ok: problems.length === 0,
            target: config.target ?? "taro",
            problemCount: problems.length,
            problems
          },
          null,
          2
        )
      ]
    }
  }

  if (problems.length > 0) {
    return fail(["Tikxel doctor found problems:", ...problems].join("\n"))
  }

  return ok(["Tikxel doctor passed."])
}
