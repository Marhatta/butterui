# Architecture

The website and the docs are a single Next.js app. Everything about a component lives in one folder in `components/`. Only the component file itself, plus the shared files, is ever copied into people's apps.

## Layout

```
components                 the library
├── <name>                 everything about one component
│   ├── <name>.tsx         the file people copy
│   ├── <name>.test.tsx    tests
│   ├── docs.mdx           its docs page
│   ├── spec.md            anatomy, states, keyboard, motion
│   └── examples           live demos on its docs page
│       ├── demo.tsx       every state, for /lab and check-fresh
│       └── preview.tsx    the example at the top of the docs page
└── shared                 copied once per project
    ├── butter-motion.ts   shared springs
    ├── utils.ts           cn()
    └── tokens.css         colors and radius
docs                       pages that aren't about one component
src                        the website, never copied
├── app                    pages and URLs, including /docs, /lab and /llms
├── mdx                    the preview, code and file boxes used in docs pages
└── lib                    loads the docs pages and builds the Markdown for AI tools
scripts                    check-fresh, check-browser
tests                      shared test setup
```

## Rules

- Files in `components/` never import from `src/`. Lint fails if they do.
- A new component is one new folder in `components/`. Nothing else needs to change.
- A published component name never changes, because imports and docs links depend on it.

## Stack

| Area       | Choice                                          |
| ---------- | ----------------------------------------------- |
| Framework  | Next.js 16. Components support React 18 and 19  |
| Styling    | Tailwind CSS 4, clsx, tailwind-merge            |
| Motion     | `motion`                                        |
| Docs       | Fumadocs 16                                     |
| Primitives | Native HTML, Base UI for overlays               |
| Icons      | Inline SVGs in each component, paths from Lucide |
| Tooling    | pnpm, Biome, Vitest, Playwright with axe        |

## Distribution

Components are copied from their docs page. There is no CLI or package to install.

People set up a project once, as described on the Installation page (`docs/installation.mdx`):

1. Install `motion`, `clsx` and `tailwind-merge`.
2. Copy the `.ts` and `.tsx` files from `components/shared/` into their `lib/` folder.
3. Paste `components/shared/tokens.css` into their global CSS file.

After that, each component is one file, copied to `components/butterui/<name>.tsx`.

Components import `@/lib/butter-motion` and `@/lib/utils`, the paths they have after copying. In this repo, `tsconfig.json` points those paths at `components/shared/`. `@/components/*` points at `components/`, and other `@/` paths point at `src/`.

## Docs and AI tools

Docs pages are MDX files. Fumadocs reads guides from `docs/` and each component's `docs.mdx` from `components/` (see `src/lib/source.ts`).

The site also serves every page as plain Markdown, which AI coding tools read more easily than HTML:

- `/llms.txt` lists every page.
- `/docs/<page>.md` is one page, with every file to copy written out in full.

Both come from `src/lib/llms.ts`, served by `src/app/llms/`.
