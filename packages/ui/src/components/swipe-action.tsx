import * as React from "react"

import { cn } from "../lib/cn"
import { useControllableState } from "../lib/use-controllable-state"
import { Box, type BoxProps } from "../primitives"
import { Button } from "./button"

export type SwipeActionOption = {
  destructive?: boolean
  label: string
  value: string
}

export type SwipeActionProps = BoxProps & {
  actionWidth?: number
  closeOnAction?: boolean
  defaultOpen?: boolean
  disabled?: boolean
  onAction?: (value: string) => void
  onOpenChange?: (open: boolean) => void
  open?: boolean
  options?: SwipeActionOption[]
}

type TouchPoint = {
  clientX: number
  clientY: number
}

function getTouchPoint(event: unknown): TouchPoint | null {
  if (!event || typeof event !== "object") return null
  const e = event as {
    touches?: Array<{ clientX?: number; clientY?: number }>
    changedTouches?: Array<{ clientX?: number; clientY?: number }>
  }
  const touch = e.touches?.[0] ?? e.changedTouches?.[0]
  if (!touch || typeof touch.clientX !== "number" || typeof touch.clientY !== "number") {
    return null
  }
  return { clientX: touch.clientX, clientY: touch.clientY }
}

export function clampSwipeOffset(deltaX: number, startOffset: number, maxActionWidth: number) {
  const raw = startOffset + deltaX
  if (raw > 0) {
    return Math.round(raw * 0.2)
  }
  if (raw < -maxActionWidth) {
    const overscroll = raw + maxActionWidth
    return Math.round(-maxActionWidth + overscroll * 0.25)
  }
  return Math.round(raw)
}

export function SwipeAction({
  actionWidth,
  children,
  className,
  closeOnAction = true,
  defaultOpen = false,
  disabled = false,
  onAction,
  onOpenChange,
  open,
  options = [],
  ...props
}: SwipeActionProps) {
  const maxWidth = actionWidth ?? Math.max(88, options.length * 76)
  const [currentOpen, setCurrentOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange
  })

  const [dragOffset, setDragOffset] = React.useState<number | null>(null)
  const gestureRef = React.useRef<{
    startX: number
    startY: number
    startOffset: number
    lockedAxis: "x" | "y" | null
  } | null>(null)

  const currentOffset = dragOffset !== null ? dragOffset : currentOpen ? -maxWidth : 0

  const handleTouchStart = (event: unknown) => {
    if (disabled || options.length === 0) return
    const point = getTouchPoint(event)
    if (!point) return
    gestureRef.current = {
      startX: point.clientX,
      startY: point.clientY,
      startOffset: currentOpen ? -maxWidth : 0,
      lockedAxis: null
    }
  }

  const handleTouchMove = (event: unknown) => {
    const gesture = gestureRef.current
    if (!gesture || disabled) return
    const point = getTouchPoint(event)
    if (!point) return

    const dx = point.clientX - gesture.startX
    const dy = point.clientY - gesture.startY

    if (!gesture.lockedAxis) {
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 4) {
        gesture.lockedAxis = "y"
        return
      }
      if (Math.abs(dx) >= 4) {
        gesture.lockedAxis = "x"
      } else {
        return
      }
    }

    if (gesture.lockedAxis !== "x") return
    setDragOffset(clampSwipeOffset(dx, gesture.startOffset, maxWidth))
  }

  const handleTouchEnd = () => {
    const gesture = gestureRef.current
    gestureRef.current = null
    if (!gesture || gesture.lockedAxis !== "x") {
      setDragOffset(null)
      return
    }
    const finalOffset = dragOffset ?? (currentOpen ? -maxWidth : 0)
    const shouldOpen = -finalOffset > maxWidth * 0.35
    setDragOffset(null)
    setCurrentOpen(shouldOpen)
  }

  return (
    <Box
      className={cn(
        "relative overflow-hidden rounded-lg border border-border bg-card",
        disabled && "opacity-60",
        className
      )}
      data-disabled={disabled ? "true" : undefined}
      data-offset={currentOffset}
      data-state={currentOpen ? "open" : "closed"}
      {...props}
    >
      {options.length > 0 ? (
        <Box
          className="absolute bottom-0 right-0 top-0 flex flex-row items-stretch justify-end bg-muted"
          data-role="swipe-actions"
          style={{ width: `${maxWidth}px` }}
        >
          {options.map((option) => (
            <Button
              className="h-full flex-1 rounded-none px-3"
              key={option.value}
              size="sm"
              variant={option.destructive ? "destructive" : "secondary"}
              onClick={() => {
                onAction?.(option.value)
                if (closeOnAction) {
                  setCurrentOpen(false)
                }
              }}
            >
              {option.label}
            </Button>
          ))}
        </Box>
      ) : null}

      <Box
        className="relative z-10 flex min-h-control-md flex-row items-center justify-between bg-card px-3 py-2.5"
        data-role="swipe-content"
        onClick={() => {
          if (currentOpen) {
            setCurrentOpen(false)
          }
        }}
        onTouchEnd={handleTouchEnd}
        onTouchMove={handleTouchMove}
        onTouchStart={handleTouchStart}
        style={{
          transform: `translate3d(${currentOffset}px, 0, 0)`,
          transition: dragOffset !== null ? "none" : "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)"
        }}
      >
        <Box className="min-w-0 flex-1">{children}</Box>
      </Box>
    </Box>
  )
}
