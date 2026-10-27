import * as stories from '../stories/components/empty/empty.stories';
import { cleanupStory, renderStory, theme } from './render-story';
import { composeStories } from '@storybook/react-vite';
import { afterEach, describe, expect, it } from 'vitest';

const { Playground } = composeStories(stories);

afterEach(cleanupStory);

describe('visual smoke', () => {
  it(`matches the baseline of the Empty playground in ${theme}`, async () => {
    const root = await renderStory(Playground);
    await expect.element(root).toMatchScreenshot(`smoke-empty-${theme}`);
  });
});
