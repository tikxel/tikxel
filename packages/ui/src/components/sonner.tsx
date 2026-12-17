import * as React from "react"

import { cn } from "../lib/cn"
import { Box, Pressable, Text, type BoxProps, type TextProps } from "../primitives"
import { Icon, type BuiltinIconName } from "./icon"

export type SonnerTone = "default" | "success" | "warning" | "destructive"

const sonnerIcons: Record<SonnerTone, BuiltinIconName> = {
  default: "bell",
  success: "check-circle",
  warning: "alert-triangle",
  destructive: "x-circle"
}
export type SonnerPosition = "top" | "bottom"

export function getSonnerToneClass(tone: SonnerTone = "default") {
  const classes: Record<SonnerTone, string> = {
    default: "border-border",
    success: "border-primary",
    warning: "border-secondary",
    destructive: "border-destructive"
  }
  return classes[tone]
}

export type SonnerItem = {
  description?: React.ReactNode
  duration?: number
  id: string
  title?: React.ReactNode
  tone: SonnerTone
}

type SonnerListener = (items: SonnerItem[]) => void
let sonnerItems: SonnerItem[] = []
let sonnerSeed = 0
const sonnerListeners = new Set<SonnerListener>()
const sonnerTimers = new Map<string, ReturnType<typeof setTimeout>>()

function emitSonner() {
  for (const listener of sonnerListeners) {
    listener([...sonnerItems])
  }
}

export function dismissSonner(id?: string) {
  if (!id) {
    for (const timer of sonnerTimers.values()) clearTimeout(timer)
    sonnerTimers.clear()
    sonnerItems = []
    emitSonner()
    return
  }
  const timer = sonnerTimers.get(id)
  if (timer) {
    clearTimeout(timer)
    sonnerTimers.delete(id)
  }
  sonnerItems = sonnerItems.filter((item) => item.id !== id)
  emitSonner()
}

export function pushSonner(
  title: React.ReactNode,
  options: { description?: React.ReactNode; duration?: number; id?: string; tone?: SonnerTone } = {}
): string {
  const id = options.id ?? `sonner-${++sonnerSeed}`
  const duration = options.duration ?? 2500
  const item: SonnerItem = {
    id,
    title,
    description: options.description,
    duration,
    tone: options.tone ?? "default"
  }
  sonnerItems = [...sonnerItems.filter((existing) => existing.id !== id), item]
  emitSonner()

  const prev = sonnerTimers.get(id)
  if (prev) clearTimeout(prev)
  if (duration > 0) {
    sonnerTimers.set(
      id,
      setTimeout(() => dismissSonner(id), duration)
    )
  }
  return id
}

export const sonner = Object.assign(
  (title: React.ReactNode, options?: { description?: React.ReactNode; duration?: number; tone?: SonnerTone }) =>
    pushSonner(title, options),
  {
    success: (title: React.ReactNode, description?: React.ReactNode, duration = 2500) =>
      pushSonner(title, { description, duration, tone: "success" }),
    warning: (title: React.ReactNode, description?: React.ReactNode, duration = 2500) =>
      pushSonner(title, { description, duration, tone: "warning" }),
    error: (title: React.ReactNode, description?: React.ReactNode, duration = 3000) =>
      pushSonner(title, { description, duration, tone: "destructive" }),
    dismiss: dismissSonner,
    clear: () => dismissSonner()
  }
)

export type SonnerToasterProps = BoxProps & {
  position?: SonnerPosition
  topOffset?: number
}

function SonnerToaster({ children, className, position = "top", style, topOffset, ...props }: SonnerToasterProps) {
  const [items, setItems] = React.useState<SonnerItem[]>(() => [...sonnerItems])

  React.useEffect(() => {
    sonnerListeners.add(setItems)
    return () => {
      sonnerListeners.delete(setItems)
    }
  }, [])

  const mergedStyle =
    position === "top" && topOffset !== undefined
      ? { top: `${topOffset}px`, ...(typeof style === "object" ? style : {}) }
      : style

  return (
    <Box
      className={cn(
        "fixed left-4 right-4 z-[950] flex flex-col gap-2",
        position === "bottom"
          ? "bottom-safe-panel"
          : "top-toast-top",
        items.length === 0 && !children && "h-0 overflow-hidden",
        className
      )}
      data-count={items.length}
      data-position={position}
      style={mergedStyle}
      {...props}
    >
      {children ??
        items.map((item) => (
          <SonnerToast
            closable={true}
            description={item.description}
            id={item.id}
            key={item.id}
            onDismiss={() => dismissSonner(item.id)}
            open={true}
            title={item.title}
            tone={item.tone}
          />
        ))}
    </Box>
  )
}

export type SonnerToastProps = BoxProps & {
  closable?: boolean
  description?: React.ReactNode
  duration?: number
  id?: string
  onDismiss?: () => void
  open?: boolean
  title?: React.ReactNode
  tone?: SonnerTone
}

function SonnerToast({
  closable = false,
  className,
  description,
  duration = 0,
  id,
  onDismiss,
  open = true,
  title,
  tone = "default",
  ...props
}: SonnerToastProps) {
  React.useEffect(() => {
    if (!open || duration <= 0 || !onDismiss) return
    const timer = setTimeout(onDismiss, duration)
    return () => clearTimeout(timer)
  }, [duration, onDismiss, open])

  if (!open) return null

  return (
    <Box
      className={cn(
        "rounded-lg border bg-card px-4 py-3 text-card-foreground tikxel-shadow tikxel-layer-center",
        getSonnerToneClass(tone),
        className
      )}
      data-state="open"
      data-toast-id={id}
      data-tone={tone}
      {...props}
    >
      <Box className="flex flex-row items-start justify-between gap-2">
        <Icon
          className="mt-0.5"
          name={sonnerIcons[tone]}
          size="sm"
          tone={tone === "destructive" ? "destructive" : tone === "success" ? "primary" : "foreground"}
        />
        <Box className="min-w-0 flex-1">
          {title ? <SonnerTitle>{title}</SonnerTitle> : null}
          {description ? <SonnerDescription>{description}</SonnerDescription> : null}
          {props.children}
        </Box>
        {closable && onDismiss ? (
          <Pressable className="px-1 text-sm text-muted-foreground" onClick={onDismiss}>
            <Text>✕</Text>
          </Pressable>
        ) : null}
      </Box>
    </Box>
  )
}

export type SonnerTitleProps = TextProps

function SonnerTitle({ className, ...props }: SonnerTitleProps) {
  return <Text className={cn("block text-base font-semibold text-foreground", className)} {...props} />
}

export type SonnerDescriptionProps = TextProps

function SonnerDescription({ className, ...props }: SonnerDescriptionProps) {
  return <Text className={cn("mt-0.5 block text-sm text-muted-foreground", className)} {...props} />
}

export const Sonner = {
  Toaster: SonnerToaster,
  Toast: SonnerToast,
  Title: SonnerTitle,
  Description: SonnerDescription
}
