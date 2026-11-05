import { Pagination, type PaginationProps } from './pagination';
import { ConfigProvider } from '@/config/config-provider';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

function required<T>(value: T | null | undefined): T {
  if (value == null) throw new Error('Expected element to exist');
  return value;
}

function ControlledPagination(
  props: Omit<PaginationProps, 'pageIndex' | 'pageSize' | 'onPageIndexChange' | 'onPageSizeChange'> & {
    defaultPageIndex?: number;
    defaultPageSize?: number;
    onPageIndexChange?: PaginationProps['onPageIndexChange'];
    onPageSizeChange?: PaginationProps['onPageSizeChange'];
  }
) {
  const [pageIndex, setPageIndex] = useState(props.defaultPageIndex ?? 0);
  const [pageSize, setPageSize] = useState(props.defaultPageSize ?? 10);
  return (
    <Pagination
      {...props}
      pageIndex={pageIndex}
      pageSize={pageSize}
      onPageIndexChange={(next) => {
        setPageIndex(next);
        props.onPageIndexChange?.(next);
      }}
      onPageSizeChange={(next) => {
        setPageSize(next);
        setPageIndex(0);
        props.onPageSizeChange?.(next);
      }}
    />
  );
}

describe('Pagination', () => {
  it('uses the label prop as the navigation name so several paginations stay distinct', async () => {
    const screen = await render(
      <>
        <Pagination
          label="Routes pagination"
          pageIndex={0}
          pageSize={10}
          rowCount={30}
          onPageIndexChange={vi.fn()}
          onPageSizeChange={vi.fn()}
        />
        <Pagination
          label="Services pagination"
          pageIndex={0}
          pageSize={10}
          rowCount={30}
          onPageIndexChange={vi.fn()}
          onPageSizeChange={vi.fn()}
        />
      </>
    );
    await expect.element(screen.getByRole('navigation', { name: 'Routes pagination' })).toBeInTheDocument();
    await expect.element(screen.getByRole('navigation', { name: 'Services pagination' })).toBeInTheDocument();
  });

  it('shows a windowed set of page buttons with an ellipsis for a large page count', async () => {
    const screen = await render(
      <Pagination pageIndex={49} pageSize={10} rowCount={2000} onPageIndexChange={vi.fn()} onPageSizeChange={vi.fn()} />
    );
    await expect.element(screen.getByRole('button', { name: 'Page 1', exact: true })).toBeVisible();
    await expect.element(screen.getByRole('button', { name: 'Page 200', exact: true })).toBeVisible();
    await expect
      .element(screen.getByRole('button', { name: 'Page 50', exact: true }))
      .toHaveAttribute('aria-current', 'page');
    expect(screen.container.querySelectorAll('[data-slot="pagination-ellipsis"]').length).toBe(2);
  });

  it('names a page button with the number it shows, so a large page count has no grouping in the name', async () => {
    const screen = await render(
      <Pagination
        pageIndex={0}
        pageSize={10}
        rowCount={10_000}
        onPageIndexChange={vi.fn()}
        onPageSizeChange={vi.fn()}
      />
    );
    const last = screen.getByRole('button', { name: 'Page 1000', exact: true });
    await expect.element(last).toBeVisible();
    expect(last.element().textContent).toBe('1000');
  });

  it('hides the ellipsis from assistive technology', async () => {
    const screen = await render(
      <Pagination pageIndex={0} pageSize={10} rowCount={200} onPageIndexChange={vi.fn()} onPageSizeChange={vi.fn()} />
    );
    const ellipsis = required(screen.container.querySelector('[data-slot="pagination-ellipsis"]'));
    expect(ellipsis.getAttribute('aria-hidden')).toBe('true');
  });

  it('labels the navigation region, including in zh-CN', async () => {
    const screen = await render(
      <Pagination pageIndex={0} pageSize={10} rowCount={25} onPageIndexChange={vi.fn()} onPageSizeChange={vi.fn()} />
    );
    await expect.element(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();

    const zhScreen = await render(
      <ConfigProvider locale="zh-CN">
        <Pagination pageIndex={0} pageSize={10} rowCount={25} onPageIndexChange={vi.fn()} onPageSizeChange={vi.fn()} />
      </ConfigProvider>
    );
    await expect.element(zhScreen.getByRole('navigation', { name: '分页' })).toBeInTheDocument();
  });

  it('paginates by clicking a page button and marks it current with aria-current', async () => {
    const onPageIndexChange = vi.fn();
    const screen = await render(<ControlledPagination rowCount={25} onPageIndexChange={onPageIndexChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Page 3', exact: true }));
    expect(onPageIndexChange).toHaveBeenCalledWith(2);
    await expect
      .element(screen.getByRole('button', { name: 'Page 3', exact: true }))
      .toHaveAttribute('aria-current', 'page');
    await expect.element(screen.getByRole('button', { name: 'Previous page' })).not.toBeDisabled();
    await expect.element(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
  });

  it('lets the user change page size via select, including a size not in the options', async () => {
    const onPageSizeChange = vi.fn();
    const screen = await render(
      <Pagination
        pageIndex={0}
        pageSize={15}
        rowCount={100}
        pageSizeOptions={[10, 20, 50]}
        onPageIndexChange={vi.fn()}
        onPageSizeChange={onPageSizeChange}
      />
    );
    await expect.element(screen.getByRole('combobox', { name: 'Rows per page' })).toHaveTextContent('15 / page');
    await userEvent.click(screen.getByRole('combobox', { name: 'Rows per page' }));
    await expect.element(page.getByRole('listbox')).toBeVisible();
    await expect.element(page.getByRole('option', { name: '15 / page' })).toBeVisible();
    await userEvent.click(page.getByRole('option', { name: '20 / page' }));
    expect(onPageSizeChange).toHaveBeenCalledWith(20);
  });

  it('shows the last page when pageIndex is out of range', async () => {
    const screen = await render(
      <Pagination pageIndex={10} pageSize={10} rowCount={25} onPageIndexChange={vi.fn()} onPageSizeChange={vi.fn()} />
    );
    expect(screen.container.textContent).toContain('21-25 of 25');
    await expect
      .element(screen.getByRole('button', { name: 'Page 3', exact: true }))
      .toHaveAttribute('aria-current', 'page');
    await expect.element(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
  });

  it('renders nothing when rowCount is 0', async () => {
    const screen = await render(
      <Pagination pageIndex={0} pageSize={10} rowCount={0} onPageIndexChange={vi.fn()} onPageSizeChange={vi.fn()} />
    );
    expect(screen.container.textContent).toBe('');
    expect(screen.container.querySelector('[data-slot="pagination"]')).toBeNull();
  });

  it('localizes the range and page-size labels in zh-CN with grouped numbers', async () => {
    const screen = await render(
      <ConfigProvider locale="zh-CN">
        <Pagination
          pageIndex={0}
          pageSize={10}
          rowCount={1000}
          onPageIndexChange={vi.fn()}
          onPageSizeChange={vi.fn()}
        />
      </ConfigProvider>
    );
    expect(screen.container.textContent).toContain('1-10，共 1,000 条');
    await expect.element(screen.getByRole('combobox', { name: '每页条数' })).toHaveTextContent('10 条/页');
  });

  describe('without a total, for a list read by position', () => {
    it('shows the page, Previous and Next, and neither the range nor page numbers', async () => {
      const screen = await render(
        <Pagination pageIndex={1} pageSize={50} hasNextPage onPageIndexChange={vi.fn()} onPageSizeChange={vi.fn()} />
      );
      await expect.element(screen.getByText('Page 2', { exact: true })).toBeVisible();
      await expect.element(screen.getByRole('button', { name: 'Previous page' })).not.toBeDisabled();
      await expect.element(screen.getByRole('button', { name: 'Next page' })).not.toBeDisabled();
      expect(screen.container.querySelector('[data-slot="pagination-page"]')).toBeNull();
      expect(screen.container.querySelector('[data-slot="pagination-ellipsis"]')).toBeNull();
      expect(screen.container.textContent).not.toContain('Results');
      expect(screen.container.textContent).not.toContain(' of ');
    });

    it('disables Previous on the first page', async () => {
      const screen = await render(
        <Pagination pageIndex={0} pageSize={50} hasNextPage onPageIndexChange={vi.fn()} onPageSizeChange={vi.fn()} />
      );
      await expect.element(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
      await expect.element(screen.getByRole('button', { name: 'Next page' })).not.toBeDisabled();
    });

    it('disables Next when no page follows', async () => {
      const screen = await render(
        <Pagination
          pageIndex={2}
          pageSize={50}
          hasNextPage={false}
          onPageIndexChange={vi.fn()}
          onPageSizeChange={vi.fn()}
        />
      );
      await expect.element(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
      await expect.element(screen.getByRole('button', { name: 'Previous page' })).not.toBeDisabled();
    });

    it('steps one page with Previous and Next, and still changes the page size', async () => {
      const onPageIndexChange = vi.fn();
      const onPageSizeChange = vi.fn();
      const screen = await render(
        <Pagination
          pageIndex={1}
          pageSize={50}
          hasNextPage
          onPageIndexChange={onPageIndexChange}
          onPageSizeChange={onPageSizeChange}
        />
      );
      await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
      expect(onPageIndexChange).toHaveBeenLastCalledWith(2);
      await userEvent.click(screen.getByRole('button', { name: 'Previous page' }));
      expect(onPageIndexChange).toHaveBeenLastCalledWith(0);
      await userEvent.click(screen.getByRole('combobox', { name: 'Rows per page' }));
      await userEvent.click(page.getByRole('option', { name: '100 / page' }));
      expect(onPageSizeChange).toHaveBeenCalledWith(100);
    });

    it('renders even when the page is empty, and says the page in zh-CN', async () => {
      const screen = await render(
        <ConfigProvider locale="zh-CN">
          <Pagination
            pageIndex={0}
            pageSize={50}
            hasNextPage={false}
            onPageIndexChange={vi.fn()}
            onPageSizeChange={vi.fn()}
          />
        </ConfigProvider>
      );
      await expect.element(screen.getByText('第 1 页', { exact: true })).toBeVisible();
    });
  });
});
