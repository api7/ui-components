---
'@api7/ui-components': minor
---

feat: add a dark theme. Set `data-theme="dark"` on `<html>` and every component, including popups, renders dark. The light variables now also match `[data-theme=light]`, so a region can switch back to light, and both themes declare `color-scheme`. Components may use `asu:dark:` together with semantic tokens, and Badge has dark colors. `themes` from `@api7/ui-components/tokens` now has a `dark` map, and `badgePairs` takes the theme as its first argument, so a palette passed as the first argument must move to the second.
