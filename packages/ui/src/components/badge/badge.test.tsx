import { AA, BADGE_STEPS } from '../../tokens/contrast';
import { palette } from '../../tokens/palette';
import { FAMILIES } from '../../tokens/types';
import { Badge, badgeVariants } from './badge';
import { ConfigProvider } from '@/config/config-provider';
import { wcagContrast } from 'culori';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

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
  it('has no remove button unless onRemove is provided', async () => {
    const screen = await render(<Badge>Production</Badge>);
    await expect.element(screen.getByText('Production')).toBeInTheDocument();
    await expect.element(screen.getByRole('button')).not.toBeInTheDocument();
  });

  it('notifies the caller without hiding itself or submitting a form', async () => {
    const onRemove = vi.fn();
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    const screen = await render(
      <form onSubmit={onSubmit}>
        <Badge onRemove={onRemove}>Production</Badge>
      </form>
    );
    const remove = screen.getByRole('button', { name: 'Remove Production' });
    await remove.click();
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onRemove.mock.calls[0][0].type).toBe('click');
    expect(onSubmit).not.toHaveBeenCalled();
    await expect.element(screen.getByText('Production')).toBeInTheDocument();
  });

  it('lets the caller remove only the selected badge', async () => {
    function SelectedTags() {
      const [values, setValues] = useState(['Production', 'Staging']);
      return values.map((value) => (
        <Badge key={value} onRemove={() => setValues((previous) => previous.filter((item) => item !== value))}>
          {value}
        </Badge>
      ));
    }
    const screen = await render(<SelectedTags />);
    await screen.getByRole('button', { name: 'Remove Production' }).click();
    await expect.element(screen.getByText('Production')).not.toBeInTheDocument();
    await expect.element(screen.getByRole('button', { name: 'Remove Staging' })).toBeInTheDocument();
  });

  it('keeps focus in an input and does not trigger an enclosing selector when removing', async () => {
    const onRemove = vi.fn();
    const onPointerDown = vi.fn();
    const onMouseDown = vi.fn();
    const onClick = vi.fn();
    const screen = await render(
      <>
        <input aria-label="Search labels" />
        <Badge onRemove={onRemove} onPointerDown={onPointerDown} onMouseDown={onMouseDown} onClick={onClick}>
          Production
        </Badge>
      </>
    );
    const input = screen.getByRole('textbox', { name: 'Search labels' });
    await input.click();
    await screen.getByRole('button', { name: 'Remove Production' }).click();
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onPointerDown).not.toHaveBeenCalled();
    expect(onMouseDown).not.toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
    await expect.element(input).toHaveFocus();
    await screen.getByText('Production').click();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it.each(['{Enter}', ' '])('supports keyboard removal with %s without activating a parent', async (key) => {
    const onRemove = vi.fn();
    const onKeyDown = vi.fn();
    const onKeyUp = vi.fn();
    const screen = await render(
      <Badge onRemove={onRemove} onKeyDown={onKeyDown} onKeyUp={onKeyUp}>
        Production
      </Badge>
    );
    await userEvent.tab();
    const remove = screen.getByRole('button', { name: 'Remove Production' });
    await expect.element(remove).toHaveFocus();
    expect(getComputedStyle(remove.element()).boxShadow).not.toBe('none');
    onKeyDown.mockClear();
    onKeyUp.mockClear();
    await userEvent.keyboard(key);
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onKeyDown).not.toHaveBeenCalled();
    expect(onKeyUp).not.toHaveBeenCalled();
  });

  it('disables removal and skips the button when tabbing', async () => {
    const onRemove = vi.fn();
    const screen = await render(
      <>
        <Badge disabled onRemove={onRemove}>
          Production
        </Badge>
        <button type="button">Next</button>
      </>
    );
    const remove = screen.getByRole('button', { name: 'Remove Production' });
    await expect.element(remove).toBeDisabled();
    await remove.click({ force: true });
    expect(onRemove).not.toHaveBeenCalled();
    await userEvent.tab();
    await expect.element(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
  });

  it('localizes removal and supports message and per-badge overrides for rich labels', async () => {
    const screen = await render(
      <>
        <ConfigProvider locale="zh-CN">
          <Badge onRemove={() => {}}>生产环境</Badge>
          <Badge onRemove={() => {}} removeLabel="取消选择生产环境">
            <strong>生产环境</strong>
          </Badge>
        </ConfigProvider>
        <ConfigProvider messages={{ badge: { remove: 'Dismiss' } }}>
          <Badge onRemove={() => {}}>Staging</Badge>
          <Badge onRemove={() => {}}>
            <strong>Custom content</strong>
          </Badge>
          <Badge onRemove={() => {}}>{0}</Badge>
        </ConfigProvider>
      </>
    );
    for (const name of ['移除 生产环境', '取消选择生产环境', 'Dismiss Staging', 'Dismiss', 'Dismiss 0']) {
      await expect.element(screen.getByRole('button', { name, exact: true })).toBeInTheDocument();
    }
  });

  it.each(['', ' \t\n'])('falls back to localized removal names for a blank override %j', async (removeLabel) => {
    const screen = await render(
      <>
        <Badge onRemove={() => {}} removeLabel={removeLabel}>
          Production
        </Badge>
        <ConfigProvider locale="zh-CN">
          <Badge onRemove={() => {}} removeLabel={removeLabel}>
            <strong>生产环境</strong>
          </Badge>
        </ConfigProvider>
        <ConfigProvider messages={{ badge: { remove: 'Dismiss' } }}>
          <Badge onRemove={() => {}} removeLabel={removeLabel}>
            {0}
          </Badge>
        </ConfigProvider>
      </>
    );
    for (const name of ['Remove Production', '移除', 'Dismiss 0']) {
      await expect.element(screen.getByRole('button', { name, exact: true })).toBeInTheDocument();
    }
  });

  it('preserves a nonblank removal label including its surrounding whitespace', async () => {
    const removeLabel = '  Dismiss Production  ';
    const screen = await render(
      <Badge onRemove={() => {}} removeLabel={removeLabel}>
        Production
      </Badge>
    );
    await expect
      .element(screen.getByRole('button', { name: 'Dismiss Production' }))
      .toHaveAttribute('aria-label', removeLabel);
  });

  it.each(['light', 'dark'])('keeps removal visible beside truncated text in %s and RTL', async (theme) => {
    setRootTheme(theme);
    const label = 'A long selected label that must truncate without hiding the remove button';
    const screen = await render(
      <Badge color="blue" dot dir="rtl" style={{ maxWidth: 160 }} onRemove={() => {}}>
        {label}
      </Badge>
    );
    const badge = screen.container.querySelector('[data-slot="badge"]') as HTMLElement;
    const text = screen.getByText(label).element() as HTMLElement;
    const remove = screen.getByRole('button', { name: `Remove ${label}` }).element();
    const rect = badge.getBoundingClientRect();
    const buttonRect = remove.getBoundingClientRect();
    expect(text.scrollWidth).toBeGreaterThan(text.clientWidth);
    expect(getComputedStyle(text).textOverflow).toBe('ellipsis');
    expect(buttonRect.width).toBe(16);
    expect(buttonRect.left).toBeGreaterThanOrEqual(rect.left);
    expect(buttonRect.right).toBeLessThanOrEqual(rect.right);
    expect(buttonRect.right).toBeLessThanOrEqual(text.getBoundingClientRect().left);
    expect(
      wcagContrast(getComputedStyle(remove).color, getComputedStyle(badge).backgroundColor)
    ).toBeGreaterThanOrEqual(AA);
  });

  it.each(FAMILIES)('takes the colors of %s from its private theme variables', async (family) => {
    const screen = await render(<Badge color={family}>{family}</Badge>);
    await expect.element(screen.getByText(family)).toBeInTheDocument();
    const badge = screen.container.querySelector('[data-slot="badge"]');
    expect(badge?.className).toContain(`bg-(--badge-${family}-bg)`);
    expect(badge?.className).toContain(`text-(color:--badge-${family}-fg)`);
    expect(badge?.className).not.toContain('dark:');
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
    expect(classes).toContain('bg-(--badge-blue-bg)');
    expect(classes).toContain('text-(color:--badge-blue-fg)');
    expect(classes).toContain('rounded-full');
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
    // Tailwind's reset makes a picture a block, which would put the text under it and make the badge two lines high.
    expect(getComputedStyle(icon).display).not.toBe('block');
    expect(badge.getBoundingClientRect().height).toBeLessThan(32);
    // The text starts a gap after the picture, the one the badge puts between a dot and its text.
    const text = Array.from(icon.parentElement!.childNodes).find((node) => node.nodeType === Node.TEXT_NODE)!;
    const range = document.createRange();
    range.selectNodeContents(text);
    expect(range.getBoundingClientRect().left - icon.getBoundingClientRect().right).toBeGreaterThanOrEqual(6);
  });
});
