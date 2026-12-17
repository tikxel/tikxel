import { cn } from "../lib/cn"
import { COMPONENT_ICON_SIZE, normalizeSize, type TikxelSize } from "../lib/size"
import { Box, type BoxProps } from "../primitives"
import { Icon } from "./icon"

export type SpinnerProps = BoxProps & {
  size?: TikxelSize
}

export function Spinner({ className, size = "default", ...props }: SpinnerProps) {
  const normalizedSize = normalizeSize(size)
  return (
    <Box
      className={cn("inline-flex flex-row size-4 items-center justify-center", className)}
      data-loading=""
      data-size={normalizedSize}
      {...props}
    >
      <Icon
        className="tikxel-spin animate-spin"
        name="loader-circle"
        size={COMPONENT_ICON_SIZE[normalizedSize]}
        tone="primary"
      />
    </Box>
  )
}
