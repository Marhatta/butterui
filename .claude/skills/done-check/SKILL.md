---
name: done-check
description: Check a ButterUI component against the definition of done and report evidence for each item. Use before saying a component is finished, before opening its pull request, or when asked whether something is done.
---

# Done check

A component is done when every item in the definition of done (in the "Code standards" section of `CONTRIBUTING.md`) has evidence behind it. "Should work" is not evidence. Output, a screenshot or a file reference is.

Take the component name as the argument. Read its docs page (`components/<name>/docs.mdx`) and tests first; they define what "all states" means.

## How to report

One table, one row per item:

| Item | Status | Evidence |
| --- | --- | --- |
| ... | pass / fail / not checked | command output, screenshot path, or file:line |

"Not checked" is an honest answer. Use it rather than guessing, and say what's needed to check it. Never mark something pass because the code looks right.

End with the fails and not-checked items as a short list of what to do next.

## Items

1. **Docs match.** The docs page describes what the code does: props, states, keys, motion. Check by hand. Then read it aloud, as the `docs-voice` skill says, and quote any line that sounds like a list of facts.
2. **All states.** Every status has a test in `<name>.test.tsx`. Run `pnpm test` and quote the result. Then force slow (5 s+) and failing paths in `/lab/<name>` and screenshot each.
3. **Async states** (if async). The component shows each status the app passes in and blocks presses while busy.
4. **Keyboard and screen reader.** Walk the key map in the browser. `<name>.browser.test.tsx` runs axe in light and dark; quote the result. Axe can't tell that a meaning is missing, so read the accessibility tree too, in every state, and quote it: each control has a name, and everything people see (a bar, a color, an icon) is also said in words. Read those words as someone who doesn't know the code. "Pressed" for an app that is open is wrong, "open" is right. Check live-region announcements with VoiceOver or the accessibility tree.
5. **Targets and focus.** Interactive targets at least 44px. Focus ring visible in both themes. The browser test covers both; quote it.
6. **Reduced motion.** Fast tests and the browser test cover it. Also run through every transition with the OS setting on and screenshot one. Nothing essential lost.
7. **Light and dark at 320, 768 and 1280.** Six screenshots.
8. **Browsers and phones.** The "Does it work in every browser and on phones?" part of the `library-review` skill was answered for this version. One result each for Chrome, Safari, Firefox and a phone, with how it was checked. Playwright's `webkit` counts as Safari and a phone-sized window counts as a phone only if you say so.
9. **Motion on touch.** With touch turned on, tap, hold and slide on every control. Say what moves for each, and what replaces each hover effect. "Nothing moves" is a fail, unless the docs page says why.
10. **Throttled CPU.** 4x throttle in DevTools, run the main transitions, note any dropped frames.
11. **Types and lint.** `pnpm typecheck` and `pnpm lint` clean. No `any`, no unexplained `as`.
12. **React 18 and 19.** `pnpm test` runs both; `pnpm typecheck` checks React 18's types.
13. **Fresh-app copy.** `pnpm check:fresh` copies the files into a clean Next.js app and builds it. It adds all items together, so if the component has more than one, `tests/registry.test.ts` is what shows that each comes with everything it imports. `pnpm check:llms` checks the AI Markdown. CI runs both; run them yourself before saying done.
14. **Theming.** Override only `--butterui-*` in the demo and confirm it looks right. The browser test checks one token. If the component has parts, paste the "Restyle one part" code from its page and take a screenshot, so you know the classes win.
15. **Docs and index.** Docs page exists, with `<UseWhen>` after the preview, and the component is listed in the docs navigation. Its tile on `/components` is easy to read in light, dark and at phone size. If it changes shape on a phone, the docs preview has the Desktop / Phone switch: open "Phone", use it, and take a screenshot. The changelog has an entry, and its picture shows the whole component, as the `new-component` skill says.
16. **Useful enough.** The "Is it useful enough?" part of the `library-review` skill was answered for this version. Quote the answer. Every must-have feature is built, or the maintainer chose to leave it out.
17. **Looked at and used.** The "Did you look at it and use it?" part of the `library-review` skill was done for this version, and its must-haves are built.
18. **Explainable.** List the files and offer to walk the person you're working with through any they want. They mark this one, not you.

## Rules

- Run the checks; don't just read the code.
- If a check can't run, mark it not checked and say so.
- Don't fix things during the check. Report first, then ask whether to fix.
