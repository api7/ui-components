import { Button } from '../button/button';
import { Input } from '../input/input';
import { InputGroup, InputGroupAddon } from './input-group';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

const style = (element: Element) => getComputedStyle(element);
const px = (value: string) => Number.parseFloat(value);
// The widest ring of a box shadow, which is the last length of each shadow of the computed value.
const ringWidth = (element: Element) =>
  Math.max(
    0,
    ...[...style(element).boxShadow.matchAll(/(?:-?[\d.]+px\s+){3}(-?[\d.]+)px/g)].map((match) => Number(match[1]))
  );

async function renderGroup(
  ui = (
    <InputGroup>
      <Input aria-label="Token" defaultValue="a7pat-example" readOnly />
      <Button variant="outline">Copy</Button>
    </InputGroup>
  )
) {
  const screen = await render(ui);
  const group = screen.container.querySelector('[data-slot=input-group]') as HTMLElement;
  const input = group.querySelector('[data-slot=input]') as HTMLElement;
  return { screen, group, input, button: group.querySelector('[data-slot=button]') as HTMLElement };
}

describe('InputGroup', () => {
  it('holds the field and the button in one element', async () => {
    const { group, input, button } = await renderGroup();
    expect(group.contains(input)).toBe(true);
    expect(group.contains(button)).toBe(true);
  });

  it('gives the field and the button the same height and the same top, inside the border of the group', async () => {
    const { group, input, button } = await renderGroup();
    const outer = group.getBoundingClientRect();
    const field = input.getBoundingClientRect();
    const action = button.getBoundingClientRect();
    expect(outer.height).toBe(32);
    expect(field.height).toBe(action.height);
    expect(field.top).toBe(action.top);
    expect(field.height).toBe(outer.height - 2);
  });

  it('draws the border once: the group has it, the field has none, the button has only the divider', async () => {
    const { group, input, button } = await renderGroup();
    expect(px(style(group).borderTopWidth)).toBe(1);
    expect(px(style(group).borderRightWidth)).toBe(1);
    for (const side of ['Top', 'Right', 'Bottom', 'Left'] as const) {
      expect(px(style(input)[`border${side}Width`]), `field ${side}`).toBe(0);
    }
    expect(px(style(button).borderLeftWidth)).toBe(1);
    for (const side of ['Top', 'Right', 'Bottom'] as const) {
      expect(px(style(button)[`border${side}Width`]), `button ${side}`).toBe(0);
    }
    // The divider has the colour of the border of the group, so it does not read as another line.
    expect(style(button).borderLeftColor).toBe(style(group).borderTopColor);
  });

  it('touches without a gap, and only the corners of the group are round', async () => {
    const { group, input, button } = await renderGroup();
    expect(input.getBoundingClientRect().right).toBe(button.getBoundingClientRect().left);
    expect(px(style(group).borderTopLeftRadius)).toBeGreaterThan(0);
    expect(px(style(input).borderTopRightRadius)).toBe(0);
    expect(px(style(input).borderTopLeftRadius)).toBe(0);
    expect(px(style(button).borderTopLeftRadius)).toBe(0);
    expect(px(style(button).borderTopRightRadius)).toBe(0);
  });

  it('lets the field be typed in and the button be clicked', async () => {
    const onClick = vi.fn();
    const screen = await render(
      <InputGroup>
        <Input aria-label="Search" />
        <Button variant="outline" onClick={onClick}>
          Go
        </Button>
      </InputGroup>
    );
    const field = screen.getByRole('textbox', { name: 'Search' });
    await field.fill('api7');
    await expect.element(field).toHaveValue('api7');
    await screen.getByRole('button', { name: 'Go' }).click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('shows the focus ring on the group and not on the field', async () => {
    const { group, input } = await renderGroup(
      <InputGroup>
        <Input aria-label="Search" />
        <Button variant="outline">Go</Button>
      </InputGroup>
    );
    expect(ringWidth(group)).toBe(0);
    await userEvent.click(input);
    expect(ringWidth(group)).toBe(2);
    expect(ringWidth(input)).toBe(0);
  });

  it('shows an invalid field as an invalid group', async () => {
    const plain = await renderGroup();
    const invalid = await renderGroup(
      <InputGroup>
        <Input aria-label="Token" aria-invalid="true" />
        <Button variant="outline">Copy</Button>
      </InputGroup>
    );
    expect(style(invalid.group).borderTopColor).not.toBe(style(plain.group).borderTopColor);
  });

  it('shows a disabled field as a disabled group, and the join stays', async () => {
    const enabled = await renderGroup();
    const disabled = await renderGroup(
      <InputGroup>
        <Input aria-label="Token" disabled />
        <Button variant="outline" disabled>
          Copy
        </Button>
      </InputGroup>
    );
    expect(style(disabled.group).backgroundColor).not.toBe(style(enabled.group).backgroundColor);
    expect(disabled.input.getBoundingClientRect().right).toBe(disabled.button.getBoundingClientRect().left);
  });
});

describe('InputGroupAddon', () => {
  it('is a muted block with a divider on the side that faces the field', async () => {
    const screen = await render(
      <InputGroup>
        <Input aria-label="Host" />
        <InputGroupAddon>.example.com</InputGroupAddon>
      </InputGroup>
    );
    const addon = screen.container.querySelector('[data-slot=input-group-addon]') as HTMLElement;
    const group = screen.container.querySelector('[data-slot=input-group]') as HTMLElement;
    expect(px(style(addon).borderLeftWidth)).toBe(1);
    expect(px(style(addon).borderRightWidth)).toBe(0);
    expect(style(addon).backgroundColor).not.toBe(style(group).backgroundColor);
  });

  it('puts the divider on the right when it comes first', async () => {
    const screen = await render(
      <InputGroup>
        <InputGroupAddon>https://</InputGroupAddon>
        <Input aria-label="Host" />
      </InputGroup>
    );
    const addon = screen.container.querySelector('[data-slot=input-group-addon]') as HTMLElement;
    expect(px(style(addon).borderRightWidth)).toBe(1);
    expect(px(style(addon).borderLeftWidth)).toBe(0);
  });

  it('takes a button that loses its own surface and fills the block', async () => {
    const screen = await render(
      <InputGroup>
        <Input aria-label="Token" readOnly defaultValue="x" />
        <InputGroupAddon>
          <Button variant="ghost">Copy</Button>
        </InputGroupAddon>
      </InputGroup>
    );
    const addon = screen.container.querySelector('[data-slot=input-group-addon]') as HTMLElement;
    const button = addon.querySelector('[data-slot=button]') as HTMLElement;
    expect(px(style(button).borderTopWidth)).toBe(0);
    expect(px(style(button).borderTopLeftRadius)).toBe(0);
    expect(button.getBoundingClientRect().height).toBeCloseTo(addon.getBoundingClientRect().height - 0, 0);
  });
});
