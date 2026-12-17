// Enforce WeChat Mini Program Skyline + WebView dual-engine CSS and layout invariants across packages/ui.
import { readFile, readdir } from "node:fs/promises"
import path from "node:path"

const root = process.cwd()
const uiRoot = path.join(root, "packages/ui/src")

// Dynamic flex containers whose flex-row/flex-col is applied in a sibling cn() argument.
const dynamicFlexStrings = new Set([
  '"flex"',
  '"flex gap-2"',
  '"flex overflow-hidden rounded-lg border border-border"'
])

const forbiddenSkylinePatterns = [
  { label: "CSS Grid utility (grid-cols-*)", pattern: /(?:^|[\s"'`])grid-cols-/ },
  { label: "Tailwind v4 layered shadow (use tikxel-shadow)", pattern: /(?:^|[\s"'`])shadow-(?:2xs|xs|sm|md|lg|xl|2xl)(?:$|[\s"'`])/ },
  { label: "Tailwind v4 ring utility (use border-*)", pattern: /(?:^|[\s"'`])ring-(?:\d|primary|border|destructive)/ },
  { label: "backdrop-blur (unsupported in Skyline/WXSS)", pattern: /backdrop-blur/ },
  { label: "divide-x/divide-y (child combinator unsafe in WXSS/Skyline)", pattern: /(?:^|[\s"'`])divide-[xy]-/ },
  { label: "hover: pseudo-variant (no pointer hover on mini programs)", pattern: /(?:^|[\s"'`])hover:/ },
  { label: "active: pseudo-variant (use Pressable hoverClass)", pattern: /(?:^|[\s"'`])active:/ }
]

async function collectFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = await Promise.all(
    entries.map(async (entry) => {
      if (entry.isDirectory() && entry.name === "test") return []
      const entryPath = path.join(dir, entry.name)
      if (entry.isDirectory()) return collectFiles(entryPath)
      if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.includes(".test.")) return [entryPath]
      return []
    })
  )
  return files.flat()
}

const problems = []

for (const file of await collectFiles(uiRoot)) {
  const relative = path.relative(root, file)
  const content = await readFile(file, "utf8")

  for (const { label, pattern } of forbiddenSkylinePatterns) {
    if (pattern.test(content)) {
      problems.push(`${relative}: Skyline/WebView violation — ${label}`)
    }
  }

  // Skyline defaults flex-direction to column whereas WebView/H5 default to row.
  // Require explicit flex-row / flex-col on every static flex / inline-flex class string.
  const lines = content.split("\n")
  lines.forEach((line, index) => {
    const matches = line.match(/"[^"]*"/g) ?? []
    for (const quoted of matches) {
      if (dynamicFlexStrings.has(quoted)) continue
      if (
        /(?:^|[\s"])(?:inline-)?flex(?:$|[\s"])/.test(quoted) &&
        !/\bflex-(?:row|col|row-reverse|col-reverse)\b/.test(quoted)
      ) {
        problems.push(
          `${relative}:${index + 1}: Ambiguous flex axis in Skyline vs WebView (add flex-row or flex-col): ${quoted}`
        )
      }
    }
  })

  // Text cannot act as a flex container in Skyline (flex-1 as flex item is valid, display: flex is not).
  if (/<Text\b[^>]*className=[^>]*[\s"'`](?:inline-)?flex(?=[\s"'`])/.test(content)) {
    problems.push(`${relative}: <Text> cannot use flex/inline-flex in WeChat Skyline; wrap with <Box>.`)
  }
}

if (problems.length > 0) {
  console.error(problems.join("\n"))
  process.exit(1)
}

console.log("UI Skyline + WebView compatibility passed.")
