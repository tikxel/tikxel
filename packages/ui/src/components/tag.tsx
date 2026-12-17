// Render selectable semantic tags with Skyline-safe flex layout and exported cva variants.
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../lib/cn"
import { normalizeSize, TAG_SIZE_CLASSES, type TikxelSize } from "../lib/size"
import { Pressable, Text, type PressableProps } from "../primitives"

export const tagVariants = cva(
  "flex shrink-0 self-start flex-row items-center justify-center whitespace-nowrap rounded-full border",
  {
    variants: {
      variant: {
        default: "border-transparent bg-muted text-foreground",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        outline: "border-border bg-card text-foreground"
      },
      selected: {
        true: "border-primary bg-primary text-primary-foreground",
        false: ""
      }
    },
    defaultVariants: {
      variant: "default",
      selected: false
    }
  }
)

export type TagProps = PressableProps &
  VariantProps<typeof tagVariants> & {
    selected?: boolean
    size?: TikxelSize
  }

export function Tag({ children, className, variant, selected, size = "default", disabled, ...props }: TagProps) {
  const normalizedSize = normalizeSize(size)
  return (
    <Pressable
      className={cn(tagVariants({ variant, selected }), TAG_SIZE_CLASSES[normalizedSize], className)}
      data-disabled={disabled ? "true" : undefined}
      data-size={normalizedSize}
      data-slot="tag"
      data-state={selected ? "selected" : "unselected"}
      disabled={disabled}
      {...props}
    >
      {typeof children === "string" || typeof children === "number" ? (
        <Text>{children}</Text>
      ) : (
        children
      )}
    </Pressable>
  )
}
