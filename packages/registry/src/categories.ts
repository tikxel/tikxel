// Single source of truth for component taxonomy across registry metadata, AI catalogs, and documentation.
export type ComponentCategory =
  | "actions"
  | "forms"
  | "layout"
  | "navigation"
  | "overlays"
  | "feedback"
  | "data-display"

export const categoryLabels: Record<ComponentCategory, { en: string; zh: string; descriptionEn: string; descriptionZh: string }> = {
  actions: {
    en: "Actions",
    zh: "操作与触发",
    descriptionEn: "Buttons, toggles, floating actions, and touch-safe triggers.",
    descriptionZh: "按钮、开关切换、悬浮按钮与移动端触控操作。"
  },
  forms: {
    en: "Forms & Inputs",
    zh: "表单与输入",
    descriptionEn: "Inputs, pickers, sliders, checkboxes, selectors, and form fields.",
    descriptionZh: "输入框、选择器、滑块、复选框与表单组合。"
  },
  layout: {
    en: "Layout & Structure",
    zh: "布局与结构",
    descriptionEn: "Flex, grids, cards, dividers, scroll areas, safe areas, and resizable panes.",
    descriptionZh: "弹性布局、宫格、卡片、分割线、滚动区与安全区。"
  },
  navigation: {
    en: "Navigation",
    zh: "导航与切换",
    descriptionEn: "Nav bars, tab bars, tabs, breadcrumbs, menus, pagination, and sidebars.",
    descriptionZh: "导航栏、标签栏、选项卡、面包屑、分页与侧边栏。"
  },
  overlays: {
    en: "Overlays & Dialogs",
    zh: "弹层与浮层",
    descriptionEn: "App-tree Layer overlays: dialogs, sheets, drawers, popovers, and action sheets.",
    descriptionZh: "基于应用树 Layer 的对话框、抽屉、底部弹层与气泡。"
  },
  feedback: {
    en: "Feedback & Status",
    zh: "反馈与状态",
    descriptionEn: "Alerts, toasts, loading indicators, progress bars, skeletons, and empty states.",
    descriptionZh: "警告提示、轻提示、加载态、进度条、骨架屏与空状态。"
  },
  "data-display": {
    en: "Data Display",
    zh: "数据展示",
    descriptionEn: "Avatars, badges, tables, calendars, charts, lists, timelines, and typography.",
    descriptionZh: "头像、徽标、表格、日历、图表、列表、时间线与排版。"
  }
}

export const componentCategoryMap: Record<string, ComponentCategory> = {
  // Actions
  button: "actions",
  "button-group": "actions",
  fab: "actions",
  toggle: "actions",
  "toggle-group": "actions",
  "swipe-action": "actions",

  // Forms
  checkbox: "forms",
  combobox: "forms",
  "date-picker": "forms",
  field: "forms",
  form: "forms",
  "image-picker": "forms",
  input: "forms",
  "input-group": "forms",
  "input-number": "forms",
  "input-otp": "forms",
  label: "forms",
  "native-select": "forms",
  picker: "forms",
  "picker-view": "forms",
  "radio-group": "forms",
  range: "forms",
  rate: "forms",
  "search-bar": "forms",
  select: "forms",
  slider: "forms",
  switch: "forms",
  textarea: "forms",

  // Layout
  "aspect-ratio": "layout",
  card: "layout",
  collapsible: "layout",
  direction: "layout",
  divider: "layout",
  flex: "layout",
  grid: "layout",
  resizable: "layout",
  "safe-area": "layout",
  "scroll-area": "layout",
  separator: "layout",

  // Navigation
  breadcrumb: "navigation",
  command: "navigation",
  indexes: "navigation",
  menubar: "navigation",
  "nav-bar": "navigation",
  "navigation-menu": "navigation",
  pagination: "navigation",
  "segmented-control": "navigation",
  sidebar: "navigation",
  steps: "navigation",
  "tab-bar": "navigation",
  tabs: "navigation",

  // Overlays
  "action-sheet": "overlays",
  "alert-dialog": "overlays",
  "context-menu": "overlays",
  curtain: "overlays",
  dialog: "overlays",
  drawer: "overlays",
  "dropdown-menu": "overlays",
  "float-layout": "overlays",
  "hover-card": "overlays",
  modal: "overlays",
  popover: "overlays",
  sheet: "overlays",
  tooltip: "overlays",

  // Feedback
  "activity-indicator": "feedback",
  alert: "feedback",
  empty: "feedback",
  "load-more": "feedback",
  loading: "feedback",
  message: "feedback",
  "notice-bar": "feedback",
  progress: "feedback",
  skeleton: "feedback",
  sonner: "feedback",
  spinner: "feedback",
  toast: "feedback",

  // Data display
  accordion: "data-display",
  article: "data-display",
  avatar: "data-display",
  badge: "data-display",
  calendar: "data-display",
  carousel: "data-display",
  chart: "data-display",
  countdown: "data-display",
  "data-list": "data-display",
  "data-table": "data-display",
  icon: "data-display",
  image: "data-display",
  item: "data-display",
  kbd: "data-display",
  list: "data-display",
  table: "data-display",
  tag: "data-display",
  timeline: "data-display",
  typography: "data-display"
}

export function getComponentCategory(name: string): ComponentCategory | undefined {
  return componentCategoryMap[name]
}
