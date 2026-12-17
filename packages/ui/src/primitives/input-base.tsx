// Bridge native text fields to both hosts. Forward input events and leave validation to the caller.
import type * as React from "react"
import { cn } from "../lib/cn"
import { Input as TaroInput, Textarea as TaroTextarea } from "./taro"

type AccessibleLabel = { "aria-label"?: string }
export type InputBaseProps = React.ComponentProps<typeof TaroInput> & AccessibleLabel
export type TextareaBaseProps = React.ComponentProps<typeof TaroTextarea> & AccessibleLabel

/** Preserve an explicit cursor color and otherwise inherit the theme. */
export function InputBase({ className, cursorColor, style, ...props }: InputBaseProps) {
  return (
    <TaroInput
      className={cn("tikxel-field", className)}
      cursorColor={cursorColor}
      placeholderClass="tikxel-placeholder"
      style={cursorColor && typeof style !== "string" ? { caretColor: cursorColor, ...style } : style}
      {...props}
    />
  )
}

/** Keep the host textarea in the same typography and placeholder context as Input. */
export function TextareaBase({ className, ...props }: TextareaBaseProps) {
  return <TaroTextarea className={cn("tikxel-field", className)} placeholderClass="tikxel-placeholder" {...props} />
}
