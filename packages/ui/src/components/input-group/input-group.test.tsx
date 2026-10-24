import { Button } from '../button/button';
import { Input } from '../input/input';
import { InputGroup, InputGroupAddon } from './input-group';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

const style = (element: Element) => getComputedStyle(element);
const px = (value: string) => Number.parseFloat(value);
// The widest ring of a box shadow, which is the fourth length of each shadow of the computed value.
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

  it('gives the group, the field and the button the same height and the same top', async () => {
    const { group, input, button } = await renderGroup();
    const outer = group.getBoundingClientRect();
    const field = input.getBoundingClientRect();
    const action = button.getBoundingClientRect();
    expect(outer.height).toBe(32);
    expect(field.height).toBe(32);
    expect(action.height).toBe(32);
    expect(field.top).toBe(action.top);
  });

  it('draws no border of its own: each part keeps the border it has when it stands alone', async () => {
    const { group, input, button } = await renderGroup();
    expect(px(style(group).borderTopWidth)).toBe(0);
    expect(px(style(input).borderTopWidth)).toBe(1);
    expect(px(style(button).borderTopWidth)).toBe(1);
    // The field and the button have the same border colour, so the two read as one control.
    expect(style(button).borderTopColor).toBe(style(input).borderTopColor);
  });

  it('leaves a button with a fill of its own with its own border', async () => {
    const { input, button } = await renderGroup(
      <InputGroup>
        <Input aria-label="Search" />
        <Button>Search</Button>
      </InputGroup>
    );
    expect(style(button).borderTopColor).not.toBe(style(input).borderTopColor);
    expect(style(button).borderTopColor).toBe('rgba(0, 0, 0, 0)');
    expect(style(button).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
  });

  it('lets a button with a fill start where the field ends, with no border of the field across the fill', async () => {
    const { input, button } = await renderGroup(
      <InputGroup>
        <Input aria-label="Search" />
        <Button>Search</Button>
      </InputGroup>
    );
    expect(style(input).borderRightColor).toBe('rgba(0, 0, 0, 0)');
    expect(input.getBoundingClientRect().right).toBe(button.getBoundingClientRect().left);
  });

  it('lets a button with a fill that comes first end where the field starts, with no border of the field across the fill', async () => {
    const { input, button } = await renderGroup(
      <InputGroup>
        <Button>Search</Button>
        <Input aria-label="Search" />
      </InputGroup>
    );
    expect(style(input).borderLeftColor).toBe('rgba(0, 0, 0, 0)');
    expect(button.getBoundingClientRect().right).toBe(input.getBoundingClientRect().left);
  });

  it('keeps the border of a button without a fill when it comes first', async () => {
    const { input } = await renderGroup(
      <InputGroup>
        <Button variant={null}>Search</Button>
        <Input aria-label="Search" />
      </InputGroup>
    );
    expect(style(input).borderLeftColor).not.toBe('rgba(0, 0, 0, 0)');
  });

  it('keeps the whole border of a field that has focus next to a button with a fill', async () => {
    const { input } = await renderGroup(
      <InputGroup>
        <Input aria-label="Search" />
        <Button>Search</Button>
      </InputGroup>
    );
    await userEvent.click(input);
    await vi.waitFor(() => expect(style(input).borderRightColor).not.toBe('rgba(0, 0, 0, 0)'));
  });

  it('keeps the whole border of an invalid field next to a button with a fill', async () => {
    const { input } = await renderGroup(
      <InputGroup>
        <Input aria-label="Search" aria-invalid="true" />
        <Button>Search</Button>
      </InputGroup>
    );
    expect(style(input).borderRightColor).not.toBe('rgba(0, 0, 0, 0)');
  });

  it('overlaps the parts by one pixel, so two borders read as one divider, and only the outer corners are round', async () => {
    const { input, button } = await renderGroup();
    expect(input.getBoundingClientRect().right - button.getBoundingClientRect().left).toBe(1);
    expect(px(style(input).borderTopLeftRadius)).toBeGreaterThan(0);
    expect(px(style(input).borderTopRightRadius)).toBe(0);
    expect(px(style(button).borderTopLeftRadius)).toBe(0);
    expect(px(style(button).borderTopRightRadius)).toBeGreaterThan(0);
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

  it('answers a hover on the field in the field only', async () => {
    const { input, button } = await renderGroup();
    await userEvent.hover(input);
    // The border of the field turns to its hover colour, and the border of the button stays what it was.
    await vi.waitFor(() => expect(style(input).borderTopColor).not.toBe(style(button).borderTopColor));
    expect(button.matches(':hover')).toBe(false);
  });

  it('answers a hover on the button in the button only', async () => {
    const { input, button } = await renderGroup();
    await userEvent.hover(button);
    await vi.waitFor(() => expect(button.matches(':hover')).toBe(true));
    // The field is not hovered, so it has the same border colour as the button, which has no hover border.
    expect(input.matches(':hover')).toBe(false);
    await vi.waitFor(() => expect(style(input).borderTopColor).toBe(style(button).borderTopColor));
  });

  it('frames the field alone, with its own ring, when the field has focus', async () => {
    const { group, input, button } = await renderGroup(
      <InputGroup>
        <Input aria-label="Search" />
        <Button variant="outline">Go</Button>
      </InputGroup>
    );
    expect(ringWidth(input)).toBe(0);
    await userEvent.click(input);
    expect(ringWidth(input)).toBe(2);
    expect(ringWidth(button)).toBe(0);
    expect(ringWidth(group)).toBe(0);
    expect(Number(style(input).zIndex)).toBeGreaterThan(0);
  });

  it('paints the field over a button that is hovered, so the ring of the field shows whole', async () => {
    const { input, button } = await renderGroup();
    await userEvent.click(input);
    await userEvent.hover(button);
    await vi.waitFor(() => expect(button.matches(':hover')).toBe(true));
    // The field is positioned and the button is not, so the field is painted over it, hovered or not.
    expect(style(input).position).toBe('relative');
    expect(style(button).position).toBe('static');
  });

  it('paints an invalid field over the button, so its border and ring show whole', async () => {
    const { input, button } = await renderGroup(
      <InputGroup>
        <Input aria-label="Token" aria-invalid="true" />
        <Button variant="outline">Copy</Button>
      </InputGroup>
    );
    await userEvent.hover(button);
    await vi.waitFor(() => expect(button.matches(':hover')).toBe(true));
    expect(style(input).position).toBe('relative');
    expect(style(button).position).toBe('static');
  });

  it('makes the border of the button toward the field transparent, so the border of the field is the divider', async () => {
    const { input, button } = await renderGroup();
    expect(style(button).borderLeftColor).toBe('rgba(0, 0, 0, 0)');
    expect(style(button).borderTopColor).not.toBe('rgba(0, 0, 0, 0)');
    expect(style(input).borderRightColor).not.toBe('rgba(0, 0, 0, 0)');
  });

  it('is a stacking context of its own, so the raise of a part does not reach what is outside', async () => {
    const { group } = await renderGroup();
    expect(style(group).isolation).toBe('isolate');
  });

  it('shows no ring on a button that is clicked, as a button that stands alone does not', async () => {
    const { button } = await renderGroup();
    await userEvent.click(button);
    expect(button.matches(':focus-visible')).toBe(false);
    expect(ringWidth(button)).toBe(0);
  });

  it('rings a button that has keyboard focus on all four sides, over the field', async () => {
    const { group, input, button } = await renderGroup(
      <InputGroup>
        <Input aria-label="Search" />
        <Button variant="outline">Go</Button>
      </InputGroup>
    );
    const rest = style(button).borderTopColor;
    await userEvent.click(input);
    await userEvent.tab();
    expect(button.matches(':focus-visible')).toBe(true);
    expect(ringWidth(button)).toBe(2);
    expect(ringWidth(input)).toBe(0);
    expect(ringWidth(group)).toBe(0);
    // The button is raised over the field, so the ring is whole on the side toward the field. The border of that side is an
    // ordinary one while the button has focus, so the border of the field does not show through, and the border colour is the
    // one of the button at rest.
    expect(style(button).position).toBe('relative');
    expect(Number(style(button).zIndex)).toBeGreaterThan(0);
    await vi.waitFor(() => expect(style(button).borderLeftColor).toBe(rest));
    expect(style(button).borderTopColor).toBe(rest);
  });

  it('rings a button with a fill that has keyboard focus over the field too', async () => {
    const { input, button } = await renderGroup(
      <InputGroup>
        <Input aria-label="Search" />
        <Button>Go</Button>
      </InputGroup>
    );
    await userEvent.click(input);
    await userEvent.tab();
    expect(ringWidth(button)).toBe(2);
    expect(style(button).position).toBe('relative');
    expect(Number(style(button).zIndex)).toBeGreaterThan(0);
  });

  it('rings a button that comes first on all four sides as well', async () => {
    const { input, button } = await renderGroup(
      <InputGroup>
        <Button variant="outline">Go</Button>
        <Input aria-label="Search" />
      </InputGroup>
    );
    const rest = style(button).borderTopColor;
    await userEvent.click(input);
    await userEvent.tab({ shift: true });
    expect(button.matches(':focus-visible')).toBe(true);
    expect(ringWidth(button)).toBe(2);
    await vi.waitFor(() => expect(style(button).borderRightColor).toBe(rest));
    expect(Number(style(button).zIndex)).toBeGreaterThan(0);
  });

  it('shows an invalid field with the invalid border on the field only', async () => {
    const plain = await renderGroup();
    const invalid = await renderGroup(
      <InputGroup>
        <Input aria-label="Token" aria-invalid="true" />
        <Button variant="outline">Copy</Button>
      </InputGroup>
    );
    expect(style(invalid.input).borderTopColor).not.toBe(style(plain.input).borderTopColor);
    expect(style(invalid.button).borderTopColor).toBe(style(plain.button).borderTopColor);
  });

  it('shows a disabled field as disabled, and the join stays', async () => {
    const enabled = await renderGroup();
    const disabled = await renderGroup(
      <InputGroup>
        <Input aria-label="Token" disabled />
        <Button variant="outline" disabled>
          Copy
        </Button>
      </InputGroup>
    );
    expect(style(disabled.input).backgroundColor).not.toBe(style(enabled.input).backgroundColor);
    expect(disabled.input.getBoundingClientRect().right - disabled.button.getBoundingClientRect().left).toBe(1);
  });
});

describe('InputGroupAddon', () => {
  it('is a muted block with a border that joins the field', async () => {
    const screen = await render(
      <InputGroup>
        <Input aria-label="Host" />
        <InputGroupAddon>.example.com</InputGroupAddon>
      </InputGroup>
    );
    const addon = screen.container.querySelector('[data-slot=input-group-addon]') as HTMLElement;
    const input = screen.container.querySelector('[data-slot=input]') as HTMLElement;
    expect(px(style(addon).borderTopWidth)).toBe(1);
    expect(style(addon).borderTopColor).toBe(style(input).borderTopColor);
    expect(style(addon).backgroundColor).not.toBe(style(input).backgroundColor);
    expect(input.getBoundingClientRect().right - addon.getBoundingClientRect().left).toBe(1);
    expect(px(style(addon).borderTopLeftRadius)).toBe(0);
    expect(px(style(addon).borderTopRightRadius)).toBeGreaterThan(0);
  });

  it('is round on the left when it comes first', async () => {
    const screen = await render(
      <InputGroup>
        <InputGroupAddon>https://</InputGroupAddon>
        <Input aria-label="Host" />
      </InputGroup>
    );
    const addon = screen.container.querySelector('[data-slot=input-group-addon]') as HTMLElement;
    expect(px(style(addon).borderTopLeftRadius)).toBeGreaterThan(0);
    expect(px(style(addon).borderTopRightRadius)).toBe(0);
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
    expect(button.getBoundingClientRect().height).toBeCloseTo(addon.getBoundingClientRect().height - 2, 0);
  });
});
