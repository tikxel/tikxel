import { fieldBase, disabledField } from "../lib/variants"
import { cn } from "../lib/cn"
import { normalizeSize, TEXT_SIZE_CLASSES, type TikxelSize } from "../lib/size"
import { TextareaBase, type TextareaBaseProps } from "../primitives"

export type TextareaProps = TextareaBaseProps & {
  invalid?: boolean
  /** Use inside a composed field with its own border, e.g. a live character counter. */
  unstyled?: boolean
  size?: TikxelSize
}

export function Textarea({ className, disabled, invalid, unstyled, size = "default", ...props }: TextareaProps) {
  const normalizedSize = normalizeSize(size)
  return (
    <TextareaBase
      className={cn(
        "block h-textarea w-full",
        unstyled ? "box-border border-0 bg-transparent p-0 text-foreground" : [fieldBase, "px-3 py-2"],
        TEXT_SIZE_CLASSES[normalizedSize],
        disabled && disabledField,
        invalid && "border-destructive",
        className
      )}
      aria-disabled={disabled ? "true" : undefined}
      aria-invalid={invalid ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      data-invalid={invalid ? "true" : undefined}
      data-size={normalizedSize}
      data-slot="textarea"
      disabled={disabled}
      {...props}
    />
  )
}
