import { describe, expect, it } from "vitest"

import { createElement as h } from "react"
import { create } from "react-test-renderer"
import { findAllByHostType } from "../test/component-test-utils"
import { Tabs } from "./tabs"
import { getTabsState } from "./tabs-state"

describe("getTabsState", () => {
  it("marks matching values as active and others as inactive", () => {
    expect(getTabsState("overview", "overview")).toBe("active")
    expect(getTabsState("details", "overview")).toBe("inactive")
  })
})

describe("Tabs", () => {
  it("shares the root density with the list and its inset triggers", () => {
    const tree = create(h(Tabs.Root, { defaultValue: "a", size: "lg" },
      h(Tabs.List, {}, h(Tabs.Trigger, { value: "a" }, "A"))))
    const views = findAllByHostType(tree.root, "View")
    expect(views[1]?.props.className).toContain("h-control-lg")
    expect(views[1]?.props.className).toContain("rounded-md")
    expect(views[1]?.props.className).toContain("overflow-hidden")
    expect(views[2]?.props.className).toContain("rounded-sm")
    expect(views[2]?.props.className).toContain("text-md")
    expect(views[2]?.props["data-state"]).toBe("active")
  })
})
