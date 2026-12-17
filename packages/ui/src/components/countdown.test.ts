import * as React from "react"
import { act, create } from "react-test-renderer"
import { describe, expect, it, vi } from "vitest"

import { Countdown, formatCountdown } from "./countdown"

describe("Countdown", () => {
  it("formats non-negative time and ticks down live", () => {
    vi.useFakeTimers()
    try {
      expect(formatCountdown(3661)).toBe("01:01:01")
      expect(formatCountdown(-1)).toBe("00:00:00")

      let tree!: ReturnType<typeof create>
      act(() => {
        tree = create(React.createElement(Countdown, { seconds: 90 }))
      })
      const text = tree.root.findByType("Text" as React.ElementType)

      expect(text.props["data-seconds"]).toBe(90)
      expect(text.props.children).toBe("00:01:30")
      expect(text.props.className).toContain("tabular-nums")
      expect(text.props.className).toContain("text-foreground")

      act(() => {
        vi.advanceTimersByTime(2000)
      })
      const updated = tree.root.findByType("Text" as React.ElementType)
      expect(updated.props["data-seconds"]).toBe(88)
      expect(updated.props.children).toBe("00:01:28")
    } finally {
      vi.useRealTimers()
    }
  })
})
