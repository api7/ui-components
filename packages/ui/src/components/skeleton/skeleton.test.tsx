import { Skeleton } from './skeleton';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

describe('Skeleton', () => {
  it('renders a pulsing placeholder', async () => {
    const screen = await render(<Skeleton className="asu:h-4 asu:w-20" />);
    const skeleton = screen.container.querySelector('[data-slot="skeleton"]');
    expect(skeleton?.className).toContain('asu:animate-pulse');
  });
});
