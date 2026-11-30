# Contributing

## Setup

The repository is a pnpm workspace with two packages. Install dependencies with `pnpm install`.

| Command                            | What it does                                                             |
| ---------------------------------- | ------------------------------------------------------------------------ |
| `pnpm build`                       | Builds `@api7/ui-components` into `packages/ui/dist`.                    |
| `pnpm test`                        | Builds the library, then runs the library tests and the storybook tests. |
| `pnpm lint`, `pnpm typecheck`      | Run in every package.                                                    |
| `pnpm format`, `pnpm format:write` | Check or apply Prettier.                                                 |
| `pnpm changeset`                   | Records a change for the next release.                                   |

Browser tests need Chromium: `pnpm --filter @api7/ui-components exec playwright install chromium`. The storybook tests need more than 4 GB of memory in one process, see [the storybook README](packages/storybook/README.md#tests) for running them in shards.

## Working on the library

### Tokens

Token data lives in `packages/ui/src/tokens/`. After changing it, run `pnpm --filter @api7/ui-components tokens` to regenerate `packages/ui/src/theme.css`. Never edit it by hand; a test fails when it is out of date.

The public `@api7/ui-components/tokens` entry exports only the data modules the documentation pages use (`palette`, `themes`, `FAMILIES`, `STEPS` and the contrast helpers). The CSS generators stay internal. `culori` is a runtime dependency because that entry builds the palette with it when it is imported.

### Tests

`packages/ui/vitest.config.ts` has two projects: `unit` (Node) and `browser` (every `*.test.tsx`, in headless Chromium through Playwright, and also in Firefox when the `CI` environment variable is set, so Firefox is only tested on CI). Run one with `pnpm exec vitest run --project browser` inside `packages/ui`. The stories are tested in [`packages/storybook`](packages/storybook/README.md#tests).

The browser project has a 30 second test timeout, and on CI (`CI` set) a failed test is retried twice. A test that passes only on a retry is reported as flaky in the run output, so treat that as a bug to fix, not as noise. A test file that cannot be imported is not retried.

Two things make browser tests slow or flaky:

- **Do not click an element that is meant to be disabled with a plain `userEvent.click`.** Playwright waits for the element to become enabled until the action timeout, and a `.catch` around it only hides the wait, so the test always takes as long as the timeout. Click with `{ force: true }` and assert that nothing happened.
- A test that takes seconds on a workstation can fail on a slower runner. Check the slowest tests with `--reporter=verbose` after adding one. A good browser test finishes in well under a second, and only fuzz style tests run for a few seconds.

## Changesets

Every pull request that changes what `@api7/ui-components` ships needs a changeset. Run `pnpm changeset`, choose the bump (`patch`, `minor` or `major`), write one line for the changelog, and commit the generated file in `.changeset/`. The Changeset bot comments on pull requests that have none. Changes to documentation, CI or the private storybook package do not need a changeset.

## Releasing

Releases are automatic once changesets reach `main`.

1. A push to `main` runs `.github/workflows/release.yml`. While changesets are pending, it opens or updates a pull request named "Version Packages" that bumps the version and writes the changelog.
2. Merging that pull request runs the same workflow again. With no pending changesets it builds the package, publishes it to npm, pushes the version tag and creates the GitHub Release, all in one run.

The workflow uses npm Trusted Publishing, so there is no npm token. The branch, the pull request, the tag and the GitHub Release are made with the token of a GitHub App (the variable `RELEASE_APP_CLIENT_ID` and the secret `RELEASE_APP_PRIVATE_KEY`), not with the default `GITHUB_TOKEN`, because what the default token does never starts another workflow.

`release.yml` only releases and does not run the tests. `ci.yml` runs the tests on every pull request and on every push to `main`, in parallel with `release.yml`. The Version Packages pull request is created with the token of the GitHub App, so its CI run starts by itself like on any pull request.

### One time setup

- On npmjs.org, configure a Trusted Publisher for `@api7/ui-components`: repository `api7/ui-components`, workflow file `release.yml`. The package must already exist, so publish a first placeholder version by hand if it does not.
- Install a GitHub App on the repository with the repository permissions `Contents` and `Pull requests`, both read and write. Store its client ID as the repository variable `RELEASE_APP_CLIENT_ID` and its private key as the repository secret `RELEASE_APP_PRIVATE_KEY`. Changing the permissions of an App is not final until the organization accepts them on the installation.
- Install the Changeset bot on the repository so pull requests without a changeset get a reminder.
- If `main` is protected and requires the `test` check, the check runs on the Version Packages pull request by itself, because the pull request is made by the GitHub App.
