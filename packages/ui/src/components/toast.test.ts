import * as React from "react"
import { act, create } from "react-test-renderer"
import { afterEach, describe, expect, it, vi } from "vitest"

import source from "./toast.tsx?raw"
import { Toast, ToastDescription, ToastTitle, ToastViewport, toast } from "./toast"
import { expectMiniProgramSafeSource, findAllByHostType } from "../test/component-test-utils"

describe("Toast", () => {
  afterEach(() => {
    toast.clear()
    vi.useRealTimers()
  })

  it("renders simple open toast with variant state and tone", () => {
    const tree = create(React.createElement(Toast, { open: true, variant: "success" }, "Saved"))
    const root = findAllByHostType(tree.root, "View")[0]

    expect(root?.props["data-state"]).toBe("success")
    expect(root?.props["data-tone"]).toBe("success")
    expect(String(root?.props.className)).toContain("tikxel-toast-success")
    expect(String(root?.props.className)).toContain("fixed")
  })

  it("renders structured toast slots with semantic tokens", () => {
    const tree = create(
      React.createElement(Toast, { title: "Saved", description: "Done", tone: "destructive" })
    )
    const root = findAllByHostType(tree.root, "View")[0]

    expect(root?.props["data-state"]).toBe("open")
    expect(root?.props["data-tone"]).toBe("destructive")
    expect(String(root?.props.className)).toContain("tikxel-toast-destructive")
    expect(String(ToastTitle({}).props.className)).toContain("font-semibold")
    expect(String(ToastDescription({}).props.className)).toContain("text-sm")
    expect(source).toContain("z-[950]")
    expectMiniProgramSafeSource(source)
  })

  it("supports imperative queue and auto-dismiss duration", () => {
    vi.useFakeTimers()
    let tree!: ReturnType<typeof create>
    act(() => {
      tree = create(React.createElement(ToastViewport))
    })

    act(() => {
      toast.success("已保存", "同步成功", 1500)
    })
    expect(findAllByHostType(tree.root, "View")[0]?.props["data-count"]).toBe(1)

    act(() => {
      vi.advanceTimersByTime(1500)
    })
    expect(findAllByHostType(tree.root, "View")[0]?.props["data-count"]).toBe(0)
  })
})
