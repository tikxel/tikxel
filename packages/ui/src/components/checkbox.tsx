import { cn } from "../lib/cn"
import { composeEventHandlers } from "../lib/compose-event-handlers"
import { CONTROL_MIN_HEIGHT, CHECK_CONTROL_SIZE_CLASSES, normalizeSize, TEXT_SIZE_CLASSES, type TikxelSize } from "../lib/size"
import { useControllableState } from "../lib/use-controllable-state"
import { Box, Pressable, Text, type PressableProps } from "../primitives"
import { Icon } from "./icon"

export type CheckboxProps = PressableProps & {
  checked?: boolean
  defaultChecked?: boolean
  invalid?: boolean
  label?: React.ReactNode
  onCheckedChange?: (checked: boolean) => void
  size?: TikxelSize
}

export function Checkbox({
  className,
  checked,
  defaultChecked = false,
  disabled,
  invalid,
  label,
  onCheckedChange,
  onClick,
  size = "default",
  ...props
}: CheckboxProps) {
  const [currentChecked, setChecked] = useControllableState({
    value: checked,
    defaultValue: defaultChecked,
    onChange: onCheckedChange
  })
  const normalizedSize = normalizeSize(size)

  return (
    <Pressable
      className={cn(
        label
          ? ["flex flex-row items-center gap-2 py-1", CONTROL_MIN_HEIGHT[normalizedSize]]
          : cn("flex flex-row items-center justify-center rounded border border-input", CHECK_CONTROL_SIZE_CLASSES[normalizedSize]),
        !label && currentChecked && "border-primary bg-primary",
        invalid && "border-destructive",
        className
      )}
      data-disabled={disabled ? "true" : undefined}
      data-invalid={invalid ? "true" : undefined}
      data-size={normalizedSize}
      data-state={currentChecked ? "checked" : "unchecked"}
      disabled={disabled}
      onClick={composeEventHandlers(onClick, () => setChecked(!currentChecked))}
      {...props}
    >
      {label ? (
        <>
          <Box
            className={cn(
              "flex flex-row shrink-0 items-center justify-center rounded border border-input",
              CHECK_CONTROL_SIZE_CLASSES[normalizedSize],
              currentChecked && "border-primary bg-primary",
              invalid && "border-destructive"
            )}
            data-state={currentChecked ? "checked" : "unchecked"}
          >
            {currentChecked ? <Icon name="check" size="xs" tone="primary-foreground" /> : null}
          </Box>
          <Text className={cn("min-w-0 flex-1", TEXT_SIZE_CLASSES[normalizedSize], disabled ? "text-muted-foreground" : "text-foreground")}>{label}</Text>
        </>
      ) : currentChecked ? (
        <Icon name="check" size="xs" tone="primary-foreground" />
      ) : null}
    </Pressable>
  )
}
