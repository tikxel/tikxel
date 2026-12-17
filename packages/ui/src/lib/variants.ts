// Compose reusable visual recipes from size maps. No platform, form or event concerns.
import { cva } from "class-variance-authority"
import { CONTROL_MIN_HEIGHT_CLASSES, CONTROL_SQUARE } from "./size"

export const fieldBase = "box-border min-w-0 rounded-md border border-input bg-card text-foreground"
export const controlBase = [fieldBase, CONTROL_MIN_HEIGHT_CLASSES.md].join(" ")
export const focusRing = "border-ring"
export const disabledField = "bg-muted text-muted-foreground opacity-60"

export const controlButtonVariants = cva(
  "ui-button box-border inline-flex w-auto flex-row items-center justify-center gap-1.5 rounded-md font-medium tikxel-transition",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        secondary: "bg-secondary text-secondary-foreground",
        outline: "border border-input bg-card text-foreground",
        ghost: "bg-transparent text-foreground",
        destructive: "bg-destructive text-destructive-foreground",
        link: "bg-transparent text-primary"
      },
      size: {
        xs: "min-h-control-xs px-2 text-xs",
        ...CONTROL_MIN_HEIGHT_CLASSES,
        default: CONTROL_MIN_HEIGHT_CLASSES.md,
        "icon-xs": "size-control-xs p-0 text-xs",
        "icon-sm": CONTROL_SQUARE.sm + " p-0 text-sm",
        icon: CONTROL_SQUARE.md + " p-0 text-base",
        "icon-lg": CONTROL_SQUARE.lg + " p-0 text-md"
      }
    },
    compoundVariants: [
      { variant: "link", className: "min-h-0 px-0 py-0.5" }
    ],
    defaultVariants: { variant: "default", size: "md" }
  }
)
