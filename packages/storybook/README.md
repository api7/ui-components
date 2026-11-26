# @api7/ui-components-storybook

Storybook for `@api7/ui-components`. The package is private and is never published.

## Stories use the public exports only

A story imports the library the way an application does: from `@api7/ui-components`, `@api7/ui-components/form`, `@api7/ui-components/data-table`, and `@api7/ui-components/tokens`. It never uses a source path or the `@/` alias. A story that needs something the library does not export is a signal that the export is missing, so fix the library instead of reaching into it. `test/public-imports.test.ts` fails when a story or a file in `.storybook` imports anything else.

The preview decorator mounts a shared `Toaster`. Set `parameters: { toaster: false }` on a story or its meta when the story mounts its own `Toaster`, because only the first mounted instance renders notifications. Use `docs: { story: { inline: false } }` as well when Docs examples need independent placement, styling or locale.

## Running

The stories load the built library from `packages/ui/dist`, so build it first. `pnpm --filter @api7/ui-components-storybook dev` builds the library and starts Storybook on port 6006. To see library changes without restarting, run `pnpm --filter @api7/ui-components exec tsdown --watch` in a second terminal.

`pnpm --filter @api7/ui-components-storybook build-storybook` writes the static site to `storybook-static`. CI runs it to prove the site builds.

## Deploying

The `deploy-storybook` job in the `Release` workflow (`.github/workflows/release.yml`) publishes `storybook-static` to the Cloudflare Worker `ui`. It needs the `release` job and runs only when that job's `published` output is `true`, which `changesets/action` sets only on the push that merges the Version Packages pull request and publishes to npm. Merging an ordinary change, or opening the Version Packages pull request, does not deploy. The job deploys the commit that was released, so the site matches the latest npm version. It builds the library, builds Storybook, then runs `wrangler deploy` through `cloudflare/wrangler-action`. There is no manual trigger, so to redeploy a version, re-run the failed `Release` run.

`wrangler.jsonc` holds the Worker name and points `assets.directory` at `storybook-static`, so the Worker has no script of its own. `wrangler` is a pinned devDependency of this package, which makes the action use that copy instead of installing one; the action cannot find `pnpm-lock.yaml` from this directory, so the workflow names `pnpm` as the package manager. The workflow reads `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` from the repository secrets.

To check the configuration without uploading, build the library and Storybook, then run `pnpm exec wrangler deploy --dry-run` in this directory.

## Tests

`vitest.config.ts` has five projects. `unit` runs the files in `test/`. `storybook-light` and `storybook-dark` run every story in headless Chromium as a test, including the `play` functions and the axe accessibility check (`a11y: { test: 'error' }`), once per theme. The two differ only in the `VITE_STORYBOOK_THEME` they set, which the preview uses as the initial value of its `theme` global, and the preview writes it to `data-theme` on `<html>`, the signal an application sets. `.storybook/vitest.setup.ts` fails a story whose page does not carry the theme of its project, so the dark project cannot test light by accident. `visual-light` and `visual-dark` are the visual regression projects, described below. `pnpm test` in this package runs all of them. Install the browser once with `pnpm --filter @api7/ui-components exec playwright install chromium`, and build the library before running the projects.

All stories in one Chromium process need more than 4 GB of memory. On a memory limited machine run each storybook project in shards, for example `pnpm exec vitest run --project storybook-dark --maxWorkers=1 --shard=1/6` for each of the six shards, and the same for `storybook-light`. A story file name after the project runs only that file, for example `pnpm exec vitest run --project storybook-dark theme`.

## Visual regression

`visual-light` and `visual-dark` render stories with `composeStories`, the same way and with the same preview as the storybook projects, and compare a screenshot of each with a committed baseline in `visual/__baselines__/`. A test file is `visual/<component>.visual.test.tsx`, and `visual/render-story.ts` has the helper that renders a story into one shared canvas. The canvas has padding, so a popup that a story opens, such as a tooltip, is inside the screenshot.

- The projects find tests only when the `CI` environment variable is set, so on a workstation they run nothing and pass. A baseline made on a workstation would not match the runner, because fonts and text rendering differ between machines.
- Only Chromium takes part. The library tests also run in Firefox, but a second set of baselines would double the upkeep for little extra coverage.
- Baselines are named after the story and the theme and are made on the CI runner by the `Update visual baselines` workflow. It never commits, so a person adds them to the repository, as described in [Updating the baselines](#updating-the-baselines). A story with no baseline fails on CI.
- Do not run `vitest --update` on a workstation and commit the result. To check a test locally, run it with `CI=1`, and delete the images it writes before you commit.
- `__screenshots__/` and `.vitest-attachments/` hold what a failing run leaves behind, and git ignores both. They are not baselines.

### Updating the baselines

Do this when a visual test is new or a change to a component or a story is meant to change how it looks. A pull request needs no merge before this, and the workflow file does not change.

1. Push the branch. CI fails on the stories that have no baseline or a stale one, and that is expected.
2. Run `Update visual baselines` on the branch. In the Actions tab, pick the workflow, choose the branch in the Run workflow menu and press the button, or run `gh workflow run update-visual-baselines.yml --ref <branch>`. The workflow is listed only once it exists on the default branch.
3. Download the `visual-baselines` artifact from the run, for example with `gh run download <run id> -n visual-baselines -D <empty directory>`. It expires after one day, so rerun the workflow if it is gone.
4. Open every image. A baseline records what the component looks like, so a wrong picture passes CI from then on.
5. Copy the images into `visual/__baselines__/`, commit them to the same branch and push. CI compares against them from then on.

The artifact holds the baselines of every visual test, not only the new ones. Copy only the images that should change, and an image whose test did not change should come out identical.

## Switching the theme

The toolbar has a `Theme` item that switches the preview between light and dark, and the stories read their colors from the library's variables, so they follow it. `foundations/theme.stories.tsx` shows a dark page with a light region and a popup that carries its own theme.

## Adding a story

Put it in `stories/components/<component>/<component>.stories.tsx`. Foundation pages (palette, semantic colors, radius, typography) live in `stories/foundations`. `.storybook/main.ts` lists the folders that make up each sidebar section, so a new folder under `stories/components` that should be a composite needs an entry there.

Story pages stand in for an application that uses Tailwind CSS. `.storybook/stories.css` imports `tailwindcss` and `@api7/ui-components`, adds `@source '../stories'` so the layout classes of the stories are generated, and sets the page text style on `body`, which is what an application does. The library classes come from the library theme through the workspace link to `packages/ui/dist`, so a library change shows after the library is built.

## The axe-core version

`pnpm-workspace.yaml` pins `axe-core` through `overrides`, so the accessibility check of every story runs against one version, and Renovate raises it in a pull request of its own. A newer axe can add rules, and a story that starts to fail on one points at a real problem in a component. Fix the component. Do not hold the version back and do not turn the rule off in a story. For example, `label-content-name-mismatch` requires the visible text of a button to be part of its accessible name, which is why the day buttons of `Calendar`, the page buttons of `Pagination` and the triggers of `FileUpload`, `DatePicker` and `DateRangePicker` name themselves the way they do.
