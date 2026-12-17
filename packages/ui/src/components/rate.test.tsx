import * as React from "react"
import { act, create, type ReactTestInstance } from "react-test-renderer"
import { describe, expect, it, vi } from "vitest"

import { Rate } from "./rate"

function allByType(root: ReactTestInstance, type: string) {
  return root.findAll((candidate) => candidate.type === type)
}

describe("Rate", () => {
  it("supports uncontrolled value changes from a default value", () => {
    const onValueChange = vi.fn()
    const tree = create(<Rate defaultValue={2} onValueChange={onValueChange} />)

    expect(allByType(tree.root, "View")[0]?.props["data-value"]).toBe(2)

    act(() => allByType(tree.root, "View")[4]?.props.onClick())

    expect(onValueChange).toHaveBeenCalledWith(4)
    expect(allByType(tree.root, "View")[0]?.props["data-value"]).toBe(4)
  })

  it("supports readonly, allowHalf, and allowClear", () => {
    const onReadonly = vi.fn()
    const roTree = create(<Rate defaultValue={3} onValueChange={onReadonly} readonly />)
    expect(allByType(roTree.root, "View")[0]?.props["data-readonly"]).toBe("true")
    expect(allByType(roTree.root, "View")[1]?.props.onClick).toBeUndefined()
    expect(onReadonly).not.toHaveBeenCalled()

    const onHalf = vi.fn()
    const halfTree = create(<Rate allowClear allowHalf defaultValue={0} onValueChange={onHalf} />)
    const halfTarget = halfTree.root.findByProps({ "data-half-value": 2.5 })
    act(() => halfTarget.props.onClick())
    expect(onHalf).toHaveBeenCalledWith(2.5)
    act(() => halfTree.root.findByProps({ "data-half-value": 2.5 }).props.onClick())
    expect(onHalf).toHaveBeenLastCalledWith(0)
  })
})
