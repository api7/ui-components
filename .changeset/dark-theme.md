---
'@api7/ui-components': minor
---

feat: add an experimental dark theme. Set `data-theme="dark"` on `<html>` and every component, including popups, renders dark. `themes` from `@api7/ui-components/tokens` gains a `dark` map, and `badgePairs` now takes the theme as its first argument, so a palette passed first must move to the second. New `primary-text` and `destructive-text` tokens carry brand colored text, and Skeleton now pulses like the shadcn one.
