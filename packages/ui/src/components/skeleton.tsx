import { cn } from "../lib/cn"
import { Box, type BoxProps } from "../primitives"

export function Skeleton({ className, ...props }: BoxProps) {
  return <Box className={cn("tikxel-pulse rounded-md bg-muted opacity-70", className)} {...props} />
}
