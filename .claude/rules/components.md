---
paths:
  - "registry/**"
---

# Component rules

- Read docs/code-standards.md first. Write spec.md and get it approved before code.
- The file must stand alone when pasted: no imports from src/, only `motion`, `cn` and listed dependencies.
- Named exports, one public component per folder, exported props type, JSDoc on public exports.
- Model status as a discriminated union. Cover failure, retry, cancel and slow network.
- Tokens only (`bg-butterui-*`). Never `bg-background`, never hex.
- Real `<button>` and form elements, keyboard support, visible focus, 44px targets.
- Add or update the docs page, with category, useWhen and avoidWhen in its frontmatter.
- Done means the definition of done in docs/code-standards.md, with evidence.
