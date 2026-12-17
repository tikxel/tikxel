// Merge mobile utility overrides using Tailwind groups. Host colors and layout stay independent.
import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

const isRpxLength = (value: string) => /^\[[\d.]+rpx\]$/.test(value)

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      spacing: ["column-2", "column-3", "column-4", "control-xs", "control-sm", "control-md", "control-lg", "tag-sm", "tag-md", "tag-lg", "tab-bar", "textarea", "picker", "safe-top", "safe-bottom", "safe-panel", "toast-top"]
    },
    classGroups: {
      "font-size": [{ text: ["2xs", "md", isRpxLength] }]
    }
  }
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
