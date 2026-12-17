import { cn } from "../lib/cn"
import { createStrictContext } from "../lib/create-strict-context"
import { CONTROL_HEIGHT, normalizeSize, TEXT_SIZE_CLASSES, type TikxelSize } from "../lib/size"
import { useControllableState } from "../lib/use-controllable-state"
import { Box, Pressable, Text, type BoxProps, type PressableProps } from "../primitives"

export type SegmentedControlState = "active" | "inactive"

export function getSegmentedControlState(value: string, currentValue: string | undefined): SegmentedControlState {
  return value === currentValue ? "active" : "inactive"
}

export type SegmentedControlRootProps = BoxProps & {
  defaultValue?: string
  onValueChange?: (value: string) => void
  size?: TikxelSize
  value?: string
}

type SegmentedControlContextValue = {
  setValue: (value: string) => void
  size: TikxelSize
  value?: string
}

const [SegmentedControlProvider, useSegmentedControlContext] =
  createStrictContext<SegmentedControlContextValue>("SegmentedControl")

function SegmentedControlRoot({
  className,
  defaultValue,
  onValueChange,
  size = "default",
  value,
  ...props
}: SegmentedControlRootProps) {
  const [currentValue, setValue] = useControllableState({
    value,
    defaultValue: defaultValue ?? "",
    onChange: onValueChange
  })
  const normalizedSize = normalizeSize(size)

  return (
    <SegmentedControlProvider value={{ setValue, size, value: currentValue }}>
      <Box
        className={cn(
          "flex w-full flex-row gap-1 overflow-hidden rounded-md bg-muted p-0.5",
          CONTROL_HEIGHT[normalizedSize],
          className
        )}
        data-size={normalizedSize}
        data-value={currentValue}
        {...props}
      />
    </SegmentedControlProvider>
  )
}

export type SegmentedControlItemProps = PressableProps & {
  value: string
}

function SegmentedControlItem({
  children,
  className,
  onClick,
  value,
  ...props
}: SegmentedControlItemProps) {
  const context = useSegmentedControlContext()
  const state = getSegmentedControlState(value, context.value)
  const normalizedSize = normalizeSize(context.size)

  return (
    <Pressable
      className={cn(
        "flex flex-row min-w-0 flex-1 items-center self-stretch justify-center rounded-sm px-1 text-center text-muted-foreground",
        TEXT_SIZE_CLASSES[normalizedSize],
        state === "active" && "bg-card text-foreground",
        className
      )}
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
            state === "active" ? "font-semibold text-foreground" : "text-muted-foreground"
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

export const SegmentedControl = {
  Root: SegmentedControlRoot,
  Item: SegmentedControlItem
}
