import * as React from "react"
import { cn } from "../lib/cn"
import { Box, type BoxProps } from "./box"
import { Pressable, type PressableProps } from "./pressable"

export type LayerState = "open" | "closed"
export type LayerSide = "center" | "bottom" | "top" | "left" | "right"

const BASE_LAYER_Z_INDEX = 900
const LAYER_Z_STEP = 20
let activeLayerStack: number[] = []

type LayerPortalEntry = { id: string; node: React.ReactNode }
type LayerPortalListener = (entries: LayerPortalEntry[]) => void

let layerHostCount = 0
let layerPortalEntries: LayerPortalEntry[] = []
const layerPortalListeners = new Set<LayerPortalListener>()

function emitLayerPortals() {
  for (const listener of layerPortalListeners) {
    listener([...layerPortalEntries])
  }
}

function upsertLayerPortal(id: string, node: React.ReactNode) {
  const idx = layerPortalEntries.findIndex((entry) => entry.id === id)
  if (idx >= 0) {
    if (layerPortalEntries[idx]?.node === node) return
    layerPortalEntries[idx] = { id, node }
  } else {
    layerPortalEntries.push({ id, node })
  }
  emitLayerPortals()
}

function removeLayerPortal(id: string) {
  if (!layerPortalEntries.some((entry) => entry.id === id)) return
  layerPortalEntries = layerPortalEntries.filter((entry) => entry.id !== id)
  emitLayerPortals()
}

export function hasLayerHost() {
  return layerHostCount > 0
}

export type AnchorRect = {
  bottom: number
  height: number
  left: number
  right: number
  top: number
  width: number
}

export function getViewportSize(): { height: number; width: number } {
  const g = globalThis as {
    innerHeight?: number
    innerWidth?: number
    wx?: {
      getSystemInfoSync?: () => { windowHeight?: number; windowWidth?: number }
      getWindowInfo?: () => { windowHeight?: number; windowWidth?: number }
    }
  }
  try {
    const info = g.wx?.getWindowInfo?.() ?? g.wx?.getSystemInfoSync?.()
    if (info?.windowWidth && info?.windowHeight) {
      return { width: info.windowWidth, height: info.windowHeight }
    }
  } catch {
    // Fallback to browser window dimensions below.
  }
  if (typeof g.innerWidth === "number" && typeof g.innerHeight === "number") {
    return { width: g.innerWidth, height: g.innerHeight }
  }
  return { width: 375, height: 667 }
}

export function measureAnchorRect(id: string, callback: (rect: AnchorRect | null) => void) {
  const g = globalThis as {
    document?: { getElementById?: (elId: string) => { getBoundingClientRect?: () => AnchorRect } | null }
    wx?: {
      createSelectorQuery?: () => {
        select: (selector: string) => {
          boundingClientRect: (cb: (rect: AnchorRect | null) => void) => { exec: () => void }
        }
      }
    }
  }
  try {
    if (typeof g.wx?.createSelectorQuery === "function") {
      g.wx
        .createSelectorQuery()
        .select(`#${id}`)
        .boundingClientRect((rect) => {
          if (rect && typeof rect.top === "number") {
            callback(rect)
          } else {
            callback(null)
          }
        })
        .exec()
      return
    }
  } catch {
    // Fallback to DOM measurement in H5.
  }
  try {
    const el = g.document?.getElementById?.(id)
    const rect = el?.getBoundingClientRect?.()
    if (rect && typeof rect.top === "number") {
      callback({
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
        left: rect.left,
        width: rect.width,
        height: rect.height
      })
      return
    }
  } catch {
    // Ignore measurement errors in test environments.
  }
  callback(null)
}

function LayerPortalBridge({ node }: { node: React.ReactNode }) {
  const id = React.useId()

  React.useEffect(() => {
    upsertLayerPortal(id, node)
  }, [id, node])

  React.useEffect(() => {
    return () => removeLayerPortal(id)
  }, [id])

  return null
}

export function LayerPortal({ children }: { children: React.ReactNode }) {
  if (layerHostCount > 0) {
    return <LayerPortalBridge node={children} />
  }
  return <>{children}</>
}

export function LayerHost() {
  const [entries, setEntries] = React.useState<LayerPortalEntry[]>(() => [...layerPortalEntries])

  React.useEffect(() => {
    let active = true
    layerHostCount += 1
    layerPortalListeners.add(setEntries)
    queueMicrotask(() => {
      if (active) setEntries([...layerPortalEntries])
    })
    return () => {
      active = false
      layerHostCount = Math.max(0, layerHostCount - 1)
      layerPortalListeners.delete(setEntries)
    }
  }, [])

  return (
    <Box className="fixed left-0 top-0 z-[900] h-0 w-0" data-slot="layer-host">
      {entries.map((entry) => (
        <React.Fragment key={entry.id}>{entry.node}</React.Fragment>
      ))}
    </Box>
  )
}

export function acquireLayerZIndex(base = BASE_LAYER_Z_INDEX): number {
  const top =
    activeLayerStack.length > 0
      ? Math.max(...activeLayerStack) + LAYER_Z_STEP
      : base
  activeLayerStack.push(top)
  return top
}

export function releaseLayerZIndex(zIndex: number): void {
  activeLayerStack = activeLayerStack.filter((item) => item !== zIndex)
}

export function resetLayerStack(): void {
  activeLayerStack = []
}

export function useLayerZIndex(open: boolean, base = BASE_LAYER_Z_INDEX): number {
  const [zIndex, setZIndex] = React.useState(base)

  React.useEffect(() => {
    if (!open) return
    let active = true
    const next = acquireLayerZIndex(base)
    queueMicrotask(() => {
      if (active) setZIndex(next)
    })
    return () => {
      active = false
      releaseLayerZIndex(next)
    }
  }, [open, base])

  return zIndex
}

export function getLayerState(open: boolean): LayerState {
  return open ? "open" : "closed"
}

export function getLayerSideClass(side: LayerSide) {
  const classes: Record<LayerSide, string> = {
    center: "items-center justify-center p-4",
    bottom: "bottom-0 items-end justify-center",
    top: "top-0 items-start justify-center",
    left: "left-0 items-center justify-start",
    right: "right-0 items-center justify-end"
  }
  return classes[side]
}

export function getLayerAnimationClass(side: LayerSide, animated = true) {
  if (!animated) return undefined
  const classes: Record<LayerSide, string> = {
    center: "tikxel-layer-center",
    bottom: "tikxel-layer-bottom",
    top: "tikxel-layer-top",
    left: "tikxel-layer-left",
    right: "tikxel-layer-right"
  }
  return classes[side]
}

export type LayerRootProps = BoxProps & {
  animated?: boolean
  open?: boolean
  side?: LayerSide
  zIndex?: number
}

function LayerRoot({
  animated = true,
  className,
  open = true,
  side = "center",
  style,
  zIndex,
  ...props
}: LayerRootProps) {
  if (!open) return null
  const mergedStyle =
    zIndex !== undefined ? { zIndex, ...(typeof style === "object" ? style : {}) } : style

  const element = (
    <Box
      className={cn("box-border fixed inset-0 z-[900] flex flex-row h-full w-full", getLayerSideClass(side), className)}
      catchMove={true}
      data-animated={animated ? "true" : "false"}
      data-side={side}
      data-slot="layer-root"
      data-state={getLayerState(open)}
      style={mergedStyle}
      {...props}
    />
  )

  if (layerHostCount > 0) {
    return <LayerPortalBridge node={element} />
  }

  return element
}

export type LayerBackdropProps = PressableProps & {
  animated?: boolean
  dismissible?: boolean
  onDismiss?: () => void
}

function LayerBackdrop({
  animated = true,
  className,
  dismissible = true,
  onClick,
  onDismiss,
  style,
  ...props
}: LayerBackdropProps) {
  const mergedStyle = {
    top: "-2px",
    right: "-2px",
    bottom: "-2px",
    left: "-2px",
    ...(typeof style === "object" ? style : {})
  }

  return (
    <Pressable
      className={cn(
        "absolute inset-0 tikxel-backdrop",
        animated && "tikxel-layer-backdrop",
        className
      )}
      catchMove={true}
      data-dismissible={dismissible ? "true" : "false"}
      data-slot="layer-backdrop"
      hoverClass="none"
      onClick={(event) => {
        onClick?.(event)
        if (dismissible) {
          onDismiss?.()
        }
      }}
      style={mergedStyle}
      {...props}
    />
  )
}

export type LayerContentProps = BoxProps & {
  animated?: boolean
  safeArea?: boolean
  side?: LayerSide
  zIndex?: number
}

function LayerContent({
  animated = true,
  className,
  safeArea = true,
  side = "center",
  style,
  zIndex,
  ...props
}: LayerContentProps) {
  const mergedStyle =
    zIndex !== undefined ? { zIndex, ...(typeof style === "object" ? style : {}) } : style

  return (
    <Box
      className={cn(
        "relative z-[910] max-w-full bg-popover text-popover-foreground tikxel-shadow",
        getLayerAnimationClass(side, animated),
        side === "center" && "w-full rounded-xl border border-border",
        side === "bottom" &&
          cn(
            "w-full rounded-t-2xl border-t border-border",
            safeArea && "pb-safe-bottom"
          ),
        side === "top" &&
          cn(
            "w-full rounded-b-2xl border-b border-border",
            safeArea && "pt-safe-top"
          ),
        side === "left" &&
          cn(
            "h-full w-[80vw] border-r border-border",
            safeArea && "pt-safe-top pb-safe-panel"
          ),
        side === "right" &&
          cn(
            "h-full w-[80vw] border-l border-border",
            safeArea && "pt-safe-top pb-safe-panel"
          ),
        className
      )}
      catchMove={true}
      data-animated={animated ? "true" : "false"}
      data-safe-area={safeArea ? "true" : "false"}
      data-side={side}
      data-slot="layer-content"
      style={mergedStyle}
      {...props}
    />
  )
}

export const Layer = {
  Root: LayerRoot,
  Backdrop: LayerBackdrop,
  Content: LayerContent
}
