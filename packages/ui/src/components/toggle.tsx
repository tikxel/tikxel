import { cn } from "../lib/cn"
import { CONTROL_MIN_HEIGHT_CLASSES, normalizeSize, TEXT_SIZE_CLASSES, type TikxelSize } from "../lib/size"
import { useControllableState } from "../lib/use-controllable-state"
import { Pressable, Text, type PressableProps } from "../primitives"

export type ToggleState = "on" | "off"

export function getToggleState(pressed: boolean): ToggleState {
  return pressed ? "on" : "off"
}

export type ToggleProps = PressableProps & {
  pressed?: boolean
  defaultPressed?: boolean
  onPressedChange?: (pressed: boolean) => void
  size?: TikxelSize
}

export function Toggle({
  children,
  className,
  pressed,
  defaultPressed = false,
  onPressedChange,
  size = "default",
  disabled,
  onClick,
  ...props
}: ToggleProps) {
  const [currentPressed, setPressed] = useControllableState({
    value: pressed,
    defaultValue: defaultPressed,
    onChange: onPressedChange
  })
  const normalizedSize = normalizeSize(size)

  return (
    <Pressable
      className={cn(
        "inline-flex flex-row items-center justify-center rounded-md text-foreground",
        CONTROL_MIN_HEIGHT_CLASSES[normalizedSize],
        currentPressed && "bg-primary text-primary-foreground",
        className
      )}
      data-disabled={disabled ? "true" : undefined}
      data-size={normalizedSize}
      data-state={getToggleState(currentPressed)}
      disabled={disabled}
      onClick={(event) => {
        onClick?.(event)
        setPressed(!currentPressed)
      }}
      {...props}
    >
      {typeof children === "string" ? (
        <Text
          className={cn(
            TEXT_SIZE_CLASSES[normalizedSize],
            currentPressed ? "text-primary-foreground" : "text-foreground"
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
