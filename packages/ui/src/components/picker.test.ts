import * as React from "react"
import { act, create } from "react-test-renderer"
import { describe, expect, it, vi } from "vitest"

import source from "./picker.tsx?raw"
import { Picker, PickerTrigger, getPickerLabel } from "./picker"
import { expectMiniProgramSafeSource, findByHostType, getClassName } from "../test/component-test-utils"

describe("Picker", () => {
  it("renders custom bottom sheet and updates value on confirm", () => {
    const options = [
      { label: "Alpha", value: "a" },
      { label: "Beta", value: "b" }
    ]
    const onValueChange = vi.fn()
    let tree!: ReturnType<typeof create>
    act(() => {
      tree = create(React.createElement(Picker, { defaultOpen: true, onValueChange, options, value: "b" }))
    })
    const root = findByHostType(tree.root, "View")

    expect(getPickerLabel(options, "b")).toBe("Beta")
    expect(getPickerLabel(options, undefined, "Choose")).toBe("Choose")
    expect(root.props["data-state"]).toBe("selected")

    const alphaOption = tree.root.findAll((node) => node.props["data-state"] === "default")[0]!
    act(() => {
      alphaOption.props.onClick?.({})
    })

    const confirm = tree.root.find((node) => node.props["data-role"] === "picker-confirm")
    act(() => {
      confirm.props.onClick?.({})
    })
    expect(onValueChange).toHaveBeenCalledWith("a")
  })

  it("uses tokenized trigger and Layer bottom sheet safely", () => {
    expect(getClassName(PickerTrigger({}))).toContain("border-input")
    expect(getClassName(PickerTrigger({}))).toContain("bg-card")
    expect(source).toContain("../primitives/layer")
    expectMiniProgramSafeSource(source)
  })
})
