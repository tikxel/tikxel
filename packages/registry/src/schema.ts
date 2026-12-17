// Validate registry metadata, file payloads, and JSON Schema contracts. Runtime selection belongs to the CLI.
import { z } from "zod"

export const componentCategorySchema = z.enum([
  "actions",
  "forms",
  "layout",
  "navigation",
  "overlays",
  "feedback",
  "data-display"
])

export const registryFileSchema = z.object({
  content: z.string(),
  path: z.string(),
  type: z.enum(["registry:component", "registry:lib", "registry:style"])
})

export const registryItemSchema = z.object({
  $schema: z.string(),
  category: componentCategorySchema.optional(),
  dependencies: z.record(z.string(), z.string()).optional(),
  description: z.string(),
  docsUrl: z.string().optional(),
  files: z.array(registryFileSchema),
  name: z.string(),
  registryDependencies: z.array(z.string()).optional(),
  skylineSafe: z.boolean().default(true),
  title: z.string(),
  type: z.enum(["registry:ui", "registry:lib", "registry:style"]),
  webviewSafe: z.boolean().default(true)
})

export const registryIndexSchema = z.object({
  $schema: z.string(),
  homepage: z.string(),
  version: z.string(),
  items: z.array(
    z.object({
      category: componentCategorySchema.optional(),
      description: z.string(),
      docsUrl: z.string().optional(),
      name: z.string(),
      registryDependencies: z.array(z.string()).optional(),
      skylineSafe: z.boolean().default(true),
      title: z.string(),
      type: z.enum(["registry:ui", "registry:lib", "registry:style"]),
      webviewSafe: z.boolean().default(true)
    })
  ),
  name: z.string()
})

export const catalogEntrySchema = z.object({
  category: componentCategorySchema,
  description: z.string(),
  docsUrl: z.string(),
  exports: z.array(z.string()),
  files: z.array(z.string()),
  installCommand: z.string(),
  name: z.string(),
  registryDependencies: z.array(z.string()),
  skylineSafe: z.boolean(),
  title: z.string(),
  webviewSafe: z.boolean()
})

export const registryCatalogSchema = z.object({
  $schema: z.string(),
  componentCount: z.number(),
  homepage: z.string(),
  items: z.array(catalogEntrySchema),
  name: z.string(),
  registryItemCount: z.number(),
  version: z.string()
})

export const tikxelConfigJsonSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: "https://tikxel.github.io/ui/r/schema.json",
  title: "Tikxel Project Configuration",
  description: "Configuration schema for tikxel.json in Taro React / VPT WeChat mini-program projects.",
  type: "object",
  required: ["style", "tsx", "tailwind", "aliases"],
  properties: {
    $schema: { type: "string", format: "uri" },
    schema: { type: "string", format: "uri" },
    style: { type: "string", enum: ["default"], default: "default" },
    target: {
      type: "string",
      enum: ["taro", "vpt"],
      default: "taro",
      description: "Host adapter mode: standard Taro (@tarojs/*) or vite-plugin-taro virtual modules."
    },
    layout: {
      type: "string",
      enum: ["flat", "nested"],
      default: "flat",
      description: "Component installation layout inside aliases.components."
    },
    tsx: { type: "boolean", default: true },
    tailwind: {
      type: "object",
      required: ["css"],
      properties: {
        css: { type: "string", default: "src/styles/tikxel.css" }
      }
    },
    aliases: {
      type: "object",
      required: ["components", "lib", "styles"],
      properties: {
        components: { type: "string", default: "src/components/ui" },
        lib: { type: "string", default: "src/lib" },
        styles: { type: "string", default: "src/styles" }
      }
    }
  }
} as const

export type BuiltRegistryItem = z.infer<typeof registryItemSchema>
export type BuiltRegistryIndex = z.infer<typeof registryIndexSchema>
export type BuiltRegistryCatalog = z.infer<typeof registryCatalogSchema>
