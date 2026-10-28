import { Progress } from './progress';
import { resolveRef, themes } from '@/tokens/semantic';
import { wcagContrast } from 'culori';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

afterEach(() => document.documentElement.removeAttribute('data-theme'));

function parts(container: HTMLElement) {
  const root = container.querySelector<HTMLElement>('[data-slot="progress"]')!;
  const track = root.firstElementChild as HTMLElement;
  const indicator = track.firstElementChild as HTMLElement;
  return { root, track, indicator };
}

describe('Progress', () => {
  it('is a progressbar with the value and the name it is given', async () => {
    const screen = await render(<Progress value={40} aria-label="Usage" />);
    const bar = screen.getByRole('progressbar', { name: 'Usage' });
    await expect.element(bar).toHaveAttribute('aria-valuenow', '40');
    await expect.element(bar).toHaveAttribute('aria-valuemin', '0');
    await expect.element(bar).toHaveAttribute('aria-valuemax', '100');
  });

  it('fills the track by the value between min and max', async () => {
    const screen = await render(
      <div className="asu:w-80">
        <Progress value={30} max={60} aria-label="Usage" />
      </div>
    );
    const { track, indicator } = parts(screen.container);
    expect(indicator.getBoundingClientRect().width / track.getBoundingClientRect().width).toBeCloseTo(0.5, 2);
  });

  it.each([
    ['xs', 4],
    ['sm', 6],
    ['md', 8],
  ] as const)('is %s high', async (size, height) => {
    const screen = await render(<Progress value={10} size={size} aria-label="Usage" />);
    expect(parts(screen.container).track.getBoundingClientRect().height).toBe(height);
  });

  it('is sm by default and merges className onto the root', async () => {
    const screen = await render(<Progress value={10} className="asu:w-40" aria-label="Usage" />);
    const { root, track } = parts(screen.container);
    expect(track.getBoundingClientRect().height).toBe(6);
    expect(root).toHaveClass('asu:w-40');
    expect(root).not.toHaveClass('asu:w-full');
  });

  it('is indeterminate with a null value, without a value and with a moving indicator', async () => {
    const screen = await render(<Progress value={null} aria-label="Uploading" />);
    const bar = screen.getByRole('progressbar', { name: 'Uploading' });
    await expect.element(bar).not.toHaveAttribute('aria-valuenow');
    const { track, indicator } = parts(screen.container);
    expect(indicator).toHaveAttribute('data-indeterminate');
    expect(getComputedStyle(indicator).animationName).toBe('progress-indeterminate');
    expect(indicator.getBoundingClientRect().width / track.getBoundingClientRect().width).toBeCloseTo(1 / 3, 2);
  });

  it('shows an indeterminate bar as a static one when the user prefers reduced motion', async () => {
    const screen = await render(<Progress value={null} aria-label="Uploading" />);
    const classes = parts(screen.container).indicator.className;
    expect(classes).toContain('asu:motion-safe:data-indeterminate:animate-progress-indeterminate');
    expect(classes).toContain('asu:motion-reduce:data-indeterminate:w-full');
  });

  it.each(['light', 'dark'] as const)('keeps the track and every variant visible in the %s theme', async (theme) => {
    if (theme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    const screen = await render(
      <div>
        <Progress value={50} aria-label="default" />
        <Progress value={50} variant="success" aria-label="success" />
        <Progress value={50} variant="warning" aria-label="warning" />
        <Progress value={50} variant="destructive" aria-label="destructive" />
      </div>
    );
    const page = resolveRef(themes[theme].background);
    const roots = [...screen.container.querySelectorAll<HTMLElement>('[data-slot="progress"]')];
    expect(roots).toHaveLength(4);
    for (const root of roots) {
      const track = getComputedStyle(root.firstElementChild!).backgroundColor;
      const indicator = getComputedStyle(root.firstElementChild!.firstElementChild!).backgroundColor;
      expect(wcagContrast(track, page)).toBeGreaterThanOrEqual(1.3);
      expect(wcagContrast(indicator, track)).toBeGreaterThanOrEqual(3);
    }
  });
});
