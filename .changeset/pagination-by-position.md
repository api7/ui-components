---
'@api7/ui-components': minor
---

feat: add `hasNextPage` to Pagination for a list read by position, which has no total. It shows the current page, Previous, Next and the page size, and neither the range nor page numbers. `rowCount` and `hasNextPage` are mutually exclusive, and a Pagination with `rowCount` is unchanged.
