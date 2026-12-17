# Skyline 与 WebView 双引擎兼容指南

> 语言：[English](../en/SKYLINE_AND_WEBVIEW.md) · **简体中文**

Tikxel 严格面向微信小程序 **Skyline** 渲染引擎设计，同时保持与 **WebView** 渲染引擎及 **Taro H5** 的 100% 兼容。

## 为什么必须原生治理双引擎差异

微信小程序 **Skyline** 引擎具备接近原生 60fps 的手势与渲染性能，但它的 CSS 与布局规范比 WebView 更严格。如果直接搬运常规 Tailwind CSS v4 组件，在 Skyline 模式下很容易出现轴向错位、阴影失效、Flex 文本异常或弹层错位。

## Tikxel 解决的关键差异

| 维度 | WebView / 浏览器 | 微信 Skyline | Tikxel 规范与方案 |
| --- | --- | --- | --- |
| `display: flex` 默认主轴 | `flex-direction: row` | `flex-direction: column` | 每个 `flex` / `inline-flex` 容器必须显式声明 `flex-row` 或 `flex-col`（由 `check:ui:skyline` 强制拦截）。 |
| `<Text>` 节点布局 | 可表现得像块级/弹性盒 | 纯行内文本节点 | 禁止在 `<Text>` 上使用 `flex` / `inline-flex`，改由 `<Box>` 包裹（如 `Badge`、`AvatarFallback`）。 |
| CSS Grid | 支持 | 不支持（`grid-cols-*` 失效） | 使用 `flex flex-row flex-wrap` 搭配语义列宽 Token（`w-column-2/3/4`）。 |
| Tailwind v4 `shadow-*` 与 `ring-*` | 依赖 `color-mix()` 与多层变量 | WXSS / Skyline 易失效或裁切 | 统一使用 `.tikxel-shadow`、`.tikxel-fab-shadow` 和 `border-*`。 |
| `space-x-*` / `divide-*` | 依赖 `> :not(:last-child)` | 选择器在 WXSS/Skyline 不可靠 | 统一使用 `gap-*` 与显式边框。 |
| `:hover` / `:active` | 浏览器伪类 | 小程序 `<View>` 不可靠 | 统一通过 `<Pressable hoverClass="tikxel-pressable-hover">` 提供原生按压态。 |
| 弹层 / Portal | `ReactDOM.createPortal` | 无浏览器 DOM | 应用树 `Layer` + `<LayerHost />`，配合 `catchMove={true}` 与安全区 Token。 |
| `ScrollView` | 普通滚动容器 | 需显式轴向与 `type="list"` | `<ScrollArea>` 默认声明 `type="list"`、`min-h-0 min-w-0` 与显式滚动轴。 |

## 在 Taro 小程序中启用 Skyline 就绪配置

在 `src/app.config.ts` 中加入 `lazyCodeLoading` 与 `rendererOptions.skyline`：

```ts
export default defineAppConfig({
  lazyCodeLoading: "requiredComponents",
  rendererOptions: {
    skyline: {
      defaultDisplayBlock: true,
      defaultContentBox: true,
      tagNameStyleIsolation: "legacy",
      disableABTest: true
    }
  }
})
```

你可以全局或按页面开启 `renderer: "skyline"`，旧版客户端将自动安全降级至 WebView 渲染。
