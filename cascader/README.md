# Cascader interaction screenshots

Direct Chromium screenshots of the Cascader Storybook examples, using generic category data. The browser captured each displayed region without image editing.

Source commit: `4d53927eff9110f87fb425c41ca8cc81cceeb678`. [Capture metadata](capture.json) records the browser version, theme, viewport, captured region, and story for every image.

| State | Screenshot |
| --- | --- |
| Search in the original input | ![Inline search](inline-search.png) |
| Selected path with a clear button | ![Clearable selected path](selected-clearable.png) |
| Empty state after clearing | ![Cleared selection](cleared.png) |
| Selected path without a clear button | ![Selected path without clearing](selected-no-clear.png) |
| Selected levels restored on reopening | ![Selected path expanded](selected-expanded.png) |
| Search in the dark theme | ![Dark theme search](inline-search-dark.png) |
| Expanded levels at a 375px viewport | ![Narrow viewport](narrow.png) |

To reproduce, build the source checkout and start its Storybook server. Run `node /path/to/capture.mjs /path/to/output` from that checkout, with `STORYBOOK_URL` set to the running server. The script checks selection, clearing, the absence of a separate search field, selected options on reopening, and page overflow before writing the images.
