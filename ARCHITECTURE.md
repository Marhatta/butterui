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
│   ├── registry.json      its files and packages, for the install command
│   └── examples           live demos on its docs page
│       ├── demo.tsx       every state, for /lab and check-fresh
│       ├── preview.tsx    the example at the top of the docs page
│       └── parts          pieces the examples share, such as a made-up app
└── shared                 copied once per project
    ├── butter-motion.ts   shared springs
    ├── utils.ts           cn()
    ├── registry.json      these files, for the install command
    ├── hooks              hooks two or more components use, copied to hooks/
    │   └── use-*          a folder for each hook, with its test
    └── tokens.css         colors and radius
docs                       pages that aren't about one component
src                        the website, never copied
├── app                    pages and URLs; each page keeps its own code beside it
│   ├── (home)             the home page at /; _components has a folder per section
│   ├── components         /components; _components has the gallery, its search and catalog.ts
│   ├── changelog          /changelog and its feed; _entries.ts holds the entries
│   ├── docs               the docs pages; _mdx has what pages can show, such as previews
│   ├── preview            examples on a page of their own, for the docs' phone frame
│   ├── lab                every state of every component, in development only
│   └── llms               the docs as Markdown for AI tools
├── shell                  shared by every page: navigation, footer, headings, links
└── lib                    the docs pages, their Markdown for AI tools, and the site's addresses
scripts                    check-fresh, check-llms, changelog-pictures
tests                      shared test code, never copied
├── setup.ts, helpers.ts   setup and helpers for the fast tests
├── motion.ts              turns "Reduce Motion" on in any test
├── browser                setup, helpers and commands for real-Chrome tests
├── *.test.ts              checks on the whole repo, such as the registry.json files
└── react-18               React 18, only to run the component tests on it
```

## Rules

- A file and its test sit together in a folder of their own, such as `gallery/gallery.tsx` and `gallery/gallery.test.tsx`. A page keeps its test beside it. A file without a test doesn't need its own folder.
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

People add a component with a command, or copy it by hand from its docs page. Both put the same files in the same places. There is no package to install.

### With the CLI

`npx shadcn@latest add https://butterui.dev/r/<name>.json` reads one file from the website, with the code of a component, where to save it and the packages it needs. `pnpm build` makes these files in `public/r/`, with the `shadcn build` command, from the `registry.json` at the root of this repo. That file points to a `registry.json` in each component's folder, which lists the component's files. A new component can be added once the website with it is live. We use the shadcn tool because many projects already know it. It's a dev dependency here, only to build these files. People don't need shadcn/ui.

The lists are in shadcn's [registry](https://ui.shadcn.com/docs/registry/getting-started) format. They name each other by their website address. The older command, `npx shadcn@latest add marhatta/butterui/<name>`, still works. `https://butterui.dev/r/registry.json` lists every item, for `npx shadcn@latest list` and `search`.

- Every component depends on `setup`: the springs, the colors and `cn`. The tool skips files that are already there.
- A list can only name files in its own folder. So `setup` and each shared hook are items in `components/shared/registry.json`, and a component names the ones it needs in `registryDependencies`.
- Items use the types `registry:item` and `registry:file`. They keep our code exactly as written. Other types set up shadcn/ui first and rewrite imports.
- `components/shared/utils.ts` has the same text as the one shadcn/ui adds, so the tool doesn't ask to replace it. That's why Biome doesn't format it.

`pnpm test` fails when a `registry.json` is missing a component, file or package. `pnpm check:fresh` checks them with shadcn's own validator, then adds every component to a new Next.js app with the real install command and builds it.

### By hand

People set up a project once, as described on the Installation page (`docs/installation.mdx`):

1. Install `motion`, `lucide-react`, `clsx` and `tailwind-merge`.
2. Copy `butter-motion.ts` to `components/butterui/`, and `utils.ts` to `lib/`. Both are in `components/shared/`.
3. Paste `components/shared/tokens.css` into their global CSS file.

After that, people copy each component from its docs page. A single-file component is saved as `components/butterui/<name>.tsx`. A component with more than one file (such as its own hook or parts) is saved as a folder, `components/butterui/<name>/`, with the same files it has here. Each file does one job (see "Code standards" in `CONTRIBUTING.md`). No barrel (`index.ts`) files.

A hook that one component uses lives in that component's folder, is imported as `./use-*`, and is shown on that component's page. When a second component needs it, it moves to `components/shared/hooks/` (imported as `@/components/butterui/hooks/use-*`) and each component page that uses it shows it, folded, under "Shared hooks". Hooks have no pages of their own, so people don't mistake them for general tools. `pnpm test` fails if a page is missing its command or a file its component imports.

Components import `@/components/butterui/butter-motion`, `@/components/butterui/hooks/use-*` and `@/lib/utils`, the paths they have after copying. Everything ButterUI owns lands in the user's `components/butterui/`; only `cn` stays in `lib/`, where most projects already have it. In this repo, `tsconfig.json` points those paths at `components/shared/`. Each shared hook has its own line there, and in `tests/react-18/tsconfig.json`, so add one when you add a hook. `@/components/*` points at `components/`, and other `@/` paths point at `src/`.

## Docs and AI tools

Docs pages are MDX files. Fumadocs reads guides from `docs/` and each component's `docs.mdx` from `components/` (see `src/lib/source.ts`).

The site also serves every page as plain Markdown, which AI coding tools read more easily than HTML:

- `/llms.txt` lists every page.
- `/docs/<page>.md` is one page, with every file to copy written out in full.

Both come from `src/lib/llms.ts`, served by `src/app/llms/`.
