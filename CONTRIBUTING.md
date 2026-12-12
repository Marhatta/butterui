# Contributing

Thanks for your interest in contributing to ButterUI. We're happy to have you here.

Please take a moment to review this document before submitting your first pull request. We also recommend checking open issues and pull requests to see if someone else is already working on something similar.

## About this repository

- We use [pnpm](https://pnpm.io) for development.
- The website and docs are a single [Next.js](https://nextjs.org) app using [Fumadocs](https://fumadocs.dev).
- Components are distributed in the [shadcn registry format](https://ui.shadcn.com/docs/registry).
- All contributions are released under the [MIT license](./LICENSE) and stay free.

## Structure

```
registry
├── components
├── lib
└── styles
src
├── app
├── components
└── lib
content
└── docs
```

| Path                   | Description                                       |
| ---------------------- | ------------------------------------------------- |
| `registry/components`  | The components. One folder per component.         |
| `registry/lib`         | Shared motion presets and utilities.              |
| `registry/styles`      | Design tokens.                                    |
| `src`                  | The Next.js application for the website.          |
| `content/docs`         | The documentation, written in MDX.                |

See [docs/architecture.md](./docs/architecture.md) for how the registry is built and served.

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

Run commands will be added here once the app is scaffolded.

## Components

Each component lives in `registry/components/<name>/` with its source, a `spec.md`, a demo and tests.

When adding or modifying a component, please make sure that:

1. You update `spec.md` first. For a new component, open a pull request with only the spec so we can agree on states, keyboard behaviour and motion before code is written.
2. Your change meets the [code standards](./docs/code-standards.md), including the definition of done.
3. You update the documentation.

Files in `registry/` are copied straight into other people's apps, so they must not import from `src/` or hardcode colors. CI checks both.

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
