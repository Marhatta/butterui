# Architecture

The website and the docs are a single Next.js app. Everything about a component lives in one folder in `components/`. Only the component file itself, plus the shared files, is ever copied into people's apps.

## Layout

```
components                 the library
├── <name>                 everything about one component
│   ├── <name>.tsx         the file people copy
│   ├── use-*.ts           hooks only this component uses, copied next to it
│   ├── <name>.test.tsx    behavior tests (fast, in jsdom)
│   ├── <name>.browser.test.tsx  checks in real Chrome (axe, focus, motion)
│   ├── docs.mdx           its docs page
│   └── examples           live demos on its docs page
│       ├── demo.tsx       every state, for /lab and check-fresh
│       └── preview.tsx    the example at the top of the docs page
└── shared                 copied once per project
    ├── butter-motion.ts   shared springs
    ├── utils.ts           cn()
    ├── hooks              hooks two or more components use, copied to hooks/,
    │                      each with its own test (use-*.test.ts)
    └── tokens.css         colors and radius
docs                       pages that aren't about one component
src                        the website, never copied
├── app                    pages and URLs; each page keeps its own code beside it
│   ├── (home)             the home page at /; _components has one file per section
│   ├── components         /components; _components has the cards, catalog.ts lists them
│   ├── changelog          /changelog and its feed; _entries.ts holds the entries
│   ├── docs               the docs pages; _mdx has the preview, code and file boxes
│   ├── preview            examples on a page of their own, for the docs' phone frame
│   ├── lab                every state of every component, in development only
│   └── llms               the docs as Markdown for AI tools
├── shell                  shared by every page: navigation, footer, headings, links
└── lib                    loads the docs pages and builds the Markdown for AI tools
scripts                    check-fresh, check-llms
tests                      shared test code, never copied
├── setup.ts, helpers.ts   setup and helpers for the fast tests
├── motion.ts              turns "Reduce Motion" on in any test
├── browser                setup, helpers and commands for real-Chrome tests
└── react-18               React 18, only to run the component tests on it
```

## Rules

- Files in `components/` never import from `src/`. Lint fails if they do.
- Folders starting with `_` are never pages. `(home)` groups files without adding to the address.
- A file named `page.dev.tsx` is a page only in development (see `next.config.ts`).
- A new component is one new folder in `components/`, plus one entry in `src/app/components/_components/catalog.ts` so it shows on /components.
- A published component name never changes, because imports and docs links depend on it.

## Stack

| Area       | Choice                                          |
| ---------- | ----------------------------------------------- |
| Framework  | Next.js 16. Components support React 18 and 19  |
| Styling    | Tailwind CSS 4, clsx, tailwind-merge            |
| Motion     | `motion`                                        |
| Docs       | Fumadocs 16                                     |
| Primitives | Native HTML, Base UI for overlays               |
| Icons      | `lucide-react`                                  |
| Tooling    | pnpm, Biome, Vitest (jsdom, real Chrome), axe   |

## Distribution

Components are copied from their docs page. There is no CLI or package to install.

People set up a project once, as described on the Installation page (`docs/installation.mdx`):

1. Install `motion`, `lucide-react`, `clsx` and `tailwind-merge`.
2. Copy `butter-motion.ts` and `utils.ts` from `components/shared/` into their `lib/` folder.
3. Paste `components/shared/tokens.css` into their global CSS file.

After that, people copy each component from its docs page. A single-file component is saved as `components/butterui/<name>.tsx`. A component with more than one file (such as its own hook or parts) is saved as a folder, `components/butterui/<name>/`, with the same files it has here. Each file does one job (see "Code standards" in `CONTRIBUTING.md`). No barrel (`index.ts`) files.

A hook that one component uses lives in that component's folder, is imported as `./use-*`, and is shown on that component's page. When a second component needs it, it moves to `components/shared/hooks/` (imported as `@/components/butterui/hooks/use-*`) and each component page that uses it shows it, folded, under "Shared hooks". Hooks have no pages of their own, so people don't mistake them for general tools. `pnpm check:fresh` fails if a component imports a file its page does not cover.

Components import `@/components/butterui/butter-motion`, `@/components/butterui/hooks/use-*` and `@/lib/utils`, the paths they have after copying. Everything ButterUI owns lands in the user's `components/butterui/`; only `cn` stays in `lib/`, where most projects already have it. In this repo, `tsconfig.json` points those paths at `components/shared/` and `components/shared/hooks/`. `@/components/*` points at `components/`, and other `@/` paths point at `src/`.

## Docs and AI tools

Docs pages are MDX files. Fumadocs reads guides from `docs/` and each component's `docs.mdx` from `components/` (see `src/lib/source.ts`).

The site also serves every page as plain Markdown, which AI coding tools read more easily than HTML:

- `/llms.txt` lists every page.
- `/docs/<page>.md` is one page, with every file to copy written out in full.

Both come from `src/lib/llms.ts`, served by `src/app/llms/`.
