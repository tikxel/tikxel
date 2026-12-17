// Share button presentation across Taro's native actions and pressable views. App policy stays in callbacks.
import type * as React from "react"
import type { VariantProps } from "class-variance-authority"
import { Button as TaroButton } from "../primitives/taro"
import { Pressable, type PressableProps } from "../primitives"
import { CONTROL_SQUARE } from "../lib/size"
import { cn } from "../lib/cn"
import { buttonVariants } from "./button-variants"
import { Icon } from "./icon"

export type ButtonShape = "default" | "rounded" | "circle"
type ButtonStyle = VariantProps<typeof buttonVariants> & {
  className?: string
  disabled?: boolean
  full?: boolean
  loading?: boolean
  shape?: ButtonShape
}
export type ButtonProps = Omit<React.ComponentProps<typeof TaroButton>, "size"> & ButtonStyle
export type ActionButtonProps = PressableProps & ButtonStyle

/** Both hosts use the same intrinsic width, density, shape and state markers. */
function surface({ className, disabled, full, loading, shape, size, variant }: ButtonStyle) {
  const icon = size?.startsWith("icon")
  const density = size === "xs" || size === "icon-xs" ? "xs"
    : size === "icon-sm" || size === "sm" ? "sm"
    : size === "icon-lg" || size === "lg" ? "lg" : "md"
  return {
    className: cn(
      buttonVariants({ variant: variant ?? "default", size: size ?? "md" }),
      full && !icon && shape !== "circle" && "w-full",
      shape === "rounded" && "rounded-full",
      shape === "circle" && ["rounded-full p-0", density === "xs" ? "size-control-xs" : CONTROL_SQUARE[density]],
      loading && "ui-button-loading",
      disabled && "ui-button-disabled",
      disabled && (variant === "outline" || variant === "ghost" || variant === "link") && "text-muted-foreground",
      className
    ),
    "data-disabled": disabled ? "true" : undefined,
    "data-size": density,
    "data-variant": variant ?? "default",
    "data-loading": loading ? "true" : undefined,
    hoverClass: disabled || loading ? "none" : "tikxel-pressable-hover",
    hoverStayTime: 70
  }
}

/** Use the current variant's contrast pair even when the action is waiting on a request. */
function spinner(variant: ButtonStyle["variant"]) {
  const tone = variant === "link" ? "primary"
    : variant === "outline" || variant === "ghost" || variant === "secondary" ? "foreground" : "primary-foreground"
  return <Icon className="tikxel-spin shrink-0" data-slot="button-spinner" name="loader-circle" size="xs" tone={tone} />
}

/** Use for form submission and platform capabilities such as sharing and phone authorization. */
export function Button({
  className, variant, size, full, loading, disabled, shape,
  formType, onClick, openType, children, ...props
}: ButtonProps) {
  const unavailable = Boolean(disabled || loading)
  return (
    <TaroButton
      {...surface({ className, variant, size, full, loading, disabled, shape })}
      aria-disabled={unavailable ? "true" : undefined}
      formType={unavailable ? undefined : formType}
      onClick={(event) => {
        if (!unavailable) onClick?.(event)
      }}
      openType={unavailable ? undefined : openType}
      {...props}
    >
      {loading ? spinner(variant) : null}
      {children}
    </TaroButton>
  )
}

/** Use for regular UI actions without the platform's native button box or open-type behavior. */
export function ActionButton({
  className, variant, size, full, loading, disabled, shape, children, ...props
}: ActionButtonProps) {
  return (
    <Pressable
      {...surface({ className, variant, size, full, loading, disabled, shape })}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? spinner(variant) : null}
      {children}
    </Pressable>
  )
}

export { buttonVariants }
