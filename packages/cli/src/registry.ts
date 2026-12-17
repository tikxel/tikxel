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

export async function readRegistryItem(name: string) {
  const index = await readRegistryIndex()
  const existsInIndex = index.items.some((item) => item.name === name)
  if (!existsInIndex) throw new Error("Unknown registry item: " + name)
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
  const available = new Set(index.items.map((item) => item.name))
  async function visit(name: string) {
    if (resolved.has(name)) return
    if (!available.has(name)) throw new Error("Unknown registry item: " + name)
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
