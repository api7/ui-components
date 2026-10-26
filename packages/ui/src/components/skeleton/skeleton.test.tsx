import { Skeleton } from './skeleton';
import { resolveRef, themes } from '@/tokens/semantic';
import { wcagContrast } from 'culori';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

afterEach(() => document.documentElement.removeAttribute('data-theme'));

describe('Skeleton', () => {
  it('pulses like the shadcn skeleton', async () => {
    const screen = await render(<Skeleton className="asu:h-4 asu:w-20" />);
    const style = getComputedStyle(screen.container.querySelector('[data-slot="skeleton"]')!);
    expect(style.animationName).toBe('pulse');
    expect(style.backgroundImage).toBe('none');
  });

  it.each(['light', 'dark'] as const)('stands out from the page in the %s theme', async (theme) => {
    if (theme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    const screen = await render(<Skeleton className="asu:h-4 asu:w-20" />);
    const style = getComputedStyle(screen.container.querySelector('[data-slot="skeleton"]')!);
    expect(wcagContrast(style.backgroundColor, resolveRef(themes[theme].background))).toBeGreaterThanOrEqual(1.3);
  });
});
