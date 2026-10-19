import { Toaster } from '@api7/ui-components';
import type { Preview } from '@storybook/react-vite';
import { createElement, Fragment } from 'react';
import '@api7/ui-components/styles.css';
import './stories.css';

const preview: Preview = {
  tags: ['autodocs'],
  decorators: [(Story) => createElement(Fragment, null, createElement(Story), createElement(Toaster))],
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
