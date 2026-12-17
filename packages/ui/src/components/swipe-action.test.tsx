import * as React from "react"
import { act, create } from "react-test-renderer"
import { describe, expect, it, vi } from "vitest"

import source from "./swipe-action.tsx?raw"
import { SwipeAction, clampSwipeOffset } from "./swipe-action"
import { expectMiniProgramSafeSource, findAllByHostType, findByHostType } from "../test/component-test-utils"

describe("SwipeAction", () => {
  it("opens and closes via real touch swipe gestures", () => {
    expect(clampSwipeOffset(-60, 0, 100)).toBe(-60)
    expect(clampSwipeOffset(-200, 0, 100)).toBe(-125)

    const tree = create(
      <SwipeAction options={[{ label: "删除", value: "delete", destructive: true }]}>Row</SwipeAction>
    )
    const root = findAllByHostType(tree.root, "View")[0]
    const content = tree.root.findByProps({ "data-role": "swipe-content" })

    expect(root?.props["data-state"]).toBe("closed")
    expect(String(root?.props.className)).toContain("border-border")

    act(() => {
      content.props.onTouchStart({ touches: [{ clientX: 200, clientY: 20 }] })
    })
    act(() => {
      content.props.onTouchMove({ touches: [{ clientX: 120, clientY: 22 }] })
    })
    act(() => {
      content.props.onTouchEnd({})
    })

    expect(findAllByHostType(tree.root, "View")[0]?.props["data-state"]).toBe("open")

    act(() => {
      tree.root.findByProps({ "data-role": "swipe-content" }).props.onClick()
    })
    expect(findAllByHostType(tree.root, "View")[0]?.props["data-state"]).toBe("closed")
  })

  it("renders action buttons and emits selected option", () => {
    const onAction = vi.fn()
    const tree = create(
      <SwipeAction
        open
        onAction={onAction}
        options={[{ label: "Delete", value: "delete", destructive: true }]}
      >
        Row
      </SwipeAction>
    )
    const button = findByHostType(tree.root, "Button")

    act(() => button.props.onClick())
    expect(onAction).toHaveBeenCalledWith("delete")
    expect(source).toContain('data-state={currentOpen ? "open" : "closed"}')
    expectMiniProgramSafeSource(source)
  })
})
