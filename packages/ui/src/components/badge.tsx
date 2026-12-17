// Render compact semantic status pills using a Skyline-safe flex View wrapper instead of flex Text.
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../lib/cn"
import { BADGE_SIZE_CLASSES, normalizeSize, type TikxelSize } from "../lib/size"
import { Box, Text, type BoxProps } from "../primitives"

export const badgeVariants = cva(
  "flex shrink-0 self-start flex-row items-center justify-center whitespace-nowrap rounded-full font-medium",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        secondary: "bg-secondary text-secondary-foreground",
        outline: "border border-border bg-card text-foreground",
        destructive: "bg-destructive text-destructive-foreground"
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
)

export type BadgeProps = BoxProps &
  VariantProps<typeof badgeVariants> & {
    size?: TikxelSize
  }

export function Badge({ children, className, size = "default", variant, ...props }: BadgeProps) {
  const normalizedSize = normalizeSize(size)
  return (
    <Box
      className={cn(badgeVariants({ variant }), BADGE_SIZE_CLASSES[normalizedSize], className)}
      data-size={normalizedSize}
      data-slot="badge"
      data-variant={variant ?? "default"}
      {...props}
    >
      {typeof children === "string" || typeof children === "number" ? (
        <Text>{children}</Text>
      ) : (
        children
      )}
    </Box>
  )
}
