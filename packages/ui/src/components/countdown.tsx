import * as React from "react"

import { cn } from "../lib/cn"
import { Text, type TextProps } from "../primitives"

export type CountdownProps = Omit<TextProps, "children"> & {
  autoStart?: boolean
  children?: React.ReactNode | ((remaining: number) => React.ReactNode)
  interval?: number
  onFinish?: () => void
  onTick?: (remaining: number) => void
  seconds?: number
}

function padTimePart(value: number) {
  return String(value).padStart(2, "0")
}

export function formatCountdown(seconds: number) {
  const total = Math.max(0, Math.floor(seconds))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const remainingSeconds = total % 60
  return `${padTimePart(hours)}:${padTimePart(minutes)}:${padTimePart(remainingSeconds)}`
}

export function Countdown({
  autoStart = true,
  className,
  children,
  interval = 1000,
  onFinish,
  onTick,
  seconds = 0,
  ...props
}: CountdownProps) {
  const [remaining, setRemaining] = React.useState(() => Math.max(0, Math.floor(seconds)))
  const onTickRef = React.useRef(onTick)
  const onFinishRef = React.useRef(onFinish)
  onTickRef.current = onTick
  onFinishRef.current = onFinish

  React.useEffect(() => {
    setRemaining(Math.max(0, Math.floor(seconds)))
  }, [seconds])

  React.useEffect(() => {
    if (!autoStart || remaining <= 0) return
    const timer = setInterval(() => {
      setRemaining((prev) => {
        const next = Math.max(0, prev - 1)
        onTickRef.current?.(next)
        if (next === 0) {
          onFinishRef.current?.()
        }
        return next
      })
    }, interval)
    return () => clearInterval(timer)
  }, [autoStart, interval, remaining > 0])

  return (
    <Text
      className={cn("text-xs font-medium tabular-nums text-foreground", className)}
      data-seconds={remaining}
      {...props}
    >
      {typeof children === "function" ? children(remaining) : (children ?? formatCountdown(remaining))}
    </Text>
  )
}
