// Delegate scrolling to the native host. The owner supplies the viewport and refresh lifecycle.
import type * as React from "react"
import { ScrollView } from "../primitives/taro"
import { cn } from "../lib/cn"

export type ScrollAreaProps = React.ComponentProps<typeof ScrollView>

/** Default to one axis and keep the scrollable dimension free of overflow clipping. */
export function ScrollArea({ className, scrollY, scrollX, showScrollbar = false, ...props }: ScrollAreaProps) {
  return (
    <ScrollView
      className={cn("tikxel-scroll min-h-0 min-w-0 text-foreground", className)}
      data-scrollbar={showScrollbar ? "visible" : "hidden"}
      scrollX={scrollX}
      scrollY={scrollY ?? !scrollX}
      showScrollbar={showScrollbar}
      type="list"
      {...props}
    />
  )
}
