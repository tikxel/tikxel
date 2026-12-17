# tikxel

Source-first atomic Tailwind CSS v4 UI CLI & registry for WeChat Mini Programs (**Skyline** & **WebView**) and Taro React.

- Documentation & Component Explorer: <https://tikxel.github.io/ui>
- Repository: <https://github.com/tikxel/tikxel>
- Public Registry: <https://tikxel.github.io/ui/r/index.json>
- AI Reference (`llms.txt`): <https://tikxel.github.io/ui/llms.txt>

## Quick Start

```bash
# Initialize tikxel.json, semantic token CSS, and cn utility
npx tikxel init --cwd . --yes

# Install component source files and dependencies
npx tikxel add button card dialog input --cwd .

# Or install all 95 public UI components
npx tikxel add --all --cwd .

# Audit Skyline / WebView compatibility and local import integrity
npx tikxel doctor --cwd .
```

## Commands

| Command | Description |
| --- | --- |
| `tikxel init [--target taro\|vpt] [--cwd .]` | Create `tikxel.json`, `tikxel.lock.json`, `cn.ts`, and `tikxel.css`. |
| `tikxel add <component... \| --all> [--cwd .]` | Install component sources and resolve all registry dependencies. |
| `tikxel update [--dry-run \| --check] [--force]` | Atomically upgrade managed sources while protecting local edits. |
| `tikxel diff [component...] [--json]` | Compare local files against the latest registry snapshot. |
| `tikxel info <component> [--json]` | Inspect component metadata, files, dependencies, and runtime flags. |
| `tikxel list [--category <name>] [--search <term>] [--json]` | List or search available registry items (machine-readable with `--json`). |
| `tikxel doctor [--json] [--cwd .]` | Verify Skyline/WebView safety, CSS entry, dependencies, and lockfile. |

## CSS Setup

Import the generated semantic token stylesheet once from your global CSS entry:

```css
@import "tailwindcss";
@import "./styles/tikxel.css";
```

For `vite-plugin-taro` (`--target vpt`), import `./styles/tikxel-h5.css` only in your H5 host entry and keep brand theme overrides in a separate stylesheet loaded after `tikxel.css`.

## License

MIT © 2026 Tikxel
