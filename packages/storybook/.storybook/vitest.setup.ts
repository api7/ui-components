import { afterEach, expect } from 'vitest';

// The theme project must really render its theme, or the dark project would silently test light.
afterEach(() => {
  const env = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
  expect(document.documentElement.dataset.theme).toBe(env?.VITE_STORYBOOK_THEME === 'dark' ? 'dark' : 'light');
});
