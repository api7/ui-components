# DataTable layout evidence

Source: api7/ui-components commit `cae74bcbc48b77092fa33d0aaafa7a6742ef442a`.

Captured on 2026-11-04 from local Storybook using Chromium at 100% zoom and device scale 1. The viewport was 960 × 800; narrow captures used 390 × 800. Images are cropped to the relevant tables. The desktop pinned-column captures hover the first row, showing matching backgrounds across ordinary and pinned cells.

The examples use synthetic data. These screenshots document component rendering and targeted interactions, not a full application or backend test.

| State | Light | Dark |
| --- | --- | --- |
| Pinned Actions, before scrolling | [Light](pinned-columns-light.png) | [Dark](pinned-columns-dark.png) |
| Scrolled fully right, Actions stay pinned and the shadow disappears | [Light](pinned-columns-scrolled-light.png) | [Dark](pinned-columns-scrolled-dark.png) |
| Pinned Actions, narrow viewport | [Light](pinned-columns-narrow-light.png) | [Dark](pinned-columns-narrow-dark.png) |
| Two aligned table groups with only the first header visible | [Light](repeated-headers-light.png) | [Dark](repeated-headers-dark.png) |

## Verification

- DataTable/Table browser checks: 56 cases in each of Chromium and Firefox, 112 passed with retries disabled. These include hidden-header native table display, scroll events without column remeasurement, opaque hover-color matching in both themes, and hydration with visible and hidden headers.
- Node SSR checks: 2 passed without a DOM. Hydration checks retain the original table DOM, report no recoverable errors or console errors, and update fallback pinning offsets to measured widths after mounting.
- Seven DataTable stories in both themes: 14 passed, including accessibility checks.
- Library and Storybook TypeScript, ESLint, Prettier, and the library build passed.
- Captures confirmed fixed Actions before and after scrolling, shadow removal at the end, no page overflow at a 390px viewport, aligned groups, and no visible duplicate header or hidden header buttons.
- The Chromium accessibility tree, read through the DevTools Accessibility domain, retains all five column names in both tables and both themes. Hidden sections, rows, and cells retain `table-header-group`, `table-row`, and `table-cell` display values. Measurements are in [measurements.json](measurements.json).
- Safari with VoiceOver has not been manually verified. Chromium accessibility-tree checks do not establish compatibility with that combination.
- No browser page errors were recorded.

These are review screenshots, not visual-regression baselines. The feature diff contains no image assets.
