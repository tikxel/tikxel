import * as React from "react"
import { act, create } from "react-test-renderer"
import { afterEach, describe, expect, it, vi } from "vitest"

import source from "./message.tsx?raw"
import { Message, MessageHost, message } from "./message"
import { expectMiniProgramSafeSource, findAllByHostType } from "../test/component-test-utils"

describe("Message", () => {
  afterEach(() => {
    message.clear()
    vi.useRealTimers()
  })

  it("maps variants to data-state and semantic token classes", () => {
    const tree = create(
      React.createElement(Message, { variant: "success", title: "Saved", description: "Done" })
    )
    const root = findAllByHostType(tree.root, "View")[0]

    expect(root?.props["data-state"]).toBe("success")
    expect(String(root?.props.className)).toContain("tikxel-surface-success")
    expect(String(root?.props.className)).toContain("rounded-lg")
  })

  it("keeps feedback source mini-program safe and supports imperative host", () => {
    vi.useFakeTimers()
    const errTree = create(React.createElement(Message, { variant: "error" }))
    const errRoot = findAllByHostType(errTree.root, "View")[0]
    expect(String(errRoot?.props.className)).toContain("tikxel-surface-destructive")
    expect(source).toContain("data-state={variant}")
    expectMiniProgramSafeSource(source)

    let host!: ReturnType<typeof create>
    act(() => {
      host = create(React.createElement(MessageHost))
    })
    act(() => {
      message.info("提示", "内容", 1200)
    })
    expect(findAllByHostType(host.root, "View").length).toBeGreaterThan(0)
    act(() => {
      vi.advanceTimersByTime(1200)
    })
    const json = host.toJSON() as { props?: { "data-count"?: number }; children?: unknown } | null
    expect(json?.props?.["data-count"]).toBe(0)
    expect(json?.children).toBeNull()
  })
})
