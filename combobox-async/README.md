# Combobox async loading previews

Actual Chromium renders of the Combobox stories using `loadItems` at source commit `1da5ff3b0c202a4ecfc6e6fc9c21396f5c0d523f`, with `data-theme="light"` and `data-theme="dark"`. Viewport: 480 × 460 CSS pixels at device scale factor 2. Captured on 2026-11-03.

| State | Light | Dark |
| --- | --- | --- |
| Options | [Light](options-light.png) | [Dark](options-dark.png) |
| Multiple selection | [Light](multiple-light.png) | [Dark](multiple-dark.png) |
| Loading | [Light](loading-light.png) | [Dark](loading-dark.png) |
| Error and retry | [Light](error-light.png) | [Dark](error-dark.png) |
| Empty result | [Light](empty-light.png) | [Dark](empty-dark.png) |

The multiple-selection screenshots follow the story's completed search and selection interaction, then reopen the popup. These are review evidence, separate from CI visual regression baselines.
