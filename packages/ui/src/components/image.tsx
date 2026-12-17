import * as React from "react"
import { Image as TaroImage } from "../primitives/taro"

import { cn } from "../lib/cn"
import { Box, Text } from "../primitives"
import { Icon } from "./icon"

export type ImageProps = React.ComponentProps<typeof TaroImage> & {
  /** Compact artwork keeps its box on error without a full empty state. */
  decorative?: boolean
  errorText?: string
  fallbackClassName?: string
  fallbackText?: string
  rounded?: boolean
  status?: "normal" | "empty" | "error"
}

export function Image({
  className,
  decorative = false,
  errorText = "加载失败",
  fallbackClassName,
  fallbackText = "暂无图片",
  mode = "aspectFill",
  onError,
  onLoad,
  rounded = true,
  status,
  ...props
}: ImageProps) {
  const sourceKey = `${String(props.src ?? "")}:${status ?? ""}`
  const [failedKey, setFailedKey] = React.useState<string | null>(null)
  const failed = failedKey === sourceKey

  const isError = status === "error" || failed
  const isEmpty = status === "empty" || !props.src

  if (isError || isEmpty) {
    const state = isError ? "error" : "empty"
    if (decorative) {
      return <Box aria-hidden="true" className={cn("shrink-0", className, fallbackClassName)} style={props.style} data-state={state} />
    }
    return (
      <Box
        className={cn(
          "box-border flex h-20 w-full flex-col items-center justify-center gap-1 overflow-hidden bg-muted text-muted-foreground",
          rounded && "rounded-md",
          className,
          fallbackClassName
        )}
        style={props.style}
        data-state={state}
      >
        <Icon name={isError ? "alert-circle" : "image"} size="lg" tone={isError ? "destructive" : "muted"} />
        <Text className={cn("text-xs", isError ? "text-destructive" : "text-muted-foreground")}>
          {isError ? errorText : fallbackText}
        </Text>
      </Box>
    )
  }

  return (
    <TaroImage
      className={cn(
        "tikxel-image block w-full",
        !decorative && "bg-muted text-muted-foreground",
        rounded && "rounded-md",
        className
      )}
      data-state="loaded"
      mode={mode}
      onError={(event) => {
        setFailedKey(sourceKey)
        onError?.(event)
      }}
      onLoad={(event) => {
        setFailedKey(null)
        onLoad?.(event)
      }}
      {...props}
    />
  )
}
