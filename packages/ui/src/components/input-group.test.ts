// Verify rendered slots consume the group size without introducing a second field border.
import { createElement as h } from "react"
import { create } from "react-test-renderer"
import { describe, expect, it } from "vitest"
import { findByHostType } from "../test/component-test-utils"
import { InputGroup } from "./input-group"

describe("InputGroup", () => {
  it("applies size to nested controls and preserves the single shared frame", () => {
    const tree = create(h(InputGroup.Root, { size: "lg" },
      h(InputGroup.Addon, {}, "+86"), h(InputGroup.Control, {}, h(InputGroup.Input, {}))))
    const input = findByHostType(tree.root, "Input")
    expect(findByHostType(tree.root, "View").props.className).toContain("border-input")
    expect(findByHostType(tree.root, "Text").props.className).toContain("text-muted-foreground")
    expect(InputGroup.Control({}).props.className).toContain("flex-1")
    expect(input.props.className).toContain("text-md")
    expect(input.props.className).toContain("border-0")
    expect(input.props.className).toContain("bg-transparent")
  })
})
