// Load a single release snapshot. Transport never changes during dependency resolution.
import { readFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { exists } from "./fs.js"

export type RegistryFile = {
  content: string
  path: string
  type: "registry:component" | "registry:lib" | "registry:style"
}

export type RegistryItem = {
  category?: string
  dependencies?: Record<string, string>
  description: string
  docsUrl?: string
  files: RegistryFile[]
  name: string
  registryDependencies?: string[]
  skylineSafe?: boolean
  title: string
  type: "registry:ui" | "registry:lib" | "registry:style"
  webviewSafe?: boolean
}

export type RegistryIndexEntry = {
  category?: string
  description: string
  docsUrl?: string
  name: string
  registryDependencies?: string[]
  skylineSafe?: boolean
  title: string
  type: "registry:ui" | "registry:lib" | "registry:style"
  webviewSafe?: boolean
}

export type RegistryIndex = {
  homepage?: string
  name?: string
  version: string
  items: RegistryIndexEntry[]
}

const bundled = fileURLToPath(new URL("./registry/", import.meta.url))
const workspace = fileURLToPath(new URL("../../registry/dist/r/", import.meta.url))

/** Explicit overrides must be complete. An incomplete release must never mix in another registry. */
async function readJson<T>(name: string): Promise<T> {
  if (!/^[a-z][a-z0-9-]*$/.test(name)) throw new Error("Invalid registry name: " + name)
  const { TIKXEL_REGISTRY_DIR: directory, TIKXEL_REGISTRY_URL: url } = process.env
  if (url && !directory) {
    const response = await fetch(url.replace(/\/$/, "") + "/" + name + ".json")
    if (!response.ok) throw new Error("Cannot fetch registry item " + name + " (" + response.status + ")")
    return (await response.json()) as T
  }
  const local = directory ?? ((await exists(path.join(bundled, "index.json"))) ? bundled : workspace)
  return JSON.parse(await readFile(path.join(local, name + ".json"), "utf8")) as T
}

export async function readRegistryIndex() {
  const index = await readJson<RegistryIndex>("index")
  if (!index.version) throw new Error("The registry has no release version. Rebuild the registry first.")
  return index
}

function editDistance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => i)
  for (let j = 1; j <= b.length; j += 1) {
    let prev = dp[0]!
    dp[0] = j
    for (let i = 1; i <= a.length; i += 1) {
      const next = dp[i]!
      dp[i] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[i]!, dp[i - 1]!)
      prev = next
    }
  }
  return dp[a.length]!
}

/** Suggest close registry item names when a user or AI agent mistypes a component slug. */
export function suggestRegistryItems(query: string, candidates: string[], limit = 3): string[] {
  const normalized = query.toLowerCase()
  return candidates
    .map((candidate) => {
      const lower = candidate.toLowerCase()
      const contains = lower.includes(normalized) || normalized.includes(lower)
      const distance = editDistance(normalized, lower)
      const maxAllowed = Math.max(2, Math.floor(Math.max(normalized.length, lower.length) / 2))
      return { candidate, contains, distance, maxAllowed }
    })
    .filter((entry) => entry.contains || entry.distance <= entry.maxAllowed)
    .sort((a, b) => Number(b.contains) - Number(a.contains) || a.distance - b.distance || a.candidate.localeCompare(b.candidate))
    .slice(0, limit)
    .map((entry) => entry.candidate)
}

function unknownRegistryError(name: string, candidates: string[]) {
  const suggestions = suggestRegistryItems(name, candidates)
  const hint = suggestions.length > 0 ? ` Did you mean: ${suggestions.join(", ")}?` : ""
  return new Error(`Unknown registry item: ${name}.${hint}`)
}

export async function readRegistryItem(name: string) {
  const index = await readRegistryIndex()
  const candidates = index.items.map((item) => item.name)
  if (!candidates.includes(name)) throw unknownRegistryError(name, candidates)
  const item = await readJson<RegistryItem>(name)
  if (item.name !== name) throw new Error("Mismatched registry item: " + name)
  return item
}

export async function listRegistryItems() {
  return (await readRegistryIndex()).items.map((item) => item.name)
}

export async function listPublicUiComponents() {
  const internalNames = new Set(["primitives", "layer"])
  return (await readRegistryIndex()).items
    .filter((item) => item.type === "registry:ui" && !internalNames.has(item.name))
    .map((item) => item.name)
}

/** Resolve shared files once, reporting cycles before the installer plans any changes. */
export async function resolveRegistryItems(names: string[]) {
  const resolved = new Map<string, RegistryItem>()
  const visiting = new Set<string>()
  const index = await readRegistryIndex()
  const candidates = index.items.map((item) => item.name)
  const available = new Set(candidates)
  async function visit(name: string) {
    if (resolved.has(name)) return
    if (!available.has(name)) throw unknownRegistryError(name, candidates)
    if (visiting.has(name)) throw new Error("Registry cycle at " + name)
    visiting.add(name)
    const item = await readJson<RegistryItem>(name)
    if (item.name !== name) throw new Error("Mismatched registry item: " + name)
    for (const dependency of item.registryDependencies ?? []) await visit(dependency)
    resolved.set(name, item)
    visiting.delete(name)
  }
  for (const name of names) await visit(name)
  return { version: index.version, items: [...resolved.values()] }
}
