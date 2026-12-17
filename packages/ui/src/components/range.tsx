import { Slider as TaroSlider } from "../primitives/taro"
import { cn } from "../lib/cn"
import { useControllableState } from "../lib/use-controllable-state"
import { Box, Text, type BoxProps } from "../primitives"

export type RangeValue = [number, number]

export type RangeProps = BoxProps & {
  defaultValue?: RangeValue
  disabled?: boolean
  max?: number
  min?: number
  onValueChange?: (value: RangeValue) => void
  value?: RangeValue
}

export function normalizeRange(value: RangeValue, min: number, max: number): RangeValue {
  const first = Math.min(Math.max(value[0], min), max)
  const second = Math.min(Math.max(value[1], min), max)
  return first <= second ? [first, second] : [second, first]
}

export function Range({
  className,
  defaultValue = [25, 75],
  disabled = false,
  max = 100,
  min = 0,
  onValueChange,
  value,
  ...props
}: RangeProps) {
  const [rawValue, setRawValue] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange
  })
  const currentValue = normalizeRange(rawValue, min, max)

  return (
    <Box
      className={cn(
        "flex min-h-18 flex-col justify-center gap-2 text-foreground",
        disabled && "opacity-60",
        className
      )}
      data-disabled={disabled ? "true" : undefined}
      data-state="default"
      data-value={`${currentValue[0]}-${currentValue[1]}`}
      {...props}
    >
      <Box className="flex flex-row items-center justify-between">
        <Text className="text-sm text-muted-foreground">{currentValue[0]}</Text>
        <Text className="text-sm text-muted-foreground">{currentValue[1]}</Text>
      </Box>
      <TaroSlider
        disabled={disabled}
        max={max}
        min={min}
        onChange={(event) => setRawValue(normalizeRange([Number(event.detail.value), currentValue[1]], min, max))}
        value={currentValue[0]}
      />
      <TaroSlider
        disabled={disabled}
        max={max}
        min={min}
        onChange={(event) => setRawValue(normalizeRange([currentValue[0], Number(event.detail.value)], min, max))}
        value={currentValue[1]}
      />
    </Box>
  )
}
