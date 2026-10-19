import { Input } from './input';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

describe('Input', () => {
  it('renders an Input without a Field and accepts typing', async () => {
    const screen = await render(<Input aria-label="Search" />);
    const input = screen.getByRole('textbox', { name: 'Search' });
    await input.fill('api7');
    await expect.element(input).toHaveValue('api7');
  });
});
