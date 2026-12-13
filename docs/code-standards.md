# Code standards

Every file in `registry/` should pass code review in someone else's app without changes.

## Code

| Area | Rule |
| --- | --- |
| Files | One job per file, kebab-case names, named exports. About 200 lines is the signal to split. |
| Scope | Components handle UI and UI states only. The app fetches data, submits forms and decides the status. |
| Readability | A blank line between each step. Group related props and class names. Keep a component to one or two files. |
| TypeScript | `strict` and `noUncheckedIndexedAccess`. No `any`, no unexplained `as`, no `@ts-ignore`. |
| Component API | Native element props pass through, plus `className`. Controlled and uncontrolled both work. Same prop names across components. |
| React | Derive values instead of syncing them with effects. Support React 18.2 and 19: pass `ref` with `forwardRef`, and do not require a React 19 API. |
| State | A discriminated union, never several booleans that can contradict each other. |
| Async | Show the status the app passes in, block presses while busy, and clean up timers on unmount. |
| Errors | Every failure is visible, announced to screen readers and recoverable. No empty `catch`. |
| SSR | No `window` or `document` at module scope. `"use client"` only when needed. Hydration-safe. |
| Styling | Tokens only (`bg-butterui-*`), `cn()` for classes, no arbitrary hex, no `!important`. |
| Motion | Shared springs, transform and opacity, interruptible, reduced motion handled. |
| Comments | Only for what the code can't explain itself: why it's there, what a value means, when to use it. JSDoc on public exports, and a comment on each color token saying what it's for. Never restate the code. No commented-out code or loose TODOs. |
| Abstraction | Extract on the third repeat. No wrapper until something besides the original uses it. |
| Dependencies | `motion`, `cn()` and `lucide-react` icons by default. Anything else needs a written reason and approval. |

State example:

```ts
type Status =
  | { kind: "idle" }
  | { kind: "pending"; progress?: number }
  | { kind: "success" }
  | { kind: "error"; message: string };
```

## Repo hygiene

- `main` always builds. One short branch and pull request per chunk.
- Conventional commits, such as `feat(async-button): add retry`.
- No dead files, unused exports, `console.log` or committed secrets.
- Lockfile pins versions. Dependency updates get their own pull request.
- Architecture changes are discussed in an issue before the pull request.
- Copied code doesn't update itself, so every component keeps a changelog describing what changed and how to update an older copy.

## Enforcement

These get wired up when the app is scaffolded.

| Check | Catches | Runs |
| --- | --- | --- |
| `tsc` | type errors | before finishing, CI |
| Biome | format, lint, basic accessibility | on edit, on commit, CI |
| Repo script | hex colors, imports from `src/`, missing docs page | CI |
| Vitest, with `userEvent` for clicks and keys | state and async behaviour | before finishing, CI |
| Playwright with axe | keyboard and accessibility failures | CI |
| Size check | over budget (start at 5 kB gzipped, without `motion`) | CI |
| Fresh-app copy | files that do not stand alone | CI |
| Maintainer review | design, naming, anything the tools miss | every pull request |

## Definition of done

- [ ] `spec.md` written with the component and matches it
- [ ] Works on React 18.2 and 19
- [ ] All states work, including failure and slow network
- [ ] Keyboard, screen reader labels, 44px targets, reduced motion
- [ ] Light and dark, at 320, 768 and 1280 wide
- [ ] Still smooth on a throttled CPU
- [ ] Unit tests for state, axe check on the demo
- [ ] Each test checks one thing a user or developer would notice, with a plain English name. Shared helpers live in `tests/`
- [ ] `pnpm check:fresh` passes: copied into a new Next.js app, it builds
- [ ] `pnpm check:browser` passes
- [ ] Works when the user only changes `--butterui-*`
- [ ] Docs page, `llms.txt` line, landing demo

Supported browsers match Tailwind CSS 4: Safari 16.4, Chrome 111, Firefox 128.
