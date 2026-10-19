## What does this change, and why?

## Checklist

- [ ] A changeset is included (`pnpm changeset`) if this changes what `@api7/ui-components` ships. Documentation, CI and Storybook-only changes do not need one.
- [ ] Every new or changed component has a story that imports the library only through its public entry points.
- [ ] `pnpm format`, `pnpm lint`, `pnpm typecheck` and `pnpm test` pass.
- [ ] Generated files are up to date (`pnpm --filter @api7/ui-components tokens`) if token data changed.

## How was it tested?
