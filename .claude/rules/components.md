---
paths:
  - "components/**"
---

# Component rules

- Read the "Code standards" section of CONTRIBUTING.md first. Build the component and its spec.md together.
- Works on React 18.2 and 19, and with any form library.
- The file must stand alone when pasted: no imports from src/, only `motion`, `cn` and listed dependencies.
- Named exports, one public component per folder, exported props type, JSDoc on public exports.
- UI and UI states only. The app fetches data, submits forms and passes the status in. Icons are plain SVGs at the bottom of the component file, copied from Lucide (lucide.dev) with a `// Lucide: <name>` comment. No icon package.
- Tokens only (`bg-butterui-*`). Never `bg-background`, never hex.
- Real `<button>` and form elements, keyboard support, visible focus, 44px targets.
- Add or update the docs page, with category, useWhen and avoidWhen in its frontmatter.
- Done means the definition of done in CONTRIBUTING.md, with evidence.
