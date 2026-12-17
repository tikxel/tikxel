import * as React from "react"
import { create } from "react-test-renderer"
import { describe, expect, it } from "vitest"

import source from "./nav-bar.tsx?raw"
import { NavBar, NavBarTitle } from "./nav-bar"
import { expectMiniProgramSafeSource, findAllByHostType, getClassName } from "../test/component-test-utils"

describe("NavBar", () => {
  it("renders tokenized navigation shell and title slot", () => {
    const tree = create(React.createElement(NavBar, { title: "Home" }))
    const views = findAllByHostType(tree.root, "View")

    expect(String(views[1]?.props.className)).toContain("min-h-control-lg")
    expect(String(views[0]?.props.className)).toContain("border-border")
    expect(String(views[0]?.props.className)).toContain("bg-card")
    expect(String(NavBarTitle({}).props.className)).toContain("text-foreground")
  })

  it("supports WeChat safeAreaTop, contentHeight, capsuleInset, and fixed spacer", () => {
    const tree = create(
      React.createElement(NavBar, {
        capsuleInset: 96,
        contentHeight: 44,
        fixed: true,
        safeAreaTop: 47,
        title: "Demo"
      })
    )
    const views = findAllByHostType(tree.root, "View")
    const bar = views[0]
    const inner = views[1]
    const spacer = tree.root.findByProps({ "data-role": "navbar-spacer" })

    expect(String(bar?.props.className)).toContain("fixed")
    expect(bar?.props.style).toMatchObject({ paddingTop: "47px" })
    expect(inner?.props.style).toMatchObject({ height: "44px", paddingRight: "96px" })
    expect(spacer.props.style).toMatchObject({ height: "91px" })
  })

  it("keeps source mini-program safe", () => {
    expect(source).toContain("min-w-control-md")
    expectMiniProgramSafeSource(source)
  })
})
