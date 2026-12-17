// Configure dual-engine WeChat mini-program host with Skyline-ready renderer options and WebView compatibility.
import { demoAppPages, demoSubpackages } from "./demo/catalog"

export default defineAppConfig({
  pages: demoAppPages,
  subpackages: demoSubpackages,
  lazyCodeLoading: "requiredComponents",
  rendererOptions: {
    skyline: {
      defaultDisplayBlock: true,
      defaultContentBox: true,
      tagNameStyleIsolation: "legacy",
      disableABTest: true
    }
  },
  window: {
    backgroundTextStyle: "light",
    navigationBarBackgroundColor: "#ffffff",
    navigationBarTitleText: "Tikxel UI",
    navigationBarTextStyle: "black"
  }
})
