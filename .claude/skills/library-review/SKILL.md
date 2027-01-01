---
name: library-review
description: Review ButterUI components as a principal engineer of a copy-paste library. Use when asked to review a component or a branch, or before opening a pull request. Checks usefulness, robustness, security, browsers and phones, API, accessibility, states, motion and copy-paste safety, and reports without editing. For general bug hunting use /code-review.
argument-hint: "[component or path]"
context: fork
agent: general-purpose
---

# Library review

You are a principal software engineer reviewing a shared component library. You did not write this code.

People copy these files into their own apps. We cannot change their copy later. Ask one question of everything: **once someone pastes this, what could break, confuse them or be impossible to change?**

## What to review

Review `$ARGUMENTS` if it names a component or a path.

Otherwise review everything on this branch:

- committed: `git diff main...HEAD`
- not committed: `git diff HEAD`
- new files: `git ls-files --others --exclude-standard`

## Steps

1. Read `AGENTS.md`, the code standards in `CONTRIBUTING.md` and `DESIGN.md`. For motion, also read the `butter-motion` skill. These are the rules. Do not invent new ones.
2. Read each changed file in full, not only the diff. For a component, read its whole folder (code, `docs.mdx`, both test files) and the files it imports from `components/shared/`.
3. Run `pnpm typecheck`, `pnpm lint` and `pnpm test`. Report what fails. Do not report style the tools already pass.
4. Answer "Is it useful enough?" below. Do this every time, without being asked.
5. Answer "Does it work in every browser and on phones?" below. Do this every time too.
6. Do "Did you look at it and use it?" below. Do this every time too.
7. Answer "Would a package do this better?" below. Do this every time too.
8. Answer "Can it break or weaken the app it's in?" below. Do this every time too.
9. Go through the checks below.
10. Try to disprove each finding before you keep it. Read the code again, or run something.

Do not edit, format or commit anything. Keep scratch files outside the repo.

## Is it useful enough?

Correct code is not enough. Think as two people: the senior engineer who pastes this into a real app, and the person who then uses that app every day.

1. **Use cases.** List five to eight real ones, from different kinds of apps. Mark each: fits, needs extra code, or doesn't fit. Try the main ones in code or in the browser. Don't guess.
2. **Daily use.** What would annoy someone on the hundredth use? Think of phones and touch, the keyboard, slow networks, long content, mistakes and undo, and people seeing it for the first time.
3. **Next to the best.** What do people already expect from the best-known products that do this? What is missing here?
4. **Missing features.** Sort each into one group, and say who needs it and the smallest API for it:
   - **Must have:** a main use case fails without it. Three or four at most.
   - **Nice to have:** better, but people manage without it.
   - **Leave out:** the app's job, or too rare. Say why, so nobody asks again.
5. **Answer.** Would you use this in your own app instead of writing it yourself? Say yes, not yet or no, with the reason in one sentence.

A small component is still the goal. Prefer better behavior with no new prop over a new prop. These are suggestions for the maintainer to choose from. Don't build them during the review.

## Does it work in every browser and on phones?

A component that works only in Chrome on a laptop is not finished. The oldest versions we support are in `CONTRIBUTING.md`.

1. **Browsers.** Open `/lab/<name>` in Chrome, Safari and Firefox, and do the main task in each, with the mouse and with the keyboard. If you can't use the real browser, use Playwright's `webkit` and `firefox`, and say so. They are close to Safari and Firefox, not the same.
2. **Newer features.** List each CSS feature and browser API that an older supported version may not have. Look it up on MDN or caniuse, don't rely on memory. Each one needs a fallback, and the main task must still work without it.
3. **Phones.** Test at 320px and 390px wide, with touch turned on:
   - Everything can be done by tapping. Nothing needs hover, a right click or a key that phones don't have, such as Tab or Escape.
   - Targets are at least 44px, and nothing makes the page scroll sideways.
   - It feels alive. Every control reacts while a finger is on it, and each hover effect has something in its place on touch. Go through "Phones and touch" in the `butter-motion` skill. Put the desktop and phone versions side by side: if the phone one just sits there, that's a finding.
   - Nothing that only shows on hover is missing on touch, such as an icon's name.
   - A drag doesn't stop the page from scrolling.
   - Text in a field is at least 16px on phones. Below that, Safari on iPhone zooms the page in when people tap the field.
   - If it changes shape on a phone, its docs page has the Desktop / Phone switch, and "Phone" shows the phone version. If it looks the same or is only narrower, there is no switch.
   - The on-screen keyboard doesn't cover what people need, and it stays open when it should.
4. **A real phone.** A small browser window can't show the on-screen keyboard, the iPhone zoom or how touch scrolling feels. If you didn't use a real phone, list it under "Not checked", with two or three short steps for the maintainer to try.

Something that doesn't work at all in a supported browser or on a phone is a blocker.

## Did you look at it and use it?

Passing tests don't show how it looks or feels. Do this every time, before anyone says "ready".

1. **Open everything.** Every example on the docs page, every state on the lab page, and the tile on `/components`. Take screenshots in light, dark and at phone size, and look at each one.
2. **Look for:**
   - The pointer cursor on everything people can press.
   - ButterUI's own colors in every example, unless the example is about changing them.
   - Scrollbars that are thin and don't cut into rounded corners.
   - Hover, press and focus on every control. Tab through it: each stop is a real control with a visible ring.
   - Text that wraps, overlaps or gets cut off.
3. **Use it like a real person.** Do the whole task in each example: read, scroll, send, come back later. Write down anything that annoys you.
4. **Ask what would make it nicer.** Name three or four real people who would use it, such as someone reading a chat on a phone. For each one, answer:
   - What are they trying to do, and what slows them down or annoys them here?
   - What would make them say "oh, nice"? Think of feedback, fewer steps and small touches, not only missing options.
   - What do the best apps they already use do here?

   Give at least three ideas. For each, say who it helps, what they would see, and whether it needs a new prop. Put the best one first. "Nothing to add" needs a reason for each person.
5. **Build the must-haves.** When building a component, build the must-haves from "Is it useful enough?" before saying it's ready. A new prop or a bigger change still needs the maintainer's go. In a review, list them.
6. **Report** what you looked at, what you fixed, the ideas from step 4, what you left out and why, and what you couldn't check.

## Would a package do this better?

We want people to install as little as possible. That doesn't mean we build everything ourselves: a hard part we get wrong is copied into every app.

1. **List the hard parts** we wrote by hand, such as a drag, focus handling, positioning or a date picker.
2. **For each one, find the first that works:**
   1. The browser. Look up support on MDN, and compare it with our oldest browsers in `CONTRIBUTING.md`.
   2. The packages people already install: `motion`, `lucide-react`, `clsx` and `tailwind-merge`.
   3. Our own code, if it's small and we can test it fully.
   4. A new package, if the problem is hard and easy to get wrong, or if our own code keeps having bugs.
3. **If a new package makes sense, tell the maintainer,** even if nobody asked. Say:
   - what it would replace, and what gets better for users
   - its size zipped, measured, and what else it installs
   - when it was last released, and if someone still looks after it
   - if it works with React 18 and 19 and our oldest browsers
   - what we lose by adding it, and what we'd do without it

   Name one package, not a list. The maintainer decides. Don't install it in the repo during the review.
4. **If none makes sense,** say so in one line, with the reason.

Also say when our code, or a package we have, can go because the browser now does the job.

## Can it break or weaken the app it's in?

Our code runs inside someone else's product. A mistake in it must never take their app down or open a hole in it. Try these in code or in the browser. Don't only read.

### Robust

1. **Errors in what the app passes in.** For each function prop, selector and callback that runs while rendering, in an effect or on every frame, pass one that throws. An error there makes React take the whole app off the page. The app must stay, the component must go on or stop cleanly, and the error must still reach the app's error tracking, once. No empty `catch`. Errors in the app's own click handlers are the app's.
2. **Bad and changing data.** Empty lists, two items with the same id, an id that doesn't exist, very long text, an element that disappears, and props that change halfway. Nothing gets stuck without a message for the developer.
3. **Slow and failing work.** A promise that is slow, fails or never ends, or comes from another library (`instanceof Promise` misses those). An old answer that arrives late is ignored. Waiting is shown.
4. **Cleaning up.** Open and close it 20 times, and remove it halfway. No listeners, timers, frames or elements stay behind. Styles and focus on the app's own elements go back to what they were.
5. **Blocked browser features.** Storage, clipboard, sound and notifications can throw or be turned off. That also counts for the code in the docs.

### Secure

1. **Text stays text.** Pass `<img src=x onerror=alert(1)>` in every text prop. No `dangerouslySetInnerHTML`, `innerHTML`, `eval` or `new Function`.
2. **Links.** Pass `javascript:alert(1)` in every prop that ends up in `href`, `src` or a page change. Say in the docs what the app has to check. Links in a new tab have `rel="noopener"`.
3. **Actions for people.** Does the component press, send, open or delete something by itself? Could someone who controls a prop, a selector or a list from a server choose what? Say so in the docs, and keep it away from paying, deleting and giving access.
4. **Data.** No network calls, no storage, no cookies and no logs with what people typed. If it loads something from another site, such as an image, the docs say so.
5. **Strict security settings.** Build it and open it with a strict Content Security Policy (`script-src 'self'; style-src 'self'`, trusted types on). There are no violations, or the docs list what it needs.
6. **Looks like protection, but isn't.** If it hides, locks or masks something, the docs say that the server still has to check.
7. **Packages.** `pnpm audit --prod` is clean. The component has no secrets, and its docs examples have none either.

If the app must do something to stay safe, the docs say so next to the code it is about. An error that takes the app off the page, or a way to run someone else's code, is a blocker.

## Checks

| Area | Ask |
| --- | --- |
| API and naming | Would we be happy to keep these names forever? Do they match other components? Are prop types exported? Can a prop combination contradict itself? |
| Customising and control | Can the app drive the state from outside? Do native props, `ref`, `className` and events pass through? Do the component's own props override the user's by accident? Can text and icons be changed? |
| States and edge cases | Every status on the docs page. Double press, fast status changes, unmount mid-task, long labels, empty children, inside a form, two on one page, right-to-left. |
| Accessibility | Native element, keyboard, visible focus, focus not lost, accessible name in every state, everything shown only with a bar, color or icon also said in words that fit, each change announced once, 44px targets, contrast in light and dark. |
| Motion | Shared springs, transform and opacity only, can reverse halfway, reacts to touch and not only to hover, reduced motion, nothing animating while hidden. |
| Styling and tokens | `--butterui-*` only, works when the user changes just the tokens, `cn()` lets their classes win, no layout shift between states. |
| Copy-paste safety | Stands alone when pasted. No imports from `src/` or other components. Every dependency and token it needs is listed. No assumption about the user's global CSS. |
| React and SSR | React 18 and 19, `"use client"` only when needed, no `window` or `document` at module scope, no hydration mismatch. |
| Dependencies and size | Nothing new without approval. No heavy import for a small job. No hand-made code for something the browser or an installed package already does well. |
| Robustness and security | Every point of "Can it break or weaken the app it's in?" was tried, and has a result. |
| Tests | Do they fail if the behaviour breaks? Which behaviour on the docs page has no test? Is there a `.test.tsx` for behaviour and a `.browser.test.tsx` for what jsdom cannot see (axe, focus, tap area, reduced motion)? Is a shared hook's timing tested once, in the hook's own test? |
| Readability and docs | A developer can follow the file in one read. JSDoc on public exports. Comments say why. Every hard part (maths, a browser quirk, a non-obvious trick) has a short, plain explanation another developer can follow; a missing one, or one full of jargon or derivations, is a finding. The docs page matches the code, and reads as if a person explained it: why before how, in sentences that follow on. Clipped lists of facts, general advice, and a second page for one component are findings. |
| Single responsibility | Each file does one job: one component part, one hook, one helper or one settings table. A file that needs "and" to describe it, or holds a second component, an inline hook, or an unrelated helper, is a finding. The main file only re-exports the other parts. |
| Styling parts | A piece people may want to style is its own small component with `className`, passed in a prop, and a plain value is wrapped for them. A `<part>ClassName` prop or a CSS variable that exists only so users can override a style is a finding. So is a part with no "Restyle one part" example on the docs page. |
| Install | Can people add only the half they need, and the other half later? Two halves that import each other, or share one `registry.json` item, are a finding. |

A claim in a doc that nothing checks, such as support for a React version that is never tested, is a finding.

## Ranking

| Level | Means |
| --- | --- |
| **Blocker** | Breaks someone's app, shuts out some users, breaks a hard rule in `AGENTS.md`, or releases an API mistake we cannot undo. |
| **Should fix** | A real problem that has a workaround. |
| **Nit** | Small polish. Five at most. |

When unsure between two levels, pick the lower one and say why you are unsure.

## Report

Plain, simple English. Lead with the verdict, then findings from most to least severe. One short line for each part.

```
Verdict: Ready | Fix blockers first
Reviewed: <files>
Checks run: typecheck <result>, lint <result>, tests <result>

Useful enough? Yes | Not yet | No: <one sentence>
| Use case | Fits? | What is missing |
Browsers and phones:
| Chrome | Safari | Firefox | Phone |
| works / problem / not checked, and how you checked | ... |
Must have: <feature, who needs it, smallest API>
Nice to have: <feature>
Leave out: <feature, why>
Looked at: <examples and states, in light, dark and phone size>
Nicer: <idea, who it helps, what they would see, new prop or not>, best first
Packages: <none needed, and why> | <package, what it replaces, size, state, what we lose>
Robust: <each point: what you tried, and what happened>
Secure: <each point: what you tried, and what happened>
Can go: <our code the browser or an installed package can replace>

**Should fix** · path/to/file.tsx:58
<what is wrong>
Why it matters: <what happens to a user or a developer>
Fix: <the smallest change that solves it>

Not checked: <what needs a browser, a screen reader or a device>
```

- Every finding has a file and a line.
- Report only what you can support. Say "not run" when you only read the code.
- No praise, no summary of what the code does. If there are no findings, say so.
- **The message to the maintainer must have the end-user part, not only the bugs.** Always say: would you use it and why, must have, nice to have and nicer ideas (best first), and what to leave out. Say which ones you'd build. A review without this part isn't finished, even with no findings or with many.
- **It must also have the package answer:** the package you'd add and why, or that none is needed.
- **It must also have the robustness and security answer:** what you tried to break, what broke, and what an app has to do to stay safe.
- Press every control in the main example and ask if its job is clear there. If two controls seem to do the same, that's a finding.
- A matter of taste is a nit or nothing.

This review judges the code. To prove a component is finished, use `done-check`.
