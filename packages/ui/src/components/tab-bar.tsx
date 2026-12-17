import * as React from "react"
import { cn } from "../lib/cn"
import { createStrictContext } from "../lib/create-strict-context"
import { useControllableState } from "../lib/use-controllable-state"
import { Box, Pressable, Text, type BoxProps, type PressableProps } from "../primitives"
import { Icon, type LucideIconName } from "./icon"

export type TabBarItemState = "active" | "inactive"

export function getTabBarItemState(value: string, selectedValue: string | undefined): TabBarItemState {
  return value === selectedValue ? "active" : "inactive"
}

export type TabBarProps = BoxProps & {
  defaultValue?: string
  onValueChange?: (value: string) => void
  safeArea?: boolean
  value?: string
}

type TabBarContextValue = {
  setValue: (value: string) => void
  value?: string
}

const [TabBarProvider, useTabBarContext] = createStrictContext<TabBarContextValue>("TabBar")

export function TabBar({
  children,
  className,
  defaultValue,
  onValueChange,
  safeArea = true,
  value,
  ...props
}: TabBarProps) {
  const [currentValue, setValue] = useControllableState({
    value,
    defaultValue: defaultValue ?? "",
    onChange: onValueChange
  })

  return (
    <TabBarProvider value={{ value: currentValue, setValue }}>
      <Box
        className={cn(
          "border-t border-border bg-card",
          safeArea && "pb-[env(safe-area-inset-bottom)]",
          className
        )}
        data-value={currentValue}
        {...props}
      >
        <Box className="flex h-tab-bar w-full flex-row items-center px-1">{children}</Box>
      </Box>
    </TabBarProvider>
  )
}

export type TabBarItemProps = PressableProps & {
  badge?: number | string
  icon?: LucideIconName | React.ReactNode
  label?: string
  value: string
}

export function TabBarItem({
  badge,
  children,
  className,
  icon,
  label,
  onClick,
  value,
  ...props
}: TabBarItemProps) {
  const context = useTabBarContext()
  const state = getTabBarItemState(value, context.value)
  const active = state === "active"
  const hasBadge = badge !== undefined && badge !== null && badge !== "" && badge !== 0

  return (
    <Pressable
      className={cn(
        "flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-muted-foreground",
        active && "text-primary",
        className
      )}
      data-state={state}
      onClick={(event) => {
        onClick?.(event)
        context.setValue(value)
      }}
      {...props}
    >
      {children ?? (
        <>
          {icon ? (
            <Box className="relative flex flex-row size-6 items-center justify-center">
              {typeof icon === "string" ? (
                <Icon name={icon} size="lg" tone={active ? "primary" : "muted"} />
              ) : (
                icon
              )}
              {hasBadge ? (
                <Box className="absolute -right-2 -top-1 flex flex-row min-w-4 items-center justify-center rounded-full bg-primary px-1">
                  <Text className="text-2xs font-bold leading-none text-primary-foreground">
                    {badge}
                  </Text>
                </Box>
              ) : null}
            </Box>
          ) : null}
          <Text
            className={cn(
              "whitespace-nowrap text-2xs",
              active ? "font-semibold text-primary" : "font-normal text-muted-foreground"
            )}
          >
            {label ?? value}
          </Text>
        </>
      )}
    </Pressable>
  )
}
