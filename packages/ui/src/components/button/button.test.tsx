import { Button, buttonVariants } from './button';
import { ConfigProvider } from '@/config/config-provider';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';

describe('Button', () => {
  it('renders primary md by default and merges className', async () => {
    const screen = await render(<Button className="asu:w-40">Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    await expect.element(button).toHaveClass('asu:bg-primary', 'asu:h-8', 'asu:w-40');
  });

  it('tells its variant in data-variant, primary when none is given', async () => {
    const screen = await render(
      <>
        <Button>Save</Button>
        <Button variant="outline">Cancel</Button>
      </>
    );
    await expect.element(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('data-variant', 'primary');
    await expect.element(screen.getByRole('button', { name: 'Cancel' })).toHaveAttribute('data-variant', 'outline');
  });

  it('leaves data-variant out when the variant is null, as the classes of the variant are', async () => {
    const screen = await render(<Button variant={null}>Plain</Button>);
    await expect.element(screen.getByRole('button', { name: 'Plain' })).not.toHaveAttribute('data-variant');
  });

  it('applies variant and size', async () => {
    const screen = await render(
      <Button variant="destructive" size="lg">
        Delete
      </Button>
    );
    await expect.element(screen.getByRole('button', { name: 'Delete' })).toHaveClass('asu:bg-destructive', 'asu:h-10');
  });

  it('drops the size box for the link variant', async () => {
    const screen = await render(<Button variant="link">More</Button>);
    const button = screen.getByRole('button', { name: 'More' });
    await expect.element(button).toHaveClass('asu:h-auto', 'asu:px-0');
    await expect.element(button).not.toHaveClass('asu:h-8');
  });

  it('marks loading buttons busy and disabled with a localized label', async () => {
    const screen = await render(<Button loading>Save</Button>);
    const button = screen.getByRole('button', { name: 'Loading Save', exact: true });
    await expect.element(button).toHaveAttribute('aria-busy', 'true');
    await expect.element(button).toBeDisabled();
    await expect.element(screen.getByRole('img', { name: 'Loading' })).not.toBeInTheDocument();
  });

  it('resolves the loading label as prop, then override, then dictionary', async () => {
    const screen = await render(
      <ConfigProvider locale="zh-CN" messages={{ button: { loading: 'Wait' } }}>
        <Button loading>A</Button>
        <Button loading loadingLabel="Saving">
          B
        </Button>
      </ConfigProvider>
    );
    await expect.element(screen.getByRole('button', { name: 'Wait A', exact: true })).toBeInTheDocument();
    await expect.element(screen.getByRole('button', { name: 'Saving B', exact: true })).toBeInTheDocument();
  });

  it('uses the zh-CN dictionary when no override is given', async () => {
    const screen = await render(
      <ConfigProvider locale="zh-CN">
        <Button loading>A</Button>
      </ConfigProvider>
    );
    await expect.element(screen.getByRole('button', { name: '加载中 A', exact: true })).toBeInTheDocument();
  });

  it('keeps a button focusable and blocks further clicks once it starts loading', async () => {
    const onClickSpy = vi.fn();
    function Harness() {
      const [loading, setLoading] = useState(false);
      return (
        <Button
          loading={loading}
          onClick={() => {
            onClickSpy();
            setLoading(true);
          }}
        >
          Save
        </Button>
      );
    }
    const screen = await render(<Harness />);
    const button = screen.getByRole('button', { name: 'Save' }).element() as HTMLElement;
    button.focus();
    expect(document.activeElement).toBe(button);

    // The first click is not blocked (not loading yet): it fires the handler, which
    // flips `loading` to true and re-renders the same button element as disabled.
    button.click();
    await expect.poll(() => button.getAttribute('aria-disabled')).toBe('true');
    expect(document.activeElement).toBe(button);
    expect(onClickSpy).toHaveBeenCalledTimes(1);

    // A second click while loading must not reach the handler again.
    button.click();
    expect(onClickSpy).toHaveBeenCalledTimes(1);
  });

  it('styles a link with buttonVariants instead of rendering it through Button', async () => {
    const screen = await render(
      <a href="/docs" className={buttonVariants({ variant: 'outline' })}>
        Docs
      </a>
    );
    const link = screen.getByRole('link', { name: 'Docs' });
    await expect.element(link).toHaveClass('asu:border-border');
    await expect.element(screen.getByRole('button', { name: 'Docs' })).not.toBeInTheDocument();
  });

  it('renders a non-native element through render for non-anchor tags', async () => {
    const screen = await render(
      <Button nativeButton={false} render={<span />}>
        Tag
      </Button>
    );
    await expect.element(screen.getByRole('button', { name: 'Tag' })).toHaveClass('asu:bg-primary');
  });
});
