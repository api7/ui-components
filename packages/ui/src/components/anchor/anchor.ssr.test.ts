import { Anchor } from './anchor';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { expect, it } from 'vitest';

it('renders native fragment links on the server without accessing the DOM', () => {
  const html = renderToString(
    createElement(Anchor, {
      items: [{ href: '#overview', title: 'Overview' }],
      'aria-label': 'Contents',
      getContainer: () => {
        throw new Error('The DOM is not available during server rendering.');
      },
    })
  );
  expect(html).toContain('href="#overview"');
  expect(html).toContain('aria-label="Contents"');
});
