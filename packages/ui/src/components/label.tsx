import { cn } from "../lib/cn"
import { Text, type TextProps } from "../primitives"

export type LabelProps = TextProps & {
  required?: boolean
  disabled?: boolean
}

export function Label({ className, required, disabled, ...props }: LabelProps) {
  return (
    <Text
      className={cn(
        "text-base font-medium text-foreground",
        disabled && "text-muted-foreground",
        className
      )}
      data-disabled={disabled ? "true" : undefined}
      data-required={required ? "" : undefined}
      {...props}
    />
  )
}
