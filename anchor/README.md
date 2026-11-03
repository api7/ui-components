# Anchor previews

Actual Chromium renders of the Anchor stories from [d8c9fe0](https://github.com/api7/ui-components/commit/d8c9fe00e99ecedafdff82a4f4400f590ff9f968). The theme is set through the Storybook global and verified on the document's `data-theme` attribute. Desktop previews show Preferences selected after smooth navigation, with an empty URL hash.

The responsive checks cover the page and container examples at 320px and 1100px widths, in both themes, with normal and doubled text sizes. Text enlargement doubles computed font sizes and line heights without changing the viewport. All 16 checks have no page or heading overflow, stack navigation above content at 320px, and retain the desktop columns. Detailed measurements are in [validation.json](validation.json).

| Example | Light | Dark |
| --- | --- | --- |
| Page, desktop | ![Light desktop](anchor-light.png) | ![Dark desktop](anchor-dark.png) |
| Page, 320px | ![Light narrow](anchor-light-320.png) | ![Dark narrow](anchor-dark-320.png) |
| Page, 320px, 200% text | ![Light enlarged text](anchor-light-320-text-200.png) | ![Dark enlarged text](anchor-dark-320-text-200.png) |
| Container, 320px | ![Light narrow container](anchor-container-light-320.png) | ![Dark narrow container](anchor-container-dark-320.png) |
| Container, 320px, 200% text | ![Light enlarged container text](anchor-container-light-320-text-200.png) | ![Dark enlarged container text](anchor-container-dark-320-text-200.png) |
