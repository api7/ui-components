# @api7/ui-components

API7 component library built on Base UI and Tailwind CSS v4.

## Setup

Import the stylesheet once, before the app's own styles:

    import '@api7/ui-components/styles.css';

The stylesheet is precompiled, so the app does not need Tailwind CSS. An app that uses Tailwind itself can load both: every library class carries the `asu:` prefix and every library variable the `--asu-` prefix.

The CSS reset only applies inside library components (`[data-slot]` elements), so the rest of the page keeps its own styles. Load a font for `--asu-font-sans` (Inter by default, for example with `@fontsource-variable/inter`), or override the variable to use another font.

Theme colors are CSS variables such as `--asu-primary`. Override them on `:root` or `[data-theme=dark]` to change the palette. `className` on a component is passed through to the element for the app's own classes; it cannot restyle what the component already sets.

## Peer dependencies

Install these in the application: `react` and `react-dom` 19, `lucide-react` 1, and `react-day-picker` 10 (the calendar and date pickers import it). `@tanstack/react-form` and `@tanstack/react-table` are optional and only needed for the `form` and `data-table` entry points.

## Entry points

- `@api7/ui-components`: components, hooks and `ConfigProvider`.
- `@api7/ui-components/form`: form components built on TanStack Form. Needs the optional peer dependency `@tanstack/react-form`.
- `@api7/ui-components/data-table`: the data table built on TanStack Table. Needs the optional peer dependency `@tanstack/react-table`.
- `@api7/ui-components/tokens`: the design token data (`palette`, `themes`, `FAMILIES`, `STEPS` and the contrast helpers `AA`, `semanticPairs`, `badgePairs`) for documentation pages. The CSS generators stay internal.
- `@api7/ui-components/styles.css`: the precompiled stylesheet.

## Tokens

Token data lives in `src/tokens/`. After changing it, run `pnpm --filter @api7/ui-components tokens` to regenerate `src/theme.css` and `packages/storybook/.storybook/story-theme.css`. Never edit either file by hand; a test fails when one is out of date.

`culori` is a runtime dependency because the public tokens entry builds the palette with it when it is imported.

## Tests

`vitest.config.ts` has two projects: `unit` (Node) and `browser` (every `*.test.tsx`, in headless Chromium through Playwright). Run one with `pnpm exec vitest run --project browser`. Install the browser once with `pnpm exec playwright install chromium`. The stories are tested in [`packages/storybook`](../storybook/README.md).

The browser project has a 30 second test timeout, and on CI (`CI` set) a failed test is retried twice. A test that passes only on a retry is reported as flaky in the run output, so treat that as a bug to fix, not as noise. A test file that cannot be imported is not retried.

Two things make browser tests slow or flaky:

- **Do not click an element that is meant to be disabled with a plain `userEvent.click`.** Playwright waits for the element to become enabled until the action timeout, and a `.catch` around it only hides the wait, so the test always takes as long as the timeout. Click with `{ force: true }` and assert that nothing happened.
- A test that takes seconds on a workstation can fail on a slower runner. Check the slowest tests with `--reporter=verbose` after adding one, a good browser test finishes in well under a second, and only fuzz style tests run for a few seconds.

## Releasing

Releases are made with Changesets from the repository root. See [Releasing](../../CONTRIBUTING.md#releasing).
