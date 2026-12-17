import { describe, expect, it } from "vitest"

import { cn } from "./cn"

describe("cn", () => {
  it("preserves rpx arbitrary font sizes alongside text color utilities", () => {
    const merged = cn("text-[22rpx]", "bg-primary text-primary-foreground")
    expect(merged).toContain("text-[22rpx]")
    expect(merged).toContain("text-primary-foreground")
  })

  it("merges rpx font sizes against standard Tailwind font-size utilities", () => {
    expect(cn("text-sm", "text-[22rpx]")).toBe("text-[22rpx]")
    expect(cn("text-[22rpx]", "text-xs")).toBe("text-xs")
  })
})

describe("mobile class overrides", () => {
  it("recognizes custom font sizes independently of colors and densities", () => {
    expect(cn("text-sm text-muted-foreground", "text-md")).toBe("text-muted-foreground text-md")
    expect(cn("text-2xs text-primary", "text-foreground")).toBe("text-2xs text-foreground")
    expect(cn("h-control-md", "h-full")).toBe("h-full")
    expect(cn("min-h-control-md", "min-h-0")).toBe("min-h-0")
    expect(cn("w-full", "size-control-lg")).toBe("size-control-lg")
  })
})
