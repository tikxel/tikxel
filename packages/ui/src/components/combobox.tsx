import { fieldBase } from "../lib/variants"
import { CONTROL_MIN_HEIGHT_CLASSES, TEXT_SIZE_CLASSES, normalizeSize, type TikxelSize } from "../lib/size"
import * as React from "react"

import { cn } from "../lib/cn"
import { useControllableState } from "../lib/use-controllable-state"
import { Box, InputBase, Pressable, Text, type BoxProps } from "../primitives"
import { Icon } from "./icon"

export type ComboboxOption = {
  disabled?: boolean
  label: string
  value: string
}

export type ComboboxState = "selected" | "placeholder"

export function getComboboxState(value?: string): ComboboxState {
  return value ? "selected" : "placeholder"
}

function getComboboxLabel(options: ComboboxOption[], value?: string, placeholder = "Select") {
  return options.find((option) => option.value === value)?.label ?? placeholder
}

export type ComboboxProps = Omit<BoxProps, "onChange"> & {
  clearable?: boolean
  defaultOpen?: boolean
  defaultValue?: string
  disabled?: boolean
  emptyText?: string
  invalid?: boolean
  size?: TikxelSize
  onOpenChange?: (open: boolean) => void
  onValueChange?: (value: string) => void
  open?: boolean
  options?: ComboboxOption[]
  placeholder?: string
  searchable?: boolean
  searchPlaceholder?: string
  value?: string
}

export function Combobox({
  className,
  clearable = false,
  defaultOpen = false,
  defaultValue = "",
  disabled,
  emptyText = "暂无匹配项",
  invalid,
  size,
  onOpenChange,
  onValueChange,
  open,
  options = [],
  placeholder,
  searchable = true,
  searchPlaceholder = "搜索选项...",
  value,
  ...props
}: ComboboxProps) {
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
  const [query, setQuery] = React.useState("")
  const state = getComboboxState(currentValue)

  const filteredOptions = React.useMemo(() => {
    const keyword = query.trim().toLowerCase()
    if (!keyword) return options
    return options.filter(
      (option) =>
        option.label.toLowerCase().includes(keyword) ||
        option.value.toLowerCase().includes(keyword)
    )
  }, [options, query])

  return (
    <Box className={cn("relative", className)} data-size={normalizeSize(size)}
      data-state={state} {...props}>
      <Pressable
        className={cn(
          fieldBase, "flex flex-row items-center justify-between gap-2",
          CONTROL_MIN_HEIGHT_CLASSES[normalizeSize(size)],
          invalid && "border-destructive",
          disabled && "bg-muted text-muted-foreground opacity-60"
        )}
        data-disabled={disabled ? "true" : undefined}
        data-invalid={invalid ? "true" : undefined}
        data-role="combobox-trigger"
        data-size={normalizeSize(size)}
        data-state={state}
        disabled={disabled}
        onClick={() => {
          if (disabled) return
          setOpen(!currentOpen)
        }}
      >
        <Text className={cn("min-w-0 flex-1 truncate", TEXT_SIZE_CLASSES[normalizeSize(size)], currentValue ? "text-foreground" : "text-muted-foreground")}>
          {getComboboxLabel(options, currentValue, placeholder)}
        </Text>
        <Box className="flex flex-row items-center gap-1">
          {clearable && currentValue && !disabled ? (
            <Pressable
              className="p-1"
              data-role="combobox-clear"
              onClick={(event) => {
                event?.stopPropagation?.()
                setValue("")
              }}
            >
              <Icon name="x" size="xs" tone="muted" />
            </Pressable>
          ) : null}
          <Icon name={currentOpen ? "chevron-up" : "chevron-down"} size="sm" tone="muted" />
        </Box>
      </Pressable>

      {currentOpen ? (
        <Box
          className="relative z-[810] mt-2 overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground tikxel-shadow"
          data-state="open"
        >
          {searchable ? (
            <Box className="flex flex-row items-center gap-2 border-b border-border px-3 py-2">
              <Icon name="search" size="xs" tone="muted" />
              <InputBase
                className="h-control-sm min-w-0 flex-1 text-base text-foreground"
                data-role="combobox-search"
                onInput={(event) => setQuery(event.detail.value)}
                placeholder={searchPlaceholder}
                value={query}
              />
            </Box>
          ) : null}

          {filteredOptions.length === 0 ? (
            <Box className="px-3 py-4 text-center" data-role="combobox-empty">
              <Text className="text-xs text-muted-foreground">{emptyText}</Text>
            </Box>
          ) : (
            filteredOptions.map((option) => {
              const selected = option.value === currentValue
              return (
                <Pressable
                  className={cn(
                    "flex min-h-control-md flex-row items-center justify-between px-2.5",
                    option.disabled && "text-muted-foreground opacity-70"
                  )}
                  data-disabled={option.disabled ? "true" : undefined}
                  data-state={selected ? "selected" : "default"}
                  data-value={option.value}
                  disabled={option.disabled}
                  key={option.value}
                  onClick={() => {
                    if (option.disabled) return
                    setValue(option.value)
                    setQuery("")
                    setOpen(false)
                  }}
                >
                  <Text
                    className={cn(
                      "text-xs",
                      option.disabled ? "text-muted-foreground" : selected ? "font-medium text-primary" : "text-foreground"
                    )}
                  >
                    {option.label}
                  </Text>
                  {selected ? <Icon name="check" size="xs" tone="primary" /> : null}
                </Pressable>
              )
            })
          )}
        </Box>
      ) : null}
    </Box>
  )
}
