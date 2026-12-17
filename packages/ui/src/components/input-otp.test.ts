import * as React from "react"
import { act, create } from "react-test-renderer"
import { describe, expect, it, vi } from "vitest"

import inputOtpSource from "./input-otp.tsx?raw"
import { InputOTP, getOtpSlotState } from "./input-otp"
import { findAllByHostType, findByHostType } from "../test/component-test-utils"

describe("InputOTP", () => {
  it("reports filled and empty slot state", () => {
    expect(getOtpSlotState("12", 0)).toBe("filled")
    expect(getOtpSlotState("12", 2)).toBe("empty")
    expect(getOtpSlotState(undefined, 0)).toBe("empty")
  })

  it("renders a fixed-length tokenized slot row and emits onComplete", () => {
    const onComplete = vi.fn()
    const tree = create(
      React.createElement(InputOTP, { defaultValue: "2026", length: 6, onComplete })
    )
    const root = findAllByHostType(tree.root, "View")[0]
    const slots = findAllByHostType(tree.root, "View").filter(
      (node) => node.props["data-state"] === "filled" || node.props["data-state"] === "empty"
    )
    const input = findByHostType(tree.root, "Input")

    expect(root?.props["data-length"]).toBe(6)
    expect(String(root?.props.className)).toContain("flex-row")
    expect(slots).toHaveLength(6)
    expect(slots[0]?.props["data-state"]).toBe("filled")
    expect(slots[4]?.props["data-state"]).toBe("empty")

    act(() => {
      input.props.onInput({ detail: { value: "202688" } })
    })
    expect(onComplete).toHaveBeenCalledWith("202688")
    expect(inputOtpSource).not.toContain("window")
    expect(inputOtpSource).not.toContain("document")
  })
})
