import { AA, BADGE_STEPS } from '../../tokens/contrast';
import { palette } from '../../tokens/palette';
import { FAMILIES } from '../../tokens/types';
import { Badge, badgeVariants } from './badge';
import { wcagContrast } from 'culori';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

function rgb(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${r}, ${g}, ${b})`;
}

function setRootTheme(value: string | null) {
  if (value === null) document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', value);
}

afterEach(() => setRootTheme(null));

describe('Badge', () => {
  it.each(FAMILIES)('maps %s to its 100/700 pair', async (family) => {
    const screen = await render(<Badge color={family}>{family}</Badge>);
    await expect.element(screen.getByText(family)).toBeInTheDocument();
    const badge = screen.container.querySelector('[data-slot="badge"]');
    expect(badge?.className).toContain(`asu:bg-${family}-100`);
    expect(badge?.className).toContain(`asu:text-${family}-700`);
    expect(badge?.className).toContain(`asu:dark:bg-${family}-${BADGE_STEPS.dark.background}`);
    expect(badge?.className).toContain(`asu:dark:text-${family}-${BADGE_STEPS.dark.foreground}`);
  });

  describe.each(['light', 'dark'] as const)('in the %s theme', (theme) => {
    it.each(FAMILIES)('renders %s with its palette steps at WCAG AA', async (family) => {
      setRootTheme(theme);
      const screen = await render(<Badge color={family}>{family}</Badge>);
      const style = getComputedStyle(screen.container.querySelector('[data-slot="badge"]')!);
      expect(style.backgroundColor).toBe(rgb(palette[family][BADGE_STEPS[theme].background]));
      expect(style.color).toBe(rgb(palette[family][BADGE_STEPS[theme].foreground]));
      expect(wcagContrast(style.color, style.backgroundColor)).toBeGreaterThanOrEqual(AA);
    });
  });

  describe('dark variant with nested themes', () => {
    async function backgroundIn(root: string | null, wrap: (children: React.ReactNode) => React.ReactNode) {
      setRootTheme(root);
      const screen = await render(wrap(<Badge color="blue">blue</Badge>));
      return getComputedStyle(screen.container.querySelector('[data-slot="badge"]')!).backgroundColor;
    }
    const light = rgb(palette.blue[BADGE_STEPS.light.background]);
    const dark = rgb(palette.blue[BADGE_STEPS.dark.background]);

    it('applies on a dark root', async () => {
      expect(await backgroundIn('dark', (c) => c)).toBe(dark);
    });

    it('does not apply in a light region inside a dark page', async () => {
      expect(await backgroundIn('dark', (c) => <div data-theme="light">{c}</div>)).toBe(light);
    });

    it('applies in a dark region inside a light page', async () => {
      expect(await backgroundIn(null, (c) => <div data-theme="dark">{c}</div>)).toBe(dark);
      expect(await backgroundIn('light', (c) => <div data-theme="dark">{c}</div>)).toBe(dark);
    });

    it('resolves a light region inside a dark region inside a light page', async () => {
      expect(
        await backgroundIn('light', (c) => (
          <div data-theme="dark">
            <div data-theme="light">{c}</div>
          </div>
        ))
      ).toBe(light);
    });
  });

  it('exposes badgeVariants as the same classes Badge renders internally', () => {
    const classes = badgeVariants({ color: 'blue' });
    expect(classes).toContain('asu:bg-blue-100');
    expect(classes).toContain('asu:text-blue-700');
    expect(classes).toContain('asu:rounded-full');
  });

  it('renders a status dot hidden from assistive tech', async () => {
    const screen = await render(<Badge dot>Healthy</Badge>);
    const dot = screen.container.querySelector('[data-slot="badge-dot"]');
    expect(dot?.getAttribute('aria-hidden')).toBe('true');
  });

  it('keeps a picture and the text of the label on one line', async () => {
    const screen = await render(
      <Badge>
        <svg data-testid="icon" width="16" height="16" aria-hidden="true">
          <rect width="16" height="16" />
        </svg>
        Kubernetes
      </Badge>
    );
    const badge = screen.container.querySelector('[data-slot="badge"]') as HTMLElement;
    const icon = screen.container.querySelector('[data-testid="icon"]') as SVGElement;
    // The reset makes a picture inside a slot a block, which would put the text under it and make the badge two lines high.
    expect(getComputedStyle(icon).display).not.toBe('block');
    expect(badge.getBoundingClientRect().height).toBeLessThan(32);
    // The text starts a gap after the picture, the one the badge puts between a dot and its text.
    const text = Array.from(icon.parentElement!.childNodes).find((node) => node.nodeType === Node.TEXT_NODE)!;
    const range = document.createRange();
    range.selectNodeContents(text);
    expect(range.getBoundingClientRect().left - icon.getBoundingClientRect().right).toBeGreaterThanOrEqual(6);
  });
});
