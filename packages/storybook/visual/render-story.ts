import preview from '../.storybook/preview';
import { type StoryContext, setProjectAnnotations } from '@storybook/react-vite';
import { page } from 'vitest/browser';

// Applies the preview, so the stories render with the same decorators, theme and styles as in Storybook.
setProjectAnnotations([preview]);

// The visual projects set VITE_STORYBOOK_THEME, the same variable the preview reads for its theme.
export const theme: 'light' | 'dark' =
  (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env?.VITE_STORYBOOK_THEME === 'dark'
    ? 'dark'
    : 'light';

interface RunnableStory {
  run: (context?: Partial<StoryContext>) => Promise<void>;
}

// The padding leaves room around the story for popups that open outside it, such as a tooltip, so
// a screenshot of the canvas includes them.
const CANVAS_STYLE = { padding: '48px', width: '816px', boxSizing: 'border-box' } as const;

let canvas: HTMLElement | undefined;

// Renders a story, runs its play function and returns a locator for the canvas to screenshot.
export async function renderStory(story: RunnableStory) {
  canvas = document.createElement('div');
  canvas.dataset.testid = 'visual-root';
  Object.assign(canvas.style, CANVAS_STYLE);
  document.body.appendChild(canvas);
  await story.run({ canvasElement: canvas });
  return page.getByTestId('visual-root');
}

export function cleanupStory() {
  canvas?.remove();
  canvas = undefined;
  document.body.querySelectorAll('[data-base-ui-portal], [data-slot$="-content"]').forEach((node) => node.remove());
}
