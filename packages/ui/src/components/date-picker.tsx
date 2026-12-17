import { fieldBase } from "../lib/variants"
import { CONTROL_MIN_HEIGHT_CLASSES, TEXT_SIZE_CLASSES, normalizeSize, type TikxelSize } from "../lib/size"
import * as React from "react"

import { cn } from "../lib/cn"
import { useControllableState } from "../lib/use-controllable-state"
import { Box, Pressable, Text, type BoxProps } from "../primitives"
import { Layer, useLayerZIndex } from "../primitives/layer"
import { Calendar } from "./calendar"
import { Icon } from "./icon"

export function getDatePickerLabel(value?: string, placeholder = "Select date") {
  return value || placeholder
}

export type DatePickerProps = Omit<BoxProps, "onChange"> & {
  defaultOpen?: boolean
  defaultValue?: string
  disabled?: boolean
  invalid?: boolean
  size?: TikxelSize
  max?: string
  min?: string
  onChange?: (event: { detail: { value: string } }) => void
  onOpenChange?: (open: boolean) => void
  onValueChange?: (value: string) => void
  open?: boolean
  placeholder?: string
  title?: string
  value?: string
}

export function DatePicker({
  children,
  className,
  defaultOpen = false,
  defaultValue = "",
  disabled,
  invalid,
  size,
  max,
  min,
  onChange,
  onOpenChange,
  onValueChange,
  open,
  placeholder = "选择日期",
  title,
  value,
  ...props
}: DatePickerProps) {
  const [currentValue, setValue] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange
  })
  const [currentOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange
  })
  const [draftValue, setDraftValue] = React.useState(currentValue)
  const zIndex = useLayerZIndex(currentOpen)

  React.useEffect(() => {
    if (currentOpen) {
      setDraftValue(currentValue)
    }
  }, [currentOpen, currentValue])

  const state = currentValue ? "selected" : "placeholder"

  const handleConfirm = () => {
    const nextValue = draftValue || currentValue
    onChange?.({ detail: { value: nextValue } })
    setValue(nextValue)
    setOpen(false)
  }

  return (
    <Box
      className={cn(disabled && "opacity-70", className)}
      aria-disabled={disabled ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      data-invalid={invalid ? "true" : undefined}
      data-size={normalizeSize(size)}
      data-state={state}
      {...props}
    >
      <Pressable
        disabled={disabled}
        onClick={() => {
          if (!disabled) setOpen(true)
        }}
      >
        {children ?? (
          <DatePickerTrigger size={size} disabled={disabled} invalid={invalid} state={state}>
            <Text className={cn("min-w-0 flex-1 truncate", TEXT_SIZE_CLASSES[normalizeSize(size)], currentValue && !disabled ? "text-foreground" : "text-muted-foreground")}>
              {getDatePickerLabel(currentValue, placeholder)}
            </Text>
            <Icon name="calendar" size="xs" tone="muted" />
          </DatePickerTrigger>
        )}
      </Pressable>

      <Layer.Root open={currentOpen} side="bottom" zIndex={zIndex}>
        <Layer.Backdrop onDismiss={() => setOpen(false)} />
        <Layer.Content className="overflow-hidden bg-popover" safeArea side="bottom" zIndex={zIndex + 10}>
          <Box className="flex flex-row items-center justify-between border-b border-border px-3">
            <Pressable className="flex flex-row min-h-control-md min-w-control-md items-center justify-center" data-role="date-picker-cancel" onClick={() => setOpen(false)}>
              <Text className="text-base text-muted-foreground">取消</Text>
            </Pressable>
            <Text className="text-base font-semibold text-foreground">{title ?? placeholder}</Text>
            <Pressable className="flex flex-row min-h-control-md min-w-control-md items-center justify-center" data-role="date-picker-confirm" onClick={handleConfirm}>
              <Text className="text-base font-medium text-primary">确定</Text>
            </Pressable>
          </Box>
          <Box className="p-3">
            <Calendar
              className="border-0 p-0"
              defaultMonth={draftValue ? draftValue.slice(0, 7) : undefined}
              maxDate={max}
              minDate={min}
              onValueChange={setDraftValue}
              value={draftValue}
            />
          </Box>
        </Layer.Content>
      </Layer.Root>
    </Box>
  )
}

export type DatePickerTriggerProps = BoxProps & {
  disabled?: boolean
  invalid?: boolean
  size?: TikxelSize
  state?: "selected" | "placeholder"
}

export function DatePickerTrigger({
  className,
  disabled,
  invalid,
  size,
  state = "placeholder",
  ...props
}: DatePickerTriggerProps) {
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
