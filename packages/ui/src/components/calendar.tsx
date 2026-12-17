import * as React from "react"

import { cn } from "../lib/cn"
import { useControllableState } from "../lib/use-controllable-state"
import { Box, Pressable, Text, type BoxProps, type PressableProps } from "../primitives"
import { Icon } from "./icon"

export type CalendarDay = {
  date: string
  day: number
  inMonth: boolean
}

export type CalendarRange = {
  end?: string
  start?: string
}

const zhWeekdays = ["日", "一", "二", "三", "四", "五", "六"]
const enWeekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

function pad(value: number) {
  return String(value).padStart(2, "0")
}

export function shiftCalendarMonth(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number)
  const year = Number.isFinite(y) ? y! : 2026
  const monthIndex = Number.isFinite(m) ? m! - 1 : 4
  const d = new Date(year, monthIndex + delta, 1)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
}

export function getCalendarMonthDays(month: string): CalendarDay[] {
  const parts = month.split("-").map(Number)
  const year = Number.isFinite(parts[0]) ? parts[0]! : 2026
  const monthNumber = Number.isFinite(parts[1]) ? parts[1]! : 5
  const firstDay = new Date(year, monthNumber - 1, 1)
  const startOffset = firstDay.getDay()
  const start = new Date(year, monthNumber - 1, 1 - startOffset)

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start)
    date.setDate(start.getDate() + index)
    const currentMonth = date.getMonth() + 1

    return {
      date: `${date.getFullYear()}-${pad(currentMonth)}-${pad(date.getDate())}`,
      day: date.getDate(),
      inMonth: currentMonth === monthNumber
    }
  })
}

export function getCalendarDayState(
  day: CalendarDay,
  value?: string,
  range?: CalendarRange
) {
  if (range?.start && range?.end) {
    if (day.date === range.start || day.date === range.end) return "selected"
    if (day.date > range.start && day.date < range.end) return "in-range"
  } else if (range?.start && day.date === range.start) {
    return "selected"
  }
  if (day.date === value) return "selected"
  if (!day.inMonth) return "muted"
  return "default"
}

export type CalendarProps = BoxProps & {
  defaultMonth?: string
  defaultRangeValue?: CalendarRange
  defaultValue?: string
  disabledDate?: (date: string) => boolean
  locale?: "zh" | "en"
  maxDate?: string
  minDate?: string
  mode?: "single" | "range"
  month?: string
  onMonthChange?: (month: string) => void
  onRangeChange?: (range: CalendarRange) => void
  onValueChange?: (value: string) => void
  rangeValue?: CalendarRange
  showHeader?: boolean
  today?: string
  value?: string
  weekdays?: string[]
}

export function Calendar({
  className,
  defaultMonth = "2026-05",
  defaultRangeValue = {},
  defaultValue = "",
  disabledDate,
  locale = "zh",
  maxDate,
  minDate,
  mode = "single",
  month,
  onMonthChange,
  onRangeChange,
  onValueChange,
  rangeValue,
  showHeader = true,
  today,
  value,
  weekdays,
  ...props
}: CalendarProps) {
  const [currentMonth, setCurrentMonth] = useControllableState({
    value: month,
    defaultValue: defaultMonth,
    onChange: onMonthChange
  })
  const [currentValue, setCurrentValue] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange
  })
  const [currentRange, setCurrentRange] = useControllableState<CalendarRange>({
    value: rangeValue,
    defaultValue: defaultRangeValue,
    onChange: onRangeChange
  })

  const days = React.useMemo(() => getCalendarMonthDays(currentMonth), [currentMonth])
  const labels = weekdays ?? (locale === "zh" ? zhWeekdays : enWeekdays)
  const [yearLabel, monthLabel] = currentMonth.split("-")

  const isDateDisabled = (date: string) => {
    if (minDate && date < minDate) return true
    if (maxDate && date > maxDate) return true
    return disabledDate ? disabledDate(date) : false
  }

  const handleSelectDate = (date: string) => {
    if (isDateDisabled(date)) return
    if (mode === "single") {
      setCurrentValue(date)
      return
    }
    if (!currentRange.start || (currentRange.start && currentRange.end)) {
      setCurrentRange({ start: date, end: undefined })
    } else if (date < currentRange.start) {
      setCurrentRange({ start: date, end: currentRange.start })
    } else {
      setCurrentRange({ start: currentRange.start, end: date })
    }
  }

  return (
    <Box
      className={cn("rounded-xl border border-border bg-card p-2.5 text-card-foreground", className)}
      data-locale={locale}
      data-mode={mode}
      data-month={currentMonth}
      data-slot="calendar"
      data-state={currentValue || currentRange.start ? "selected" : "default"}
      {...props}
    >
      {showHeader ? (
        <Box className="mb-2 flex flex-row items-center justify-between px-1">
          <Pressable
            className="flex flex-row h-7 w-7 items-center justify-center rounded-md bg-secondary"
            data-role="calendar-prev-month"
            onClick={() => setCurrentMonth(shiftCalendarMonth(currentMonth, -1))}
          >
            <Icon name="chevron-left" size="xs" />
          </Pressable>
          <Text className="text-xs font-semibold text-foreground" data-role="calendar-title">
            {locale === "zh" ? `${yearLabel}年${Number(monthLabel)}月` : currentMonth}
          </Text>
          <Pressable
            className="flex flex-row h-7 w-7 items-center justify-center rounded-md bg-secondary"
            data-role="calendar-next-month"
            onClick={() => setCurrentMonth(shiftCalendarMonth(currentMonth, 1))}
          >
            <Icon name="chevron-right" size="xs" />
          </Pressable>
        </Box>
      ) : null}

      <Box className="flex flex-row flex-wrap">
        {labels.map((label) => (
          <Text key={label} className="block w-[14.2857%] py-1 text-center text-xs font-medium text-muted-foreground">
            {label}
          </Text>
        ))}
        {days.map((day) => {
          const disabled = isDateDisabled(day.date)
          const state = getCalendarDayState(
            day,
            mode === "single" ? currentValue : undefined,
            mode === "range" ? currentRange : undefined
          )
          const isToday = today === day.date

          return (
            <Pressable
              key={day.date}
              className={cn(
                "box-border flex flex-row min-h-control-sm w-[14.2857%] items-center justify-center rounded-lg text-xs text-foreground",
                state === "selected" && "bg-primary font-semibold text-primary-foreground",
                state === "in-range" && "bg-secondary text-secondary-foreground",
                state === "muted" && "text-muted-foreground opacity-55",
                isToday && state !== "selected" && "border border-primary font-semibold text-primary",
                disabled && "opacity-35"
              )}
              data-date={day.date}
              data-disabled={disabled ? "true" : undefined}
              data-state={state}
              disabled={disabled}
              onClick={() => handleSelectDate(day.date)}
            >
              <Text>{day.day}</Text>
            </Pressable>
          )
        })}
      </Box>
    </Box>
  )
}

export type CalendarDayButtonProps = PressableProps
