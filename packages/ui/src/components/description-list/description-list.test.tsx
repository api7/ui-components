import { DescriptionList, DescriptionListItem, DescriptionListLabel, DescriptionListValue } from './description-list';
import type { CSSProperties } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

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
