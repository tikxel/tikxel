import { cn } from "../lib/cn"
import { COMPONENT_ICON_SIZE, normalizeSize, TEXT_SIZE_CLASSES, type TikxelSize } from "../lib/size"
import { Box, Text, type BoxProps } from "../primitives"
import { Icon } from "./icon"

export type LoadingProps = BoxProps & {
  label?: string
  size?: TikxelSize
}

export function Loading({ className, label = "Loading", size = "default", ...props }: LoadingProps) {
  const normalizedSize = normalizeSize(size)
  return (
    <Box
      className={cn("flex flex-row items-center justify-center gap-1.5 p-2", className)}
      data-loading=""
      data-size={normalizedSize}
      {...props}
    >
      <Icon
        className="tikxel-spin animate-spin shrink-0"
        name="loader-circle"
        size={COMPONENT_ICON_SIZE[normalizedSize]}
        tone="primary"
      />
      <Text className={cn("text-muted-foreground", TEXT_SIZE_CLASSES[normalizedSize])}>{label}</Text>
    </Box>
  )
}
