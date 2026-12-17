import * as React from "react"
import { act, create } from "react-test-renderer"
import { describe, expect, it, vi } from "vitest"

import source from "./select.tsx?raw"
import { Select, SelectTrigger, getSelectLabel, type SelectOption } from "./select"
import { expectMiniProgramSafeSource, findByHostType, getClassName } from "../test/component-test-utils"

describe("Select", () => {
  const options: SelectOption[] = [
    { label: "Alpha", value: "a" },
    { label: "Beta", value: "b" },
    { label: "Gamma", value: "g" }
  ]

  it("maps value API to custom bottom sheet and confirms selection", () => {
    const onValueChange = vi.fn()
    let tree!: ReturnType<typeof create>
    act(() => {
      tree = create(<Select defaultOpen onValueChange={onValueChange} options={options} value="b" />)
    })
    const element = findByHostType(tree.root, "View")

    expect(getSelectLabel(options, "b")).toBe("Beta")
    expect(getSelectLabel(options, undefined, "Choose one")).toBe("Choose one")
    expect(element.props["data-state"]).toBe("selected")

    const gammaOption = tree.root.findAll(
      (node) => node.type === ("View" as React.ElementType) && node.props["data-state"] === "default"
    )[1]!
    act(() => {
      gammaOption.props.onClick?.({})
    })

    const confirm = tree.root.find((node) => node.props["data-role"] === "select-confirm")
    act(() => {
      confirm.props.onClick?.({})
    })
    expect(onValueChange).toHaveBeenCalledWith("g")
  })

  it("reflects placeholder, disabled, invalid, and tokenized trigger state", () => {
    const tree = create(<Select disabled invalid options={options} placeholder="Pick an option" />)
    const element = findByHostType(tree.root, "View")

    expect(element.props["data-state"]).toBe("placeholder")
    expect(element.props["data-disabled"]).toBe("true")
    expect(element.props["data-invalid"]).toBe("true")
    expect(element.props["aria-disabled"]).toBe("true")
    expect(String(element.props.className)).toContain("opacity-70")
    expect(getClassName(SelectTrigger({ disabled: true, invalid: true }))).toContain("bg-muted")
    expect(SelectTrigger({ disabled: true }).props["data-disabled"]).toBe("true")
    expect(getClassName(SelectTrigger({}))).toContain("border-input")
    expect(source).toContain("../primitives/layer")
    expectMiniProgramSafeSource(source)
  })
})
