# CLAUDE.md

Guidance for working in this repository. Read the READMEs it links to for detail; this file only holds what is easy to get wrong.

## What this repository is

A pnpm workspace (no Nx) with two packages:

- `packages/ui` is the published `@api7/ui-components`: React components on Base UI and Tailwind CSS v4, shipped as ESM with a precompiled stylesheet. See [its README](packages/ui/README.md).
- `packages/storybook` is private and never published. See [its README](packages/storybook/README.md).

Releases are driven by Changesets. See [CONTRIBUTING](CONTRIBUTING.md).

## Commands

Run from the repository root.

- `pnpm build` builds the library into `packages/ui/dist`.
- `pnpm test` builds, then runs the library tests and the Storybook tests.
- `pnpm lint`, `pnpm typecheck` (builds first), `pnpm format` (check) and `pnpm format:write`.
- `pnpm changeset` records a release note.
- `pnpm --filter @api7/ui-components tokens` regenerates `src/theme.css` and `packages/storybook/.storybook/story-theme.css`.

Browser tests need Chromium: `pnpm --filter @api7/ui-components exec playwright install chromium`.

## Rules that are easy to break

- **Stories use the public exports only.** Import from `@api7/ui-components`, `/form`, `/data-table`, `/tokens` or `/styles.css`, never from a source path or the `@/` alias. `packages/storybook/test/public-imports.test.ts` enforces this. A story that needs something unexported means the library is missing an export.
- **Every change to the published package needs a changeset.** CI runs `changeset status` and fails without one. The package is `0.x`: a renamed or moved export is simply replaced, with no deprecated alias, and the changeset says so.
- **Never edit generated files.** `src/theme.css` and `story-theme.css` come from `src/tokens/`, and freshness tests fail when they are stale.
- **Class and variable prefixes.** Library utilities carry `asu:` and variables carry `--asu-`. `src/prefix.test.ts` checks the classes. Raw palette steps are allowed only in Badge (`src/theme-classes.test.ts`); everything else uses semantic tokens.
- **Every styled element lives inside a `[data-slot]` element.** The CSS reset in `src/reset.css` is a scoped copy of Tailwind's preflight and only reaches `[data-slot]` and its descendants. `src/test/setup.ts` fails a test that renders styled markup outside one.
- **Do not restyle a component for one page.** Adjust at the place of use, or add an optional prop to the component. Component layouts follow the legacy API7 EE console, not shadcn or Base UI examples.
- **The package is ESM-only** and keeps `"use client"` on component modules. Do not add CommonJS output or strip the directive.
- **Public API changes are deliberate.** Anything exported from an entry point is public. Adding a subpath means updating `tsdown.config.ts`, `exports` in `packages/ui/package.json`, and the README.

## Gotchas

- Storybook consumes `packages/ui/dist`. Build the library before running Storybook tests, or you test stale output.
- All Storybook tests in one Chromium process need more than 4 GB. On a limited machine run `vitest run --project storybook --maxWorkers=1 --shard=N/6` for N from 1 to 6.
- `axe-core` is pinned to 4.13.0 in `pnpm-workspace.yaml`. Newer axe reports a real Calendar accessibility problem. Remove the pin only together with the fix.
- `changeset init` is interactive and hangs without a TTY. Write `.changeset/*.md` by hand when needed.
- The first Vite run after a lockfile change re-optimizes dependencies and can stall a browser test run once. Run it again.
- Pull requests created by the release workflow get no automatic CI, because events caused by `GITHUB_TOKEN` do not start workflows. `release.yml` starts `ci.yml` by hand for that branch. Do not replace this with a personal access token.
- npm publishing uses Trusted Publishing (OIDC). There is no `NPM_TOKEN`, and `setup-node` is deliberately used without `registry-url`.

## Writing

- Code comments are English, full sentences, joined with commas and periods. Do not use dashes to join clauses.
- Prose in READMEs, commit messages and pull request descriptions is not hard-wrapped.
- Each README sits next to the code it describes and covers only that module. A parent README is an outline: it says what a reader needs to understand and links to the section that explains it. Change the README in the same change as the code.
