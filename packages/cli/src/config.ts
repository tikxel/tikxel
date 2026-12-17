// Read consumer-owned aliases and target settings. Generated files are tracked separately.
import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"

export type TikxelTarget = "taro" | "vpt"

export type TikxelConfig = {
  aliases: {
    components: string
    lib: string
    styles: string
  }
  schema: string
  style: string
  tailwind: {
    css: string
  }
  /** Keep nested source layouts stable when adopting an existing VPT project. */
  layout?: "flat" | "nested"
  target?: TikxelTarget
  tsx: boolean
}

export const defaultConfig: TikxelConfig = {
  schema: "https://tikxel.github.io/ui/r/schema.json",
  style: "default",
  target: "taro",
  tsx: true,
  tailwind: {
    css: "src/styles/tikxel.css"
  },
  aliases: {
    components: "src/components/ui",
    lib: "src/lib",
    styles: "src/styles"
  }
}

export function configPath(cwd: string) {
  return path.join(cwd, "tikxel.json")
}

export async function readConfig(cwd: string) {
  const content = await readFile(configPath(cwd), "utf8")
  return JSON.parse(content) as TikxelConfig
}

export async function writeConfig(cwd: string, config = defaultConfig) {
  await writeFile(configPath(cwd), `${JSON.stringify(config, null, 2)}\n`)
}
