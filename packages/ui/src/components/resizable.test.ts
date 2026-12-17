import * as React from "react"
import { act, create, type ReactTestInstance } from "react-test-renderer"
import { describe, expect, it, vi } from "vitest"

import source from "./resizable.tsx?raw"
import { Resizable, clampResizableSizes, getResizableOrientation } from "."
import { expectMiniProgramSafeSource, findAllByHostType } from "../test/component-test-utils"

function collectClassNames(root: ReactTestInstance): string[] {
  return root
    .findAll(() => true)
    .map((node) => String(node.props.className ?? ""))
    .filter(Boolean)
}

describe("Resizable", () => {
  it("maps orientation and exposes panel parts", () => {
    expect(getResizableOrientation("vertical")).toBe("vertical")
    expect(getResizableOrientation(undefined)).toBe("horizontal")
    expect(Resizable.PanelGroup).toBeTypeOf("function")
    expect(Resizable.Panel).toBeTypeOf("function")
    expect(Resizable.Handle).toBeTypeOf("function")
    expect(source).not.toContain("ResizeObserver")
    expectMiniProgramSafeSource(source)
  })

  it("renders static panel sizing with tokenized handle", () => {
    const tree = create(
      React.createElement(
        Resizable.PanelGroup,
        null,
        React.createElement(Resizable.Panel, { defaultSize: 35 }, "Left"),
        React.createElement(Resizable.Handle),
        React.createElement(Resizable.Panel, { defaultSize: 65 }, "Right")
      )
    )
    const panels = findAllByHostType(tree.root, "View").filter((node) => node.props["data-size"])
    const classNames = collectClassNames(tree.root)

    expect(panels[0]?.props["data-size"]).toBe(35)
    expect(classNames).toEqual(
      expect.arrayContaining([
        expect.stringContaining("border-border"),
        expect.stringContaining("bg-secondary")
      ])
    )
  })

  it("clamps minSize/maxSize constraints and updates panel sizes on touch drag", () => {
    expect(clampResizableSizes([50, 50], -45, { minSize: 20 }, { maxSize: 80 })).toEqual([20, 80])
    expect(clampResizableSizes([50, 50], 45, { maxSize: 70 }, { minSize: 30 })).toEqual([70, 30])

    const onLayout = vi.fn()
    const tree = create(
      React.createElement(
        Resizable.PanelGroup,
        { onLayout },
        React.createElement(Resizable.Panel, { defaultSize: 50, minSize: 25 }, "Left"),
        React.createElement(Resizable.Handle, { containerSize: 200 }),
        React.createElement(Resizable.Panel, { defaultSize: 50, minSize: 25 }, "Right")
      )
    )
    const handle = tree.root.findByProps({ "data-role": "resizable-handle" })

    act(() => handle.props.onTouchStart({ touches: [{ clientX: 100, clientY: 0 }] }))
    act(() => handle.props.onTouchMove({ touches: [{ clientX: 140, clientY: 0 }] }))
    act(() => handle.props.onTouchEnd({}))

    expect(onLayout).toHaveBeenCalledWith([70, 30])
  })
})
