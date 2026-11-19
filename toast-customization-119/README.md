# Toast customization previews

Source: `api7/ui-components` commit `2ba26412b65825079754ad9cb8283614a3ca95ee`. Captured on 2026-11-19 from the production Storybook build in Chromium 159, with Inter loaded and device scale factor 1.

Desktop captures use a 960 × 720 viewport. Mobile captures use 320 × 760. All captures are original browser screenshots.

- `default-placement`: unchanged default top-right appearance, with the newest notification at the top.
- `bottom-placement`: the newest notification appears nearest the bottom-right corner.
- `customized`: per-type styles, a 480 px viewport, disabled swipe dismissal, and a custom close button with a tooltip above neighboring notifications.
- `customized-mobile`: the same example constrained to 288 px, retaining 16 px margins, with wrapped long titles and URLs.

Every variant is captured in both light and dark themes. The capture verified that the notification region has no horizontal overflow.
