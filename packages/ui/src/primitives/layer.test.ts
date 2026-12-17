import { beforeEach, describe, expect, it, vi } from "vitest"
import type { ReactElement } from "react"

import source from "./layer.tsx?raw"
import {
  acquireLayerZIndex,
  getLayerAnimationClass,
  getLayerSideClass,
  getLayerState,
  Layer,
  releaseLayerZIndex,
  resetLayerStack
} from "./layer"

function getProps(element: ReactElement) {
  return element.props as Record<string, unknown>
}

describe("Layer primitive", () => {
  beforeEach(() => {
    resetLayerStack()
  })

  it("maps open state, side placement, and animation classes", () => {
    expect(getLayerState(true)).toBe("open")
    expect(getLayerState(false)).toBe("closed")
    expect(getLayerSideClass("bottom")).toContain("bottom-0")
    expect(getLayerSideClass("center")).toContain("items-center")
    expect(getLayerAnimationClass("bottom", true)).toBe("tikxel-layer-bottom")
    expect(getLayerAnimationClass("center", false)).toBeUndefined()
  })

  it("owns overlay z-index classes inside primitives only", () => {
    expect(source).toContain("z-[900]")
    expect(source).toContain("z-[910]")
    expect(source).toContain("bg-popover")
    expect(source).toContain("text-popover-foreground")
    expect(Layer.Root).toBeTypeOf("function")
    expect(Layer.Backdrop).toBeTypeOf("function")
    expect(Layer.Content).toBeTypeOf("function")
  })

  it("prevents mini-program scroll-through while the overlay is mounted", () => {
    const root = Layer.Root({ children: null }) as ReactElement
    const backdrop = Layer.Backdrop({}) as ReactElement
    const content = Layer.Content({ side: "bottom" }) as ReactElement

    expect(getProps(root).catchMove).toBe(true)
    expect(getProps(backdrop).catchMove).toBe(true)
    expect(getProps(content).catchMove).toBe(true)
    expect(getProps(content).className).toContain("tikxel-layer-bottom")
    expect(getProps(content).className).toContain("pb-safe-bottom")
    expect(Layer.Root({ open: false })).toBeNull()
  })

  it("respects dismissible backdrop and safeArea options", () => {
    const onDismiss = vi.fn()
    const dismissibleBackdrop = Layer.Backdrop({ dismissible: true, onDismiss }) as ReactElement
    ;(getProps(dismissibleBackdrop).onClick as (event: unknown) => void)({})
    expect(onDismiss).toHaveBeenCalledTimes(1)

    const lockedBackdrop = Layer.Backdrop({ dismissible: false, onDismiss }) as ReactElement
    ;(getProps(lockedBackdrop).onClick as (event: unknown) => void)({})
    expect(onDismiss).toHaveBeenCalledTimes(1)

    const noSafeArea = Layer.Content({ side: "bottom", safeArea: false }) as ReactElement
    expect(getProps(noSafeArea).className).not.toContain("pb-safe-bottom")
  })

  it("manages stacked layer z-indices", () => {
    const first = acquireLayerZIndex()
    const second = acquireLayerZIndex()
    expect(first).toBe(900)
    expect(second).toBe(920)
    releaseLayerZIndex(second)
    const third = acquireLayerZIndex()
    expect(third).toBe(920)
  })
})
