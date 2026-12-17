import { cn } from "../lib/cn"
import { CONTROL_MIN_HEIGHT_CLASSES, normalizeSize, type TikxelSize } from "../lib/size"
import { Box, Pressable, type BoxProps, type PressableProps } from "../primitives"

export type ListItemState = "default" | "selected" | "disabled"

export function getListItemState({
  selected,
  disabled
}: {
  selected?: boolean
  disabled?: boolean
}): ListItemState {
  if (disabled) return "disabled"
  if (selected) return "selected"
  return "default"
}

export type ListProps = BoxProps

export function List({ className, ...props }: ListProps) {
  return (
    <Box
      className={cn(
        "overflow-hidden rounded-md border border-border bg-card text-card-foreground",
        className
      )}
      {...props}
    />
  )
}

export type ListItemProps = PressableProps & {
  selected?: boolean
  size?: TikxelSize
}

export function ListItem({ className, selected, size = "default", disabled, ...props }: ListItemProps) {
  const state = getListItemState({ selected, disabled })
  const normalizedSize = normalizeSize(size)

  return (
    <Pressable
      className={cn(
        "flex flex-row items-center justify-between gap-2 border-b border-border text-foreground last:border-b-0",
        CONTROL_MIN_HEIGHT_CLASSES[normalizedSize],
        state === "selected" && "bg-secondary",
        className
      )}
      data-disabled={disabled ? "true" : undefined}
      data-size={normalizedSize}
      data-state={state}
      disabled={disabled}
      {...props}
    />
  )
}
