# ui-components

The API7 UI component library, published as [`@api7/ui-components`](packages/ui/README.md): React components on Base UI and Tailwind CSS v4 with a precompiled stylesheet.

## Use it

```sh
npm install @api7/ui-components react-day-picker lucide-react
```

```tsx
import '@api7/ui-components/styles.css';
import { Button } from '@api7/ui-components';

export function App() {
  return <Button>Save</Button>;
}
```

The [package README](packages/ui/README.md) is the full guide. [Installation](packages/ui/README.md#installation) lists the peer dependencies, [Quick start](packages/ui/README.md#quick-start) covers the stylesheet, the font, the toaster and the locale, [Entry points](packages/ui/README.md#entry-points) explains the imports, and [Theming](packages/ui/README.md#theming) explains how to change the look and how the library sits next to Tailwind CSS.

## Working on the library

[CONTRIBUTING](CONTRIBUTING.md) has the setup, the tests, the changeset rules and the release flow. The stories that document every component are in [`packages/storybook`](packages/storybook/README.md).
