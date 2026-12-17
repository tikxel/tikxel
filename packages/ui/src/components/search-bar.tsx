// Compose a single field box around an input and optional actions. Search policy stays in the app.
import type * as React from "react"
import { cn } from "../lib/cn"
import { CONTROL_HEIGHT_CLASSES, normalizeSize, type TikxelSize } from "../lib/size"
import { disabledField, fieldBase } from "../lib/variants"
import { Box, Pressable, Text, type BoxProps } from "../primitives"
import { InputBase, type InputBaseProps } from "../primitives/input-base"

export type SearchBarProps = Omit<BoxProps, "children"> & {
  value?: string
  placeholder?: string
  prefix?: React.ReactNode
  clearText?: React.ReactNode
  inputProps?: Omit<InputBaseProps, "value" | "placeholder">
  onClear?: () => void
  onValueChange?: (value: string) => void
  onSearch?: (value: string) => void
  size?: TikxelSize
  disabled?: boolean
  invalid?: boolean
}

/** Forward native events and expose plain string callbacks for controlled consumers. */
export function SearchBar({
  className,
  value,
  placeholder = "Search",
  prefix,
  clearText = "Clear",
  inputProps,
  onClear,
  onValueChange,
  onSearch,
  disabled = inputProps?.disabled,
  invalid,
  size,
  ...props
}: SearchBarProps) {
  const normalizedSize = normalizeSize(size)
  const { className: inputClassName, onInput, onConfirm, ...restInputProps } = inputProps ?? {}
  return (
    <Box
      className={cn(
        fieldBase, "tikxel-field-group flex flex-row items-center gap-2",
        CONTROL_HEIGHT_CLASSES[normalizedSize],
        disabled && disabledField,
        invalid && "border-destructive",
        className
      )}
      data-empty={!value ? "" : undefined}
      data-disabled={disabled ? "true" : undefined}
      data-invalid={invalid ? "true" : undefined}
      data-size={normalizedSize}
      {...props}
    >
      {prefix ? <Box className="flex flex-row shrink-0 items-center justify-center text-muted-foreground">{prefix}</Box> : null}
      <InputBase
        aria-label={placeholder}
        confirmType="search"
        {...restInputProps}
        className={cn("block h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-inherit", inputClassName)}
        disabled={disabled}
        placeholder={placeholder}
        value={value}
        onInput={(event) => {
          if (disabled) return
          const result = onInput?.(event)
          onValueChange?.(event.detail.value)
          return result
        }}
        onConfirm={(event) => {
          if (disabled) return
          onConfirm?.(event)
          onSearch?.(event.detail.value ?? value ?? "")
        }}
      />
      {value && !disabled && (onClear || onValueChange) ? (
        <Pressable
          aria-label={typeof clearText === "string" ? clearText : undefined}
          className="-mr-2 flex flex-row h-full min-w-control-md shrink-0 items-center justify-center whitespace-nowrap"
          onClick={() => onClear ? onClear() : onValueChange?.("")}
        >
          {typeof clearText === "string" ? <Text className="text-sm text-muted-foreground">{clearText}</Text> : clearText}
        </Pressable>
      ) : null}
    </Box>
  )
}
