import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../lib/cn"
import { COMPONENT_ICON_SIZE, DESCRIPTION_SIZE_CLASSES, normalizeSize, SURFACE_SIZE_CLASSES, TEXT_SIZE_CLASSES, type TikxelSize } from "../lib/size"
import { Box, Text, type BoxProps } from "../primitives"
import { Icon, type BuiltinIconName } from "./icon"

export type AlertVariant = "default" | "info" | "success" | "warning" | "destructive"

export const alertVariants = cva("flex flex-row items-start rounded-lg border", {
  variants: {
    variant: {
      default: "border-border bg-card text-card-foreground",
      info: "tikxel-surface-info",
      success: "tikxel-surface-success",
      warning: "tikxel-surface-warning",
      destructive: "tikxel-surface-destructive border-destructive"
    }
  },
  defaultVariants: {
    variant: "default"
  }
})

const alertIcons: Record<AlertVariant, BuiltinIconName> = {
  default: "info",
  info: "info",
  success: "check-circle",
  warning: "alert-triangle",
  destructive: "x-circle"
}

const AlertSize = React.createContext<TikxelSize>("md")

export type AlertRootProps = BoxProps &
  VariantProps<typeof alertVariants> & {
    showIcon?: boolean
    size?: TikxelSize
  }
export type AlertTitleProps = BoxProps & {
  size?: TikxelSize
}
export type AlertDescriptionProps = BoxProps & {
  size?: TikxelSize
}

function AlertRoot({
  children,
  className,
  showIcon = true,
  size = "default",
  variant = "default",
  ...props
}: AlertRootProps) {
  const resolvedVariant: AlertVariant = variant ?? "default"
  const normalizedSize = normalizeSize(size)

  return (
    <Box
      className={cn(alertVariants({ variant: resolvedVariant }), SURFACE_SIZE_CLASSES[normalizedSize], className)}
      data-size={normalizedSize}
      data-slot="alert"
      data-variant={resolvedVariant}
      {...props}
    >
      {showIcon ? (
        <Icon
          className="mt-0.5 shrink-0"
          name={alertIcons[resolvedVariant]}
          size={COMPONENT_ICON_SIZE[normalizedSize]}
          tone={resolvedVariant === "default" ? "foreground" : resolvedVariant}
        />
      ) : null}
      <AlertSize.Provider value={normalizedSize}>
        <Box className="flex min-w-0 flex-1 flex-col gap-0.5">{children}</Box>
      </AlertSize.Provider>
    </Box>
  )
}

function AlertTitle({ children, className, size, ...props }: AlertTitleProps) {
  const inherited = React.useContext(AlertSize)
  return (
    <Box className={cn("min-w-0 font-semibold", TEXT_SIZE_CLASSES[normalizeSize(size ?? inherited)], className)} data-slot="alert-title" {...props}>
      {typeof children === "string" ? <Text className="block break-words">{children}</Text> : children}
    </Box>
  )
}

function AlertDescription({ children, className, size, ...props }: AlertDescriptionProps) {
  const inherited = React.useContext(AlertSize)
  return (
    <Box className={cn("min-w-0", DESCRIPTION_SIZE_CLASSES[normalizeSize(size ?? inherited)], className)} data-slot="alert-description" {...props}>
      {typeof children === "string" ? <Text className="block break-words">{children}</Text> : children}
    </Box>
  )
}

export const Alert = {
  Root: AlertRoot,
  Title: AlertTitle,
  Description: AlertDescription
}
