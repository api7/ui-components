import { Spinner, spinnerVariants } from './spinner';
import { ConfigProvider } from '@/config/config-provider';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

describe('Spinner', () => {
  it('is a status with a localized name, md by default, and spins', async () => {
    const screen = await render(<Spinner />);
    const spinner = screen.getByRole('status', { name: 'Loading' });
    await expect.element(spinner).toHaveAttribute('data-slot', 'spinner');
    await expect.element(spinner).toHaveClass('asu:size-6');
    expect(getComputedStyle(spinner.element()).animationName).toBe('spin');
  });

  it.each([
    ['xs', 'asu:size-3'],
    ['sm', 'asu:size-4'],
    ['md', 'asu:size-6'],
    ['lg', 'asu:size-8'],
  ] as const)('applies the %s size', async (size, className) => {
    const screen = await render(<Spinner size={size} />);
    await expect.element(screen.getByRole('status')).toHaveClass(className);
  });

  it('merges className and passes svg props through', async () => {
    const screen = await render(<Spinner className="asu:text-primary-text" data-testid="s" />);
    const spinner = screen.getByRole('status');
    await expect.element(spinner).toHaveClass('asu:text-primary-text', 'asu:animate-spin');
    await expect.element(spinner).toHaveAttribute('data-testid', 's');
  });

  it('lets aria-label replace the default name', async () => {
    const screen = await render(<Spinner aria-label="Loading resources" />);
    await expect.element(screen.getByRole('status', { name: 'Loading resources' })).toBeInTheDocument();
  });

  it('follows the locale and the messages override of the ConfigProvider', async () => {
    const screen = await render(
      <>
        <ConfigProvider locale="zh-CN">
          <Spinner />
        </ConfigProvider>
        <ConfigProvider messages={{ spinner: { label: 'Please wait' } }}>
          <Spinner />
        </ConfigProvider>
      </>
    );
    await expect.element(screen.getByRole('status', { name: '加载中' })).toBeInTheDocument();
    await expect.element(screen.getByRole('status', { name: 'Please wait' })).toBeInTheDocument();
  });

  it('stops spinning when the user prefers reduced motion', () => {
    expect(spinnerVariants()).toContain('asu:motion-reduce:animate-none');
  });
});
