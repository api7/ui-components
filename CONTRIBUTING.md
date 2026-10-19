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

## Changesets

Every pull request that changes what `@api7/ui-components` ships needs a changeset. Run `pnpm changeset`, choose the bump (`patch`, `minor` or `major`), write one line for the changelog, and commit the generated file in `.changeset/`. The Changeset bot comments on pull requests that have none. Changes to documentation, CI or the private storybook package do not need a changeset.

## Releasing

Releases are automatic once changesets reach `main`.

1. A push to `main` runs `.github/workflows/release.yml`. While changesets are pending, it opens or updates a pull request named "Version Packages" that bumps the version and writes the changelog.
2. Merging that pull request runs the same workflow again. With no pending changesets it builds the package, publishes it to npm, pushes the version tag and creates the GitHub Release, all in one run.

The workflow uses npm Trusted Publishing, so there is no npm token. It only uses the default `GITHUB_TOKEN`.

The Version Packages pull request is created with the default `GITHUB_TOKEN`, and events caused by that token do not start workflows, so this pull request gets no CI run of its own. Merging it pushes to `main`, which runs `ci.yml` and `release.yml`, and `release.yml` runs the tests again before it publishes.

### One time setup

- On npmjs.org, configure a Trusted Publisher for `@api7/ui-components`: repository `api7/ui-components`, workflow file `release.yml`. The package must already exist, so publish a first placeholder version by hand if it does not.
- In the repository settings, enable "Allow GitHub Actions to create and approve pull requests". An organization can disable this setting for all its repositories.
- Install the Changeset bot on the repository so pull requests without a changeset get a reminder.
- If `main` is protected, do not require the `test` check on the Version Packages pull request, because it never runs there.
