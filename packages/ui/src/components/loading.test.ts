import { describe, expect, it } from "vitest"

import { Loading } from "./loading"

describe("Loading", () => {
  it("uses a circular loader-circle icon with spin animation", () => {
    const element = Loading({})
    const indicator = element.props.children[0]

    expect(element.props["data-loading"]).toBe("")
    expect(indicator.props.name).toBe("loader-circle")
    expect(indicator.props.tone).toBe("primary")
    expect(indicator.props.className).toContain("tikxel-spin")
    expect(indicator.props.className).toContain("animate-spin")
  })
})
