import * as React from "react"

import { cn } from "../lib/cn"
import { normalizeSize, TEXT_SIZE_CLASSES, CONTROL_HEIGHT, type NormalizedSize, type TikxelSize } from "../lib/size"
import { useControllableState } from "../lib/use-controllable-state"
import { Box, InputBase, Pressable, Text, type BoxProps } from "../primitives"

export type OtpSlotState = "filled" | "empty"

export function getOtpSlotState(value: string | undefined, index: number): OtpSlotState {
  return value && value[index] ? "filled" : "empty"
}

export type InputOTPProps = BoxProps & {
  defaultValue?: string
  disabled?: boolean
  invalid?: boolean
  length?: number
  mask?: boolean
  onComplete?: (code: string) => void
  onValueChange?: (value: string) => void
  size?: TikxelSize
  value?: string
}

const otpSlotSizeClasses: Record<NormalizedSize, string> = {
  sm: "w-6",
  md: "w-8",
  lg: "w-9"
}

export function InputOTP({
  className,
  defaultValue = "",
  disabled = false,
  invalid = false,
  length = 6,
  mask = false,
  onComplete,
  onValueChange,
  size = "default",
  value,
  ...props
}: InputOTPProps) {
  const normalizedSize = normalizeSize(size)
  const [currentValue, setCurrentValue] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange
  })
  const [focused, setFocused] = React.useState(false)

  const activeIndex = Math.min(currentValue.length, length - 1)

  return (
    <Box
      className={cn(
        "relative inline-flex flex-row items-center gap-1.5",
        disabled && "opacity-60",
        className
      )}
      data-disabled={disabled ? "true" : undefined}
      data-invalid={invalid ? "true" : undefined}
      data-length={length}
      data-value={currentValue}
      {...props}
    >
      <InputBase
        className="pointer-events-none absolute left-0 h-0 w-0 opacity-0"
        data-role="otp-input"
        disabled={disabled}
        focus={focused}
        maxlength={length}
        onBlur={() => setFocused(false)}
        onFocus={() => setFocused(true)}
        onInput={(event) => {
          if (disabled) return
          const next = String(event.detail.value ?? "").slice(0, length)
          setCurrentValue(next)
          if (next.length === length) {
            onComplete?.(next)
          }
        }}
        type="number"
        value={currentValue}
      />
      <Pressable
        className="flex flex-row items-center gap-1.5"
        disabled={disabled}
        onClick={() => {
          if (!disabled) setFocused(true)
        }}
      >
        {Array.from({ length }).map((_, index) => {
          const state = getOtpSlotState(currentValue, index)
          const char = currentValue[index] ?? ""
          const displayChar = char && mask ? "•" : char
          const isActive = !disabled && index === activeIndex

          return (
            <Box
              className={cn(
                "tikxel-transition flex flex-row items-center justify-center rounded-md border border-input bg-background",
                CONTROL_HEIGHT[normalizedSize],
                otpSlotSizeClasses[normalizedSize],
                TEXT_SIZE_CLASSES[normalizedSize],
                state === "filled" && "border-primary",
                isActive && focused && "border-ring",
                invalid && "border-destructive"
              )}
              data-active={isActive ? "true" : undefined}
              data-state={state}
              key={index}
            >
              <Text className="font-semibold text-foreground">{displayChar}</Text>
            </Box>
          )
        })}
      </Pressable>
    </Box>
  )
}
