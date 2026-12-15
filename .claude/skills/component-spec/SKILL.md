---
name: component-spec
description: Write or change a ButterUI component's spec.md, together with its code. Use when building a new component, when its states or keyboard behaviour change, or when asked to "spec" something.
---

# Component spec

`spec.md` says how a component works. The tests check it and the docs use it. Write it in the same step as the code, so the maintainer reviews both together.

It lives at `components/<name>/spec.md`. Read the code standards in `CONTRIBUTING.md` and `DESIGN.md` first if you haven't this session.

## Before writing

- If you have the private planning docs (catalog, roadmap), read what they say about this component.
- See how two or three good libraries build the same thing (React Aria, Primer, Fluent UI, Base UI). Read their code or specs if you can. Try to do better, especially when things fail or are slow. Looks matter less here.
- If you are not sure about the name, ask now. A name cannot change after release, because people's code and links use it.

## Format

Aim for about 120 lines. Every spec uses these headings, in this order.

1. **Intro** (no heading). What it does, then one line each for **Use when** and **Avoid when**. These become `useWhen` and `avoidWhen` in the docs page's frontmatter.
2. **API.** Examples of use, and only the notes the types cannot show. Use the same prop names as other components. Do not copy the types into the spec. Link to the file that has them.
3. **Behaviour.** Table of each status: what it shows and what a press does. Components handle UI states only; the app runs the task. For a component that waits, cover idle, pending, success and error.
4. **Keyboard and screen readers.** Keys, focus and announcements.
5. **Motion and timing.** Table: what, motion and spring, reduced motion. Then timing rules.
6. **Layout and tokens.** Size, touch targets, right-to-left languages, color tokens. No new tokens without approval.
7. **Done when.** A list of things we can test.
8. **Decisions.** Table: decision, why. While drafting, put unsettled points under **Open questions**.

## Keeping it small

- Follow shadcn/ui: small files, a small API, standard accessibility patterns. Check how shadcn, Radix or React Aria do it before inventing something.
- Only states the component can act on. If the app has to do the work (being offline, resending later), it is not a status.
- No prop only to translate fixed words. They live in the file.
- Announcements use `role="alert"`, `role="status"` or `aria-describedby`. No custom state for screen readers.

## Keeping it true

When behaviour changes, update the spec in the same change.

## Style

Use simple, everyday English that a new developer can follow. Use bullets and tables. One line for each rule, and say it once. Include only what changes how the component is built or tested. Follow the `docs-voice` skill.

## When done

Show the spec with the working component. List any open questions at the top of your message.
