import * as React from "react"

import { cn } from "../lib/cn"
import { createStrictContext } from "../lib/create-strict-context"
import { CONTROL_HEIGHT, normalizeSize, TEXT_SIZE_CLASSES, type TikxelSize } from "../lib/size"
import { useControllableState } from "../lib/use-controllable-state"
import { Box, Pressable, Text, type BoxProps, type PressableProps } from "../primitives"
import { getTabsState } from "./tabs-state"

type TabsContextValue = {
  size: TikxelSize
  value: string
  setValue: (value: string) => void
}

const [TabsProvider, useTabsContext] = createStrictContext<TabsContextValue>("Tabs")

export type TabsRootProps = BoxProps & {
  value?: string
  defaultValue: string
  onValueChange?: (value: string) => void
  size?: TikxelSize
}

function TabsRoot({
  value,
  defaultValue,
  onValueChange,
  size = "default",
  className,
  ...props
}: TabsRootProps) {
  const [currentValue, setValue] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange
  })

  return (
    <TabsProvider value={{ size, value: currentValue, setValue }}>
      <Box className={cn("flex flex-col gap-2.5", className)} data-size={normalizeSize(size)} {...props} />
    </TabsProvider>
  )
}

function TabsList({ className, size, ...props }: BoxProps & { size?: TikxelSize }) {
  const context = useTabsContext()
  const normalizedSize = normalizeSize(size ?? context.size)

  return (
    <TabsProvider value={{ ...context, size: normalizedSize }}>
      <Box
        className={cn(
          "flex flex-row items-center gap-1 overflow-hidden rounded-md bg-muted p-0.5",
          CONTROL_HEIGHT[normalizedSize],
          className
        )}
        data-size={normalizedSize}
        {...props}
      />
    </TabsProvider>
  )
}

type TabsTriggerProps = PressableProps & {
  value: string
}

function TabsTrigger({ children, className, value, onClick, ...props }: TabsTriggerProps) {
  const context = useTabsContext()
  const state = getTabsState(value, context.value)
  const normalizedSize = normalizeSize(context.size)

  return (
    <Pressable
      className={cn(
        "flex flex-row min-w-0 flex-1 items-center self-stretch justify-center rounded-sm px-1 text-center",
        TEXT_SIZE_CLASSES[normalizedSize],
        state === "active" ? "bg-card text-foreground" : "text-muted-foreground",
        className
      )}
      data-state={state}
      onClick={(event) => {
        onClick?.(event)
        context.setValue(value)
      }}
      {...props}
    >
      {typeof children === "string" ? (
        <Text
          className={cn(
            TEXT_SIZE_CLASSES[normalizedSize],
            state === "active" ? "font-semibold text-foreground" : "text-muted-foreground"
          )}
        >
          {children}
        </Text>
      ) : (
        children
      )}
    </Pressable>
  )
}

type TabsContentProps = BoxProps & {
  value: string
}

function TabsContent({ className, value, ...props }: TabsContentProps) {
  const context = useTabsContext()
  const state = getTabsState(value, context.value)
  if (state !== "active") return null
  return (
    <Box
      className={cn("text-base text-foreground", className)}
      data-state={state}
      {...props}
    />
  )
}

export type TabsItem = {
  content: React.ReactNode
  disabled?: boolean
  label: React.ReactNode
  value: string
}

export type TabsProps = Omit<TabsRootProps, "defaultValue"> & {
  defaultValue?: string
  items?: TabsItem[]
}

function TabsCompat({ defaultValue, items, ...props }: TabsProps) {
  if (!items) {
    return <TabsRoot defaultValue={defaultValue ?? ""} {...props} />
  }

  const initialValue = defaultValue ?? props.value ?? items[0]?.value ?? ""

  return (
    <TabsRoot defaultValue={initialValue} {...props}>
      <TabsList>
        {items.map((item) => (
          <TabsTrigger disabled={item.disabled} key={item.value} value={item.value}>
            {item.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {items.map((item) => (
        <TabsContent
          className="rounded-md border border-border bg-card p-4"
          key={item.value}
          value={item.value}
        >
          {item.content}
        </TabsContent>
      ))}
    </TabsRoot>
  )
}

export const Tabs = Object.assign(TabsCompat, {
  Root: TabsRoot,
  List: TabsList,
  Trigger: TabsTrigger,
  Content: TabsContent
})

export { getTabsState }
