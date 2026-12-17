import { Slider as TaroSlider } from "../primitives/taro"
import * as React from "react"

import { cn } from "../lib/cn"
import { useControllableState } from "../lib/use-controllable-state"
import { Box, Text } from "../primitives"

export type SliderProps = Omit<React.ComponentProps<typeof TaroSlider>, "defaultValue"> & {
  defaultValue?: number
  label?: string
  onValueChange?: (value: number) => void
  showValue?: boolean
}

export function Slider({
  className,
  defaultValue = 0,
  label,
  onChange,
  onValueChange,
  showValue = false,
  value,
  ...props
}: SliderProps) {
  const [currentValue, setValue] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange
  })

  return (
    <Box
      className={cn("flex min-h-control-md flex-col justify-center gap-1 text-foreground", className)}
      data-value={currentValue}
    >
      {label || showValue ? (
        <Box className="flex flex-row items-center justify-between">
          {label ? <Text className="text-xs text-muted-foreground">{label}</Text> : <Box />}
          {showValue ? <Text className="text-xs text-muted-foreground">{currentValue}</Text> : null}
        </Box>
      ) : null}
      <TaroSlider
        onChange={(event) => {
          onChange?.(event)
          setValue(event.detail.value)
        }}
        value={currentValue}
        {...props}
      />
    </Box>
  )
}
