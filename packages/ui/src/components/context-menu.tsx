import { cn } from "../lib/cn"
import { createStrictContext } from "../lib/create-strict-context"
import { useControllableState } from "../lib/use-controllable-state"
import { Box, Pressable, Text, type BoxProps, type PressableProps } from "../primitives"

export type ContextMenuState = "open" | "closed"
export type ContextMenuPlacement = "top" | "bottom" | "left" | "right"
export type ContextMenuTriggerMode = "longpress" | "click" | "both"

export function getContextMenuState(open: boolean): ContextMenuState {
  return open ? "open" : "closed"
}

type ContextMenuContextValue = {
  closeOnOutsideClick: boolean
  open: boolean
  placement: ContextMenuPlacement
  setOpen: (open: boolean) => void
  triggerMode: ContextMenuTriggerMode
}

const [ContextMenuProvider, useContextMenuContext] =
  createStrictContext<ContextMenuContextValue>("ContextMenu")

export type ContextMenuRootProps = BoxProps & {
  closeOnOutsideClick?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  open?: boolean
  placement?: ContextMenuPlacement
  triggerMode?: ContextMenuTriggerMode
}

function ContextMenuRoot({
  className,
  closeOnOutsideClick = true,
  defaultOpen = false,
  onOpenChange,
  open,
  placement = "bottom",
  triggerMode = "both",
  ...props
}: ContextMenuRootProps) {
  const [currentOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange
  })

  return (
    <ContextMenuProvider
      value={{ closeOnOutsideClick, open: currentOpen, placement, setOpen, triggerMode }}
    >
      <Box
        className={cn("relative", className)}
        data-placement={placement}
        data-state={getContextMenuState(currentOpen)}
        {...props}
      />
    </ContextMenuProvider>
  )
}

export type ContextMenuTriggerProps = PressableProps

function ContextMenuTrigger({ className, onClick, onLongPress, ...props }: ContextMenuTriggerProps) {
  const context = useContextMenuContext()

  return (
    <Pressable
      className={cn("flex min-h-control-md flex-row items-center", className)}
      data-state={getContextMenuState(context.open)}
      data-trigger-mode={context.triggerMode}
      onClick={(event) => {
        onClick?.(event)
        if (context.triggerMode === "click" || context.triggerMode === "both") {
          context.setOpen(!context.open)
        }
      }}
      onLongPress={(event) => {
        onLongPress?.(event)
        if (context.triggerMode === "longpress" || context.triggerMode === "both") {
          context.setOpen(true)
        }
      }}
      {...props}
    />
  )
}

export type ContextMenuContentProps = BoxProps

function ContextMenuContent({ className, ...props }: ContextMenuContentProps) {
  const context = useContextMenuContext()
  if (!context.open) return null

  return (
    <>
      {context.closeOnOutsideClick ? (
        <Pressable
          className="fixed inset-0 z-[800]"
          data-role="context-menu-backdrop"
          onClick={() => context.setOpen(false)}
        />
      ) : null}
      <Box
        className={cn(
          "relative z-[810] overflow-hidden rounded-lg border border-border bg-background text-foreground tikxel-shadow tikxel-layer-center",
          context.placement === "top" ? "mb-2" : "mt-2",
          className
        )}
        data-placement={context.placement}
        data-state={getContextMenuState(context.open)}
        {...props}
      />
    </>
  )
}

export type ContextMenuItemProps = PressableProps & {
  destructive?: boolean
  onSelect?: (value: string) => void
  value: string
}

function ContextMenuItem({
  children,
  className,
  destructive,
  disabled,
  onClick,
  onSelect,
  value,
  ...props
}: ContextMenuItemProps) {
  const context = useContextMenuContext()

  return (
    <Pressable
      className={cn(
        "flex min-h-control-md flex-row items-center px-3",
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
            "text-sm",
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

export const ContextMenu = {
  Root: ContextMenuRoot,
  Trigger: ContextMenuTrigger,
  Content: ContextMenuContent,
  Item: ContextMenuItem
}
