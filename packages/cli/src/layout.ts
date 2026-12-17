// Relocate registry imports and assemble the consumer entry point. No disk writes or version policy.
import path from "node:path"
import { defaultConfig, type TikxelConfig, type TikxelTarget } from "./config.js"
import type { RegistryItem } from "./registry.js"

const root = "components/ui"
const posix = path.posix

/** Keep aliases portable in the lockfile and forbid writes outside the consumer. */
export function projectPath(value: string) {
  const clean = posix.normalize(value.replaceAll("\\", "/"))
  if (!clean || clean === "." || clean === ".." || clean.startsWith("../") || posix.isAbsolute(clean) || /^[a-z]:/i.test(clean)) {
    throw new Error("Expected a relative project path: " + value)
  }
  return clean
}

/** Resolve every file and import through exactly the same layout mapping. */
function destination(file: string, config: TikxelConfig) {
  const { aliases } = config
  const canonical = projectPath(file)
  if (canonical === "styles/tikxel.css") return projectPath(config.tailwind.css)
  if (canonical.startsWith("styles/")) return projectPath(posix.join(aliases.styles, canonical.slice(7)))
  if (canonical.startsWith("lib/")) return projectPath(posix.join(aliases.lib, canonical.slice(4)))
  if (canonical.startsWith(root + "/")) {
    const suffix = canonical.slice(root.length + 1)
    const nested = config.layout === "nested" && suffix !== "primitives" && !suffix.startsWith("primitives/")
    return projectPath(posix.join(aliases.components, nested ? "components" : "", suffix))
  }
  throw new Error("Unknown registry file: " + file)
}

function relativeImport(from: string, to: string) {
  const relative = posix.relative(posix.dirname(from), to)
  return relative.startsWith(".") ? relative : "./" + relative
}

/** Leave the consumer's Tailwind entry in charge of preflight and source discovery. */
export function adaptContentForTarget(file: string, content: string, target: TikxelTarget, config: TikxelConfig = defaultConfig) {
  if (file.endsWith(".css")) return content
  const output = destination(file, config)
  return content.replace(/(\bfrom\s+|\bimport\s+)(["'])([^"']+)\2/g, (original, prefix, quote, specifier: string) => {
    let source = specifier
    if (specifier.startsWith(".")) {
      const canonical = posix.join(posix.dirname(file), specifier)
      source = relativeImport(output, destination(canonical, config))
    } else if (target === "vpt" && specifier === "@tarojs/components") {
      source = "virtual:taro/components"
    } else if (target === "vpt" && specifier === "@tarojs/taro") {
      source = "virtual:taro/api"
    } else {
      return original
    }
    return prefix + quote + source + quote
  })
}

/** Only export entry modules. Internal recipes, state helpers and the host bridge stay private. */
export function renderSources(items: RegistryItem[], config: TikxelConfig, target: TikxelTarget) {
  const files = new Map<string, string>()
  const entry = projectPath(posix.join(config.aliases.components, "index.ts"))
  const exports = new Set<string>()
  for (const item of items) {
    for (const file of item.files) {
      const output = destination(file.path, config)
      if (files.has(output) || output === entry) throw new Error("Duplicate registry output: " + output)
      files.set(output, adaptContentForTarget(file.path, file.content, target, config))
      if (file.type === "registry:style" || /\/(button-variants|tabs-state|taro)\.ts$/.test(file.path)) continue
      if (file.path.includes("/primitives/") && !/\/(index|layer)\.tsx?$/.test(file.path)) continue
      const specifier = relativeImport(entry, output).replace(/\.tsx?$/, "")
      exports.add('export * from "' + specifier + '"')
    }
  }
  if (items.some((item) => item.type === "registry:ui")) {
    files.set(entry, [
      "// Generated public API. Tikxel owns these exports, the consumer owns its domain wrappers.",
      ...[...exports].sort(), ""
    ].join("\n"))
  }
  return files
}
