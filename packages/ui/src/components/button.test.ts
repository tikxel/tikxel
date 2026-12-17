import { describe, expect, it } from "vitest"

import { controlButtonVariants } from "../index"
import sharedVariantsSource from "../lib/variants.ts?raw"
import { Button } from "./button"
import { buttonVariants } from "./button-variants"

describe("buttonVariants", () => {
  it("uses semantic tokens for visual variants", () => {
    expect(buttonVariants({ variant: "secondary", size: "lg" })).toContain(
      "bg-secondary"
    )
    expect(buttonVariants({ variant: "destructive" })).toContain(
      "bg-destructive"
    )
  })

  it("keeps shadcn-like size steps visually distinct", () => {
    const xs = buttonVariants({ size: "xs" })
    const sm = buttonVariants({ size: "sm" })
    const base = buttonVariants({ size: "default" })
    const lg = buttonVariants({ size: "lg" })
    const iconSm = buttonVariants({ size: "icon-sm" })
    const icon = buttonVariants({ size: "icon" })
    const iconLg = buttonVariants({ size: "icon-lg" })

    expect(xs).toContain("min-h-control-xs")
    expect(sm).toContain("min-h-control-sm")
    expect(base).toContain("min-h-control-md")
    expect(base).toBe(buttonVariants({ size: "md" }))
    expect(lg).toContain("min-h-control-lg")
    expect(iconSm).toContain("size-control-sm")
    expect(icon).toContain("size-control-md")
    expect(iconLg).toContain("size-control-lg")
    expect(base).toContain("rounded-md")
    expect(base).toContain("w-auto")
    expect(buttonVariants({ variant: "link" })).toContain("min-h-0")
    expect(buttonVariants({ variant: "link" })).toContain("px-0")
  })
})

describe("shared variant helpers", () => {
  it("names generic control button styles separately from Button component variants", () => {
    expect(sharedVariantsSource).toContain("export const controlButtonVariants")
    expect(sharedVariantsSource).not.toContain("export const buttonVariants")
    expect(controlButtonVariants({ size: "md" })).toContain("min-h-control-md")
  })
})

describe("Button", () => {
  it("uses the native Taro button surface for mini-program actions", () => {
    const element = Button({
      children: "Share",
      formType: "submit",
      full: true,
      openType: "share",
      shape: "rounded"
    })

    expect(element.type).toBeTruthy()
    expect(element.props.openType).toBe("share")
    expect(element.props.formType).toBe("submit")
    expect(element.props.hoverClass).toBe("tikxel-pressable-hover")
    expect(Button({ children: "Disabled", disabled: true }).props.hoverClass).toBe("none")
    expect(element.props.className).toContain("w-full")
    expect(element.props.className).toContain("rounded-full")
  })

  it("renders loading with tokenized custom state instead of native loading visuals", () => {
    const element = Button({ loading: true, children: "Loading" })
    const children = Array.isArray(element.props.children)
      ? element.props.children
      : [element.props.children]

    expect(element.props.loading).not.toBe(true)
    expect(element.props.disabled).not.toBe(true)
    expect(element.props["data-loading"]).toBe("true")
    expect(element.props["aria-disabled"]).toBe("true")
    expect(String(children[0]?.props?.className)).toContain("tikxel-spin")
  })

  it("keeps disabled visual state tokenized without native disabled styling", () => {
    const element = Button({ disabled: true, variant: "outline", children: "Disabled" })

    expect(element.props.disabled).not.toBe(true)
    expect(element.props["data-disabled"]).toBe("true")
    expect(element.props["aria-disabled"]).toBe("true")
    expect(element.props.className).toContain("text-muted-foreground")
  })

  it("marks the native Taro button with a reset hook class", () => {
    const element = Button({ variant: "outline", children: "Outline" })

    expect(element.props.className).toContain("ui-button")
  })
})
