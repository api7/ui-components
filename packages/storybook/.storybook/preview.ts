import { Toaster } from '@api7/ui-components';
import { DocsContainer, type DocsContainerProps } from '@storybook/addon-docs/blocks';
import type { Decorator, Preview } from '@storybook/react-vite';
import { createElement, Fragment, useEffect, useState } from 'react';
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events';
import { addons } from 'storybook/preview-api';
import { themes } from 'storybook/theming';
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

// The globals are already set when a docs page mounts, so the channel events below only report
// later changes. The first story of the page carries the current value.
function themeOfDocs(context: DocsContainerProps['context']): Theme {
  try {
    const [story] = context.componentStories();
    return context.getStoryContext(story).globals.theme === 'dark' ? 'dark' : 'light';
  } catch {
    return initialTheme;
  }
}

// A docs page paints its own page, canvas and text colors with a Storybook theme, which does not know
// about the toolbar. Following the `theme` global keeps the page in step with the components in it.
function ThemedDocsContainer(props: DocsContainerProps) {
  const [theme, setTheme] = useState<Theme>(() => themeOfDocs(props.context));
  useEffect(() => {
    const channel = addons.getChannel();
    const follow = ({ globals }: { globals?: Record<string, unknown> }) =>
      setTheme(globals?.theme === 'dark' ? 'dark' : 'light');
    channel.on(GLOBALS_UPDATED, follow);
    channel.on(SET_GLOBALS, follow);
    return () => {
      channel.off(GLOBALS_UPDATED, follow);
      channel.off(SET_GLOBALS, follow);
    };
  }, []);
  return createElement(DocsContainer, { ...props, theme: theme === 'dark' ? themes.dark : themes.light });
}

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
  decorators: [
    withTheme,
    (Story, { parameters }) =>
      createElement(Fragment, null, createElement(Story), parameters.toaster === false ? null : createElement(Toaster)),
  ],
  parameters: {
    a11y: { test: 'error' },
    docs: { container: ThemedDocsContainer },
    layout: 'padded',
    options: {
      storySort: {
        order: ['Foundations', ['Palette', 'Semantic colors', 'Radius', 'Typography'], 'Components', 'Composites'],
      },
    },
  },
};

export default preview;
