# Six Toast positions

Source: `608693b7ee782b2034c963178ce90eb703a0b027` ([PR #120](https://github.com/api7/ui-components/pull/120)).

Captured from the production Storybook `Toast / Placements` story in Chromium, with its `position` control set to each value. Desktop viewport: 960 × 720; narrow viewport: 320 × 760; device scale factor: 1. Both light and dark themes use the same story and three persistent notifications. The story clicks its trigger normally; keyboard focus is preserved and the pointer then moves to the viewport center. Fonts finish loading before capture.

All 24 captures verify the selected top/bottom edge, horizontal alignment, theme and absence of horizontal overflow. The viewport has 16 px edge insets, a 360 px desktop width and a 288 px narrow-screen width. New notifications are nearest the selected top or bottom edge. `captures.json` records the measured bounds.

These are original browser screenshots. Earlier customization screenshots remain in the parent directory with their original source version.

| Position | Desktop light | Desktop dark | Narrow light | Narrow dark |
| --- | --- | --- | --- | --- |
| `top-left` | [View](top-left-light.png) | [View](top-left-dark.png) | [View](top-left-mobile-light.png) | [View](top-left-mobile-dark.png) |
| `top-center` | [View](top-center-light.png) | [View](top-center-dark.png) | [View](top-center-mobile-light.png) | [View](top-center-mobile-dark.png) |
| `top-right` | [View](top-right-light.png) | [View](top-right-dark.png) | [View](top-right-mobile-light.png) | [View](top-right-mobile-dark.png) |
| `bottom-left` | [View](bottom-left-light.png) | [View](bottom-left-dark.png) | [View](bottom-left-mobile-light.png) | [View](bottom-left-mobile-dark.png) |
| `bottom-center` | [View](bottom-center-light.png) | [View](bottom-center-dark.png) | [View](bottom-center-mobile-light.png) | [View](bottom-center-mobile-dark.png) |
| `bottom-right` | [View](bottom-right-light.png) | [View](bottom-right-dark.png) | [View](bottom-right-mobile-light.png) | [View](bottom-right-mobile-dark.png) |
