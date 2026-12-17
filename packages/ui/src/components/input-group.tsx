// Share one border and one size across input slots. Consumers own value and validation.
import * as React from "react"
import { cn } from "../lib/cn"
import { CONTROL_HEIGHT_CLASSES, normalizeSize, TEXT_SIZE_CLASSES, type TikxelSize } from "../lib/size"
import { fieldBase } from "../lib/variants"
import { Box, Text, type BoxProps, type TextProps } from "../primitives"
import { InputBase, type InputBaseProps } from "../primitives/input-base"

export type InputGroupRootProps = BoxProps & { size?: TikxelSize; invalid?: boolean }
export type InputGroupAddonProps = TextProps
export type InputGroupControlProps = BoxProps
export type InputGroupInputProps = InputBaseProps & { size?: TikxelSize }

const GroupSize = React.createContext<TikxelSize>("md")

function InputGroupRoot({ className, size, invalid, ...props }: InputGroupRootProps) {
  const normalizedSize = normalizeSize(size)
  return (
    <GroupSize.Provider value={normalizedSize}>
      <Box
        className={cn(
          fieldBase, "tikxel-field-group flex flex-row items-center gap-2",
          CONTROL_HEIGHT_CLASSES[normalizedSize], invalid && "border-destructive", className
        )}
        data-size={normalizedSize}
        data-invalid={invalid ? "true" : undefined}
        {...props}
      />
    </GroupSize.Provider>
  )
}

function InputGroupAddon({ className, ...props }: InputGroupAddonProps) {
  return <Text className={cn("shrink-0 whitespace-nowrap text-muted-foreground", className)} {...props} />
}

function InputGroupControl({ className, ...props }: InputGroupControlProps) {
  return <Box className={cn("h-full min-w-0 flex-1", className)} {...props} />
}

function InputGroupInput({ className, size, ...props }: InputGroupInputProps) {
  const inherited = React.useContext(GroupSize)
  return (
    <InputBase
      className={cn(
        "block h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-foreground",
        TEXT_SIZE_CLASSES[normalizeSize(size ?? inherited)], className
      )}
      {...props}
    />
  )
}

export const InputGroup = {
  Root: InputGroupRoot,
  Addon: InputGroupAddon,
  Control: InputGroupControl,
  Input: InputGroupInput
}
