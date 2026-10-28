import * as stories from '../stories/components/description-list/description-list.stories';
import { renderStory, theme } from './render-story';
import { composeStories } from '@storybook/react-vite';
import { describe, expect, it } from 'vitest';

const composed = composeStories(stories);

const names = {
  Playground: 'playground',
  Variants: 'variants',
  TwoColumns: 'two-columns',
  ColSpan: 'col-span',
  WithTooltip: 'with-tooltip',
  RichValues: 'rich-values',
} as const;

// Each visual project renders one theme, so every story gets one screenshot per theme across the two projects.
describe('DescriptionList visual', () => {
  it.each(Object.keys(names) as Array<keyof typeof names>)('matches the baseline of the %s story', async (story) => {
    const root = await renderStory(composed[story]);
    await expect.element(root).toMatchScreenshot(`description-list-${names[story]}-${theme}`);
  });
});
