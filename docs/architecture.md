# Architecture

The website and the docs are a single Next.js app built around a component registry. Components live in `registry/` and are copied into users' projects. Everything in `src/` is the website and is never copied.

## Layout

```
registry.json              root catalog, points at each item
registry
├── components
│   └── <name>
│       ├── registry.json  catalog entry
│       ├── <name>.tsx
│       ├── use-<name>.ts  only when the state logic is large
│       ├── spec.md        anatomy, states, keyboard, motion
│       ├── demo.tsx
│       └── <name>.test.tsx
├── lib                    butter-motion.ts, cn.ts
└── styles                 tokens.css
src
├── app                    website and docs routes
├── components             website UI
└── lib
    └── catalog.ts         builds nav and llms.txt from the registry
content/docs               MDX pages
scripts                    new-component, check-registry
public/r                   generated registry JSON
tests                      end-to-end and fresh-app install tests
```

Folders are created when their first file is added.

## Rules

- `registry/` never imports from `src/`. CI fails if it does.
- Component folders are flat. Categories are set in the catalog entry.
- A new component needs one folder, one docs page and one line in the root `registry.json`.
- A published component name never changes, because install commands depend on it.

## Stack

| Area        | Choice                                        |
| ----------- | --------------------------------------------- |
| Framework   | Next.js 16, React 19.2+                       |
| Styling     | Tailwind CSS 4, clsx, tailwind-merge          |
| Motion      | `motion`                                      |
| Docs        | Fumadocs 16                                   |
| Primitives  | Native HTML, Base UI for overlays             |
| Icons       | lucide-react                                  |
| Tooling     | pnpm, Biome, Vitest, Playwright with axe      |

## Distribution

Components use the shadcn registry format. They are served from `https://butterui.dev/r/{name}.json` under the `@butterui` namespace.

- Dependencies between ButterUI items use `@butterui/<name>`. Bare names resolve to shadcn's own items.
- File paths in an item are relative to its `registry.json`.
- Every component can also be copied from its docs page without a CLI.
- Installed files go to `components/butter/<name>.tsx`, `lib/butter-motion.ts` and `lib/utils.ts`.

## AI tools

- `/llms.txt` describes the library, how to copy a component and when to use each one.
- Each catalog entry includes `meta.useWhen` and `meta.avoidWhen`.
- Each docs page has a "Copy prompt" button.
- The shadcn MCP server reads the same catalog.

## Docs pages

Each component page includes a live preview at phone, tablet and desktop widths, the files to copy, a token table, a keyboard map and a reduced-motion note.
