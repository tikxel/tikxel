import * as React from "react"
import { create } from "react-test-renderer"
import { describe, expect, it } from "vitest"

import fabSource from "./fab.tsx?raw"
import { Fab } from "./fab"
import { findByHostType } from "../test/component-test-utils"

describe("Fab", () => {
  it("exposes placement and disabled state with token classes", () => {
    const tree = create(React.createElement(Fab, { disabled: true, placement: "bottom-left" }))
    const element = findByHostType(tree.root, "View")

    expect(element.props["data-disabled"]).toBe("true")
    expect(element.props["aria-disabled"]).toBe("true")
    expect(element.props["data-placement"]).toBe("bottom-left")
    expect(element.props.className).toContain("fixed")
    expect(element.props.className).toContain("bg-primary")
    expect(element.props.className).toContain("text-primary-foreground")
    expect(element.props.style).toMatchObject({ bottom: "88px", left: "16px" })
  })

  it("keeps the default placement touch-friendly and mini-program safe", () => {
    const tree = create(React.createElement(Fab, {}))
    const element = findByHostType(tree.root, "View")

    expect(element.props["data-placement"]).toBe("bottom-right")
    expect(element.props.style).toMatchObject({ bottom: "88px", right: "16px" })
    expect(element.props.className).toContain("size-control-md")
    expect(element.props.className).toContain("rounded-full")
    expect(fabSource).not.toContain("hover:")
    expect(fabSource).not.toContain("translate-")
  })
})
