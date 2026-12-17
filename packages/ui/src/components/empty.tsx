import { cn } from "../lib/cn"
import { Box, Text, type BoxProps } from "../primitives"

export type EmptyProps = BoxProps & {
  title?: string
  description?: string
}

export function Empty({ className, title = "暂无内容", description, children, ...props }: EmptyProps) {
  return (
    <Box className={cn("flex flex-col items-center justify-center gap-1.5 p-6", className)} {...props}>
      <Text className="text-center text-md font-semibold text-foreground">{title}</Text>
      {description ? <Text className="text-center text-sm text-muted-foreground">{description}</Text> : null}
      {children ? <Box className="mt-2 flex flex-row items-center justify-center gap-2">{children}</Box> : null}
    </Box>
  )
}
