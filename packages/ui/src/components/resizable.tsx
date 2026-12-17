import * as React from "react"

import { cn } from "../lib/cn"
import { createStrictContext } from "../lib/create-strict-context"
import { Box, type BoxProps } from "../primitives"

export type ResizableOrientation = "horizontal" | "vertical"

export function getResizableOrientation(orientation: ResizableOrientation = "horizontal") {
  return orientation
}

export type ResizablePanelConstraint = {
  maxSize?: number
  minSize?: number
}

export function clampResizableSizes(
  sizes: [number, number],
  deltaPercent: number,
  leftConstraint: ResizablePanelConstraint = {},
  rightConstraint: ResizablePanelConstraint = {}
): [number, number] {
  const total = sizes[0] + sizes[1]
  const leftMin = leftConstraint.minSize ?? 10
  const leftMax = leftConstraint.maxSize ?? 90
  const rightMin = rightConstraint.minSize ?? 10
  const rightMax = rightConstraint.maxSize ?? 90

  const effectiveMin = Math.max(leftMin, total - rightMax)
  const effectiveMax = Math.min(leftMax, total - rightMin)
  const nextLeft = Math.min(Math.max(sizes[0] + deltaPercent, effectiveMin), effectiveMax)
  const roundedLeft = Math.round(nextLeft * 10) / 10
  const roundedRight = Math.round((total - roundedLeft) * 10) / 10
  return [roundedLeft, roundedRight]
}

type ResizableContextValue = {
  constraintsRef: React.MutableRefObject<Map<number, ResizablePanelConstraint>>
  orientation: ResizableOrientation
  resizeBy: (handleIndex: number, deltaPercent: number) => void
  sizes: number[]
}

const [ResizableProvider, useResizableContext] =
  createStrictContext<ResizableContextValue>("Resizable")

export type ResizablePanelGroupProps = BoxProps & {
  onLayout?: (sizes: number[]) => void
  orientation?: ResizableOrientation
}

function ResizablePanelGroup({
  children,
  className,
  onLayout,
  orientation = "horizontal",
  ...props
}: ResizablePanelGroupProps) {
  const childArray = React.Children.toArray(children)
  const initialSizes: number[] = []
  childArray.forEach((child) => {
    if (React.isValidElement(child) && child.type === ResizablePanel) {
      const p = child.props as ResizablePanelProps
      initialSizes.push(p.defaultSize ?? 50)
    }
  })

  const [sizes, setSizes] = React.useState<number[]>(() =>
    initialSizes.length > 0 ? initialSizes : [50, 50]
  )
  const constraintsRef = React.useRef<Map<number, ResizablePanelConstraint>>(new Map())

  const resizeBy = React.useCallback(
    (handleIndex: number, deltaPercent: number) => {
      setSizes((prev) => {
        if (handleIndex < 0 || handleIndex + 1 >= prev.length) return prev
        const left = prev[handleIndex]!
        const right = prev[handleIndex + 1]!
        const [nextLeft, nextRight] = clampResizableSizes(
          [left, right],
          deltaPercent,
          constraintsRef.current.get(handleIndex),
          constraintsRef.current.get(handleIndex + 1)
        )
        const next = [...prev]
        next[handleIndex] = nextLeft
        next[handleIndex + 1] = nextRight
        onLayout?.(next)
        return next
      })
    },
    [onLayout]
  )

  let panelIdx = 0
  let handleIdx = 0
  const enhancedChildren = childArray.map((child) => {
    if (!React.isValidElement(child)) return child
    if (child.type === ResizablePanel) {
      const idx = panelIdx++
      const p = child.props as ResizablePanelProps
      constraintsRef.current.set(idx, { minSize: p.minSize, maxSize: p.maxSize })
      return React.cloneElement(child as React.ReactElement<ResizablePanelProps & { _panelIndex?: number }>, {
        _panelIndex: idx
      })
    }
    if (child.type === ResizableHandle) {
      const idx = handleIdx++
      return React.cloneElement(child as React.ReactElement<ResizableHandleProps & { _handleIndex?: number }>, {
        _handleIndex: idx
      })
    }
    return child
  })

  return (
    <ResizableProvider value={{ constraintsRef, orientation, resizeBy, sizes }}>
      <Box
        className={cn(
          "flex overflow-hidden rounded-lg border border-border",
          orientation === "vertical" ? "flex-col" : "flex-row",
          className
        )}
        data-orientation={getResizableOrientation(orientation)}
        {...props}
      >
        {enhancedChildren}
      </Box>
    </ResizableProvider>
  )
}

export type ResizablePanelProps = BoxProps & {
  _panelIndex?: number
  defaultSize?: number
  maxSize?: number
  minSize?: number
}

function ResizablePanel({
  _panelIndex,
  className,
  defaultSize = 50,
  maxSize,
  minSize,
  style,
  ...props
}: ResizablePanelProps) {
  const context = useResizableContext()
  const activeSize = _panelIndex !== undefined ? (context.sizes[_panelIndex] ?? defaultSize) : defaultSize
  const panelStyle = typeof style === "object" && style !== null ? style : undefined

  return (
    <Box
      className={cn("min-w-0 bg-background p-3 text-foreground", className)}
      data-max-size={maxSize}
      data-min-size={minSize}
      data-size={activeSize}
      style={{ flexBasis: `${activeSize}%`, flexGrow: 0, flexShrink: 0, ...panelStyle }}
      {...props}
    />
  )
}

export type ResizableHandleProps = BoxProps & {
  _handleIndex?: number
  containerSize?: number
}

function ResizableHandle({
  _handleIndex = 0,
  className,
  containerSize = 320,
  ...props
}: ResizableHandleProps) {
  const context = useResizableContext()
  const [dragging, setDragging] = React.useState(false)
  const lastPosRef = React.useRef<number | null>(null)

  const readPos = (event: unknown): number | null => {
    if (!event || typeof event !== "object") return null
    const e = event as {
      touches?: Array<{ clientX?: number; clientY?: number }>
      changedTouches?: Array<{ clientX?: number; clientY?: number }>
    }
    const touch = e.touches?.[0] ?? e.changedTouches?.[0]
    if (!touch) return null
    return context.orientation === "vertical"
      ? (touch.clientY ?? null)
      : (touch.clientX ?? null)
  }

  return (
    <Box
      catchMove={true}
      className={cn(
        "flex flex-row shrink-0 items-center justify-center bg-secondary tikxel-transition",
        context.orientation === "vertical" ? "h-5 w-full border-y border-border" : "min-h-15 w-5 border-x border-border",
        dragging && "border-primary",
        className
      )}
      data-dragging={dragging ? "true" : undefined}
      data-role="resizable-handle"
      onTouchEnd={() => {
        setDragging(false)
        lastPosRef.current = null
      }}
      onTouchMove={(event) => {
        const pos = readPos(event)
        if (pos === null || lastPosRef.current === null) return
        const deltaPx = pos - lastPosRef.current
        lastPosRef.current = pos
        const deltaPercent = (deltaPx / Math.max(containerSize, 100)) * 100
        context.resizeBy(_handleIndex, deltaPercent)
      }}
      onTouchStart={(event) => {
        const pos = readPos(event)
        if (pos === null) return
        lastPosRef.current = pos
        setDragging(true)
      }}
      {...props}
    >
      <Box
        className={cn(
          "rounded-full tikxel-transition",
          dragging ? "bg-primary" : "bg-muted-foreground",
          context.orientation === "vertical" ? "h-1.5 w-9" : "h-9 w-1.5"
        )}
      />
    </Box>
  )
}

export const Resizable = {
  PanelGroup: ResizablePanelGroup,
  Panel: ResizablePanel,
  Handle: ResizableHandle
}
