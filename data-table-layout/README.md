# DataTable layout evidence

Source: api7/ui-components commit `88604f43a626eed82a013263f17e8ee4e2353860`.
Captured on 2026-11-04 from the local Storybook using Chromium at 100% zoom and device scale 1.
The viewport was 960 × 800; narrow captures used 390 × 800. Images are cropped to the relevant tables.

The examples use synthetic data. These screenshots document component rendering and targeted interactions, not a full application or backend test.

| State | Light | Dark |
| --- | --- | --- |
| Pinned Actions, before scrolling | [Light](pinned-columns-light.png) | [Dark](pinned-columns-dark.png) |
| Scrolled fully right, Actions stay pinned and the shadow disappears | [Light](pinned-columns-scrolled-light.png) | [Dark](pinned-columns-scrolled-dark.png) |
| Pinned Actions, narrow viewport | [Light](pinned-columns-narrow-light.png) | [Dark](pinned-columns-narrow-dark.png) |
| Two aligned table groups with only the first header visible | [Light](repeated-headers-light.png) | [Dark](repeated-headers-dark.png) |

## Verification

- DataTable/Table browser checks: 51 cases in Chromium and Firefox, 102 passed with retries disabled.
- Seven DataTable stories in both themes: 14 passed, including accessibility checks.
- Library and Storybook TypeScript, focused ESLint/Prettier, library build passed.
- Capture checks confirmed Actions stays at the same horizontal position after scrolling, its edge shadow disappears at the end, the page does not overflow at a 390px viewport, and matching column sizes align both groups while only the first has a visible header. Both tables retain column names for assistive technology, and the hidden header contains no buttons.
- All eight captures are pixel-identical to the earlier captures from source commit `0a2d901794e10dc5c4b37ac37426f33f06556b42`.
- No browser page errors were recorded.

These are review screenshots, not visual-regression baselines. The feature diff contains no image assets.
