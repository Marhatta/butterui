# Contributing

Thanks for your interest in contributing to ButterUI. We're happy to have you here.

Please follow our [code of conduct](./CODE_OF_CONDUCT.md) when you take part.

Please take a moment to review this document before submitting your first pull request. We also recommend checking open issues and pull requests to see if someone else is already working on something similar.

## About this repository

- We use [pnpm](https://pnpm.io) for development.
- The website and docs are a single [Next.js](https://nextjs.org) app using [Fumadocs](https://fumadocs.dev).
- Components are distributed as source code, added with a command or copied from the docs.
- All contributions are released under the [MIT license](./LICENSE) and stay free.

## Structure

```
components
├── <name>
└── shared
docs
src
scripts
tests
```

| Path                 | Description                                                         |
| -------------------- | ------------------------------------------------------------------- |
| `components/<name>`  | One component: its file, tests, docs page and examples.             |
| `components/shared`  | Files set up once per project: motion presets, hooks, `cn` and tokens. |
| `docs`               | Docs pages that aren't about one component, in MDX.                 |
| `src`                | The Next.js application for the website.                            |
| `scripts`            | Checks outside the test suite, and the changelog's pictures.                             |
| `tests`              | Shared test setup.                                                  |

See [ARCHITECTURE.md](./ARCHITECTURE.md) for how the folders fit together and how components are copied, and [DESIGN.md](./DESIGN.md) for tokens, type and motion.

## Development

### Fork this repo

You can fork this repo by clicking the fork button in the top right corner of this page.

### Clone on your local machine

```bash
git clone https://github.com/your-username/butterui.git
```

### Create a new branch

```bash
git checkout -b my-new-branch
```

### Install dependencies

```bash
pnpm install
```

### Run the website

```bash
pnpm dev
```

The site runs at `localhost:3000`. The docs are at `/docs`, `/lab` lists every component, and `/lab/<name>` shows every state of one.

### Check your work

```bash
pnpm typecheck
pnpm lint
pnpm test
```

`pnpm test` also runs checks in a real browser, so Google Chrome must be installed.

## Components

Each component lives in `components/<name>/`, with its source, tests, docs page (`docs.mdx`) and examples.

When adding or modifying a component, please make sure that:

1. You update the docs page (`docs.mdx`) in the same pull request as the code. For a new component, open an issue first so we can agree on what it does.
2. Your change meets the [code standards](#code-standards), including the definition of done.

Component files are copied straight into other people's apps, so they must not import from `src/` or hardcode colors. Biome checks the imports in CI. Colors are checked in review.

## Code standards

Every file people copy from `components/` should pass code review in someone else's app without changes.

### Code

| Area | Rule |
| --- | --- |
| Files | Single responsibility: one job per file. Each component (such as an item or a separator), hook, helper and settings table gets its own file, named for that job. If you need "and" to say what a file does, split it. Kebab-case names, named exports. A file should read in one sitting: about 200 lines is a sign it does too much. The main file, such as `dock.tsx`, re-exports the other parts, so people import everything from one place. |
| Scope | Components handle UI and UI states only. The app fetches data, submits forms and decides the status. Don't add a status or prop for something the component can't act on by itself, such as being offline. |
| Readability | A blank line between each step. Group related props and class names. Keep each file small, and split by job, not by size alone. |
| TypeScript | `strict` and `noUncheckedIndexedAccess`. No `any`, no unexplained `as`, no `@ts-ignore`. |
| Component API | Native element props pass through, plus `className`. Controlled and uncontrolled both work. Same prop names across components. |
| Parts | When people need to style a piece inside a component, such as a badge, make that piece its own small component (`DockBadge`) with a normal `className`, and let it be passed in a prop (`badge={<DockBadge className="bg-blue-600">New</DockBadge>}`). A plain value still works and is wrapped for you (`badge={3}`). No `<part>ClassName` props and no CSS variables just for overriding styles. To restyle every instance, people edit their copy of the part's file. |
| React | Derive values instead of syncing them with effects. Support React 18 and 19: pass `ref` with `forwardRef`, and do not require a React 19 API. `pnpm test` runs the component tests on both, and `pnpm typecheck` checks the components against React 18's types. |
| State | A discriminated union, never several booleans that can contradict each other. |
| Async | Show the status the app passes in, block presses while busy, and clean up timers on unmount. |
| Errors | Every failure is visible, announced to screen readers and recoverable. No empty `catch`. |
| Announcements | Use the standard patterns, not custom code: `role="alert"` on error text, `role="status"` on a status region, `aria-describedby` to tie text to a field. No state or effects just to control what screen readers hear. |
| Words | Fixed words such as "Saving…" are plain text in the file, where they are used. No prop for translating them: people edit their copy, or swap in their own `t()` calls. Words that change from one use to the next, such as a button's success text, are normal props. |
| SSR | No `window` or `document` at module scope. `"use client"` only when needed. Hydration-safe. |
| Styling | Tokens only (`bg-butterui-*`), `cn()` for classes, no arbitrary hex, no `!important`. |
| Motion | Shared springs. Never animate layout, prefer transform and opacity (small paint-only animations such as an SVG ring are fine). Interruptible, reduced motion handled. |
| Comments | Only for what the code can't explain itself: why it's there, what a value means, when to use it. Hard parts, such as maths, a browser quirk or a non-obvious trick, get a short explanation of what is done and why, in plain everyday words, so any developer can follow it. No formula derivations or long examples. JSDoc on public exports, and a comment on each color token saying what it's for. Never restate the code. No commented-out code or loose TODOs. |
| Abstraction | Every hook is its own file, never inline in the component. A hook one component uses sits in that component's folder (imported as `./use-<name>`). Code used by two or more components goes in `components/shared/`, hooks in `components/shared/hooks/<name>/`, with their test (imported as `@/components/butterui/hooks/<name>`), and the Installation page sets up only what every component needs. Shared hooks have no docs page of their own: each component page shows them, folded, under "Shared hooks" in Install. They are not a public API. Each docs page covers every file its component imports. No wrapper until something besides the original uses it. |
| Dependencies | `motion`, `lucide-react` (icons) and `cn()` by default. Anything else needs a written reason and approval. |
| Types | No deprecated React types or APIs, such as `FormEvent`. |

State example:

```ts
type Status =
  | { kind: "idle" }
  | { kind: "pending"; progress?: number }
  | { kind: "success" }
  | { kind: "error"; message: string };
```

### Repo hygiene

- `main` always builds. One short branch and pull request per chunk.
- Conventional commits, such as `feat(async-button): add retry`.
- No dead files, unused exports, `console.log` or committed secrets.
- Lockfile pins versions. Dependency updates get their own pull request.
- Architecture changes are discussed in an issue before the pull request.
- Copied code doesn't update itself, so every component keeps a changelog describing what changed and how to update an older copy.

### Enforcement

These run on every pull request in GitHub Actions (`.github/workflows/ci.yml`). Run them yourself before you push.

| Check | Catches | Runs |
| --- | --- | --- |
| `pnpm typecheck` | type errors, on React 19 and React 18 types | before finishing, CI |
| `pnpm lint` (Biome) | format, lint, basic accessibility, imports from `src/` in `components/` | on commit, CI |
| `pnpm test` (Vitest) | state and async behaviour in jsdom, on React 19 and 18. Also axe, focus rings, tap areas and reduced motion in real Chrome (`*.browser.test.tsx`) | before finishing, CI |
| `pnpm build` | a site that does not build | CI |
| `pnpm check:llms` | AI Markdown pages with missing code | CI |
| `pnpm check:fresh` | files that do not stand alone: added to a new Next.js app, they must build | CI |
| `pnpm audit --prod` | known security problems in dependencies. Reports only | CI |
| Maintainer review | design, naming, anything the tools miss | every pull request |

### Docs page

Every component page has the same sections, in this order, so people always know where to look:

1. Preview. A component that changes shape on a phone also gets the Desktop / Phone switch (`phone` on `ComponentPreview`). The page adds the install command above it. `<UseWhen>` comes right after it: one sentence on when to use the component, then each reason not to, in a few words. List the page in `docs/meta.json` too, under the same group as in the gallery's `catalog.ts`. List its files in a `registry.json` in the component's folder, and add that file to the `registry.json` at the root, for the install command. `status: new` in the frontmatter adds a "New" tag, and `related` names two components to show at the end.
2. **Features**: four to six short lines on what people get.
3. **Install**: a CLI tab with the install command, a Manual tab with the steps, then the line to paste into an AI tool. In the steps, the main file is shown open. Helper files and shared hooks are folded, one per block.
4. **Usage**: the smallest code that works, as a complete file people can paste. Say what each function of their own does, where the component goes on the page, and how to start it. If that takes more than one move, use numbered steps.
5. **Examples**: one per thing people want to do, and named after it, such as "Show a count". One sentence, a live preview, then the few lines people add to their own code. With more than about eight, start with a "You want to / Use" table.
6. **Real-world examples**: small pieces of real apps in tabs, some with most props and some with only the required ones.
7. **API Reference**.
8. **Accessibility**: what changes with reduced motion, the keyboard table, and what screen readers hear.
9. **Styling**: what people can change, then two folded tables. One has the colors. The other says which text is a prop, and where the fixed words are. If the component has parts, "Restyle one part" shows how to import one and pass it back.
10. **Troubleshooting**: only questions that Usage and Examples don't answer.

"On this page" lists the headings, so people can jump to "Tags" or "Loading and errors". Name each one after what people look for, in a few words. Put `[!toc]` after a heading nobody jumps to, such as an install step or "Screen readers", to keep the list short.

Put a warning next to the code it is about, such as a `key` people need or a link that could run code. Say each thing once. Leave out sizes, springs and how we test. There is no separate page for security or recipes: a warning sits with its code, and an example sits on its component's page.

Write the way you would explain it to a colleague next to you. Say why someone needs a thing before you say how it works, in full sentences that follow on from each other. Read it aloud. If it sounds like a list of facts, join them up.

### Definition of done

- [ ] Docs page written with the component and matches it
- [ ] Real-world examples: a few apps that use the component, some with every prop and some with only the required ones. They live in `examples/`, with the pieces they share in `examples/parts/`, and both the docs page and the lab page show them
- [ ] Works on React 18 and 19
- [ ] All states work, including failure and slow network
- [ ] Keyboard, screen reader labels, 44px targets, reduced motion
- [ ] Light and dark, at 320, 768 and 1280 wide
- [ ] Still smooth on a throttled CPU
- [ ] `<name>.test.tsx` for states and behavior, and `<name>.browser.test.tsx` for real Chrome: axe, focus, tap areas, reduced motion
- [ ] Each test checks one thing a user or developer would notice, with a plain English name. Shared helpers live in `tests/`. A shared hook's rules are tested once, in its own test file, not again in each component
- [ ] `pnpm check:fresh` passes: added to a new Next.js app, it builds
- [ ] Works when the user only changes `--butterui-*`
- [ ] Docs page, `llms.txt` line, landing demo

Supported browsers match Tailwind CSS 4: Safari 16.4, Chrome 111, Firefox 128.

## Commit convention

We follow [Conventional Commits](https://www.conventionalcommits.org): `category(scope): message`.

- `feat`: a new component or feature
- `fix`: a bug fix (reference the issue if there is one)
- `refactor`: a code change that is neither a fix nor a feature
- `docs`: documentation only
- `build`: build setup or dependencies
- `test`: adding or changing tests
- `ci`: CI configuration
- `chore`: anything else

e.g. `feat(async-button): add retry`

## Requests for new components

If you have a request for a new component, please open an issue on GitHub.

## AI assistants

`AGENTS.md` and `.claude/skills/` are part of the repo, so coding assistants follow the same rules as everyone else.
