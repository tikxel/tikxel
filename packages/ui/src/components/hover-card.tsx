import { cn } from "../lib/cn"
import { createStrictContext } from "../lib/create-strict-context"
import { useControllableState } from "../lib/use-controllable-state"
import { Box, Pressable, Text, type BoxProps, type PressableProps, type TextProps } from "../primitives"

export type HoverCardState = "open" | "closed"
export type HoverCardPlacement = "top" | "bottom" | "left" | "right"

export function getHoverCardState(open: boolean): HoverCardState {
  return open ? "open" : "closed"
}

type HoverCardContextValue = {
  closeOnOutsideClick: boolean
  open: boolean
  placement: HoverCardPlacement
  setOpen: (open: boolean) => void
}

const [HoverCardProvider, useHoverCardContext] = createStrictContext<HoverCardContextValue>("HoverCard")

export type HoverCardRootProps = BoxProps & {
  closeOnOutsideClick?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  open?: boolean
  placement?: HoverCardPlacement
}

function HoverCardRoot({
  className,
  closeOnOutsideClick = true,
  defaultOpen = false,
  onOpenChange,
  open,
  placement = "bottom",
  ...props
}: HoverCardRootProps) {
  const [currentOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange
  })

  return (
    <HoverCardProvider value={{ closeOnOutsideClick, open: currentOpen, placement, setOpen }}>
      <Box
        className={cn("relative", className)}
        data-placement={placement}
        data-state={getHoverCardState(currentOpen)}
        {...props}
      />
    </HoverCardProvider>
  )
}

export type HoverCardTriggerProps = PressableProps

function HoverCardTrigger({ className, onClick, ...props }: HoverCardTriggerProps) {
  const context = useHoverCardContext()

  return (
    <Pressable
      className={cn("flex min-h-control-md flex-row items-center", className)}
      data-state={getHoverCardState(context.open)}
      onClick={(event) => {
        onClick?.(event)
        context.setOpen(!context.open)
      }}
      {...props}
    />
  )
}

export type HoverCardContentProps = BoxProps

function HoverCardContent({ className, ...props }: HoverCardContentProps) {
  const context = useHoverCardContext()
  if (!context.open) return null

  return (
    <>
      {context.closeOnOutsideClick ? (
        <Pressable
          className="fixed inset-0 z-[800]"
          data-role="hover-card-backdrop"
          onClick={() => context.setOpen(false)}
        />
      ) : null}
      <Box
        className={cn(
          "relative z-[810] rounded-lg border border-border bg-background p-4 text-foreground tikxel-shadow tikxel-layer-center",
          context.placement === "top" ? "mb-2" : "mt-2",
          className
        )}
        data-placement={context.placement}
        data-state={getHoverCardState(context.open)}
        {...props}
      />
    </>
  )
}

export type HoverCardTitleProps = TextProps

function HoverCardTitle({ className, ...props }: HoverCardTitleProps) {
  return <Text className={cn("block text-base font-semibold text-foreground", className)} {...props} />
}

export type HoverCardDescriptionProps = TextProps

function HoverCardDescription({ className, ...props }: HoverCardDescriptionProps) {
  return <Text className={cn("mt-1 block text-sm text-muted-foreground", className)} {...props} />
}

export const HoverCard = {
  Root: HoverCardRoot,
  Trigger: HoverCardTrigger,
  Content: HoverCardContent,
  Title: HoverCardTitle,
  Description: HoverCardDescription
}
