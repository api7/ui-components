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

Every pull request that changes what `@api7/ui-components` ships needs a changeset. Run `pnpm changeset`, choose the bump (`patch`, `minor` or `major`), write one line for the changelog, and commit the generated file in `.changeset/`. CI runs `changeset status` on pull requests and fails when the published package changed without one. Changes to documentation, CI or the private storybook package do not need a changeset.

## Releasing

Releases are automatic once changesets reach `main`.

1. A push to `main` runs `.github/workflows/release.yml`. While changesets are pending, it opens or updates a pull request named "Version Packages" that bumps the version and writes the changelog.
2. Merging that pull request runs the same workflow again. With no pending changesets it builds the package, publishes it to npm, pushes the version tag and creates the GitHub Release, all in one run.

The workflow uses npm Trusted Publishing, so there is no npm token. It only uses the default `GITHUB_TOKEN`.

### Checks on the Version Packages pull request

Events caused by the default `GITHUB_TOKEN` do not start other workflows, so the Version Packages pull request would get no CI run. After creating or updating it, `release.yml` starts `ci.yml` by hand on the `changeset-release/main` branch with `gh workflow run`, which is allowed for the default token. The checks appear on the pull request under the same `verify` job name. Merging the pull request is done by a person, so its push to `main` does start `release.yml`.

### One time setup

- On npmjs.org, configure a Trusted Publisher for `@api7/ui-components`: repository `api7/ui-components`, workflow file `release.yml`. The package must already exist, so publish a first placeholder version by hand if it does not.
- In the repository settings, enable "Allow GitHub Actions to create and approve pull requests". An organization can disable this setting for all its repositories.
- If `main` is protected, require the `verify` check.
