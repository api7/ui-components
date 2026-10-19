import { Tabs, TabsList, TabsTrigger } from './tabs';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

describe('Tabs on the server', () => {
  it('marks the selected tab in the HTML, which is what the line is drawn from, so it is there before the page has hydrated and needs no script', () => {
    const html = renderToString(
      createElement(
        Tabs,
        { defaultValue: 'two' },
        createElement(
          TabsList,
          null,
          createElement(TabsTrigger, { value: 'one' }, 'One'),
          createElement(TabsTrigger, { value: 'two' }, 'Two')
        )
      )
    );
    expect(html).toMatch(/<button[^>]*\sdata-active(?:="[^"]*")?[\s>][^>]*>Two</);
    expect(html).not.toMatch(/<button[^>]*\sdata-active(?:="[^"]*")?[\s>][^>]*>One</);
    expect(html).not.toContain('<script');
  });
});
