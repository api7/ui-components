# DataTable browser evidence

Source: api7/ui-components commit `8f662fd3fadd6dc6bbe2c19a4c8acdf953b2ee8a`.
Captured on 2026-11-03 from the local Storybook with Chromium, at 100% zoom and device scale 1.
The viewport was 960 × 900; narrow pinned-column captures used 390 × 800. Images are cropped to the relevant table or filter area.

The examples use synthetic data. These images document component rendering and targeted interactions, not a full application or backend test.

| State | Light | Dark |
| --- | --- | --- |
| Pinned Actions, before scrolling | [Light](pinned-columns-light.png) | [Dark](pinned-columns-dark.png) |
| Pinned Actions, rightmost scroll position | [Light](pinned-columns-scrolled-light.png) | [Dark](pinned-columns-scrolled-dark.png) |
| Pinned Actions, narrow viewport | [Light](pinned-columns-narrow-light.png) | [Dark](pinned-columns-narrow-dark.png) |
| Grouped filter, one selected | [Light](custom-filter-panel-light.png) | [Dark](custom-filter-panel-dark.png) |
| Custom filter, empty | [Light](custom-filter-empty-light.png) | [Dark](custom-filter-empty-dark.png) |
| Custom filter, 300px scroll area | [Light](custom-filter-overflow-light.png) | [Dark](custom-filter-overflow-dark.png) |
| Custom filter, final option selected before dismissal | [Light](custom-filter-overflow-scrolled-light.png) | [Dark](custom-filter-overflow-scrolled-dark.png) |
| Expanded resource links and ineligible second row | [Light](expandable-rows-light.png) | [Dark](expandable-rows-dark.png) |
| Repeated headers and retained rows during refresh | [Light](repeated-headers-and-refresh-light.png) | [Dark](repeated-headers-and-refresh-dark.png) |

## Verification

- 55 DataTable/Table browser cases in each of Chromium and Firefox: 110 passed.
- 11 Storybook examples in each theme, including accessibility checks: 22 passed.
- Library and Storybook TypeScript, focused ESLint/Prettier, library build, publint and ATTW passed.
- Capture checks confirmed no page overflow at 390px; only one header across table groups; equal 57.5px parent-row heights with and without an expand control; a 300px panel scroll area with the last option reachable; draft choices committed only after dismissal.
- The grouped panel measured 224px tall in both themes. The empty panel measured 52px. No browser page errors were recorded.

These are review screenshots, not visual-regression baselines. The source feature branch does not contain image assets.
