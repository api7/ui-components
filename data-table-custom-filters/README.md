# DataTable custom filter captures

Source: `api7/ui-components` commit `414808c07f652104e1f60183e44225fa78c23368`.

These are direct Chromium screenshots of the running `Composites/DataTable/Custom Filters/Grouped Combobox` Storybook example at a 900 × 640 viewport. The example uses synthetic service data and application-owned filtering, not a live backend. No images, page styles, or data were modified to obtain these captures.

For each theme:

1. Open the Labels filter and the Combobox list. Options are grouped by Environment and Team.
2. Search for and select `environment: production` and `team: payments`. Focus Done to dismiss the inner list. The outer filter remains open and all six services remain in the table.
3. Click Done. The outer panel closes and the table shows the two matching services, checkout and invoices.

`capture.json` records the source commit, story URLs, viewport, resulting row count and browser errors. Both themes produced two matching rows and no page errors.

| State | Light | Dark |
| --- | --- | --- |
| Grouped options | ![](grouped-options-light.png) | ![](grouped-options-dark.png) |
| Draft choices, six rows | ![](draft-selection-light.png) | ![](draft-selection-dark.png) |
| Applied choices, two rows | ![](applied-filter-light.png) | ![](applied-filter-dark.png) |
