import * as React from "react"

import { cn } from "../lib/cn"
import { Box, Pressable, Text, type BoxProps, type TextProps } from "../primitives"
import { Icon, type BuiltinIconName } from "./icon"

export type ToastVariant = "default" | "success" | "warning" | "destructive"

const toastIcons: Record<ToastVariant, BuiltinIconName> = {
  default: "info",
  success: "check-circle",
  warning: "alert-triangle",
  destructive: "x-circle"
}

const toastVariants: Record<ToastVariant, string> = {
  default: "tikxel-toast-default",
  success: "tikxel-toast-success",
  warning: "tikxel-toast-warning",
  destructive: "tikxel-toast-destructive"
}

export type ToastItem = {
  description?: React.ReactNode
  duration?: number
  id: string
  title?: React.ReactNode
  tone?: ToastVariant
}

type ToastListener = (items: ToastItem[]) => void

let toastItems: ToastItem[] = []
let toastSeed = 0
const toastListeners = new Set<ToastListener>()
const toastTimers = new Map<string, ReturnType<typeof setTimeout>>()

function emitToastQueue() {
  for (const listener of toastListeners) {
    listener([...toastItems])
  }
}

export function dismissToast(id?: string) {
  if (!id) {
    for (const timer of toastTimers.values()) clearTimeout(timer)
    toastTimers.clear()
    toastItems = []
    emitToastQueue()
    return
  }

  const timer = toastTimers.get(id)
  if (timer) {
    clearTimeout(timer)
    toastTimers.delete(id)
  }
  toastItems = toastItems.filter((item) => item.id !== id)
  emitToastQueue()
}

export function showToast(options: Omit<ToastItem, "id"> & { id?: string }): string {
  const id = options.id ?? `toast-${++toastSeed}`
  const duration = options.duration ?? 2500
  const nextItem: ToastItem = { ...options, id }

  toastItems = [...toastItems.filter((item) => item.id !== id), nextItem]
  emitToastQueue()

  const prevTimer = toastTimers.get(id)
  if (prevTimer) clearTimeout(prevTimer)

  if (duration > 0) {
    toastTimers.set(
      id,
      setTimeout(() => {
        dismissToast(id)
      }, duration)
    )
  }

  return id
}

export const toast = {
  show: showToast,
  success: (title: React.ReactNode, description?: React.ReactNode, duration = 2500) =>
    showToast({ title, description, duration, tone: "success" }),
  warning: (title: React.ReactNode, description?: React.ReactNode, duration = 2500) =>
    showToast({ title, description, duration, tone: "warning" }),
  error: (title: React.ReactNode, description?: React.ReactNode, duration = 3000) =>
    showToast({ title, description, duration, tone: "destructive" }),
  dismiss: dismissToast,
  clear: () => dismissToast()
}

export function useToastQueue(): ToastItem[] {
  const [items, setItems] = React.useState<ToastItem[]>(() => [...toastItems])

  React.useEffect(() => {
    toastListeners.add(setItems)
    return () => {
      toastListeners.delete(setItems)
    }
  }, [])

  return items
}

export type ToastProps = BoxProps & {
  closable?: boolean
  description?: React.ReactNode
  duration?: number
  onOpenChange?: (open: boolean) => void
  open?: boolean
  title?: React.ReactNode
  tone?: ToastVariant
  topOffset?: number
  variant?: ToastVariant
}

export function Toast({
  closable = false,
  className,
  description,
  duration = 0,
  onOpenChange,
  open,
  style,
  title,
  tone,
  topOffset,
  variant = "default",
  ...props
}: ToastProps) {
  const visualVariant = tone ?? variant
  const isStructuredToast = title || description
  const currentOpen = open ?? Boolean(isStructuredToast)
  const mergedStyle =
    topOffset !== undefined ? { top: `${topOffset}px`, ...(typeof style === "object" ? style : {}) } : style

  React.useEffect(() => {
    if (!currentOpen || duration <= 0 || !onOpenChange) return
    const timer = setTimeout(() => onOpenChange(false), duration)
    return () => clearTimeout(timer)
  }, [currentOpen, duration, onOpenChange])

  if (!currentOpen) return null

  return (
    <Box
      className={cn(
        "fixed left-4 right-4 top-toast-top z-[950] rounded-xl border px-3 py-2 tikxel-shadow tikxel-layer-top",
        toastVariants[visualVariant],
        className
      )}
      data-state={isStructuredToast ? "open" : visualVariant}
      data-tone={visualVariant}
      style={mergedStyle}
      {...props}
    >
      {isStructuredToast ? (
        <Box className="flex flex-row items-start justify-between gap-2">
          <Icon
            className="mt-0.5"
            name={toastIcons[visualVariant]}
            size="sm"
            tone={visualVariant === "default" ? "foreground" : visualVariant}
          />
          <Box className="min-w-0 flex-1">
            {title ? <ToastTitle>{title}</ToastTitle> : null}
            {description ? <ToastDescription>{description}</ToastDescription> : null}
          </Box>
          {closable ? (
            <Pressable
              className="px-1 text-xs opacity-70"
              data-role="toast-close"
              onClick={() => onOpenChange?.(false)}
            >
              <Text>关闭</Text>
            </Pressable>
          ) : null}
        </Box>
      ) : (
        props.children
      )}
    </Box>
  )
}

export type ToastTitleProps = TextProps

export function ToastTitle({ className, ...props }: ToastTitleProps) {
  return <Text className={cn("block text-base font-semibold", className)} {...props} />
}

export type ToastDescriptionProps = TextProps

export function ToastDescription({ className, ...props }: ToastDescriptionProps) {
  return <Text className={cn("mt-0.5 block text-sm", className)} {...props} />
}

export type ToastViewportProps = BoxProps & {
  topOffset?: number
}

export function ToastViewport({ children, className, style, topOffset, ...props }: ToastViewportProps) {
  const items = useToastQueue()
  const mergedStyle =
    topOffset !== undefined ? { top: `${topOffset}px`, ...(typeof style === "object" ? style : {}) } : style

  return (
    <Box
      className={cn(
        "fixed left-4 right-4 top-toast-top z-[950] flex flex-col gap-2",
        items.length === 0 && !children && "h-0 overflow-hidden",
        className
      )}
      data-count={items.length}
      style={mergedStyle}
      {...props}
    >
      {children ??
        items.map((item) => (
          <Toast
            className="static left-auto right-auto top-auto"
            closable={true}
            description={item.description}
            key={item.id}
            onOpenChange={(nextOpen) => {
              if (!nextOpen) dismissToast(item.id)
            }}
            open={true}
            title={item.title}
            tone={item.tone}
          />
        ))}
    </Box>
  )
}
