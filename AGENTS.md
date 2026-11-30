# Working in this repository

The rules of this repository, read by every coding agent. Read the READMEs it links to for detail; this file only holds what is easy to get wrong.

## What this repository is

A pnpm workspace (no Nx) with two packages:

- `packages/ui` is the published `@api7/ui-components`: React components on Base UI and Tailwind CSS v4, shipped as ESM with a theme file for the application's own Tailwind CSS. See [its README](packages/ui/README.md).
- `packages/storybook` is private and never published. See [its README](packages/storybook/README.md).

Releases are driven by Changesets. See [CONTRIBUTING](CONTRIBUTING.md).

## Commands

Run from the repository root.

- `pnpm build` builds the library into `packages/ui/dist`.
- `pnpm test` builds, then runs the library tests and the Storybook tests, which run every story in a light and a dark project. On CI it also runs the visual regression projects.
- `pnpm lint`, `pnpm typecheck` (builds first), `pnpm format` (check) and `pnpm format:write`.
- `pnpm changeset` records a release note.
- `pnpm --filter @api7/ui-components tokens` regenerates `src/theme.css`.

Browser tests need Chromium: `pnpm --filter @api7/ui-components exec playwright install chromium`.

## Rules that are easy to break

- **Stories use the public exports only.** Import from `@api7/ui-components`, `/form`, `/data-table` or `/tokens`, never from a source path or the `@/` alias. `packages/storybook/test/public-imports.test.ts` enforces this. A story that needs something unexported means the library is missing an export.
- **Every change to the published package needs a changeset.** The Changeset bot reminds you on the pull request. The package is `0.x`: a renamed or moved export is simply replaced, with no deprecated alias, and the changeset says so.
- **Never edit generated files.** `src/theme.css` comes from `src/tokens/`, and a freshness test fails when it is stale.
- **Components use semantic tokens.** Raw palette steps (`bg-blue-100`) are not allowed in a component, because the palette belongs to the application. Badge reads private `--badge-<color>-bg` and `--badge-<color>-fg` variables. `src/theme-classes.test.ts` checks this, and `src/border-color.test.ts` requires an explicit border color next to every border width, because the library ships no reset that sets one.
- **The library has no CSS prefix.** Classes are plain Tailwind utilities compiled by the application, and theme values are Tailwind variables such as `--color-primary`. Component-private variables have descriptive names, such as `--description-list-label-width`.
- **Dark mode is the `data-theme` attribute and nothing else.** The library never reads `prefers-color-scheme` and has no provider for it. In the generated `theme.css` the `:root` block must stay before the `[data-theme=dark]` block, because both match `<html data-theme=dark>` with equal specificity. `dark:` is allowed only with semantic tokens, and both themes are tested in full (token contrast, every story in two projects). See the [Dark mode section](packages/ui/README.md#dark-mode).
- **Do not restyle a component for one page.** Adjust at the place of use, or add an optional prop to the component. Component layouts follow the legacy API7 EE console, not shadcn or Base UI examples.
- **A new feature leaves the default rendering of existing usage unchanged.** A new prop, variant or branch must not alter the markup, classes or behavior of a component used without it. If a change to the default output is intended, the changeset says what changes. Check an existing story or test before adding a class to a shared part such as a menu or popup.
- **Do not hard-code another component's internals.** A layout that depends on the padding, size or structure of a sibling component, for example a negative margin that cancels a cell's padding, uses a shared constant or sets the value explicitly on the element, and a test fails when the two drift apart.
- **Public props and interface fields have doc comments**, as do new keys in `src/config/messages.ts`. Say what a callback receives and when it is called, not only its type.
- **The package is ESM-only** and keeps `"use client"` on component modules. Do not add CommonJS output or strip the directive.
- **Public API changes are deliberate.** Anything exported from an entry point is public. Adding a subpath means updating `tsdown.config.ts`, `exports` in `packages/ui/package.json`, and the README. The CSS entry is the package root through the `style` export condition, so an application writes `@import '@api7/ui-components'`, and the build copies `src/theme.css` and `src/animations.css` into `dist`.

## Gotchas

- Storybook consumes `packages/ui/dist`. Build the library before running Storybook tests, or you test stale output.
- All Storybook tests in one Chromium process need more than 4 GB. On a limited machine run `pnpm --filter @api7/ui-components-storybook exec vitest run --project storybook-light --maxWorkers=1 --shard=N/6` and the same for `storybook-dark`, for N from 1 to 6. The `vitest` binary belongs to the storybook package, so a bare `vitest` is not on the PATH.
- Visual regression baselines (`packages/storybook/visual/__baselines__`) are made only by the `Update visual baselines` workflow on the CI runner. Never generate or commit them from a workstation, and see the [Storybook README](packages/storybook/README.md#visual-regression).
- `axe-core` is pinned in `pnpm-workspace.yaml` so the story accessibility checks run against one version, and Renovate raises it in its own pull request. A newer axe can add rules that report real problems in components. Fix them in the component, never by holding the version back or skipping the rule in a story.
- `pnpm changeset` (the add command) and `changeset init` are interactive and hang without a TTY. Write `.changeset/*.md` by hand when needed.
- The first Vite run after a lockfile change re-optimizes dependencies and can stall a browser test run once. Run it again.
- The Version Packages pull request, its branch, the tag and the GitHub Release are made with a GitHub App token (`RELEASE_APP_CLIENT_ID`, `RELEASE_APP_PRIVATE_KEY`), never with `GITHUB_TOKEN`, because what the default token does starts no workflow and `ci.yml` would not run on the pull request. `release.yml` does not run the tests, `ci.yml` does on pull requests and on pushes to `main`. Do not use a personal access token for this.
- npm publishing uses Trusted Publishing (OIDC). There is no `NPM_TOKEN`, and `setup-node` is deliberately used without `registry-url`.

## Writing

- Code comments are English, full sentences, joined with commas and periods. Do not use dashes to join clauses.
- Prose in READMEs, commit messages and pull request descriptions is not hard-wrapped.
- Each README sits next to the code it describes and covers only that module. A parent README is an outline: it says what a reader needs to understand and links to the section that explains it. Change the README in the same change as the code.
- Code comments state the engineering fact on their own. Do not cite plan section numbers, task numbers, pull request or issue numbers, or phrases such as "for now" and "follow-up", because a reader of the code cannot see them.
- A README states the current design only. Do not narrate what it used to be or how a review changed it.
