// Emit registry JSON, JSON Schema, AI catalog, and llms.txt artifacts from the single canonical manifest.
import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import {
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildRegistryCatalog,
  buildRegistryIndex,
  buildRegistryItem
} from "./index.js"
import { registryItems } from "./manifest.js"
import { tikxelConfigJsonSchema } from "./schema.js"

const repoRoot = path.resolve(fileURLToPath(new URL("../../..", import.meta.url)))
const defaultOutputDir = path.join(repoRoot, "packages/registry/dist/r")

export async function buildRegistry(output = defaultOutputDir, options?: { llmsDir?: string }) {
  await mkdir(output, { recursive: true })

  const index = buildRegistryIndex()
  await writeFile(path.join(output, "index.json"), `${JSON.stringify(index, null, 2)}\n`)
  await writeFile(path.join(output, "schema.json"), `${JSON.stringify(tikxelConfigJsonSchema, null, 2)}\n`)

  const catalog = await buildRegistryCatalog()
  await writeFile(path.join(output, "catalog.json"), `${JSON.stringify(catalog, null, 2)}\n`)

  for (const item of registryItems) {
    const built = await buildRegistryItem(item)
    await writeFile(path.join(output, `${item.name}.json`), `${JSON.stringify(built, null, 2)}\n`)
  }

  if (options?.llmsDir) {
    await mkdir(options.llmsDir, { recursive: true })
    await writeFile(path.join(options.llmsDir, "llms.txt"), buildLlmsTxt())
    await writeFile(path.join(options.llmsDir, "llms-full.txt"), await buildLlmsFullTxt())
  }

  return {
    count: registryItems.length,
    output
  }
}

function getArgValue(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag)
  return idx >= 0 ? process.argv[idx + 1] : undefined
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const customOut = getArgValue("--out")
  const llmsDir = getArgValue("--llms")
  const isCli = process.argv.includes("--cli")
  const output = isCli
    ? path.join(repoRoot, "packages/cli/dist/registry")
    : customOut
      ? path.resolve(repoRoot, customOut)
      : defaultOutputDir

  const resolvedLlmsDir = llmsDir
    ? path.resolve(repoRoot, llmsDir)
    : !isCli && !customOut
      ? path.join(repoRoot, "packages/registry/dist")
      : undefined

  buildRegistry(output, { llmsDir: resolvedLlmsDir })
    .then((result) => {
      console.log(`Built ${result.count} registry items + schema + catalog into ${result.output}`)
    })
    .catch((error: unknown) => {
      console.error(error)
      process.exit(1)
    })
}
