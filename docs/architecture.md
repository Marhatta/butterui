# Architecture

The website and the docs are a single Next.js app built around a component registry. Components live in `registry/` and are copied into users' projects. Everything in `src/` is the website and is never copied.

## Layout

```
registry
├── components
│   └── <name>
│       ├── <name>.tsx
│       ├── use-<name>.ts  only when the state logic is large
│       ├── spec.md        anatomy, states, keyboard, motion
│       ├── demo.tsx
│       └── <name>.test.tsx
├── lib                    butter-motion.ts, utils.ts
└── styles                 tokens.css
src
├── app                    website and docs routes
├── components             website UI
└── lib
    └── catalog.ts         builds nav and llms.txt from the docs pages
content/docs               MDX pages
scripts                    check-fresh, check-browser, new-component, check-registry
tests                      shared test helpers, end-to-end and fresh-app copy tests
```

Folders are created when their first file is added.

## Rules

- `registry/` never imports from `src/`. CI fails if it does.
- Component folders are flat. Categories are set in the docs page's frontmatter.
- A new component needs one folder and one docs page.
- A published component name never changes, because imports and docs links depend on it.

## Stack

| Area        | Choice                                        |
| ----------- | --------------------------------------------- |
| Framework   | Next.js 16. Components support React 18.2 and 19                       |
| Styling     | Tailwind CSS 4, clsx, tailwind-merge          |
| Motion      | `motion`                                      |
| Docs        | Fumadocs 16                                   |
| Primitives  | Native HTML, Base UI for overlays             |
| Icons       | lucide-react                                  |
| Tooling     | pnpm, Biome, Vitest, Playwright with axe      |

## Distribution

Components are copied from their docs page. There is no CLI or package to install.

Set up a project once:

1. Install the dependencies: `motion`, `clsx`, `tailwind-merge` and `lucide-react`.
2. Copy `registry/lib/butter-motion.ts` and `registry/lib/utils.ts` into `lib/`. If `lib/utils.ts` already exports `cn`, keep it.
3. Paste `registry/styles/tokens.css` into the global CSS file, after the Tailwind import.

Then copy the component's files to `components/butter/`. Each file name starts with the component's name, so files from different components do not clash.

Components import `@/lib/butter-motion` and `@/lib/utils`, the paths they have after copying. In this repo, `tsconfig.json` points those two paths at `registry/lib`. It also has `@/registry/` and `@/tests/` for the website and the tests. Other `@/` paths point at `src/`, and `registry/` can't import them. Files in the same component folder import each other with `./`, so they keep working after copying.

## AI tools

- `/llms.txt` describes the library, how to copy a component and when to use each one.
- Each docs page's frontmatter includes `useWhen` and `avoidWhen`.
- Each docs page has a "Copy prompt" button.

## Docs pages

Each component page includes a live preview at phone, tablet and desktop widths, the files to copy, a token table, a keyboard map and a reduced-motion note.
