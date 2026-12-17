import * as React from "react"
import { act, create } from "react-test-renderer"
import { describe, expect, it } from "vitest"

import imageSource from "./image.tsx?raw"
import { Image } from "./image"

describe("Image", () => {
  it("renders loaded images with Taro image props and token classes", () => {
    const tree = create(React.createElement(Image, { className: "custom-image", src: "avatar.png" }))
    const element = tree.root.findByType("Image" as React.ElementType)

    expect(element.props["data-state"]).toBe("loaded")
    expect(element.props.mode).toBe("aspectFill")
    expect(element.props.src).toBe("avatar.png")
    expect(element.props.className).toContain("bg-muted")
    expect(element.props.className).toContain("rounded-md")
    expect(element.props.className).toContain("custom-image")
  })

  it("renders empty and error fallbacks without browser-only APIs", () => {
    const emptyTree = create(React.createElement(Image, { fallbackClassName: "h-[220rpx]", rounded: false, src: "" }))
    const emptyElement = emptyTree.root.findByType("View" as React.ElementType)

    expect(emptyElement.props["data-state"]).toBe("empty")
    expect(emptyElement.props.className).toContain("overflow-hidden")
    expect(emptyElement.props.className).toContain("text-muted-foreground")
    expect(emptyElement.props.className).toContain("h-[220rpx]")

    let errorTree!: ReturnType<typeof create>
    act(() => {
      errorTree = create(React.createElement(Image, { src: "broken.png" }))
    })
    act(() => {
      errorTree.root.findByType("Image" as React.ElementType).props.onError?.({})
    })
    const errorElement = errorTree.root.findByType("View" as React.ElementType)
    expect(errorElement.props["data-state"]).toBe("error")

    expect(imageSource).not.toContain("window")
    expect(imageSource).not.toContain("document")
    expect(imageSource).not.toContain("ReactDOM")
  })
})
