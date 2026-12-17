// Exercise rendered controls and their Taro events together. Layout is verified in host builds.
import * as React from "react"
import { act, create } from "react-test-renderer"
import { describe, expect, it, vi } from "vitest"
import { findAllByHostType, findByHostType } from "../test/component-test-utils"
import { ActionButton, Button, Input, SearchBar, Textarea, PickerTrigger, SelectTrigger, DatePickerTrigger,
  NativeSelectTrigger, Checkbox, RadioGroup, Image, SegmentedControl, InputNumber } from "../index"

describe("mobile design contract", () => {
  it.each([
    ["sm", "sm", "text-sm"], ["default", "md", "text-base"], ["md", "md", "text-base"], ["lg", "lg", "text-md"]
  ] as const)("aligns %s controls on one height and type scale", (size, normalized, font) => {
    for (const element of [
      <Button size={size} />, <ActionButton size={size} />, <Input size={size} />, <SearchBar size={size} />,
      <SelectTrigger size={size} />, <NativeSelectTrigger size={size} />, <DatePickerTrigger size={size} />,
      <PickerTrigger size={size} />, <SegmentedControl.Root size={size} />, <InputNumber size={size} />
    ]) {
      const node = create(element).toJSON() as { props: Record<string, string> }
      expect(node.props["data-size"]).toBe(normalized)
      expect(node.props.className).toContain("h-control-" + normalized)
      if (element.type !== SegmentedControl.Root && element.type !== InputNumber) {
        expect(node.props.className).toContain(font)
        expect(node.props.className).toContain("rounded-md")
      }
    }
    const multiline = findByHostType(create(<Textarea size={size} />).root, "Textarea")
    expect(multiline.props.className).toContain(font)
    expect(multiline.props.className).toContain("border-input")
  })

  it("gives ordinary actions the same metrics without a native button", () => {
    const click = vi.fn()
    const tree = create(<ActionButton loading onClick={click}>Save</ActionButton>)
    expect(findByHostType(tree.root, "View").props.onClick).toBeUndefined()
    tree.update(<ActionButton onClick={click}>Save</ActionButton>)
    findByHostType(tree.root, "View").props.onClick()
    expect(click).toHaveBeenCalledOnce()
  })

  it("preserves input transformation, submit, clear and disabled semantics", () => {
    const change = vi.fn()
    const search = vi.fn()
    const transform = vi.fn(() => "B")
    const render = (disabled: boolean) => <SearchBar value="A" disabled={disabled}
      onSearch={search} onValueChange={change} inputProps={{ onInput: transform }} />
    const tree = create(render(false))
    const input = findByHostType(tree.root, "Input")
    expect(input.props.className).toContain("h-full")
    expect(input.props.className).not.toContain("h-control")
    const event = { detail: { value: "A" } }
    expect(input.props.onInput(event)).toBe("B")
    input.props.onConfirm(event)
    expect(search).toHaveBeenCalledWith("A")
    expect(change).toHaveBeenCalledWith("A")
    findAllByHostType(tree.root, "View").find((view) => view.props.onClick)?.props.onClick()
    expect(change).toHaveBeenLastCalledWith("")
    tree.update(render(true))
    findByHostType(tree.root, "Input").props.onInput(event)
    expect(transform).toHaveBeenCalledTimes(1)
    expect(change).toHaveBeenCalledTimes(2)
    expect(findAllByHostType(tree.root, "View").some((node) => !!node.props.onClick)).toBe(false)
  })

  it("does not activate disabled radio items, checkboxes or phone authorization", () => {
    const change = vi.fn()
    const tree = create(<RadioGroup.Root disabled onValueChange={change}>
      <RadioGroup.Item value="a">A</RadioGroup.Item>
    </RadioGroup.Root>)
    expect(findAllByHostType(tree.root, "View").some((node) => !!node.props.onClick)).toBe(false)
    expect(findByHostType(create(<Checkbox disabled />).root, "View").props.onClick).toBeUndefined()
    const button = findByHostType(create(<Button openType="getPhoneNumber" loading onClick={change}/>).root, "Button")
    expect(button.props.openType).toBeUndefined()
    button.props.onClick()
    expect(change).not.toHaveBeenCalled()
  })

  it("keeps a failed decorative image in its icon box and retries a changed source", () => {
    const tree = create(<Image decorative className="size-5" src="a"/>)
    act(() => findByHostType(tree.root, "Image").props.onError({}))
    const fallback = findByHostType(tree.root, "View")
    expect(fallback.props.className).toContain("size-5")
    expect(fallback.props.className).not.toContain("min-h-")
    expect(fallback.children).toHaveLength(0)
    tree.update(<Image decorative className="size-5" src="b"/>)
    expect(findByHostType(tree.root, "Image").props.src).toBe("b")
  })
})
