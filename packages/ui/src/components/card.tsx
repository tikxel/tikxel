// Composable surface container with explicit data-slot anatomy for Skyline and WebView.
import { cn } from "../lib/cn"
import { Box, Text, type BoxProps, type TextProps } from "../primitives"

export function Card({ className, ...props }: BoxProps) {
  return (
    <Box
      className={cn("box-border min-w-0 rounded-xl border border-border bg-card text-base text-card-foreground", className)}
      data-slot="card"
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }: BoxProps) {
  return <Box className={cn("flex flex-col gap-1 p-3", className)} data-slot="card-header" {...props} />
}

export function CardTitle({ className, ...props }: TextProps) {
  return <Text className={cn("min-w-0 text-md font-semibold text-card-foreground", className)} data-slot="card-title" {...props} />
}

export function CardDescription({ className, ...props }: TextProps) {
  return <Text className={cn("text-sm text-muted-foreground", className)} data-slot="card-description" {...props} />
}

export function CardContent({ className, ...props }: BoxProps) {
  return <Box className={cn("p-3 pt-0", className)} data-slot="card-content" {...props} />
}

export function CardFooter({ className, ...props }: BoxProps) {
  return <Box className={cn("flex flex-row items-center gap-2 p-3 pt-0", className)} data-slot="card-footer" {...props} />
}
