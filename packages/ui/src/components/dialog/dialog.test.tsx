import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { ConfigProvider } from '@/config/config-provider';
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './dialog';

describe('Dialog', () => {
  it('opens on trigger click, exposes an accessible name and description, and moves focus inside', async () => {
    const screen = await render(
      <Dialog>
        <DialogTrigger>Delete workspace</DialogTrigger>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Delete workspace</DialogTitle>
            <DialogDescription>This action cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <button type="button">Focus target</button>
          </DialogBody>
        </DialogContent>
      </Dialog>,
    );
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Delete workspace' }));
    const dialog = page.getByRole('dialog', { name: 'Delete workspace' });
    await expect.element(dialog).toBeVisible();
    await expect.element(dialog).toHaveAccessibleDescription('This action cannot be undone.');
    await expect.element(page.getByRole('button', { name: 'Focus target' })).toHaveFocus();
  });

  it('closes on Escape and returns focus to the trigger', async () => {
    const screen = await render(
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Title</DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>,
    );
    const trigger = screen.getByRole('button', { name: 'Open' });
    await userEvent.click(trigger);
    await expect.element(page.getByRole('dialog')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
  });

  it('closes when the backdrop is clicked', async () => {
    const screen = await render(
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Title</DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    await expect.element(page.getByRole('dialog')).toBeVisible();
    const backdrop = document.querySelector('[data-slot="dialog-backdrop"]');
    if (!(backdrop instanceof HTMLElement)) {
      throw new Error('Expected the dialog backdrop to be in the document.');
    }
    await userEvent.click(backdrop, { position: { x: 4, y: 4 } });
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows a close button labelled Close by default and lets closeLabel override it', async () => {
    const screen = await render(
      <Dialog open>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent closeLabel="Dismiss">
          <DialogHeader>
            <DialogTitle>Title</DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>,
    );
    void screen;
    await expect.element(page.getByRole('button', { name: 'Dismiss' })).toBeVisible();
  });

  it('localizes the close button label for zh-CN', async () => {
    const screen = await render(
      <ConfigProvider locale="zh-CN">
        <Dialog open>
          <DialogTrigger>Open</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Title</DialogTitle>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </ConfigProvider>,
    );
    void screen;
    await expect.element(page.getByRole('button', { name: '关闭' })).toBeVisible();
  });

  it('does not render a close button when showCloseButton is false', async () => {
    const screen = await render(
      <Dialog open>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Title</DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>,
    );
    void screen;
    await expect.element(page.getByRole('button', { name: 'Close' })).not.toBeInTheDocument();
  });

  it('renders a close button even without a DialogHeader', async () => {
    const screen = await render(
      <Dialog open>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogBody>No header here.</DialogBody>
        </DialogContent>
      </Dialog>,
    );
    void screen;
    await expect.element(page.getByRole('button', { name: 'Close' })).toBeVisible();
  });

  it('is controllable via open and onOpenChange', async () => {
    const onOpenChange = vi.fn();
    const screen = await render(
      <Dialog open={false} onOpenChange={onOpenChange}>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Title</DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>,
    );
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything());
  });

  it('renders a footer close action through DialogClose', async () => {
    const screen = await render(
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Title</DialogTitle>
          </DialogHeader>
          <DialogFooter>
            <DialogClose>Cancel</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    await expect.element(page.getByRole('dialog')).toBeVisible();
    await userEvent.click(page.getByRole('button', { name: 'Cancel' }));
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders no backdrop and leaves the page clickable when modal is false', async () => {
    const onOutsideClick = vi.fn();
    const screen = await render(
      <div>
        <button type="button" onClick={onOutsideClick}>
          Outside
        </button>
        <Dialog open modal={false}>
          <DialogTrigger>Open</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Title</DialogTitle>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </div>,
    );
    void screen;
    await expect.element(page.getByRole('dialog')).toBeVisible();
    expect(document.querySelector('[data-slot="dialog-backdrop"]')).toBeNull();
    await userEvent.click(page.getByRole('button', { name: 'Outside' }));
    expect(onOutsideClick).toHaveBeenCalledTimes(1);
  });

  it('renders a backdrop for the default modal dialog', async () => {
    const screen = await render(
      <Dialog open>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Title</DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>,
    );
    void screen;
    await expect.element(page.getByRole('dialog')).toBeVisible();
    expect(document.querySelector('[data-slot="dialog-backdrop"]')).not.toBeNull();
  });
});
