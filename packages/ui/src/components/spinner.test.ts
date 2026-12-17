import { describe, expect, it } from "vitest"

import { Spinner } from "./spinner"

describe("Spinner", () => {
  it("uses circular loader-circle icon and loading state attributes", () => {
    const element = Spinner({})

    expect(element.props["data-loading"]).toBe("")
    const icon = element.props.children as {
      props?: { name?: string; tone?: string; className?: string }
    }
    expect(icon?.props?.name).toBe("loader-circle")
    expect(icon?.props?.tone).toBe("primary")
    expect(String(icon?.props?.className)).toContain("tikxel-spin")
    expect(String(icon?.props?.className)).toContain("animate-spin")
  })
})
