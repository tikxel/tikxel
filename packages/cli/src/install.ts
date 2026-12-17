// Plan, apply, and diff source updates atomically. Only the generated source set is versioned here.
import { createHash } from "node:crypto"
import { lstat, readFile, unlink } from "node:fs/promises"
import path from "node:path"
import { exists, readJsonFile, writeTextFile } from "./fs.js"
import type { TikxelConfig, TikxelTarget } from "./config.js"
import { projectPath, renderSources } from "./layout.js"
import { resolveRegistryItems } from "./registry.js"

type SourceLock = {
  schemaVersion: 1
  version: string
  target: TikxelTarget
  components: string[]
  files: Record<string, string>
}

type InstallOptions = {
  cwd: string
  config: TikxelConfig
  target: TikxelTarget
  requested: string[]
  command: "add" | "init" | "update"
  force: boolean
  dryRun: boolean
  check: boolean
}

export type FileDiffEntry = {
  file: string
  status: "missing" | "modified" | "unchanged" | "extra"
  addedLines: number
  removedLines: number
}

type Manifest = {
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
}

const lockName = "tikxel.lock.json"
const format = (value: unknown) => JSON.stringify(value, null, 2) + "\n"
const hash = (content: string) => createHash("sha256").update(content.replaceAll("\r\n", "\n")).digest("hex")

/** Never follow a symlink into an unmanaged project during a source update. */
async function readProjectFile(cwd: string, file: string) {
  let current = cwd
  for (const part of projectPath(file).split("/")) {
    current = path.join(current, part)
    try {
      if ((await lstat(current)).isSymbolicLink()) throw new Error("Cannot manage a symlink: " + file)
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined
      throw error
    }
  }
  return readFile(current, "utf8")
}

async function readLock(cwd: string) {
  const raw = await readProjectFile(cwd, lockName)
  if (raw === undefined) return
  const lock = JSON.parse(raw) as SourceLock
  if (lock.schemaVersion !== 1 || !Array.isArray(lock.components) || !lock.files) {
    throw new Error("Unsupported tikxel.lock.json. Use the matching CLI.")
  }
  return lock
}

export async function inspectLock(cwd: string) {
  const lock = await readLock(cwd)
  const issues: string[] = []
  if (!lock) return ["Missing tikxel.lock.json. Adopt the installed components with tikxel add."]
  for (const [file, digest] of Object.entries(lock.files)) {
    const current = await readProjectFile(cwd, file)
    if (current === undefined || hash(current) !== digest) issues.push("Locally changed or missing: " + file)
  }
  return issues
}

function summarizeLineDelta(current: string, expected: string) {
  const currentLines = current.replaceAll("\r\n", "\n").split("\n")
  const expectedLines = expected.replaceAll("\r\n", "\n").split("\n")
  const currentSet = new Map<string, number>()
  for (const line of currentLines) currentSet.set(line, (currentSet.get(line) ?? 0) + 1)

  let addedLines = 0
  for (const line of expectedLines) {
    const count = currentSet.get(line) ?? 0
    if (count > 0) currentSet.set(line, count - 1)
    else addedLines += 1
  }
  let removedLines = 0
  for (const remaining of currentSet.values()) removedLines += remaining
  return { addedLines, removedLines }
}

/** Compare local installed sources against the current registry snapshot without writing anything. */
export async function diffSources(options: {
  cwd: string
  config: TikxelConfig
  target: TikxelTarget
  requested: string[]
}) {
  const { cwd, config, target, requested } = options
  const previous = await readLock(cwd)
  const components = requested.length
    ? [...new Set(requested)].sort()
    : [...(previous?.components ?? [])].sort()

  const { items, version } = await resolveRegistryItems(["utils", ...components])
  const files = renderSources(items, config, target)
  const entries: FileDiffEntry[] = []

  for (const [file, expected] of [...files.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    const current = await readProjectFile(cwd, file)
    if (current === undefined) {
      entries.push({
        file,
        status: "missing",
        addedLines: expected.split("\n").length,
        removedLines: 0
      })
      continue
    }
    if (hash(current) === hash(expected)) {
      entries.push({ file, status: "unchanged", addedLines: 0, removedLines: 0 })
      continue
    }
    const delta = summarizeLineDelta(current, expected)
    entries.push({ file, status: "modified", ...delta })
  }

  return {
    version,
    target,
    components,
    entries
  }
}

/** Do not reformat the host manifest or replace existing dependency ranges during a no-op. */
async function manifestChange(cwd: string, required: Record<string, string>) {
  const manifest = await readJsonFile<Manifest>(path.join(cwd, "package.json"), {})
  let changed = false
  for (const [name, version] of Object.entries(required)) {
    if (manifest.dependencies?.[name] || manifest.devDependencies?.[name]) continue
    manifest.dependencies ??= {}
    manifest.dependencies[name] = version
    changed = true
  }
  return changed ? format(manifest) : undefined
}

/** Resolve add and update from the union of explicitly requested components and the existing lock. */
export async function installSources(options: InstallOptions) {
  const { cwd, config, target, requested, command, force, dryRun, check } = options
  const previous = await readLock(cwd)
  if (command === "update" && !previous) throw new Error("Run tikxel init or tikxel add before update.")
  const components = [...new Set([...(previous?.components ?? []), ...requested])].sort()
  const { items, version } = await resolveRegistryItems(["utils", ...components])
  const files = renderSources(items, config, target)
  const digests: Record<string, string> = {}
  const changes = new Map<string, string | undefined>()
  const conflicts: string[] = []
  const lines = ["Tikxel " + (previous?.version ?? "new") + " → " + version + " (" + target + ")"]
  const managed = new Set([...Object.keys(previous?.files ?? {}), ...files.keys()])

  for (const file of [...managed].sort()) {
    if (!/\.(tsx?|css)$/.test(file)) throw new Error("Unsupported registry output: " + file)
    const next = files.get(file)
    const current = await readProjectFile(cwd, file)
    const expected = previous?.files[file]
    if (next !== undefined) digests[file] = hash(next)
    if (current === undefined && next === undefined) continue
    if (current !== undefined && hash(current) === digests[file]) continue
    const modified = current !== undefined && hash(current) !== expected
    if (modified && (!force || next === undefined)) {
      conflicts.push("Conflict: " + file)
      continue
    }
    const action = next === undefined ? "remove" : current === undefined ? "create" : modified ? "overwrite" : "update"
    lines.push(action + " " + file)
    changes.set(file, next)
  }

  const lock: SourceLock = { schemaVersion: 1, version, target, components, files: digests }
  const manifest = await manifestChange(cwd, Object.assign({}, ...items.map((item) => item.dependencies)))
  if (manifest) {
    lines.push("update package.json (install dependencies after applying)")
    changes.set("package.json", manifest)
  }
  if (!(await exists(path.join(cwd, "tikxel.json"))) || config.target !== target) {
    lines.push("configure tikxel.json")
    changes.set("tikxel.json", format({ ...config, target }))
  }
  if (!previous || format(previous) !== format(lock)) changes.set(lockName, format(lock))
  if (conflicts.length) {
    return { code: 1, lines: [...lines, ...conflicts, "Nothing written. Move customizations into wrappers or back up edits before --force."] }
  }
  if (changes.size === 0) lines.push("Already up to date.")
  if (dryRun || check) {
    lines.push(changes.size + " pending files. Nothing written.")
    return { code: check && changes.size > 0 ? 1 : 0, lines }
  }
  // Write the lock last. Repeating an interrupted installation accepts already matching files.
  for (const [name, content] of changes) {
    const file = path.join(cwd, name)
    if (content === undefined) await unlink(file)
    else await writeTextFile(file, content, true)
  }
  if (command === "init") lines.push("Initialized Tikxel project.")
  return { code: 0, lines }
}
