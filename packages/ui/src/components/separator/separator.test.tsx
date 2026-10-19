import { Separator } from './separator';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

describe('Separator', () => {
  it('renders a horizontal separator', async () => {
    const screen = await render(<Separator />);
    await expect.element(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'horizontal');
  });
});
