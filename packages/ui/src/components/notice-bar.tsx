import { cn } from "../lib/cn"
import { COMPONENT_ICON_SIZE, CONTROL_MIN_HEIGHT_CLASSES, normalizeSize, TEXT_SIZE_CLASSES, type TikxelSize } from "../lib/size"
import { Box, Pressable, Text, type BoxProps } from "../primitives"
import { Icon, type BuiltinIconName } from "./icon"

export type NoticeBarVariant = "info" | "success" | "warning" | "destructive"

const noticeBarClasses: Record<NoticeBarVariant, string> = {
  info: "tikxel-surface-info",
  success: "tikxel-surface-success",
  warning: "tikxel-surface-warning",
  destructive: "tikxel-surface-destructive"
}

const noticeBarIcons: Record<NoticeBarVariant, BuiltinIconName> = {
  info: "info",
  success: "check-circle",
  warning: "alert-triangle",
  destructive: "x-circle"
}

export type NoticeBarProps = BoxProps & {
  closable?: boolean
  onClose?: () => void
  showIcon?: boolean
  size?: TikxelSize
  text?: string
  variant?: NoticeBarVariant
}

export function NoticeBar({
  children,
  className,
  closable = false,
  onClose,
  showIcon = true,
  size = "default",
  text,
  variant = "info",
  ...props
}: NoticeBarProps) {
  const normalizedSize = normalizeSize(size)
  const content = children ?? text

  return (
    <Box
      className={cn(
        "flex flex-row items-center gap-2 rounded-lg border",
        CONTROL_MIN_HEIGHT_CLASSES[normalizedSize],
        noticeBarClasses[variant],
        className
      )}
      data-size={normalizedSize}
      data-state={variant}
      {...props}
    >
      {showIcon ? (
        <Icon
          className="shrink-0"
          tone={variant}
          name={noticeBarIcons[variant]}
          size={COMPONENT_ICON_SIZE[normalizedSize]}
        />
      ) : null}
      <Box className={cn("min-w-0 flex-1 font-medium", TEXT_SIZE_CLASSES[normalizedSize])}>
        {typeof content === "string" || typeof content === "number" ? <Text>{content}</Text> : content}
      </Box>
      {closable ? (
        <Pressable className="flex flex-row size-control-sm shrink-0 items-center justify-center" data-role="notice-bar-close" onClick={onClose}>
          <Icon tone={variant} name="x" size="xs" />
        </Pressable>
      ) : null}
    </Box>
  )
}
