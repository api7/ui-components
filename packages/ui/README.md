# @api7/ui

API7 component library built on Base UI and Tailwind CSS v4.

## Setup

Import the stylesheet once, before the app's own styles:

    import '@api7/ui/styles.css';

The stylesheet is precompiled, so the app does not need Tailwind CSS. An app that uses Tailwind itself can load both: every library class carries the `asu:` prefix and every library variable the `--asu-` prefix.

The CSS reset only applies inside library components (`[data-slot]` elements), so the rest of the page keeps its own styles. Load a font for `--asu-font-sans` (Inter by default, for example with `@fontsource-variable/inter`), or override the variable to use another font.

Theme colors are CSS variables such as `--asu-primary`. Override them on `:root` or `[data-theme=dark]` to change the palette. `className` on a component is passed through to the element for the app's own classes; it cannot restyle what the component already sets.

## Tokens

Token data lives in `tokens/`. After changing it, run `pnpm nx run @api7/ui:tokens` to regenerate `src/theme.css`. Never edit `src/theme.css` by hand; a test fails when it is out of date.

## Tests

`vitest.config.ts` has three projects: `unit` (Node), `browser` (every `*.test.tsx`, in headless Chromium through Playwright) and `storybook`. Run one with `npx vitest run --project browser`.

The browser project has a 30 second test timeout, and on CI (`CI` set) a failed test is retried twice. A test that passes only on a retry is reported as flaky in the run output, so treat that as a bug to fix, not as noise. A test file that cannot be imported is not retried.

Two things make browser tests slow or flaky:

- **Do not click an element that is meant to be disabled with a plain `userEvent.click`.** Playwright waits for the element to become enabled until the action timeout, and a `.catch` around it only hides the wait, so the test always takes as long as the timeout. Click with `{ force: true }` and assert that nothing happened.
- A test that takes seconds on a workstation can fail on a slower runner. Check the slowest tests with `--reporter=verbose` after adding one, a good browser test finishes in well under a second, and only fuzz style tests run for a few seconds.
