import { cn } from "../lib/cn"
import { composeEventHandlers } from "../lib/compose-event-handlers"
import { normalizeSize, type NormalizedSize, type TikxelSize } from "../lib/size"
import { useControllableState } from "../lib/use-controllable-state"
import { Pressable, Box, type PressableProps } from "../primitives"

const switchTrackClasses: Record<NormalizedSize, string> = {
  sm: "h-4.5 w-8",
  md: "h-5.5 w-10",
  lg: "h-6.5 w-11.5"
}

const switchThumbClasses: Record<NormalizedSize, string> = {
  sm: "size-3.5",
  md: "size-4.5",
  lg: "size-5.5"
}

const switchOffsetClasses: Record<NormalizedSize, string> = {
  sm: "ml-3.5",
  md: "ml-4.5",
  lg: "ml-5"
}

export type SwitchProps = PressableProps & {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  size?: TikxelSize
}

export function Switch({
  className,
  checked,
  defaultChecked = false,
  onCheckedChange,
  onClick,
  size = "default",
  ...props
}: SwitchProps) {
  const [currentChecked, setChecked] = useControllableState({
    value: checked,
    defaultValue: defaultChecked,
    onChange: onCheckedChange
  })
  const normalizedSize = normalizeSize(size)

  return (
    <Pressable
      className={cn(
        "flex flex-row items-center rounded-full p-0.5",
        switchTrackClasses[normalizedSize],
        currentChecked ? "bg-primary" : "bg-muted",
        className
      )}
      data-size={normalizedSize}
      data-state={currentChecked ? "checked" : "unchecked"}
      onClick={composeEventHandlers(onClick, () => setChecked(!currentChecked))}
      {...props}
    >
      <Box
        className={cn(
          "tikxel-transition rounded-full bg-card",
          switchThumbClasses[normalizedSize],
          currentChecked && switchOffsetClasses[normalizedSize]
        )}
      />
    </Pressable>
  )
}
