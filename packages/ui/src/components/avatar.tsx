import { Image as TaroImage } from "../primitives/taro"
import * as React from "react"

import { cn } from "../lib/cn"
import { AVATAR_SIZE_CLASSES, normalizeSize, type TikxelSize } from "../lib/size"
import { Box, Text, type BoxProps } from "../primitives"

export type AvatarState = "image" | "fallback"

export function getAvatarState({ src }: { src?: string }): AvatarState {
  return src ? "image" : "fallback"
}

export type AvatarProps = BoxProps & {
  size?: TikxelSize
  src?: string
}

export function Avatar({ className, size = "default", src, ...props }: AvatarProps) {
  const normalizedSize = normalizeSize(size)
  return (
    <Box
      className={cn(
        "relative flex flex-row items-center justify-center overflow-hidden rounded-full bg-muted text-muted-foreground",
        AVATAR_SIZE_CLASSES[normalizedSize],
        className
      )}
      data-size={normalizedSize}
      data-state={getAvatarState({ src })}
      {...props}
    />
  )
}

export type AvatarImageProps = React.ComponentProps<typeof TaroImage>

export function AvatarImage({ className, mode = "aspectFill", ...props }: AvatarImageProps) {
  return (
    <TaroImage
      className={cn("absolute inset-0 z-10 h-full w-full rounded-full bg-muted", className)}
      mode={mode}
      {...props}
    />
  )
}

export type AvatarFallbackProps = BoxProps

export function AvatarFallback({ children, className, ...props }: AvatarFallbackProps) {
  return (
    <Box
      className={cn(
        "flex flex-row h-full w-full items-center justify-center rounded-full bg-muted text-sm font-medium text-muted-foreground",
        className
      )}
      data-slot="avatar-fallback"
      data-state="fallback"
      {...props}
    >
      {typeof children === "string" || typeof children === "number" ? <Text>{children}</Text> : children}
    </Box>
  )
}
