---
'@api7/ui-components': minor
---

feat: style the components with the Tailwind CSS of the application. `@api7/ui-components/styles.css` and the `asu:` class prefix are removed with no alias. Add `@api7/ui-components/theme.css` instead, and import it after `tailwindcss` in the application's CSS (`@import 'tailwindcss'; @import '@api7/ui-components/theme.css';`). The application needs Tailwind CSS 4, which is now a peer dependency. The theme variables are Tailwind theme variables such as `--color-primary`, `--radius-md` and `--font-sans` instead of `--asu-*` variables, and the `DescriptionList` variable is `--description-list-label-width`. The library no longer resets the styles of the page, so the application sets the page text style on `body`. Popups (Popover, Menu, Select, Combobox, Tooltip) and the backdrops and content of Dialog and Drawer now carry `z-index: 50`, so they stay above ordinary application layers without an application setting.
