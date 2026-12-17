// Verify installed source graphs using isolated Taro and VPT project fixtures.
import { mkdir, mkdtemp, readdir, readFile, stat, writeFile } from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { buildRegistry } from "../../../registry/src/build"
import { runCli } from "../index"

async function fixture() {
  const cwd = await mkdtemp(path.join(os.tmpdir(), "tikxel-cli-"))
  const registryDir = await mkdtemp(path.join(os.tmpdir(), "tikxel-registry-"))
  await buildRegistry(registryDir)
  process.env.TIKXEL_REGISTRY_DIR = registryDir
  await writeFile(
    path.join(cwd, "package.json"),
    `${JSON.stringify(
      {
        name: "fixture",
        dependencies: {
          "@tarojs/components": "4.2.0",
          "@tarojs/taro": "4.2.0",
          react: "18.3.1"
        }
      },
      null,
      2
    )}\n`
  )
  return cwd
}

async function exists(filePath: string) {
  try {
    await stat(filePath)
    return true
  } catch {
    return false
  }
}

async function collectSourceFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = await Promise.all(
    entries.map(async (entry) => {
      const entryPath = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        return collectSourceFiles(entryPath)
      }
      if (/\.(ts|tsx|css)$/.test(entry.name)) {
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
    ...source.matchAll(/\bimport\s+["']([^"']+)["']/g)
  ].flatMap((match) => (match[1]?.startsWith(".") ? [match[1]] : []))
}

async function resolvesLocalImport(sourceFile: string, specifier: string) {
  const normalized = path.join(path.dirname(sourceFile), specifier)
  const candidates = [
    normalized,
    `${normalized}.ts`,
    `${normalized}.tsx`,
    `${normalized}.css`,
    path.join(normalized, "index.ts"),
    path.join(normalized, "index.tsx")
  ]

  for (const candidate of candidates) {
    if (await exists(candidate)) {
      return true
    }
  }

  return false
}

async function collectDanglingLocalImports(cwd: string) {
  const sourceFiles = await collectSourceFiles(path.join(cwd, "src"))
  const danglingImports: string[] = []

  for (const file of sourceFiles) {
    const source = await readFile(file, "utf8")
    for (const specifier of getLocalImportSpecifiers(source)) {
      if (!(await resolvesLocalImport(file, specifier))) {
        danglingImports.push(`${path.relative(cwd, file)} -> ${specifier}`)
      }
    }
  }

  return danglingImports
}

describe("tikxel CLI", () => {
  it("initializes config, utility, styles, and dependencies", async () => {
    const cwd = await fixture()
    const output: string[] = []

    const code = await runCli(["init", "--cwd", cwd, "--yes"], { stdout: (line) => output.push(line) })

    expect(code).toBe(0)
    expect(output.join("\n")).toContain("Initialized")
    expect(await readFile(path.join(cwd, "tikxel.json"), "utf8")).toContain("aliases")
    expect(await readFile(path.join(cwd, "src/lib/cn.ts"), "utf8")).toContain("twMerge")
    expect(await readFile(path.join(cwd, "src/styles/tikxel.css"), "utf8")).toContain("--color-primary")
  })

  it("adds components and resolves registry dependencies", async () => {
    const cwd = await fixture()

    await runCli(["init", "--cwd", cwd, "--yes"], { stdout: () => undefined })
    const code = await runCli(["add", "button", "input", "--cwd", cwd, "--yes"], {
      stdout: () => undefined
    })

    expect(code).toBe(0)
    expect(await readFile(path.join(cwd, "src/components/ui/button.tsx"), "utf8")).toContain(
      "./button-variants"
    )
    expect(await readFile(path.join(cwd, "src/components/ui/input.tsx"), "utf8")).toContain(
      "./primitives"
    )
    expect(await readFile(path.join(cwd, "src/components/ui/button-variants.ts"), "utf8")).toContain(
      "buttonVariants"
    )
    expect(await readFile(path.join(cwd, "src/components/ui/primitives/input-base.tsx"), "utf8")).toContain(
      "InputBase"
    )
  })

  it("adds every registry item without dangling local imports", async () => {
    const cwd = await fixture()
    const output: string[] = []

    await runCli(["init", "--cwd", cwd, "--yes"], { stdout: () => undefined })
    await runCli(["list"], { stdout: (line) => output.push(line) })

    const names = output.map((line) => line.replace(/^- /, ""))
    const code = await runCli(["add", ...names, "--cwd", cwd, "--yes"], {
      stdout: () => undefined
    })
    const danglingImports = await collectDanglingLocalImports(cwd)

    expect(code).toBe(0)
    expect(danglingImports).toEqual([])
  })

  it.each(["curtain", "dialog", "sheet", "toast", "rate"])(
    "adds %s by itself without dangling local imports",
    async (component) => {
      const cwd = await fixture()

      await runCli(["init", "--cwd", cwd, "--yes"], { stdout: () => undefined })
      const code = await runCli(["add", component, "--cwd", cwd, "--yes"], {
        stdout: () => undefined
      })

      expect(code).toBe(0)
      expect(await collectDanglingLocalImports(cwd)).toEqual([])
    }
  )

  it("lists registry items", async () => {
    const output: string[] = []

    const code = await runCli(["list"], { stdout: (line) => output.push(line) })

    expect(code).toBe(0)
    expect(output.join("\n")).toContain("- button")
    expect(output.join("\n")).toContain("- toast")
  })

  it("doctor catches forbidden tokens", async () => {
    const cwd = await fixture()
    const errors: string[] = []

    await runCli(["init", "--cwd", cwd, "--yes"], { stdout: () => undefined })
    await mkdir(path.join(cwd, "src/components/ui"), { recursive: true })
    await writeFile(path.join(cwd, "src/components/ui/bad.tsx"), "window.document\n")

    const code = await runCli(["doctor", "--cwd", cwd], { stderr: (line) => errors.push(line) })

    expect(code).toBe(1)
    expect(errors.join("\n")).toContain("Forbidden token")
  })

  it("doctor catches dangling local imports", async () => {
    const cwd = await fixture()
    const errors: string[] = []

    await runCli(["init", "--cwd", cwd, "--yes"], { stdout: () => undefined })
    await mkdir(path.join(cwd, "src/components/ui"), { recursive: true })
    await writeFile(
      path.join(cwd, "src/components/ui/bad.tsx"),
      'import { Missing } from "./missing"\n\nexport { Missing }\n'
    )

    const code = await runCli(["doctor", "--cwd", cwd], { stderr: (line) => errors.push(line) })

    expect(code).toBe(1)
    expect(errors.join("\n")).toContain(
      "Dangling local import ./missing in src/components/ui/bad.tsx"
    )
  })

  it("doctor catches dangling local css imports", async () => {
    const cwd = await fixture()
    const errors: string[] = []

    await runCli(["init", "--cwd", cwd, "--yes"], { stdout: () => undefined })
    await writeFile(path.join(cwd, "src/styles/bad.css"), '@import url("./missing.css");\n')

    const code = await runCli(["doctor", "--cwd", cwd], { stderr: (line) => errors.push(line) })

    expect(code).toBe(1)
    expect(errors.join("\n")).toContain(
      "Dangling local import ./missing.css in src/styles/bad.css"
    )
  })

  it("doctor catches dangling local bare css imports", async () => {
    const cwd = await fixture()
    const errors: string[] = []

    await runCli(["init", "--cwd", cwd, "--yes"], { stdout: () => undefined })
    await writeFile(path.join(cwd, "src/styles/bad.css"), '@import "./missing.css";\n')

    const code = await runCli(["doctor", "--cwd", cwd], { stderr: (line) => errors.push(line) })

    expect(code).toBe(1)
    expect(errors.join("\n")).toContain(
      "Dangling local import ./missing.css in src/styles/bad.css"
    )
  })

  it("doctor catches dangling local unquoted css url imports", async () => {
    const cwd = await fixture()
    const errors: string[] = []

    await runCli(["init", "--cwd", cwd, "--yes"], { stdout: () => undefined })
    await writeFile(path.join(cwd, "src/styles/bad.css"), "@import url(./missing.css);\n")

    const code = await runCli(["doctor", "--cwd", cwd], { stderr: (line) => errors.push(line) })

    expect(code).toBe(1)
    expect(errors.join("\n")).toContain(
      "Dangling local import ./missing.css in src/styles/bad.css"
    )
  })

  it("supports --target vpt and auto-detects vite-plugin-taro projects", async () => {
    const cwd = await mkdtemp(path.join(os.tmpdir(), "tikxel-cli-vpt-"))
    const registryDir = await mkdtemp(path.join(os.tmpdir(), "tikxel-registry-vpt-"))
    await buildRegistry(registryDir)
    process.env.TIKXEL_REGISTRY_DIR = registryDir
    await writeFile(
      path.join(cwd, "package.json"),
      `${JSON.stringify(
        {
          name: "vpt-fixture",
          dependencies: {
            react: "^19.0.0"
          },
          devDependencies: {
            "vite-plugin-taro": "0.8.11"
          }
        },
        null,
        2
      )}\n`
    )

    const initCode = await runCli(["init", "--cwd", cwd, "--yes"], { stdout: () => undefined })
    expect(initCode).toBe(0)
    expect(await readFile(path.join(cwd, "tikxel.json"), "utf8")).toContain('"target": "vpt"')
    const css = await readFile(path.join(cwd, "src/styles/tikxel.css"), "utf8")
    expect(css).toContain("--spacing-control-md: 2.25rem")
    expect(css).not.toContain('@import "tailwindcss/theme.css";')
    expect(await readFile(path.join(cwd, "src/styles/tikxel-h5.css"), "utf8")).toContain(".tikxel-scroll")
    expect(css).not.toContain('@import "tailwindcss";')

    const addCode = await runCli(["add", "button", "--cwd", cwd, "--yes"], {
      stdout: () => undefined
    })
    expect(addCode).toBe(0)
    const taroAdapter = await readFile(path.join(cwd, "src/components/ui/primitives/taro.ts"), "utf8")
    expect(taroAdapter).toContain('from "virtual:taro/components"')
    expect(taroAdapter).not.toContain("@tarojs/components")

    const doctorCode = await runCli(["doctor", "--cwd", cwd], {
      stdout: () => undefined,
      stderr: () => undefined
    })
    expect(doctorCode).toBe(0)
  })
})

describe("source upgrades", () => {
  const quiet = { stdout: () => undefined, stderr: () => undefined }

  it("adds nested VPT components without losing old exports or rewriting local theme files", async () => {
    const cwd = await fixture()
    expect(await runCli(["init", "--target", "vpt", "--cwd", cwd], quiet)).toBe(0)
    const configFile = path.join(cwd, "tikxel.json")
    const config = JSON.parse(await readFile(configFile, "utf8"))
    config.layout = "nested"
    config.aliases.components = "src/design/ui"
    config.aliases.lib = "src/design/ui/lib"
    await writeFile(configFile, JSON.stringify(config))
    await writeFile(path.join(cwd, "src/styles/brand.css"), ".brand {}")
    for (const name of ["button", "search-bar", "input", "textarea", "layer"]) {
      expect(await runCli(["add", name, "--cwd", cwd], quiet)).toBe(0)
    }
    const root = path.join(cwd, "src/design/ui")
    const barrel = await readFile(path.join(root, "index.ts"), "utf8")
    expect(barrel).toContain('"./components/button"')
    expect(barrel).toContain('"./components/search-bar"')
    expect(barrel).toContain('"./primitives/layer"')
    expect(await readFile(path.join(root, "primitives/taro.ts"), "utf8")).toContain("virtual:taro/components")
    expect(await collectDanglingLocalImports(cwd)).toEqual([])
    expect(await runCli(["update", "--check", "--cwd", cwd], quiet)).toBe(0)
    expect(await readFile(path.join(cwd, "src/styles/brand.css"), "utf8")).toBe(".brand {}")
  })

  it("previews a new release, refuses a conflict without partial writes, then converges", async () => {
    const cwd = await fixture()
    const registry = process.env.TIKXEL_REGISTRY_DIR!
    await runCli(["init", "--cwd", cwd], quiet)
    await runCli(["add", "button", "--cwd", cwd], quiet)
    const lockFile = path.join(cwd, "tikxel.lock.json")
    const initial = await readFile(lockFile, "utf8")
    const buttonFile = path.join(cwd, "src/components/ui/button.tsx")
    const original = await readFile(buttonFile, "utf8")
    const themeFile = path.join(cwd, "src/styles/tikxel.css")
    const theme = await readFile(themeFile, "utf8")
    for (const name of ["index", "styles", "button"]) {
      const file = path.join(registry, name + ".json")
      const item = JSON.parse(await readFile(file, "utf8"))
      if (name === "index") item.version = "0.2.0"
      else item.files[0].content += "\n/* changed in 0.2 */\n"
      await writeFile(file, JSON.stringify(item))
    }

    expect(await runCli(["update", "--dry-run", "--cwd", cwd], quiet)).toBe(0)
    expect(await runCli(["update", "--check", "--cwd", cwd], quiet)).toBe(1)
    expect(await readFile(buttonFile, "utf8")).toBe(original)
    await writeFile(buttonFile, original + "// local edit")
    expect(await runCli(["update", "--yes", "--cwd", cwd], quiet)).toBe(1)
    expect(await readFile(themeFile, "utf8")).toBe(theme)
    expect(await readFile(lockFile, "utf8")).toBe(initial)
    expect(await readFile(buttonFile, "utf8")).toContain("// local edit")
    expect(await runCli(["doctor", "--cwd", cwd], quiet)).toBe(1)
    await writeFile(buttonFile, original)
    expect(await runCli(["update", "--cwd", cwd], quiet)).toBe(0)
    expect(await readFile(buttonFile, "utf8")).toContain("changed in 0.2")
    expect(JSON.parse(await readFile(lockFile, "utf8")).version).toBe("0.2.0")
    expect(await runCli(["update", "--check", "--cwd", cwd], quiet)).toBe(0)
    expect(await runCli(["doctor", "--cwd", cwd], quiet)).toBe(0)
  })

  it("does not partially install unknown items or replace an existing configuration", async () => {
    const cwd = await fixture()
    await runCli(["init", "--cwd", cwd], quiet)
    const config = await readFile(path.join(cwd, "tikxel.json"), "utf8")
    expect(await runCli(["add", "button", "unknown", "--cwd", cwd], quiet)).toBe(1)
    expect(await exists(path.join(cwd, "src/components/ui/button.tsx"))).toBe(false)
    expect(await readFile(path.join(cwd, "tikxel.json"), "utf8")).toBe(config)
  })

  it("supports --version, list --json --category, info --json, diff, and doctor --json", async () => {
    const cwd = await fixture()
    const versionOut: string[] = []
    expect(await runCli(["--version"], { stdout: (l) => versionOut.push(l) })).toBe(0)
    expect(versionOut[0]).toMatch(/^\d+\.\d+\.\d+/)

    const listOut: string[] = []
    expect(await runCli(["list", "--category", "overlays", "--json"], { stdout: (l) => listOut.push(l) })).toBe(0)
    const listed = JSON.parse(listOut.join("\n"))
    expect(listed.items.some((i: { name: string }) => i.name === "dialog")).toBe(true)
    expect(listed.items.every((i: { category: string }) => i.category === "overlays")).toBe(true)

    const infoOut: string[] = []
    expect(await runCli(["info", "dialog", "--json"], { stdout: (l) => infoOut.push(l) })).toBe(0)
    const info = JSON.parse(infoOut.join("\n"))
    expect(info.name).toBe("dialog")
    expect(info.skylineSafe).toBe(true)
    expect(info.webviewSafe).toBe(true)
    expect(info.installCommand).toBe("npx tikxel add dialog")

    await runCli(["init", "--cwd", cwd, "--yes"], quiet)
    await runCli(["add", "button", "--cwd", cwd, "--yes"], quiet)

    const diffClean: string[] = []
    expect(await runCli(["diff", "--json", "--cwd", cwd], { stdout: (l) => diffClean.push(l) })).toBe(0)
    expect(JSON.parse(diffClean.join("\n")).changedCount).toBe(0)

    const buttonFile = path.join(cwd, "src/components/ui/button.tsx")
    await writeFile(buttonFile, (await readFile(buttonFile, "utf8")) + "\n// custom note\n")

    const diffDirty: string[] = []
    expect(await runCli(["diff", "button", "--json", "--cwd", cwd], { stdout: (l) => diffDirty.push(l) })).toBe(0)
    expect(JSON.parse(diffDirty.join("\n")).changedCount).toBeGreaterThan(0)

    const doctorOut: string[] = []
    const doctorCode = await runCli(["doctor", "--json", "--cwd", cwd], {
      stdout: (l) => doctorOut.push(l),
      stderr: (l) => doctorOut.push(l)
    })
    expect(doctorCode).toBe(1)
    expect(JSON.parse(doctorOut.join("\n")).ok).toBe(false)
  })

  it("supports list --search, typo suggestions on unknown items, and Skyline hazard detection in doctor", async () => {
    const cwd = await fixture()

    const searchOut: string[] = []
    expect(
      await runCli(["list", "--search", "sheet", "--category", "overlays", "--json"], {
        stdout: (l) => searchOut.push(l)
      })
    ).toBe(0)
    const searched = JSON.parse(searchOut.join("\n"))
    expect(searched.count).toBeGreaterThan(0)
    expect(searched.items.some((item: { name: string }) => item.name === "sheet")).toBe(true)
    expect(searched.items.every((item: { category: string }) => item.category === "overlays")).toBe(true)

    const typoErr: string[] = []
    expect(await runCli(["info", "buttn"], { stderr: (l) => typoErr.push(l) })).toBe(1)
    expect(typoErr.join("\n")).toContain("Did you mean:")
    expect(typoErr.join("\n")).toContain("button")

    await runCli(["init", "--cwd", cwd, "--yes"], quiet)
    await mkdir(path.join(cwd, "src/components/ui"), { recursive: true })
    await writeFile(
      path.join(cwd, "src/components/ui/skyline-bad.tsx"),
      'export const Bad = () => <Text className="flex shadow-lg">bad</Text>\n'
    )
    const doctorErr: string[] = []
    const code = await runCli(["doctor", "--json", "--cwd", cwd], {
      stdout: (l) => doctorErr.push(l),
      stderr: (l) => doctorErr.push(l)
    })
    expect(code).toBe(1)
    const report = JSON.parse(doctorErr.join("\n"))
    expect(report.problems.some((p: string) => p.includes("Skyline CSS hazard"))).toBe(true)
    expect(report.problems.some((p: string) => p.includes("Skyline <Text> cannot use flex/inline-flex"))).toBe(true)
  })
})
