import { fieldBase, disabledField } from "../lib/variants"
import { cn } from "../lib/cn"
import { CONTROL_HEIGHT_CLASSES, normalizeSize, type TikxelSize } from "../lib/size"
import { InputBase, type InputBaseProps } from "../primitives"

export type InputProps = InputBaseProps & {
  invalid?: boolean
  size?: TikxelSize
}

export function Input({ className, disabled, invalid, size = "default", ...props }: InputProps) {
  const normalizedSize = normalizeSize(size)
  return (
    <InputBase
      className={cn(
        fieldBase, "block w-full",
        CONTROL_HEIGHT_CLASSES[normalizedSize],
        disabled && disabledField,
        invalid && "border-destructive",
        className
      )}
      aria-disabled={disabled ? "true" : undefined}
      aria-invalid={invalid ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      data-invalid={invalid ? "true" : undefined}
      data-size={normalizedSize}
      data-slot="input"
      disabled={disabled}
      {...props}
    />
  )
}
