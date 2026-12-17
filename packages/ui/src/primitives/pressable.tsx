import * as React from "react"
import { View } from "./taro"

import { cn } from "../lib/cn"

export type PressableProps = React.ComponentProps<typeof View> & {
  disabled?: boolean
}

export function Pressable({
  className,
  disabled,
  hoverClass,
  hoverStayTime = 70,
  onClick,
  ...props
}: PressableProps) {
  return (
    <View
      {...props}
      className={cn("tikxel-pressable tikxel-transition", disabled && "opacity-60", className)}
      aria-role={onClick ? "button" : undefined}
      aria-disabled={disabled ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      hoverClass={disabled ? "none" : (hoverClass ?? "tikxel-pressable-hover")}
      hoverStayTime={hoverStayTime}
      onClick={disabled ? undefined : onClick}
    />
  )
}
