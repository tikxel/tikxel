import { fieldBase } from "../lib/variants"
import * as React from "react"

import { cn } from "../lib/cn"
import { CONTROL_MIN_HEIGHT_CLASSES, normalizeSize, TEXT_SIZE_CLASSES, type TikxelSize } from "../lib/size"
import { useControllableState } from "../lib/use-controllable-state"
import { Box, Pressable, Text, type BoxProps } from "../primitives"
import { Layer, useLayerZIndex } from "../primitives/layer"
import { ScrollView } from "../primitives/taro"
import { Icon } from "./icon"

export type SelectOption = {
  label: string
  value: string
}

export function getSelectLabel(options: SelectOption[], value?: string, placeholder = "Select") {
  return options.find((option) => option.value === value)?.label ?? placeholder
}

export type SelectProps = Omit<BoxProps, "onChange"> & {
  defaultOpen?: boolean
  defaultValue?: string
  disabled?: boolean
  invalid?: boolean
  onChange?: (event: { detail: { value: number | string } }) => void
  onOpenChange?: (open: boolean) => void
  onValueChange?: (value: string) => void
  open?: boolean
  options?: SelectOption[]
  placeholder?: string
  size?: TikxelSize
  title?: string
  value?: string
}

export function Select({
  children,
  className,
  defaultOpen = false,
  defaultValue = "",
  disabled,
  invalid,
  onChange,
  onOpenChange,
  onValueChange,
  open,
  options = [],
  placeholder = "请选择",
  size = "default",
  title,
  value,
  ...props
}: SelectProps) {
  const normalizedSize = normalizeSize(size)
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
      setDraftValue(currentValue || options[0]?.value || "")
    }
  }, [currentOpen, currentValue])

  const state = currentValue ? "selected" : "placeholder"

  const handleConfirm = () => {
    const nextValue = draftValue || options[0]?.value || ""
    const nextIndex = Math.max(
      0,
      options.findIndex((option) => option.value === nextValue)
    )
    onChange?.({ detail: { value: nextIndex } })
    setValue(nextValue)
    setOpen(false)
  }

  return (
    <Box
      className={cn(disabled && "opacity-70", className)}
      aria-disabled={disabled ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      data-invalid={invalid ? "true" : undefined}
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
          <SelectTrigger disabled={disabled} invalid={invalid} size={normalizedSize} state={state}>
            <Text
              className={cn(
                TEXT_SIZE_CLASSES[normalizedSize],
                currentValue && !disabled ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {getSelectLabel(options, currentValue, placeholder)}
            </Text>
            <Icon name="chevron-down" size="xs" tone="muted" />
          </SelectTrigger>
        )}
      </Pressable>

      <Layer.Root open={currentOpen} side="bottom" zIndex={zIndex}>
        <Layer.Backdrop onDismiss={() => setOpen(false)} />
        <Layer.Content className="box-border w-full overflow-hidden bg-card" safeArea side="bottom" zIndex={zIndex + 10}>
          <Box className="flex flex-row items-center justify-between border-b border-border px-3">
            <Pressable
              className="flex flex-row min-h-control-md min-w-control-md items-center justify-center"
              data-role="select-cancel"
              onClick={() => setOpen(false)}
            >
              <Text className="text-base text-muted-foreground">取消</Text>
            </Pressable>
            <Text className="text-base font-semibold text-foreground">{title ?? placeholder}</Text>
            <Pressable
              className="flex flex-row min-h-control-md min-w-control-md items-center justify-center"
              data-role="select-confirm"
              onClick={handleConfirm}
            >
              <Text className="text-base font-medium text-primary">确定</Text>
            </Pressable>
          </Box>
          <ScrollView className="box-border h-picker w-full px-2.5 py-1.5" scrollY type="list">
            <Box className="flex flex-col gap-1">
              {options.map((option) => {
                const selected = draftValue === option.value
                return (
                  <Pressable
                    className={cn(
                      "flex min-h-control-md flex-row items-center justify-between rounded-lg px-2.5 py-2",
                      selected ? "bg-secondary" : "bg-transparent"
                    )}
                    data-state={selected ? "selected" : "default"}
                    key={option.value}
                    onClick={() => setDraftValue(option.value)}
                  >
                    <Text className={cn("text-sm", selected ? "font-medium text-primary" : "text-foreground")}>
                      {option.label}
                    </Text>
                    {selected ? <Icon name="check" size="sm" tone="primary" /> : null}
                  </Pressable>
                )
              })}
            </Box>
          </ScrollView>
        </Layer.Content>
      </Layer.Root>
    </Box>
  )
}

export type SelectTriggerProps = BoxProps & {
  disabled?: boolean
  invalid?: boolean
  size?: TikxelSize
  state?: "selected" | "placeholder"
}

export function SelectTrigger({
  className,
  disabled,
  invalid,
  size = "default",
  state = "placeholder",
  ...props
}: SelectTriggerProps) {
  const normalizedSize = normalizeSize(size)
  return (
    <Box
      className={cn(
        fieldBase, "flex flex-row items-center justify-between gap-2",
        CONTROL_MIN_HEIGHT_CLASSES[normalizedSize],
        disabled && "bg-muted text-muted-foreground",
        invalid && "border-destructive",
        className
      )}
      aria-disabled={disabled ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      data-size={normalizedSize}
      data-state={state}
      {...props}
    />
  )
}
