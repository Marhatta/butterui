---
paths:
  - "components/**"
---

# Component rules

- Read the "Code standards" section of CONTRIBUTING.md first. Build the component, its tests (`<name>.test.tsx` and `<name>.browser.test.tsx`) and its docs page together.
- Works on React 18 and 19, and with any form library.
- The file must stand alone when pasted: no imports from src/, only `motion`, `cn` and listed dependencies.
- Named exports, one public component per folder, exported props type, JSDoc on public exports.
- UI and UI states only. The app fetches data, submits forms and passes the status in. Icons come from `lucide-react`.
- Keep the file small and readable, like a shadcn/ui file. Every hook is its own file, never inline. A hook one component uses sits in its folder (imported as `./use-<name>`); it moves to `components/shared/hooks/` (imported as `@/components/butterui/hooks/<name>`) only when a second component uses it. The docs page lists every file under Files. Leave out anything that is the app's job, such as offline handling.
- Announce with standard patterns only: `role="alert"` for errors, `role="status"`, `aria-describedby`. No custom announcement state.
- Tokens only (`bg-butterui-*`). Never `bg-background`, never hex.
- Real `<button>` and form elements, keyboard support, visible focus, 44px targets.
- Add or update the docs page, with category, useWhen and avoidWhen in its frontmatter.
- Done means the definition of done in CONTRIBUTING.md, with evidence.
