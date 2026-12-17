import * as React from "react"

import { cn } from "../lib/cn"
import { Pressable, type PressableProps } from "../primitives"

export type FabProps = PressableProps & {
  bottom?: number
  draggable?: boolean
  edgeInset?: number
  placement?: "bottom-right" | "bottom-left"
  snapToEdge?: boolean
  viewportHeight?: number
  viewportWidth?: number
}

const FAB_SIZE_PX = 42

function readTouchPoint(event: unknown): { x: number; y: number } | null {
  if (!event || typeof event !== "object") return null
  const e = event as {
    touches?: Array<{ clientX?: number; clientY?: number }>
    changedTouches?: Array<{ clientX?: number; clientY?: number }>
  }
  const touch = e.touches?.[0] ?? e.changedTouches?.[0]
  if (!touch || typeof touch.clientX !== "number" || typeof touch.clientY !== "number") return null
  return { x: touch.clientX, y: touch.clientY }
}

export function Fab({
  bottom = 88,
  className,
  disabled,
  draggable = true,
  edgeInset = 16,
  onClick,
  onTouchEnd,
  onTouchMove,
  onTouchStart,
  placement = "bottom-right",
  snapToEdge = true,
  style,
  viewportHeight = 667,
  viewportWidth = 375,
  ...props
}: FabProps) {
  const [dragging, setDragging] = React.useState(false)
  const [position, setPosition] = React.useState<{ left: number; top: number } | null>(null)
  const dragStartRef = React.useRef<{
    startX: number
    startY: number
    originLeft: number
    originTop: number
    moved: boolean
  } | null>(null)

  const defaultLeft =
    placement === "bottom-left"
      ? edgeInset
      : Math.max(edgeInset, viewportWidth - FAB_SIZE_PX - edgeInset)
  const defaultTop = Math.max(64, viewportHeight - bottom - FAB_SIZE_PX)
  const activeLeft = position?.left ?? defaultLeft
  const activeTop = position?.top ?? defaultTop

  const mergedStyle: React.CSSProperties = {
    ...(position || dragging
      ? { left: `${activeLeft}px`, top: `${activeTop}px` }
      : {
          bottom: `${bottom}px`,
          ...(placement === "bottom-left" ? { left: `${edgeInset}px` } : { right: `${edgeInset}px` })
        }),
    ...(typeof style === "object" && style !== null ? style : {})
  }

  return (
    <Pressable
      catchMove={draggable}
      className={cn(
        "fixed z-[850] flex flex-row size-control-md items-center justify-center rounded-full bg-primary text-primary-foreground tikxel-fab-shadow",
        !dragging && "tikxel-transition",
        className
      )}
      aria-disabled={disabled ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      data-dragging={dragging ? "true" : undefined}
      data-placement={placement}
      disabled={disabled}
      onClick={(event) => {
        if (dragStartRef.current?.moved) {
          dragStartRef.current.moved = false
          return
        }
        onClick?.(event)
      }}
      onTouchEnd={(event) => {
        onTouchEnd?.(event)
        if (!draggable || disabled) return
        setDragging(false)
        if (snapToEdge && position) {
          const midX = viewportWidth / 2
          const snappedLeft =
            position.left + FAB_SIZE_PX / 2 < midX
              ? edgeInset
              : Math.max(edgeInset, viewportWidth - FAB_SIZE_PX - edgeInset)
          setPosition({ left: snappedLeft, top: position.top })
        }
      }}
      onTouchMove={(event) => {
        onTouchMove?.(event)
        if (!draggable || disabled || !dragStartRef.current) return
        const pt = readTouchPoint(event)
        if (!pt) return
        const dx = pt.x - dragStartRef.current.startX
        const dy = pt.y - dragStartRef.current.startY
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
          dragStartRef.current.moved = true
        }
        const nextLeft = Math.max(
          edgeInset,
          Math.min(viewportWidth - FAB_SIZE_PX - edgeInset, dragStartRef.current.originLeft + dx)
        )
        const nextTop = Math.max(
          64,
          Math.min(viewportHeight - FAB_SIZE_PX - 24, dragStartRef.current.originTop + dy)
        )
        setPosition({ left: nextLeft, top: nextTop })
      }}
      onTouchStart={(event) => {
        onTouchStart?.(event)
        if (!draggable || disabled) return
        const pt = readTouchPoint(event)
        if (!pt) return
        dragStartRef.current = {
          startX: pt.x,
          startY: pt.y,
          originLeft: activeLeft,
          originTop: activeTop,
          moved: false
        }
        setDragging(true)
      }}
      style={mergedStyle}
      {...props}
    />
  )
}
