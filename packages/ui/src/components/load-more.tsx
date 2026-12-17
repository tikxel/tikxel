import { cn } from "../lib/cn"
import { Box, Text, type BoxProps } from "../primitives"
import { Icon } from "./icon"
import { Spinner } from "./spinner"

export type LoadMoreStatus = "idle" | "loading" | "done" | "error"

const loadMoreText: Record<LoadMoreStatus, string> = {
  idle: "Load more",
  loading: "Loading",
  done: "No more",
  error: "Try again"
}

export function getLoadMoreText(status: LoadMoreStatus) {
  return loadMoreText[status]
}

export type LoadMoreProps = BoxProps & {
  status?: LoadMoreStatus
}

export function LoadMore({ className, status = "idle", children, ...props }: LoadMoreProps) {
  return (
    <Box
      className={cn("flex min-h-7 flex-row items-center justify-center gap-2 text-muted-foreground", className)}
      data-state={status}
      {...props}
    >
      {status === "loading" ? <Spinner className="size-4" /> : null}
      {status === "idle" ? <Icon name="chevron-down" size="xs" tone="muted" /> : null}
      {status === "done" ? <Icon name="check-circle" size="xs" tone="muted" /> : null}
      {status === "error" ? <Icon name="refresh-cw" size="xs" tone="destructive" /> : null}
      <Text className={cn("text-sm", status === "error" ? "text-destructive" : "text-muted-foreground")}>
        {children ?? getLoadMoreText(status)}
      </Text>
    </Box>
  )
}
