---
name: docs-voice
description: How ButterUI writing should sound. Use when writing or editing any Markdown or MDX in the repo (docs pages, README, changelogs, component descriptions, commit and PR text).
---

# Docs voice

Public docs follow the conventions of shadcn/ui, Radix Primitives and Motion. When unsure how to phrase or structure something, check how those repos do it and match it. The reader is a developer who wants to use or contribute to ButterUI. They want facts and steps, not opinions or persuasion.

## Reference patterns

- **README:** the logo, a one or two sentence description, links, one still image of real components, About, Getting started, then `Documentation`, `Contributing` and `License`. Facts only. No moving images, badges or taglines. The image is in `public/readme/`, in light and dark. (shadcn/ui, Motion)
- **CONTRIBUTING.md:** a short thank-you, "About this repository" (tooling bullets), "Structure" (tree plus a Path / Description table), "Development" (fork, clone, branch, install, run as `###` steps with commands), how to add components, commit convention, how to request components, testing. (shadcn/ui, Motion)
- **Guide pages (Theming, Use with AI, Accessibility):** plain docs. Short text, and code or prompts to copy. No pickers, builders or tabs that people have to work out first. A demo only where words can't show it, such as what a screen reader says. AI prompts are detailed: what to read first, the steps, when to ask, and what to check at the end.
- **Principles or guide docs:** a short vision paragraph, then principles as headed bullet lists. Neutral and declarative. (Radix philosophy.md)

## What it sounds like

- **Plain, neutral and polite.** "Please read the contributing guide." "We're happy to have you here." No jokes, no attitude, no clever asides.
- **Lead with the point.** The first sentence says what this is or what to do.
- **Declarative facts.** "Components use `font-sans`, so they inherit the host app's fonts." Not "Our fonts never ship to users."
- **Specific over general.** "Retries three times, then shows the error inline" beats "robust error handling".
- **Steps as commands.** Show the command in a code block instead of describing it.
- **Simple English.** Write so that someone whose first language is not English can follow it. Short sentences and everyday words: use, not utilize. Explain a technical word the first time, if a new developer might not know it.
- **Like a colleague explaining it.** Say why someone needs a thing before how it works. Short sentences still have to follow on from each other, with words such as "so", "because" and "then". Read it aloud: if it sounds like a list of facts, join them up.

  | Sounds like a machine | Sounds like a person |
  | --- | --- |
  | "`debounceMs` is how long typing must pause before a save. Use more than 800 for long text." | "`debounceMs` is how long people have to stop typing before it saves. The default is 800. Go higher for long text, or when a save is slow or costly." |
  | "Each field has its own status." | "Give each field its own status. If they share one, saving the title also shows \"Saved\" under the bio." |
- **"We" for the project, "you" for the reader.** Never name individual maintainers.
- **Public means public.** No plans, pricing, roadmaps, internal decisions or personal notes. Those go in the git-ignored `private/` folder.

## What gives writing away as generated

Cut these on sight:

- Openers and closers: "In today's fast-paced...", "Let's dive in", "In summary", "Happy coding!"
- Puffery: seamless, robust, powerful, elegant, cutting-edge, blazing fast, delightful, effortless, leverage, empower, elevate, unlock, supercharge.
- Hedges stacked on hedges: "can potentially help to", "may in some cases".
- Rule-of-three lists where two items would do, or where the third is filler.
- "It's not just X, it's Y." "Whether you're a beginner or an expert..."
- Bold on every other phrase. Emoji in headings. Headings for sections that are one sentence long.
- Restating the heading in the first line under it.
- Rows of clipped sentences with no subject or no link between them: "Takes a list. Shows a dot. Needs an id." Short lines like this are fine only in the Features list.
- General advice that fits any app, such as "check everything on your server". Name the one thing that can go wrong here, next to its code.
- Explaining things the reader obviously knows (what React is, what a button does).
- Em-dash chains. Use a period or a comma.
- Ending a section by summarising what it just said.

## Shape

- Tables for anything with columns: states, props, keys, tokens, comparisons.
- Code over description when code is shorter.
- Lists only for things that are actually parallel. Otherwise, a paragraph.
- One component, one page. Its recipes and warnings stay on that page, because a second page in the sidebar looks like another component. There is no general Security page.
- A page is as long as it needs to be. Most component pages need less than you think.

## Different documents

| Kind | Reader | Notes |
| --- | --- | --- |
| Component docs page | developer evaluating or copying | Demo first, then the code, then the details they'll hit, in the order under "Docs page" in `CONTRIBUTING.md`. Keyboard map and reduced-motion note are not optional. |
| Internal notes (plans, decision records) | maintainers only | Kept out of the public repo. Context, decision, why, cost, and options considered when an alternative really lost. Under a page. Dated. |
| README | someone who's never heard of us | Calm and professional. Show the components, say what ButterUI is, then how to start. Link out for the details. |
| Landing copy | someone who's never heard of us | Concrete claims they can check in ten seconds. Show, then tell. |
| Changelog | someone who copied an older version | What changed, why, and what they need to edit in their copy. Add a link only when a page is really about that change, and a picture only when it shows something words can't. |
| Commits and PRs | reviewer | Conventional commit subject. Body says why, not what the diff already shows. |

## Before you finish

Put it next to the equivalent file in shadcn/ui, Radix or Motion. If ours sounds more opinionated, more clever or longer, cut it back. Then check the list above.
