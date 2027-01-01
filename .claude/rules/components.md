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
- Single responsibility: one job per file. Each component part (such as an item or a separator), hook, helper and settings table gets its own file, named for that job. If you need "and" to say what a file does, split it. The main file re-exports the parts so people import from one place. Keep files small and readable, like shadcn/ui. A hook one component uses sits in its folder (imported as `./use-<name>`); it moves to `components/shared/hooks/` (imported as `@/components/butterui/hooks/<name>`) only when a second component uses it. The docs page lists every file under Files. Leave out anything that is the app's job, such as offline handling.
- Parts: when people need to style a piece inside a component, such as a badge, make that piece its own small component (`DockBadge`) with a normal `className`, passed in through a prop (`badge={<DockBadge className="bg-blue-600">New</DockBadge>}`). A plain value still works and is wrapped for you (`badge={3}`). No `<part>ClassName` props and no CSS variables just for overriding styles. To restyle every instance, people edit their copy of the part's file. The docs page shows this under "Restyle one part".
- Something that opens next to a button, and is a sheet on a phone, uses `components/shared/panel/`. Don't build another one.
- If a component has two parts that people may want one without the other, such as the changelog's panel and its full page, neither imports the other. Each gets its own item in the component's `registry.json`, and what they share goes in a third item they both list. People can add one now and the other later.
- Hard parts get a comment: maths, a browser quirk or a non-obvious trick gets a short explanation of what is done and why, in plain everyday words, so any developer can follow it. No formula derivations or long examples. Simple code gets no comment.
- What people see, screen readers say. If a bar, a color or an icon means something, put it in the name or in a state that fits: `aria-current="page"` for the page you're on, `aria-pressed` only for an on and off switch, and a plain word such as "open" for the rest. Axe doesn't find this, so test it.
- Announce with standard patterns only: `role="alert"` for errors, `role="status"`, `aria-describedby`. No custom announcement state.
- Tokens only (`bg-butterui-*`). Never `bg-background`, never hex.
- Real `<button>` and form elements, keyboard support, visible focus, 44px targets.
- Add or update the docs page, with `<UseWhen>` right after the preview, and list it in `docs/meta.json`.
- Done means the definition of done in CONTRIBUTING.md, with evidence.
