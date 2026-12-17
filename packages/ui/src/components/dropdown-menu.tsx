import * as React from "react"
import { cn } from "../lib/cn"
import { createStrictContext } from "../lib/create-strict-context"
import { CONTROL_MIN_HEIGHT_CLASSES, normalizeSize, TEXT_SIZE_CLASSES, type TikxelSize } from "../lib/size"
import { useControllableState } from "../lib/use-controllable-state"
import { Box, Pressable, Text, type BoxProps, type PressableProps } from "../primitives"
import {
  getViewportSize,
  hasLayerHost,
  LayerPortal,
  measureAnchorRect,
  type AnchorRect
} from "../primitives/layer"

export type DropdownMenuState = "open" | "closed"
export type DropdownMenuPlacement = "top" | "bottom" | "left" | "right"

export function getDropdownMenuState(open: boolean): DropdownMenuState {
  return open ? "open" : "closed"
}

type DropdownMenuContextValue = {
  closeOnOutsideClick: boolean
  floating: boolean
  open: boolean
  placement: DropdownMenuPlacement
  setOpen: (open: boolean) => void
  size: TikxelSize
  triggerId: string
}

const [DropdownMenuProvider, useDropdownMenuContext] =
  createStrictContext<DropdownMenuContextValue>("DropdownMenu")

export type DropdownMenuRootProps = BoxProps & {
  closeOnOutsideClick?: boolean
  defaultOpen?: boolean
  floating?: boolean
  onOpenChange?: (open: boolean) => void
  open?: boolean
  placement?: DropdownMenuPlacement
  size?: TikxelSize
}

function DropdownMenuRoot({
  className,
  closeOnOutsideClick = true,
  defaultOpen = false,
  floating = true,
  onOpenChange,
  open,
  placement = "bottom",
  size = "default",
  ...props
}: DropdownMenuRootProps) {
  const uid = React.useId()
  const triggerId = React.useMemo(
    () => `tikxel-dd-${uid.replace(/[^a-zA-Z0-9_-]/g, "")}`,
    [uid]
  )
  const [currentOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange
  })

  return (
    <DropdownMenuProvider
      value={{ closeOnOutsideClick, floating, open: currentOpen, placement, setOpen, size, triggerId }}
    >
      <Box
        className={cn("relative", className)}
        data-placement={placement}
        data-state={getDropdownMenuState(currentOpen)}
        {...props}
      />
    </DropdownMenuProvider>
  )
}

export type DropdownMenuTriggerProps = PressableProps

function DropdownMenuTrigger({ className, onClick, ...props }: DropdownMenuTriggerProps) {
  const context = useDropdownMenuContext()
  const normalizedSize = normalizeSize(context.size)

  return (
    <Pressable
      className={cn("flex flex-row items-center", CONTROL_MIN_HEIGHT_CLASSES[normalizedSize], className)}
      data-state={getDropdownMenuState(context.open)}
      id={context.triggerId}
      onClick={(event) => {
        onClick?.(event)
        context.setOpen(!context.open)
      }}
      {...props}
    />
  )
}

export type DropdownMenuContentProps = BoxProps

function computeFixedDropdownStyle(rect: AnchorRect, placement: DropdownMenuPlacement): React.CSSProperties {
  const viewport = getViewportSize()
  const maxLeft = Math.max(12, viewport.width - 180)
  const clampedLeft = Math.min(Math.max(12, rect.left), maxLeft)
  if (placement === "top") {
    return {
      position: "fixed",
      left: `${clampedLeft}px`,
      bottom: `${Math.max(12, viewport.height - rect.top + 6)}px`,
      minWidth: `${Math.max(130, rect.width)}px`,
      zIndex: 920
    }
  }
  if (placement === "right") {
    return {
      position: "fixed",
      left: `${Math.min(rect.right + 6, maxLeft)}px`,
      top: `${Math.max(12, rect.top)}px`,
      minWidth: "130px",
      zIndex: 920
    }
  }
  if (placement === "left") {
    return {
      position: "fixed",
      right: `${Math.max(12, viewport.width - rect.left + 6)}px`,
      top: `${Math.max(12, rect.top)}px`,
      minWidth: "130px",
      zIndex: 920
    }
  }
  return {
    position: "fixed",
    left: `${clampedLeft}px`,
    top: `${Math.min(rect.bottom + 6, Math.max(12, viewport.height - 160))}px`,
    minWidth: `${Math.max(130, rect.width)}px`,
    zIndex: 920
  }
}

function DropdownMenuContent({ className, style, ...props }: DropdownMenuContentProps) {
  const context = useDropdownMenuContext()
  const [anchorRect, setAnchorRect] = React.useState<AnchorRect | null>(null)
  const usePortal = context.floating && hasLayerHost()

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
          ...computeFixedDropdownStyle(anchorRect, context.placement),
          ...(typeof style === "object" ? style : {})
        }
      : style

  const content = (
    <DropdownMenuProvider value={context}>
      {context.closeOnOutsideClick ? (
        <Pressable
          className="fixed inset-0 z-[910]"
          data-role="dropdown-menu-backdrop"
          hoverClass="none"
          onClick={() => context.setOpen(false)}
        />
      ) : null}
      <Box
        className={cn(
          "z-[920] overflow-hidden rounded-lg border border-border bg-background text-foreground tikxel-shadow tikxel-layer-center",
          usePortal && anchorRect
            ? "min-w-32.5"
            : context.floating
              ? cn("absolute left-0 min-w-32.5", context.placement === "top" ? "bottom-full mb-1.5" : "top-full mt-1.5")
              : cn("relative", context.placement === "top" ? "mb-1.5" : "mt-1.5"),
          className
        )}
        data-placement={context.placement}
        data-state={getDropdownMenuState(context.open)}
        style={portalStyle}
        {...props}
      />
    </DropdownMenuProvider>
  )

  if (usePortal) {
    return <LayerPortal>{content}</LayerPortal>
  }

  return content
}

export type DropdownMenuItemProps = PressableProps & {
  destructive?: boolean
  onSelect?: (value: string) => void
  value: string
}

function DropdownMenuItem({
  children,
  className,
  destructive,
  disabled,
  onClick,
  onSelect,
  value,
  ...props
}: DropdownMenuItemProps) {
  const context = useDropdownMenuContext()
  const normalizedSize = normalizeSize(context.size)

  return (
    <Pressable
      className={cn(
        "flex flex-row items-center",
        CONTROL_MIN_HEIGHT_CLASSES[normalizedSize],
        destructive ? "text-destructive" : "text-foreground",
        disabled && "text-muted-foreground opacity-70",
        className
      )}
      data-destructive={destructive ? "" : undefined}
      data-disabled={disabled ? "true" : undefined}
      data-value={value}
      disabled={disabled}
      onClick={(event) => {
        onClick?.(event)
        if (disabled) return
        onSelect?.(value)
        context.setOpen(false)
      }}
      {...props}
    >
      {typeof children === "string" ? (
        <Text
          className={cn(
            TEXT_SIZE_CLASSES[normalizedSize],
            disabled ? "text-muted-foreground" : destructive ? "text-destructive" : "text-foreground"
          )}
        >
          {children}
        </Text>
      ) : (
        children
      )}
    </Pressable>
  )
}

export const DropdownMenu = {
  Root: DropdownMenuRoot,
  Trigger: DropdownMenuTrigger,
  Content: DropdownMenuContent,
  Item: DropdownMenuItem
}
