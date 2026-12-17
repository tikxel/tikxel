import { fieldBase } from "../lib/variants"
import { CONTROL_MIN_HEIGHT_CLASSES, TEXT_SIZE_CLASSES, normalizeSize, type TikxelSize } from "../lib/size"
import * as React from "react"
import { Picker as TaroPicker } from "../primitives/taro"

import { cn } from "../lib/cn"
import { useControllableState } from "../lib/use-controllable-state"
import { Box, Text, type BoxProps } from "../primitives"

export type NativeSelectOption = {
  label: string
  value: string
}

export function getNativeSelectLabel(options: NativeSelectOption[], value?: string, placeholder = "Select") {
  return options.find((option) => option.value === value)?.label ?? placeholder
}

export type NativeSelectProps = Omit<React.ComponentProps<typeof TaroPicker>, "mode" | "onChange" | "range" | "value"> & {
  defaultValue?: string
  disabled?: boolean
  invalid?: boolean
  size?: TikxelSize
  onChange?: (event: { detail: { value: number | string } }) => void
  onValueChange?: (value: string) => void
  options?: NativeSelectOption[]
  placeholder?: string
  value?: string
}

export function NativeSelect({
  children,
  className,
  defaultValue = "",
  disabled,
  invalid,
  size,
  onChange,
  onValueChange,
  options = [],
  placeholder,
  value,
  ...props
}: NativeSelectProps) {
  const [currentValue, setValue] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange
  })
  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === currentValue))
  const state = currentValue ? "selected" : "placeholder"

  return (
    <TaroPicker
      className={cn(disabled && "opacity-70", className)}
      aria-disabled={disabled ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      data-invalid={invalid ? "true" : undefined}
      data-size={normalizeSize(size)}
      data-state={state}
      disabled={disabled}
      mode="selector"
      onChange={(event) => {
        const nextIndex = Number(event.detail.value)
        const nextValue = options[nextIndex]?.value ?? ""
        onChange?.({ detail: { value: event.detail.value } })
        setValue(nextValue)
      }}
      range={options.map((option) => option.label)}
      value={selectedIndex}
      {...props}
    >
      {children ?? (
        <NativeSelectTrigger size={size} disabled={disabled} invalid={invalid} state={state}>
          <Text className={cn("min-w-0 flex-1 truncate", TEXT_SIZE_CLASSES[normalizeSize(size)], currentValue && !disabled ? "text-foreground" : "text-muted-foreground")}>
            {getNativeSelectLabel(options, currentValue, placeholder)}
          </Text>
        </NativeSelectTrigger>
      )}
    </TaroPicker>
  )
}

export type NativeSelectTriggerProps = BoxProps & {
  disabled?: boolean
  invalid?: boolean
  size?: TikxelSize
  state?: "selected" | "placeholder"
}

export function NativeSelectTrigger({ className, disabled, invalid, size, state = "placeholder", ...props }: NativeSelectTriggerProps) {
  return (
    <Box
      className={cn(
        fieldBase, "flex flex-row items-center justify-between gap-2",
        CONTROL_MIN_HEIGHT_CLASSES[normalizeSize(size)],
        disabled && "bg-muted text-muted-foreground",
        invalid && "border-destructive",
        className
      )}
      aria-disabled={disabled ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      data-size={normalizeSize(size)}
      data-state={state}
      {...props}
    />
  )
}
