import * as React from "react"

import { cn } from "../lib/cn"
import { useControllableState } from "../lib/use-controllable-state"
import { Box, Pressable, Text, type BoxProps } from "../primitives"
import { Icon, type BuiltinIconName } from "./icon"

export type MessageVariant = "info" | "success" | "warning" | "error"

const messageClasses: Record<MessageVariant, string> = {
  info: "tikxel-surface-info",
  success: "tikxel-surface-success",
  warning: "tikxel-surface-warning",
  error: "tikxel-surface-destructive"
}

const messageIcons: Record<MessageVariant, BuiltinIconName> = {
  info: "info",
  success: "check-circle",
  warning: "alert-triangle",
  error: "x-circle"
}

export type MessageItem = {
  description?: string
  duration?: number
  id: string
  title?: string
  variant: MessageVariant
}

type MessageListener = (items: MessageItem[]) => void
let messageItems: MessageItem[] = []
let messageSeed = 0
const messageListeners = new Set<MessageListener>()
const messageTimers = new Map<string, ReturnType<typeof setTimeout>>()

function emitMessages() {
  for (const listener of messageListeners) {
    listener([...messageItems])
  }
}

export function dismissMessage(id?: string) {
  if (!id) {
    for (const timer of messageTimers.values()) clearTimeout(timer)
    messageTimers.clear()
    messageItems = []
    emitMessages()
    return
  }
  const timer = messageTimers.get(id)
  if (timer) {
    clearTimeout(timer)
    messageTimers.delete(id)
  }
  messageItems = messageItems.filter((item) => item.id !== id)
  emitMessages()
}

export function showMessage(options: Omit<MessageItem, "id"> & { id?: string }): string {
  const id = options.id ?? `msg-${++messageSeed}`
  const duration = options.duration ?? 2500
  messageItems = [...messageItems.filter((item) => item.id !== id), { ...options, id }]
  emitMessages()

  const prev = messageTimers.get(id)
  if (prev) clearTimeout(prev)
  if (duration > 0) {
    messageTimers.set(
      id,
      setTimeout(() => dismissMessage(id), duration)
    )
  }
  return id
}

export const message = {
  info: (title: string, description?: string, duration = 2500) =>
    showMessage({ title, description, duration, variant: "info" }),
  success: (title: string, description?: string, duration = 2500) =>
    showMessage({ title, description, duration, variant: "success" }),
  warning: (title: string, description?: string, duration = 2500) =>
    showMessage({ title, description, duration, variant: "warning" }),
  error: (title: string, description?: string, duration = 3000) =>
    showMessage({ title, description, duration, variant: "error" }),
  dismiss: dismissMessage,
  clear: () => dismissMessage()
}

export type MessageProps = BoxProps & {
  closable?: boolean
  defaultOpen?: boolean
  description?: string
  duration?: number
  onClose?: () => void
  onOpenChange?: (open: boolean) => void
  open?: boolean
  showIcon?: boolean
  title?: string
  variant?: MessageVariant
}

export function Message({
  children,
  className,
  closable = false,
  defaultOpen = true,
  description,
  duration = 0,
  onClose,
  onOpenChange,
  open,
  showIcon = true,
  title,
  variant = "info",
  ...props
}: MessageProps) {
  const [currentOpen, setCurrentOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange
  })

  React.useEffect(() => {
    if (!currentOpen || duration <= 0) return
    const timer = setTimeout(() => {
      setCurrentOpen(false)
      onClose?.()
    }, duration)
    return () => clearTimeout(timer)
  }, [currentOpen, duration, onClose, setCurrentOpen])

  if (!currentOpen) return null

  return (
    <Box
      className={cn("rounded-lg border px-3 py-2", messageClasses[variant], className)}
      data-state={variant}
      {...props}
    >
      {children ?? (
        <Box className="flex flex-row items-start gap-2">
          {showIcon ? (
            <Icon
              className="mt-0.5"
              name={messageIcons[variant]}
              size="xs"
              tone={variant === "error" ? "destructive" : variant}
            />
          ) : null}
          <Box className="flex min-w-0 flex-1 flex-col gap-0.5">
            {title ? <Text className="text-base font-semibold text-foreground">{title}</Text> : null}
            {description ? <Text className="text-sm">{description}</Text> : null}
          </Box>
          {closable ? (
            <Pressable
              className="p-0.5"
              data-role="message-close"
              onClick={() => {
                setCurrentOpen(false)
                onClose?.()
              }}
            >
              <Icon name="x" size="xs" tone="muted" />
            </Pressable>
          ) : null}
        </Box>
      )}
    </Box>
  )
}

export type MessageHostProps = BoxProps & {
  topOffset?: number
}

export function MessageHost({ className, style, topOffset, ...props }: MessageHostProps) {
  const [items, setItems] = React.useState<MessageItem[]>(() => [...messageItems])

  React.useEffect(() => {
    messageListeners.add(setItems)
    return () => {
      messageListeners.delete(setItems)
    }
  }, [])

  const mergedStyle =
    topOffset !== undefined ? { top: `${topOffset}px`, ...(typeof style === "object" ? style : {}) } : style

  return (
    <Box
      className={cn(
        "fixed left-4 right-4 top-toast-top z-[950] flex flex-col gap-2",
        items.length === 0 && "h-0 overflow-hidden",
        className
      )}
      data-count={items.length}
      style={mergedStyle}
      {...props}
    >
      {items.map((item) => (
        <Message
          closable={true}
          description={item.description}
          key={item.id}
          onClose={() => dismissMessage(item.id)}
          title={item.title}
          variant={item.variant}
        />
      ))}
    </Box>
  )
}
