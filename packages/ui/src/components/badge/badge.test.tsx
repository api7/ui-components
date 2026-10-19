import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { FAMILIES } from '../../tokens/types';
import { Badge, badgeVariants } from './badge';

describe('Badge', () => {
  it.each(FAMILIES)('maps %s to its 100/700 pair', async (family) => {
    const screen = await render(<Badge color={family}>{family}</Badge>);
    await expect.element(screen.getByText(family)).toBeInTheDocument();
    const badge = screen.container.querySelector('[data-slot="badge"]');
    expect(badge?.className).toContain(`asu:bg-${family}-100`);
    expect(badge?.className).toContain(`asu:text-${family}-700`);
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
      </Badge>,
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
