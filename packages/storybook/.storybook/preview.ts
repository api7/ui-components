import { Toaster } from '@api7/ui-components';
import type { Preview } from '@storybook/react-vite';
import type { Decorator } from '@storybook/react-vite';
import { createElement, Fragment } from 'react';
import '@api7/ui-components/styles.css';
import './stories.css';

type Theme = 'light' | 'dark';

// The test projects set VITE_STORYBOOK_THEME so every story renders once per theme. The Storybook
// toolbar starts from the same value.
const initialTheme: Theme =
  (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env?.VITE_STORYBOOK_THEME === 'dark'
    ? 'dark'
    : 'light';

// The library reads the theme from the `data-theme` attribute of <html>, the same signal an
// application sets, so popups and toasts rendered into <body> follow it too.
const withTheme: Decorator = (Story, context) => {
  document.documentElement.dataset.theme = context.globals.theme === 'dark' ? 'dark' : 'light';
  return createElement(Story);
};

const preview: Preview = {
  tags: ['autodocs'],
  globalTypes: {
    theme: {
      description: 'Color theme',
      toolbar: {
        title: 'Theme',
        icon: 'circlehollow',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: initialTheme },
  decorators: [withTheme, (Story) => createElement(Fragment, null, createElement(Story), createElement(Toaster))],
  parameters: {
    a11y: { test: 'error' },
    layout: 'padded',
    options: {
      storySort: {
        order: ['Foundations', ['Palette', 'Semantic colors', 'Radius', 'Typography'], 'Components', 'Composites'],
      },
    },
  },
};

export default preview;
