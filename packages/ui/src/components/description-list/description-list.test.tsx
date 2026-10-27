import { DescriptionList, DescriptionListItem, DescriptionListLabel, DescriptionListValue } from './description-list';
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
