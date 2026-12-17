// Map public size props to statically discoverable utilities. CSS owns all measurements.
export type TikxelSize = "sm" | "default" | "md" | "lg"
export type NormalizedSize = Exclude<TikxelSize, "default">
type Scale = Record<NormalizedSize, string>

/** Accept the existing default alias while exposing a single size contract to slots. */
export function normalizeSize(size?: TikxelSize): NormalizedSize {
  return size === "sm" || size === "lg" ? size : "md"
}

export const TEXT_SIZE_CLASSES = { sm: "text-sm", md: "text-base", lg: "text-md" } as const
export const DESCRIPTION_SIZE_CLASSES = { sm: "text-xs", md: "text-sm", lg: "text-base" } as const

export const CONTROL_HEIGHT: Scale = { sm: "h-control-sm", md: "h-control-md", lg: "h-control-lg" }
export const CONTROL_MIN_HEIGHT: Scale = { sm: "min-h-control-sm", md: "min-h-control-md", lg: "min-h-control-lg" }
export const CONTROL_WIDTH: Scale = { sm: "w-control-sm", md: "w-control-md", lg: "w-control-lg" }
export const CONTROL_SQUARE: Scale = { sm: "size-control-sm", md: "size-control-md", lg: "size-control-lg" }

const padding = { sm: "px-2.5", md: "px-3", lg: "px-4" }
const inset = { sm: "py-0.5", md: "py-1", lg: "py-2" }

/** Compose shared density maps without constructing utility names at runtime. */
function combine(...scales: Scale[]): Scale {
  const at = (size: NormalizedSize) => scales.map((scale) => scale[size]).join(" ")
  return { sm: at("sm"), md: at("md"), lg: at("lg") }
}

export const CONTROL_HEIGHT_CLASSES = combine(CONTROL_HEIGHT, padding, TEXT_SIZE_CLASSES)
export const CONTROL_MIN_HEIGHT_CLASSES = combine(CONTROL_MIN_HEIGHT, padding, inset, TEXT_SIZE_CLASSES)
export const SURFACE_SIZE_CLASSES = combine(padding, {
  sm: "py-2 gap-1.5", md: "py-2.5 gap-2", lg: "py-3 gap-2.5"
})
export const BADGE_SIZE_CLASSES: Scale = {
  sm: "px-1.5 py-0.5 text-2xs",
  md: "px-2 py-0.5 text-xs",
  lg: "px-2.5 py-1 text-sm"
}
export const TAG_SIZE_CLASSES: Scale = {
  sm: "min-h-tag-sm px-2 text-2xs",
  md: "min-h-tag-md px-2.5 text-sm",
  lg: "min-h-tag-lg px-3 text-base"
}

export const AVATAR_SIZE_CLASSES: Scale = { sm: "size-7", md: "size-9", lg: "size-12" }
export const CHECK_CONTROL_SIZE_CLASSES: Scale = { sm: "size-4", md: "size-4.5", lg: "size-5" }
export const COMPONENT_ICON_SIZE = { sm: "sm", md: "default", lg: "lg" } as const
