// Map content hierarchy to shared type roles. The application supplies copy and semantic context.
import { cn } from "../lib/cn"
import { Text, type TextProps } from "../primitives"

/** Preserve per-slot class overrides without losing the text size when overriding a color. */
function role(classes: string) {
  return function TypographyText({ className, ...props }: TextProps) {
    return <Text className={cn(classes, className)} {...props} />
  }
}

export const Typography = {
  H1: role("text-xl font-semibold text-foreground"),
  H2: role("text-lg font-semibold text-foreground"),
  H3: role("text-md font-semibold text-foreground"),
  P: role("text-base text-foreground"),
  Muted: role("text-sm text-muted-foreground"),
  Caption: role("text-xs text-muted-foreground")
}
