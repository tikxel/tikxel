import * as React from "react"
import { cn } from "../lib/cn"
import { createStrictContext } from "../lib/create-strict-context"
import { useControllableState } from "../lib/use-controllable-state"
import { Box, Pressable, type BoxProps, type PressableProps } from "../primitives"
import {
  getViewportSize,
  hasLayerHost,
  LayerPortal,
  measureAnchorRect,
  type AnchorRect
} from "../primitives/layer"

export type PopoverState = "open" | "closed"
export type PopoverPlacement = "top" | "bottom" | "left" | "right"

export function getPopoverState(open: boolean): PopoverState {
  return open ? "open" : "closed"
}

type PopoverContextValue = {
  closeOnOutsideClick: boolean
  open: boolean
  placement: PopoverPlacement
  setOpen: (open: boolean) => void
  showBackdrop: boolean
  triggerId: string
}

const [PopoverProvider, usePopoverContext] = createStrictContext<PopoverContextValue>("Popover")

export type PopoverRootProps = BoxProps & {
  closeOnOutsideClick?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  open?: boolean
  placement?: PopoverPlacement
  showBackdrop?: boolean
}

function PopoverRoot({
  className,
  closeOnOutsideClick = true,
  defaultOpen = false,
  onOpenChange,
  open,
  placement = "bottom",
  showBackdrop = false,
  ...props
}: PopoverRootProps) {
  const uid = React.useId()
  const triggerId = React.useMemo(
    () => `tikxel-pop-${uid.replace(/[^a-zA-Z0-9_-]/g, "")}`,
    [uid]
  )
  const [currentOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange
  })

  return (
    <PopoverProvider value={{ closeOnOutsideClick, open: currentOpen, placement, setOpen, showBackdrop, triggerId }}>
      <Box
        className={cn("relative", currentOpen && "z-[805]", className)}
        data-placement={placement}
        data-state={getPopoverState(currentOpen)}
        {...props}
      />
    </PopoverProvider>
  )
}

export type PopoverTriggerProps = PressableProps

function PopoverTrigger({ className, onClick, ...props }: PopoverTriggerProps) {
  const context = usePopoverContext()
  return (
    <Pressable
      className={cn("flex min-h-control-md flex-row items-center", className)}
      data-state={getPopoverState(context.open)}
      id={context.triggerId}
      onClick={(event) => {
        onClick?.(event)
        context.setOpen(!context.open)
      }}
      {...props}
    />
  )
}

export type PopoverContentProps = BoxProps

const popoverPlacementClasses: Record<PopoverPlacement, string> = {
  bottom: "left-0 top-full mt-1.5",
  top: "left-0 bottom-full mb-1.5",
  right: "left-full top-0 ml-1.5",
  left: "right-full top-0 mr-1.5"
}

function computeFixedPopoverStyle(rect: AnchorRect, placement: PopoverPlacement): React.CSSProperties {
  const viewport = getViewportSize()
  const maxLeft = Math.max(12, viewport.width - 180)
  const clampedLeft = Math.min(Math.max(12, rect.left), maxLeft)
  if (placement === "top") {
    return {
      position: "fixed",
      left: `${clampedLeft}px`,
      bottom: `${Math.max(12, viewport.height - rect.top + 6)}px`,
      zIndex: 920
    }
  }
  if (placement === "right") {
    return {
      position: "fixed",
      left: `${Math.min(rect.right + 6, maxLeft)}px`,
      top: `${Math.max(12, rect.top)}px`,
      zIndex: 920
    }
  }
  if (placement === "left") {
    return {
      position: "fixed",
      right: `${Math.max(12, viewport.width - rect.left + 6)}px`,
      top: `${Math.max(12, rect.top)}px`,
      zIndex: 920
    }
  }
  return {
    position: "fixed",
    left: `${clampedLeft}px`,
    top: `${Math.min(rect.bottom + 6, Math.max(12, viewport.height - 140))}px`,
    zIndex: 920
  }
}

function PopoverContent({ className, style, ...props }: PopoverContentProps) {
  const context = usePopoverContext()
  const [anchorRect, setAnchorRect] = React.useState<AnchorRect | null>(null)
  const usePortal = hasLayerHost()

  React.useEffect(() => {
    if (!context.open || !usePortal) {
      setAnchorRect(null)
      return
    }
    measureAnchorRect(context.triggerId, (rect) => {
      setAnchorRect(rect)
    })
  }, [context.open, context.triggerId, usePortal])

  if (!context.open) return null

  const portalStyle =
    usePortal && anchorRect
      ? {
          ...computeFixedPopoverStyle(anchorRect, context.placement),
          ...(typeof style === "object" ? style : {})
        }
      : style

  const content = (
    <PopoverProvider value={context}>
      {context.closeOnOutsideClick ? (
        <Pressable
          className={cn("fixed inset-0 z-[910]", context.showBackdrop && "tikxel-backdrop")}
          data-role="popover-backdrop"
          hoverClass="none"
          onClick={() => context.setOpen(false)}
        />
      ) : null}
      <Box
        className={cn(
          "z-[920] min-w-30 rounded-lg border border-border bg-popover p-2.5 text-popover-foreground tikxel-shadow tikxel-layer-center",
          usePortal && anchorRect ? undefined : cn("absolute", popoverPlacementClasses[context.placement]),
          className
        )}
        data-placement={context.placement}
        data-state={getPopoverState(context.open)}
        style={portalStyle}
        {...props}
      />
    </PopoverProvider>
  )

  if (usePortal) {
    return <LayerPortal>{content}</LayerPortal>
  }

  return content
}

export const Popover = {
  Root: PopoverRoot,
  Trigger: PopoverTrigger,
  Content: PopoverContent
}
