import { cn } from "../lib/cn"
import { Box, Text, type BoxProps } from "../primitives"
import { Image as TaroImage } from "../primitives/taro"

export type ChartTone = "primary" | "muted" | "destructive"
export type ChartType = "bar" | "line" | "area" | "progress"

export type ChartDatum = {
  label: string
  value: number
}

export function getChartToneClass(tone: ChartTone = "primary") {
  const classes: Record<ChartTone, string> = {
    primary: "bg-primary",
    muted: "bg-muted-foreground",
    destructive: "bg-destructive"
  }
  return classes[tone]
}

const chartStrokeColors: Record<ChartTone, string> = {
  primary: "#2563eb",
  muted: "#64748b",
  destructive: "#dc2626"
}

export function buildLineChartSvgUri(
  data: ChartDatum[],
  tone: ChartTone = "primary",
  filledArea = false
): string {
  const width = 320
  const height = 120
  const padX = 18
  const padY = 14
  const usableW = width - padX * 2
  const usableH = height - padY * 2
  const maxVal = Math.max(...data.map((d) => d.value), 1)
  const minVal = Math.min(...data.map((d) => d.value), 0)
  const span = Math.max(maxVal - minVal, 1)
  const stroke = chartStrokeColors[tone]

  const coords = data.map((item, idx) => {
    const x = data.length <= 1 ? width / 2 : padX + (idx / (data.length - 1)) * usableW
    const y = padY + usableH - ((item.value - minVal) / span) * usableH
    return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 }
  })

  const linePoints = coords.map((p) => `${p.x},${p.y}`).join(" ")
  const areaPoints =
    coords.length > 0
      ? `${coords[0]!.x},${height - padY} ${linePoints} ${coords[coords.length - 1]!.x},${height - padY}`
      : ""

  const gridLines = [0.25, 0.5, 0.75]
    .map((ratio) => {
      const y = Math.round((padY + usableH * ratio) * 10) / 10
      return `<line x1="${padX}" y1="${y}" x2="${width - padX}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="3 3" stroke-width="1"/>`
    })
    .join("")

  const dots = coords
    .map((p) => `<circle cx="${p.x}" cy="${p.y}" r="3.5" fill="#ffffff" stroke="${stroke}" stroke-width="2"/>`)
    .join("")

  const areaMarkup = filledArea && areaPoints
    ? `<polygon points="${areaPoints}" fill="${stroke}" fill-opacity="0.16"/>`
    : ""

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${gridLines}${areaMarkup}<polyline fill="none" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${linePoints}"/>${dots}</svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

export type ChartProps = BoxProps & {
  data?: ChartDatum[]
  showValues?: boolean
  tone?: ChartTone
  type?: ChartType
}

export function Chart({
  className,
  data = [],
  showValues = true,
  tone = "primary",
  type = "bar",
  ...props
}: ChartProps) {
  const maxValue = Math.max(...data.map((item) => item.value), 1)
  const renderer =
    type === "line"
      ? "line-svg"
      : type === "area"
        ? "area-svg"
        : type === "progress"
          ? "progress"
          : "bar"

  return (
    <Box
      className={cn("rounded-xl border border-border bg-card p-4 text-card-foreground", className)}
      data-renderer={renderer}
      data-type={type}
      {...props}
    >
      {type === "progress" ? (
        <Box className="flex flex-col gap-3">
          {data.map((item) => {
            const pct = Math.max(4, Math.min(100, Math.round((item.value / maxValue) * 100)))
            return (
              <Box className="flex flex-col gap-1" key={item.label}>
                <Box className="flex flex-row items-center justify-between text-xs">
                  <Text className="font-medium text-foreground">{item.label}</Text>
                  {showValues ? (
                    <Text className="text-muted-foreground">{item.value}</Text>
                  ) : null}
                </Box>
                <Box className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                  <Box
                    className={cn("h-full rounded-full", getChartToneClass(tone))}
                    data-value={item.value}
                    style={{ width: `${pct}%` }}
                  />
                </Box>
              </Box>
            )
          })}
        </Box>
      ) : type === "line" || type === "area" ? (
        <Box className="flex flex-col gap-2">
          <TaroImage
            className="h-32 w-full"
            data-role="chart-svg"
            mode="aspectFit"
            src={buildLineChartSvgUri(data, tone, type === "area")}
          />
          <Box className="flex flex-row items-center justify-between px-2">
            {data.map((item) => (
              <Box className="flex flex-col items-center gap-0.5" key={item.label}>
                {showValues ? (
                  <Text className="text-xs font-medium text-foreground">{item.value}</Text>
                ) : null}
                <Text className="text-xs text-muted-foreground">{item.label}</Text>
              </Box>
            ))}
          </Box>
        </Box>
      ) : (
        <Box className="flex h-36 flex-row items-end gap-2">
          {data.map((item) => {
            const barPct = Math.max(8, Math.round((item.value / maxValue) * 100))
            return (
              <Box className="flex h-full flex-1 flex-col items-center justify-end gap-1.5" key={item.label}>
                {showValues ? (
                  <Text className="text-xs font-medium text-muted-foreground">{item.value}</Text>
                ) : null}
                <Box className="flex flex-row h-24 w-full items-end justify-center">
                  <Box
                    className={cn("w-full max-w-8 rounded-t-md", getChartToneClass(tone))}
                    data-value={item.value}
                    style={{ height: `${barPct}%` }}
                  />
                </Box>
                <Text className="text-xs text-muted-foreground">{item.label}</Text>
              </Box>
            )
          })}
        </Box>
      )}
    </Box>
  )
}
