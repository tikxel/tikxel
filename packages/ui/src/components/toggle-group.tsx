import { cn } from "../lib/cn"
import { createStrictContext } from "../lib/create-strict-context"
import { CONTROL_MIN_HEIGHT_CLASSES, normalizeSize, TEXT_SIZE_CLASSES, type TikxelSize } from "../lib/size"
import { useControllableState } from "../lib/use-controllable-state"
import { Box, Pressable, Text, type BoxProps, type PressableProps } from "../primitives"

export type ToggleGroupState = "on" | "off"

export function getToggleGroupState(
  value: string,
  currentValue: string | undefined
): ToggleGroupState {
  return value === currentValue ? "on" : "off"
}

type ToggleGroupContextValue = {
  size: TikxelSize
  value?: string
  setValue: (value: string) => void
}

const [ToggleGroupProvider, useToggleGroupContext] =
  createStrictContext<ToggleGroupContextValue>("ToggleGroup")

export type ToggleGroupRootProps = BoxProps & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  size?: TikxelSize
}

function ToggleGroupRoot({
  value,
  defaultValue,
  onValueChange,
  size = "default",
  className,
  ...props
}: ToggleGroupRootProps) {
  const [currentValue, setValue] = useControllableState({
    value,
    defaultValue: defaultValue ?? "",
    onChange: onValueChange
  })

  return (
    <ToggleGroupProvider value={{ size, value: currentValue, setValue }}>
      <Box
        className={cn(
          "inline-flex flex-row items-center overflow-hidden rounded-lg border border-border",
          className
        )}
        data-size={normalizeSize(size)}
        {...props}
      />
    </ToggleGroupProvider>
  )
}

export type ToggleGroupItemProps = PressableProps & {
  value: string
}

function ToggleGroupItem({ children, className, value, onClick, ...props }: ToggleGroupItemProps) {
  const context = useToggleGroupContext()
  const state = getToggleGroupState(value, context.value)
  const normalizedSize = normalizeSize(context.size)
  const active = state === "on"

  return (
    <Pressable
      className={cn(
        "flex flex-row items-center justify-center text-foreground",
        CONTROL_MIN_HEIGHT_CLASSES[normalizedSize],
        active && "bg-primary text-primary-foreground",
        className
      )}
      data-size={normalizedSize}
      data-state={state}
      onClick={(event) => {
        onClick?.(event)
        context.setValue(value)
      }}
      {...props}
    >
      {typeof children === "string" ? (
        <Text
          className={cn(
            TEXT_SIZE_CLASSES[normalizedSize],
            active ? "text-primary-foreground" : "text-foreground"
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

export const ToggleGroup = {
  Root: ToggleGroupRoot,
  Item: ToggleGroupItem
}
