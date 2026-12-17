import { describe, expect, it } from "vitest"

import source from "./notice-bar.tsx?raw"
import { NoticeBar } from "./notice-bar"
import { expectMiniProgramSafeSource, getClassName, getProps } from "../test/component-test-utils"

describe("NoticeBar", () => {
  it("maps variants to data-state and semantic surface classes", () => {
    const element = NoticeBar({ variant: "warning", text: "Heads up" })

    expect(getProps(element)["data-state"]).toBe("warning")
    expect(getClassName(element)).toContain("tikxel-surface-warning")
  })

  it("keeps notice source mini-program safe", () => {
    expect(source).toContain("CONTROL_MIN_HEIGHT_CLASSES")
    expectMiniProgramSafeSource(source)
  })
})
