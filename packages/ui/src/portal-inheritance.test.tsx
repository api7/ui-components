import { Dialog, DialogContent, DialogTrigger } from '@/components/dialog/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/popover/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/select/select';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/tooltip/tooltip';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

// A popup renders under `body`, outside the application root, so the only text style it can
// inherit is the one the application sets on the page. A popup that sets its own text color, like
// the Tooltip, still takes its font from the page.
function expectPageTextStyle(selector: string, { color = true }: { color?: boolean } = {}) {
  const content = document.querySelector(selector);
  expect(content).not.toBeNull();
  const body = getComputedStyle(document.body);
  const style = getComputedStyle(content as Element);
  if (color) expect(style.color).toBe(body.color);
  expect(style.fontFamily).toBe(body.fontFamily);
}

describe('popups inherit the text style of the page', () => {
  it('in a Popover', async () => {
    await render(
      <Popover>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>Body</PopoverContent>
      </Popover>
    );
    await userEvent.click(page.getByRole('button', { name: 'Open' }));
    await expect.poll(() => document.querySelector('[data-slot=popover-content]')).not.toBeNull();
    expectPageTextStyle('[data-slot=popover-content]');
  });

  it('in a Dialog', async () => {
    await render(
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>Body</DialogContent>
      </Dialog>
    );
    await userEvent.click(page.getByRole('button', { name: 'Open' }));
    await expect.poll(() => document.querySelector('[data-slot=dialog-content]')).not.toBeNull();
    expectPageTextStyle('[data-slot=dialog-content]');
  });

  it('in a Select', async () => {
    await render(
      <Select>
        <SelectTrigger>
          <SelectValue placeholder="Choose" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">A</SelectItem>
        </SelectContent>
      </Select>
    );
    await userEvent.click(page.getByRole('combobox'));
    await expect.poll(() => document.querySelector('[data-slot=select-content]')).not.toBeNull();
    expectPageTextStyle('[data-slot=select-content]');
  });

  it('in a Tooltip', async () => {
    await render(
      <Tooltip>
        <TooltipTrigger>Hover me</TooltipTrigger>
        <TooltipContent>Tip</TooltipContent>
      </Tooltip>
    );
    await userEvent.hover(page.getByRole('button', { name: 'Hover me' }));
    await expect.poll(() => document.querySelector('[data-slot=tooltip-content]')).not.toBeNull();
    expectPageTextStyle('[data-slot=tooltip-content]', { color: false });
  });
});
