// Render the full feedback tree to check inherited density, color and status icon.
import { createElement as h } from "react"
import { create } from "react-test-renderer"
import { describe, expect, it } from "vitest"
import { findAllByHostType } from "../test/component-test-utils"
import { Alert } from "./alert"

describe("Alert", () => {
  it("uses the parent tone and size for both slots", () => {
    const tree = create(h(Alert.Root, { variant: "destructive", size: "lg" },
      h(Alert.Title, {}, "Title"), h(Alert.Description, {}, "Help")))
    const views = findAllByHostType(tree.root, "View")
    expect(views[0]?.props.className).toContain("tikxel-surface-destructive")
    expect(views[0]?.props.className).toContain("border-destructive")
    expect(views[2]?.props.className).toContain("text-md")
    expect(views[3]?.props.className).toContain("text-base")
    expect(findAllByHostType(tree.root, "Image")[0]?.props["data-icon"]).toBe("x-circle")
  })
})
