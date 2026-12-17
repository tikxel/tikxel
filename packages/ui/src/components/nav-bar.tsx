import type * as React from "react"

import { cn } from "../lib/cn"
import { Box, Text, type BoxProps, type TextProps } from "../primitives"

export type NavBarProps = BoxProps & {
  capsuleInset?: number
  contentHeight?: number
  fixed?: boolean
  left?: React.ReactNode
  right?: React.ReactNode
  safeAreaTop?: number
  title?: string
}

export function NavBar({
  capsuleInset,
  children,
  className,
  contentHeight,
  fixed = false,
  left,
  right,
  safeAreaTop,
  style,
  title,
  ...props
}: NavBarProps) {
  const outerStyle = {
    ...(safeAreaTop !== undefined ? { paddingTop: `${safeAreaTop}px` } : {}),
    ...(typeof style === "object" && style !== null ? style : {})
  }

  const innerStyle = {
    ...(contentHeight !== undefined ? { height: `${contentHeight}px` } : {}),
    ...(capsuleInset !== undefined && capsuleInset > 0 ? { paddingRight: `${capsuleInset}px` } : {})
  }

  const bar = (
    <Box
      className={cn(
        "border-b border-border bg-card text-card-foreground",
        fixed && "fixed left-0 right-0 top-0 z-40",
        className
      )}
      style={Object.keys(outerStyle).length > 0 ? outerStyle : undefined}
      {...props}
    >
      <Box
        className={cn("relative flex flex-row items-center justify-between px-3", contentHeight === undefined && "min-h-control-lg")}
        style={Object.keys(innerStyle).length > 0 ? innerStyle : undefined}
      >
        {children ?? (
          <>
            <Box className="z-10 flex min-w-control-md flex-row items-center">{left}</Box>
            <Box className="pointer-events-none absolute inset-0 flex flex-row items-center justify-center px-3"
              style={left || right || capsuleInset ? {
                paddingLeft: (capsuleInset ?? 104) + "px",
                paddingRight: (capsuleInset ?? 104) + "px"
              } : undefined}>
              <NavBarTitle className="w-full truncate text-center">
                {title}
              </NavBarTitle>
            </Box>
            <Box className="z-10 flex min-w-control-md flex-row items-center justify-end">{right}</Box>
          </>
        )}
      </Box>
    </Box>
  )

  if (!fixed) {
    return bar
  }

  const spacerHeight = (safeAreaTop ?? 0) + (contentHeight ?? 44)

  return (
    <>
      {bar}
      <Box
        aria-hidden="true"
        className="invisible w-full"
        data-role="navbar-spacer"
        style={{ height: `${spacerHeight}px` }}
      />
    </>
  )
}

export type NavBarTitleProps = TextProps

export function NavBarTitle({ className, ...props }: NavBarTitleProps) {
  return <Text className={cn("text-lg font-semibold text-foreground", className)} {...props} />
}
