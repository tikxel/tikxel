import { cn } from "../lib/cn"
import { createStrictContext } from "../lib/create-strict-context"
import { useControllableState } from "../lib/use-controllable-state"
import { Box, Pressable, type BoxProps, type PressableProps } from "../primitives"

export type TooltipState = "open" | "closed"
export type TooltipPlacement = "top" | "bottom" | "left" | "right"

export function getTooltipState(open: boolean): TooltipState {
  return open ? "open" : "closed"
}

type TooltipContextValue = {
  closeOnOutsideClick: boolean
  open: boolean
  placement: TooltipPlacement
  setOpen: (open: boolean) => void
}

const [TooltipProvider, useTooltipContext] = createStrictContext<TooltipContextValue>("Tooltip")

export type TooltipRootProps = BoxProps & {
  closeOnOutsideClick?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  open?: boolean
  placement?: TooltipPlacement
}

function TooltipRoot({
  className,
  closeOnOutsideClick = true,
  defaultOpen = false,
  onOpenChange,
  open,
  placement = "bottom",
  ...props
}: TooltipRootProps) {
  const [currentOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange
  })

  return (
    <TooltipProvider value={{ closeOnOutsideClick, open: currentOpen, placement, setOpen }}>
      <Box
        className={cn("relative", className)}
        data-placement={placement}
        data-state={getTooltipState(currentOpen)}
        {...props}
      />
    </TooltipProvider>
  )
}

export type TooltipTriggerProps = PressableProps

function TooltipTrigger({ className, onClick, ...props }: TooltipTriggerProps) {
  const context = useTooltipContext()

  return (
    <Pressable
      className={cn("flex min-h-control-md flex-row items-center", className)}
      data-state={getTooltipState(context.open)}
      onClick={(event) => {
        onClick?.(event)
        context.setOpen(!context.open)
      }}
      {...props}
    />
  )
}

export type TooltipContentProps = BoxProps

function TooltipContent({ className, ...props }: TooltipContentProps) {
  const context = useTooltipContext()
  if (!context.open) return null

  return (
    <>
      {context.closeOnOutsideClick ? (
        <Pressable
          className="fixed inset-0 z-[800]"
          data-role="tooltip-backdrop"
          onClick={() => context.setOpen(false)}
        />
      ) : null}
      <Box
        className={cn(
          "relative z-[810] rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground tikxel-shadow tikxel-layer-center",
          context.placement === "top" ? "mb-2" : "mt-2",
          className
        )}
        data-placement={context.placement}
        data-state={getTooltipState(context.open)}
        {...props}
      />
    </>
  )
}

export const Tooltip = {
  Root: TooltipRoot,
  Trigger: TooltipTrigger,
  Content: TooltipContent
}
