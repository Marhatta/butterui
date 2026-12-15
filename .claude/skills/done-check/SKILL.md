---
name: done-check
description: Check a ButterUI component against the definition of done and report evidence for each item. Use before saying a component is finished, before opening its pull request, or when asked whether something is done.
---

# Done check

A component is done when every item in the definition of done (in the "Code standards" section of `CONTRIBUTING.md`) has evidence behind it. "Should work" is not evidence. Output, a screenshot or a file reference is.

Take the component name as the argument. Read its `spec.md` first; the spec defines what "all states" means.

## How to report

One table, one row per item:

| Item | Status | Evidence |
| --- | --- | --- |
| ... | pass / fail / not checked | command output, screenshot path, or file:line |

"Not checked" is an honest answer. Use it rather than guessing, and say what's needed to check it. Never mark something pass because the code looks right.

End with the fails and not-checked items as a short list of what to do next.

## Items

> TODO after scaffolding: replace each `<fill in>` with the real command.

1. **Spec matches.** `spec.md` exists and the code does what it says. Check them by hand.
2. **All states.** Each transition in the spec's table has a test. Run `<fill in: test command>` and quote the result. Then force slow (5 s+) and failing paths in the demo and screenshot each.
3. **Async states** (if async). The component shows each status the app passes in and blocks presses while busy.
4. **Keyboard and screen reader.** Walk the spec's key map in the browser. Run the axe check: `<fill in: e2e/axe command>`. Check live-region announcements with VoiceOver or the accessibility tree.
5. **Targets and focus.** Interactive targets at least 44px. Focus ring visible in both themes.
6. **Reduced motion.** OS setting on, run through every transition, screenshot one. Nothing essential lost.
7. **Light and dark at 320, 768 and 1280.** Six screenshots.
8. **Throttled CPU.** 4x throttle in DevTools, run the main transitions, note any dropped frames.
9. **Types and lint.** `<fill in: typecheck>` and `<fill in: lint>` clean. No `any`, no unexplained `as`.
10. **Repo checks.** `<fill in: repo check script>`: no hex outside `tokens.css`, no `components/` to `src/` imports, docs page present.
11. **Size.** `<fill in: size check>` under budget (5 kB gzipped without `motion`).
12. **Fresh-app copy.** `pnpm check:fresh` copies the files into a clean Next.js app and builds it. `pnpm check:browser` (with `pnpm dev` running) checks the `/lab/async-button` page. Don't run either yourself unless asked: remind the user to run both once the tests pass.
13. **Theming.** Override only `--butterui-*` in the demo and confirm it looks right.
14. **Docs and index.** Docs page, `llms.txt` line and landing demo exist.
15. **Explainable.** List the files and offer to walk the person you're working with through any they want. They mark this one, not you.

## Rules

- Run the checks; don't just read the code.
- If a check can't run yet (tooling not set up), mark it not checked and say so.
- Don't fix things during the check. Report first, then ask whether to fix.
