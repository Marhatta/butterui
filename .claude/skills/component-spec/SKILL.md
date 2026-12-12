---
name: component-spec
description: Write or revise a ButterUI component's spec.md before any code exists. Use when starting a new component, when a component's states or keyboard behaviour change, or when asked to "spec" something.
---

# Component spec

`spec.md` is the contract. Code follows it, tests check it, docs quote it. The maintainer approves it before a single line of `.tsx` gets written.

It lives at `registry/components/<name>/spec.md`. Read `docs/code-standards.md` and `docs/design.md` first if you haven't this session.

## Before writing

- If you have the internal planning docs (catalog, roadmap), check what they already say about this component.
- Look at how two or three serious products handle the same moment (Linear, Vercel, Stripe, GitHub). Note what they get right about failure and slowness, not how they look.
- If the name isn't settled, raise it now. Published names never change.

## Sections

Use these headings, in this order. Skip a section only if it truly doesn't apply, and say why in one line.

1. **Purpose.** One or two sentences: the moment this handles and why a team would rather copy it than build it.
2. **Use when / avoid when.** Two short lists. These become `meta.useWhen` and `meta.avoidWhen` in the registry entry, so write them for an AI tool choosing between components.
3. **Anatomy.** The parts, their native elements, and which ones the user can style through `className`.
4. **API.** A TypeScript props type. Native props pass through. Support controlled and uncontrolled where state is user-facing. Reuse prop names from existing components (`open`, `onOpenChange`, `disabled`, `value`, `onValueChange`).
5. **States.** A discriminated union, plus a table of every transition: from, event, to. Async components must cover idle, pending, success, error, retry and cancel. Say what happens on a double submit, an unmount mid-request, and a stale response.
6. **Keyboard and screen readers.** Key map table. Roles, labels, live-region announcements for each state change. Focus: where it starts, where it goes after success, error and close.
7. **Motion.** Per transition: what moves (transform or opacity only), which spring from `butter-motion.ts`, and what happens if it's interrupted halfway. Then the reduced-motion version of each.
8. **Layout.** Behaviour at 320, 768 and 1280. Touch targets at least 44px.
9. **Tokens.** Which `--butterui-*` tokens it reads. No new tokens without the maintainer's approval.
10. **Edge cases.** Slow network (5 s+), offline, very long text, RTL, empty data, 100+ items if it's a list.
11. **Open questions.** Anything you're unsure about. Don't guess silently.

## Style

Short sentences. Tables over prose for states, keys and transitions. No marketing language: this is a working document for the person building it. Follow the `docs-voice` skill.

## When done

Show the spec to the person you're working with and stop. List the open questions at the top of your message. Don't create `<name>.tsx`, tests or demos until they say go.
