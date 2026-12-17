import { cn } from "../lib/cn"
import { createStrictContext } from "../lib/create-strict-context"
import { Box, Text, type BoxProps } from "../primitives"
import { Icon } from "./icon"

export type StepState = "wait" | "process" | "finish" | "error"

export function getStepState(index: number, current: number, status?: StepState): StepState {
  if (status) return status
  if (index < current) return "finish"
  if (index === current) return "process"
  return "wait"
}

type StepsContextValue = {
  current: number
}

const [StepsProvider, useStepsContext] = createStrictContext<StepsContextValue>("Steps")

export type StepsRootProps = BoxProps & {
  current?: number
}

function StepsRoot({ className, current = 0, ...props }: StepsRootProps) {
  return (
    <StepsProvider value={{ current }}>
      <Box className={cn("flex flex-col", className)} {...props} />
    </StepsProvider>
  )
}

export type StepsItemProps = BoxProps & {
  index: number
  title?: string
  description?: string
  status?: StepState
  last?: boolean
}

function StepsItem({
  className,
  index,
  title,
  description,
  status,
  last,
  children,
  ...props
}: StepsItemProps) {
  const context = useStepsContext()
  const state = getStepState(index, context.current, status)

  return (
    <Box
      className={cn("flex min-h-control-md flex-row gap-2.5 text-foreground", className)}
      data-last={last ? "" : undefined}
      data-state={state}
      {...props}
    >
      <Box className="flex min-h-control-md w-5 flex-col items-center" data-slot="steps-rail">
        <Box
          className={cn(
            "tikxel-transition flex flex-row h-5 w-5 items-center justify-center rounded-full border border-border text-sm",
            state === "process" && "tikxel-step-active border-primary bg-primary text-primary-foreground",
            state === "finish" && "border-primary bg-primary text-primary-foreground",
            state === "error" && "border-destructive bg-destructive text-destructive-foreground",
            state === "wait" && "bg-background text-muted-foreground"
          )}
          data-slot="steps-dot"
        >
          {state === "finish" ? <Icon name="check" size="xs" tone="primary-foreground" /> : index + 1}
        </Box>
        <Box
          className={cn(
            "tikxel-transition w-px flex-1",
            state === "finish" ? "bg-primary" : "bg-border",
            last ? "hidden" : "block"
          )}
          data-slot="steps-line"
        />
      </Box>
      <Box className="flex flex-1 flex-col gap-0.5">
        {title ? <Text className="text-sm font-medium text-foreground">{title}</Text> : null}
        {description ? (
          <Text className="text-sm text-muted-foreground">{description}</Text>
        ) : null}
        {children}
      </Box>
    </Box>
  )
}

export const Steps = {
  Root: StepsRoot,
  Item: StepsItem
}
