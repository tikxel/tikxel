import { cn } from "../lib/cn"
import { CONTROL_HEIGHT, CONTROL_WIDTH, TEXT_SIZE_CLASSES, normalizeSize, type TikxelSize } from "../lib/size"
import { useControllableState } from "../lib/use-controllable-state"
import { Box, InputBase, Pressable, type BoxProps, type InputBaseProps } from "../primitives"
import { Icon } from "./icon"

export type ClampInputNumberOptions = {
  max?: number
  min?: number
  precision?: number
}

export function clampInputNumber(
  value: number,
  { min, max, precision }: ClampInputNumberOptions = {}
) {
  let next = value
  if (min !== undefined && next < min) next = min
  if (max !== undefined && next > max) next = max
  if (precision !== undefined && precision >= 0) {
    const factor = 10 ** precision
    next = Math.round(next * factor) / factor
  }
  return next
}

export type InputNumberProps = BoxProps & {
  defaultValue?: number
  disabled?: boolean
  max?: number
  min?: number
  onValueChange?: (value: number) => void
  precision?: number
  size?: TikxelSize
  step?: number
  value?: number
}

export function InputNumber({
  className,
  defaultValue = 0,
  disabled = false,
  max,
  min,
  onValueChange,
  precision,
  size = "default",
  step = 1,
  value,
  ...props
}: InputNumberProps) {
  const [rawValue, setRawValue] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange
  })
  const normalizedSize = normalizeSize(size)
  const currentValue = clampInputNumber(rawValue, { min, max, precision })
  const atMin = disabled || (min !== undefined && currentValue <= min)
  const atMax = disabled || (max !== undefined && currentValue >= max)
  const changeBy = (delta: number) => {
    if (disabled) return
    setRawValue(clampInputNumber(currentValue + delta, { min, max, precision }))
  }
  const handleInput: NonNullable<InputBaseProps["onInput"]> = (event) => {
    if (disabled) return
    const nextValue = Number(event.detail.value)
    if (!Number.isNaN(nextValue)) {
      setRawValue(clampInputNumber(nextValue, { min, max, precision }))
    }
  }

  return (
    <Box
      className={cn(
        "inline-flex flex-row items-center self-start overflow-hidden rounded-md border border-input bg-card",
        CONTROL_HEIGHT[normalizedSize],
        disabled && "opacity-60",
        className
      )}
      data-disabled={disabled ? "true" : undefined}
      data-size={normalizedSize}
      data-value={currentValue}
      {...props}
    >
      <Pressable
        className={cn(
          "flex flex-row h-full items-center justify-center bg-secondary",
          CONTROL_WIDTH[normalizedSize],
          atMin && "opacity-40"
        )}
        disabled={atMin}
        onClick={() => changeBy(-step)}
      >
        <Icon name="minus" size="xs" />
      </Pressable>
      <InputBase
        className={cn("h-full w-12 text-center font-medium text-foreground", TEXT_SIZE_CLASSES[normalizedSize])}
        disabled={disabled}
        onInput={handleInput}
        type="number"
        value={String(currentValue)}
      />
      <Pressable
        className={cn(
          "flex flex-row h-full items-center justify-center bg-secondary",
          CONTROL_WIDTH[normalizedSize],
          atMax && "opacity-40"
        )}
        disabled={atMax}
        onClick={() => changeBy(step)}
      >
        <Icon name="plus" size="xs" />
      </Pressable>
    </Box>
  )
}
