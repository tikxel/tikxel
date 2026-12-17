#!/usr/bin/env node
// Route library and executable invocations through the same command layer. No file generation here.
import { existsSync, readFileSync, realpathSync } from "node:fs"
import { pathToFileURL } from "node:url"
import {
  addCommand,
  diffCommand,
  doctorCommand,
  infoCommand,
  initCommand,
  listCommand,
  updateCommand,
  type CommandResult
} from "./commands.js"

type Io = {
  stderr?: (line: string) => void
  stdout?: (line: string) => void
}

function getCliVersion(): string {
  try {
    const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as { version?: string }
    return pkg.version ?? "0.0.0"
  } catch {
    return "0.0.0"
  }
}

function print(result: CommandResult, io: Io) {
  const write = result.code === 0 ? io.stdout : io.stderr
  for (const line of result.lines) {
    write?.(line)
  }
}

export async function runCli(argv: string[], io: Io = {}) {
  const [command, ...rest] = argv
  let result: CommandResult

  try {
    if (command === "--version" || command === "-v") {
      result = { code: 0, lines: [getCliVersion()] }
    } else if (command === "init") {
      result = await initCommand(rest)
    } else if (command === "add") {
      result = await addCommand(rest)
    } else if (command === "update") {
      result = await updateCommand(rest)
    } else if (command === "diff") {
      result = await diffCommand(rest)
    } else if (command === "info") {
      result = await infoCommand(rest)
    } else if (command === "list") {
      result = await listCommand(rest)
    } else if (command === "doctor") {
      result = await doctorCommand(rest)
    } else {
      result = {
        code: command === "--help" || command === "-h" ? 0 : 1,
        lines: [
          `tikxel v${getCliVersion()} — Atomic Tailwind UI registry for WeChat Mini Programs (Skyline & WebView)`,
          "",
          "Usage: tikxel <command> [options]",
          "",
          "Commands:",
          "  init [--target taro|vpt] [--cwd .] [--yes]",
          "  add <component... | --all> [--cwd .]",
          "  update [--dry-run | --check] [--force] [--cwd .]",
          "  diff [component...] [--json] [--cwd .]",
          "  info <component> [--json]",
          "  list [--category <name>] [--search <term>] [--json]",
          "  doctor [--json] [--cwd .]",
          "  --version, -v"
        ]
      }
    }
  } catch (error) {
    result = {
      code: 1,
      lines: [error instanceof Error ? error.message : String(error)]
    }
  }

  print(result, {
    stdout: io.stdout ?? console.log,
    stderr: io.stderr ?? console.error
  })

  return result.code
}

if (process.argv[1] && existsSync(process.argv[1]) && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  runCli(process.argv.slice(2)).then((code) => {
    process.exit(code)
  })
}
