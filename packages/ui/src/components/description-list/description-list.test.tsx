import { Switch } from '../switch/switch';
import { Tooltip, TooltipContent, TooltipTrigger } from '../tooltip/tooltip';
import { DescriptionList, DescriptionListItem, DescriptionListLabel, DescriptionListValue } from './description-list';
import { Info } from 'lucide-react';
import type { ReactNode } from 'react';
import type { CSSProperties } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

function Sample({ variant, className }: { variant?: 'default' | 'outline'; className?: string }) {
  return (
    <DescriptionList variant={variant} className={className}>
      <DescriptionListItem>
        <DescriptionListLabel>Name</DescriptionListLabel>
        <DescriptionListValue>Gateway</DescriptionListValue>
      </DescriptionListItem>
      <DescriptionListItem>
        <DescriptionListLabel>Region</DescriptionListLabel>
        <DescriptionListValue>eu-west</DescriptionListValue>
      </DescriptionListItem>
    </DescriptionList>
  );
}

describe('DescriptionList', () => {
  it('renders a dl with a dt and a dd per item', async () => {
    const screen = await render(<Sample />);
    const root = screen.container.querySelector('[data-slot="description-list"]');
    expect(root?.tagName).toBe('DL');
    const items = screen.container.querySelectorAll('[data-slot="description-list-item"]');
    expect(items).toHaveLength(2);
    for (const item of items) {
      expect(item.tagName).toBe('DIV');
      expect(item.querySelector('[data-slot="description-list-label"]')?.tagName).toBe('DT');
      expect(item.querySelector('[data-slot="description-list-value"]')?.tagName).toBe('DD');
    }
  });

  it('keeps the label and the value adjacent siblings', async () => {
    const screen = await render(<Sample />);
    for (const label of screen.container.querySelectorAll('[data-slot="description-list-label"]')) {
      const next = label.nextElementSibling;
      expect(next?.getAttribute('data-slot')).toBe('description-list-value');
      expect(next?.parentElement).toBe(label.parentElement);
    }
  });

  it('has no row element', async () => {
    const screen = await render(<Sample />);
    expect(screen.container.querySelector('[data-slot="description-list-row"]')).toBeNull();
  });

  it('defaults to the default variant without borders', async () => {
    const screen = await render(<Sample />);
    const root = screen.container.querySelector<HTMLElement>('[data-slot="description-list"]')!;
    expect(root.dataset.variant).toBe('default');
    expect(getComputedStyle(root).borderTopWidth).toBe('0px');
  });

  it('draws borders and a label background in the outline variant', async () => {
    const screen = await render(<Sample variant="outline" />);
    const root = screen.container.querySelector<HTMLElement>('[data-slot="description-list"]')!;
    expect(root.dataset.variant).toBe('outline');
    expect(parseFloat(getComputedStyle(root).borderTopWidth)).toBeGreaterThan(0);
    const label = screen.container.querySelector<HTMLElement>('[data-slot="description-list-label"]')!;
    const value = screen.container.querySelector<HTMLElement>('[data-slot="description-list-value"]')!;
    expect(getComputedStyle(label).backgroundColor).not.toBe(getComputedStyle(value).backgroundColor);
  });

  it('merges a custom className', async () => {
    const screen = await render(<Sample className="custom" />);
    expect(screen.container.querySelector('[data-slot="description-list"]')).toHaveClass('custom');
  });
});

interface GridProps {
  columns?: number;
  spans?: Array<number | undefined>;
  style?: CSSProperties;
}

// Renders one item per entry of `spans`, inside a container of a known width so the geometry is stable.
function Grid({ columns, spans = [undefined, undefined], style }: GridProps) {
  return (
    <div style={{ width: 800 }}>
      <DescriptionList variant="outline" columns={columns} style={style}>
        {spans.map((colSpan, index) => (
          <DescriptionListItem key={index} colSpan={colSpan}>
            <DescriptionListLabel>Label {index}</DescriptionListLabel>
            <DescriptionListValue>Value {index}</DescriptionListValue>
          </DescriptionListItem>
        ))}
      </DescriptionList>
    </div>
  );
}

// `root.width` is the inner width of the list, without its border, which is what the items fill.
function rects(container: Element) {
  const list = container.querySelector('[data-slot="description-list"]')!;
  const root = { width: list.clientWidth };
  const items = [...container.querySelectorAll('[data-slot="description-list-item"]')].map((item) =>
    item.getBoundingClientRect()
  );
  return { root, items };
}

describe('DescriptionList layout', () => {
  it('puts two items side by side with columns 2', async () => {
    const screen = await render(<Grid columns={2} />);
    const { items } = rects(screen.container);
    expect(items[1].top).toBe(items[0].top);
    expect(items[1].left).toBeGreaterThan(items[0].left);
  });

  it('wraps to a new row when the columns are used up', async () => {
    const screen = await render(<Grid columns={2} spans={[undefined, undefined, undefined]} />);
    const { items } = rects(screen.container);
    expect(items[2].top).toBeGreaterThan(items[0].top);
  });

  it('makes a colSpan 2 item fill the row', async () => {
    const screen = await render(<Grid columns={2} spans={[2, undefined]} />);
    const { root, items } = rects(screen.container);
    expect(Math.abs(items[0].width - root.width)).toBeLessThan(1);
    expect(items[1].top).toBeGreaterThan(items[0].top);
  });

  it('aligns the labels of different rows in one column', async () => {
    const screen = await render(<Grid columns={2} spans={[undefined, undefined, undefined, undefined]} />);
    const labels = [...screen.container.querySelectorAll('[data-slot="description-list-label"]')].map((label) =>
      label.getBoundingClientRect()
    );
    expect(labels[2].left).toBe(labels[0].left);
    expect(labels[2].width).toBe(labels[0].width);
    expect(labels[3].left).toBe(labels[1].left);
  });

  it('clamps a colSpan larger than columns', async () => {
    const screen = await render(<Grid columns={2} spans={[5, undefined]} />);
    const { root, items } = rects(screen.container);
    expect(Math.abs(items[0].width - root.width)).toBeLessThan(1);
    const list = screen.container.querySelector<HTMLElement>('[data-slot="description-list"]')!;
    expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
  });

  it.each([0, -1, 1.5, Number.NaN])('treats colSpan %s as 1', async (colSpan) => {
    const screen = await render(<Grid columns={2} spans={[colSpan, undefined]} />);
    const { items } = rects(screen.container);
    expect(items[1].top).toBe(items[0].top);
    expect(Math.abs(items[0].width - items[1].width)).toBeLessThan(1);
  });

  it.each([0, -2, 1.5, Number.NaN])('treats columns %s as 1', async (columns) => {
    const screen = await render(<Grid columns={columns} />);
    const { items } = rects(screen.container);
    expect(items[1].top).toBeGreaterThan(items[0].top);
  });

  it('keeps the fixed tracks of unused columns when there are fewer items than columns', async () => {
    const screen = await render(<Grid columns={3} spans={[undefined]} />);
    const list = screen.container.querySelector<HTMLElement>('[data-slot="description-list"]')!;
    const item = screen.container.querySelector('[data-slot="description-list-item"]')!.getBoundingClientRect();
    // One of three equal label and value pairs, not the full width.
    expect(Math.abs(item.width - list.clientWidth / 3)).toBeLessThan(1);
    expect(item.left).toBe(list.getBoundingClientRect().left + list.clientLeft);
  });

  it('rounds a fractional columns down', async () => {
    const screen = await render(<Grid columns={2.5} spans={[undefined, undefined, undefined]} />);
    const { items } = rects(screen.container);
    expect(items[1].top).toBe(items[0].top);
    expect(items[2].top).toBeGreaterThan(items[0].top);
  });

  it('rounds a fractional colSpan down', async () => {
    const screen = await render(<Grid columns={3} spans={[2.5, undefined]} />);
    const { root, items } = rects(screen.container);
    expect(Math.abs(items[0].width - (root.width * 2) / 3)).toBeLessThan(1);
  });

  it('follows the label width variable', async () => {
    const wide = await render(<Grid style={{ '--asu-description-list-label-width': '200px' } as CSSProperties} />);
    const wideLabel = wide.container.querySelector('[data-slot="description-list-label"]')!;
    expect(wideLabel.getBoundingClientRect().width).toBe(200);
    await wide.unmount();
    const standard = await render(<Grid />);
    const label = standard.container.querySelector('[data-slot="description-list-label"]')!;
    expect(label.getBoundingClientRect().width).toBe(160);
  });
});

function WithTooltip() {
  return (
    <DescriptionList>
      <DescriptionListItem>
        <DescriptionListLabel>
          SSL Verify
          <Tooltip>
            <TooltipTrigger aria-label="About SSL Verify">
              <Info />
            </TooltipTrigger>
            <TooltipContent>Verify the server certificate</TooltipContent>
          </Tooltip>
        </DescriptionListLabel>
        <DescriptionListValue>Enabled</DescriptionListValue>
      </DescriptionListItem>
    </DescriptionList>
  );
}

describe('DescriptionList alignment', () => {
  // The legacy console centers the text of both cells in a row, so a single line label and value read on one line.
  it.each(['default', 'outline'] as const)(
    'puts a single line label and value on the same line in the %s variant',
    async (variant) => {
      const screen = await render(<Sample variant={variant} />);
      const textTop = (element: Element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return range.getBoundingClientRect().top;
      };
      const label = screen.container.querySelector('[data-slot="description-list-label"]')!;
      const value = screen.container.querySelector('[data-slot="description-list-value"]')!;
      expect(Math.abs(textTop(label) - textTop(value))).toBeLessThan(1);
    }
  );
});

describe('DescriptionList content', () => {
  it('opens a tooltip placed in a label on focus and closes it with Escape', async () => {
    const screen = await render(<WithTooltip />);
    const trigger = screen.getByRole('button', { name: 'About SSL Verify' });
    await expect.element(page.getByText('Verify the server certificate')).not.toBeInTheDocument();
    trigger.element().focus();
    await expect.element(page.getByText('Verify the server certificate')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(page.getByText('Verify the server certificate')).not.toBeInTheDocument();
  });

  it('reaches the tooltip trigger with the keyboard', async () => {
    const screen = await render(<WithTooltip />);
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'About SSL Verify' }).element());
  });

  it('opens a tooltip placed in a label on hover', async () => {
    const screen = await render(<WithTooltip />);
    const trigger = screen.getByRole('button', { name: 'About SSL Verify' });
    await userEvent.hover(trigger);
    await expect.element(page.getByText('Verify the server certificate')).toBeVisible();
    await userEvent.unhover(trigger);
    await expect.element(page.getByText('Verify the server certificate')).not.toBeInTheDocument();
  });

  it('does not clip tall or wide values', async () => {
    const screen = await render(
      <DescriptionList variant="outline">
        <DescriptionListItem>
          <DescriptionListLabel>Enabled</DescriptionListLabel>
          <DescriptionListValue>
            <Switch aria-label="Enabled" />
            <div style={{ height: 200 }}>Tall block</div>
          </DescriptionListValue>
        </DescriptionListItem>
      </DescriptionList>
    );
    const value = screen.container.querySelector<HTMLElement>('[data-slot="description-list-value"]')!;
    const item = screen.container.querySelector<HTMLElement>('[data-slot="description-list-item"]')!;
    expect(value.scrollHeight).toBeLessThanOrEqual(value.clientHeight);
    expect(item.getBoundingClientRect().height).toBeGreaterThanOrEqual(200);
  });

  it('wraps a long unbroken string inside the value cell', async () => {
    // The container is narrower than the test viewport, so a page level overflow could only come from the list.
    const screen = await render(
      <div style={{ width: 360 }}>
        <DescriptionList variant="outline">
          <DescriptionListItem>
            <DescriptionListLabel>Token</DescriptionListLabel>
            <DescriptionListValue>{'a'.repeat(300)}</DescriptionListValue>
          </DescriptionListItem>
        </DescriptionList>
      </div>
    );
    const list = screen.container.querySelector<HTMLElement>('[data-slot="description-list"]')!;
    expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
  });

  it('keeps a wide code block inside the list', async () => {
    const screen = await render(
      <div style={{ width: 600 }}>
        <DescriptionList variant="outline">
          <DescriptionListItem>
            <DescriptionListLabel>Body</DescriptionListLabel>
            <DescriptionListValue>
              <pre style={{ overflowX: 'auto' }}>{'x'.repeat(400)}</pre>
            </DescriptionListValue>
          </DescriptionListItem>
        </DescriptionList>
      </div>
    );
    const list = screen.container.querySelector<HTMLElement>('[data-slot="description-list"]')!;
    expect(list.getBoundingClientRect().width).toBeLessThanOrEqual(600);
    expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
  });

  it.each([undefined, null, ''])('keeps label and value cells for the empty value %j', async (empty) => {
    const row = (value: ReactNode) => (
      <DescriptionList variant="outline">
        <DescriptionListItem>
          <DescriptionListLabel>Name</DescriptionListLabel>
          <DescriptionListValue>{value}</DescriptionListValue>
        </DescriptionListItem>
      </DescriptionList>
    );
    const filled = await render(row('x'));
    const filledHeight = filled.container
      .querySelector('[data-slot="description-list-item"]')!
      .getBoundingClientRect().height;
    await filled.unmount();
    const screen = await render(row(empty));
    const label = screen.container.querySelector<HTMLElement>('[data-slot="description-list-label"]')!;
    const value = label.nextElementSibling as HTMLElement;
    expect(value.dataset.slot).toBe('description-list-value');
    const item = label.parentElement!.getBoundingClientRect();
    // The row keeps the height it has with a value, and the empty cell still fills the row, so its borders meet the others.
    expect(item.height).toBe(filledHeight);
    expect(value.getBoundingClientRect().height).toBe(item.height);
    expect(value.getBoundingClientRect().top).toBe(item.top);
  });

  it('leaves the unfilled cell of the last row empty', async () => {
    const full = await render(<Grid columns={2} spans={[undefined, undefined]} />);
    const fullItems = rects(full.container).items;
    await full.unmount();
    const partial = await render(<Grid columns={2} spans={[undefined, undefined, undefined]} />);
    const partialItems = rects(partial.container).items;
    expect(partialItems).toHaveLength(3);
    expect(partialItems[0].left).toBe(fullItems[0].left);
    expect(partialItems[1].left).toBe(fullItems[1].left);
    expect(partialItems[2].left).toBe(partialItems[0].left);
  });

  it('exposes the term and definition roles', async () => {
    const screen = await render(<Sample />);
    await expect.element(screen.getByRole('term').first()).toBeInTheDocument();
    expect(screen.getByRole('term').elements()).toHaveLength(2);
    expect(screen.getByRole('definition').elements()).toHaveLength(2);
  });
});
