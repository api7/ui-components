import { afterEach, expect } from 'vitest';

// Every element the library styles must sit inside a [data-slot] element, or the scoped reset
// in src/reset.css does not reach it.
afterEach(() => {
  const unscoped = [...document.querySelectorAll<HTMLElement>('[class*="asu:"]')].filter(
    (element) => element.closest('[data-slot]') === null,
  );
  expect(
    unscoped.map((element) => element.outerHTML.slice(0, 160)),
    'styled elements outside any [data-slot]',
  ).toEqual([]);
});
