import { afterEach, expect } from 'vitest';

// Every element the library styles must sit inside a [data-slot] element, or the scoped reset
// in src/reset.css does not reach it.
afterEach(() => {
  const unscoped = [...document.querySelectorAll<HTMLElement>('[class*="asu:"]')].filter(
    (element) => element.closest('[data-slot]') === null
  );
  expect(
    unscoped.map((element) => element.outerHTML.slice(0, 160)),
    'styled elements outside any [data-slot]'
  ).toEqual([]);
});

// The theme project must really render its theme, or the dark project would silently test light.
afterEach(() => {
  const env = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
  expect(document.documentElement.dataset.theme).toBe(env?.VITE_STORYBOOK_THEME === 'dark' ? 'dark' : 'light');
});
