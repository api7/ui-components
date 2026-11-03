import { Pagination } from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, waitFor, within } from 'storybook/test';

interface PlaygroundArgs {
  pageIndex: number;
  pageSize: number;
  rowCount: number;
  pageSizeOptions: number[];
  onPageIndexChange: (pageIndex: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

/** Keeps its own page/size state so the story stays interactive; still reports every change to args. */
function PaginationDemo({
  pageIndex,
  pageSize,
  rowCount,
  pageSizeOptions,
  onPageIndexChange,
  onPageSizeChange,
}: PlaygroundArgs) {
  const [state, setState] = useState({ pageIndex, pageSize });
  return (
    <Pagination
      pageIndex={state.pageIndex}
      pageSize={state.pageSize}
      rowCount={rowCount}
      pageSizeOptions={pageSizeOptions}
      onPageIndexChange={(next) => {
        setState((current) => ({ ...current, pageIndex: next }));
        onPageIndexChange(next);
      }}
      onPageSizeChange={(next) => {
        setState({ pageIndex: 0, pageSize: next });
        onPageSizeChange(next);
      }}
    />
  );
}

const meta = {
  title: 'Pagination',
  component: Pagination,
  args: {
    pageIndex: 0,
    pageSize: 10,
    rowCount: 200,
    pageSizeOptions: [10, 20, 50, 100],
    onPageIndexChange: fn(),
    onPageSizeChange: fn(),
  },
  argTypes: {
    pageIndex: { control: { type: 'number', min: 0 }, description: 'Current page, 0-based.' },
    pageSize: { control: { type: 'number', min: 1 }, description: 'Rows shown per page.' },
    rowCount: { control: { type: 'number', min: 0 }, description: 'Total row count; 0 renders nothing.' },
    pageSizeOptions: { control: 'object', description: 'Options offered by the page-size select.' },
    onPageIndexChange: { control: false, description: 'Fired with the next page index.' },
    onPageSizeChange: { control: false, description: 'Fired with the next page size.' },
  },
  render: (args) => <PaginationDemo {...args} />,
} satisfies Meta<PlaygroundArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  parameters: {
    controls: { disable: true },
  },
  render: () => (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <p className="mb-1 text-sm font-medium text-muted-foreground">First page</p>
        <Pagination
          label="First page pagination"
          pageIndex={0}
          pageSize={10}
          rowCount={200}
          onPageIndexChange={fn()}
          onPageSizeChange={fn()}
        />
      </div>
      <div>
        <p className="mb-1 text-sm font-medium text-muted-foreground">Middle page</p>
        <Pagination
          label="Middle page pagination"
          pageIndex={9}
          pageSize={10}
          rowCount={200}
          onPageIndexChange={fn()}
          onPageSizeChange={fn()}
        />
      </div>
      <div>
        <p className="mb-1 text-sm font-medium text-muted-foreground">Last page</p>
        <Pagination
          label="Last page pagination"
          pageIndex={19}
          pageSize={10}
          rowCount={200}
          onPageIndexChange={fn()}
          onPageSizeChange={fn()}
        />
      </div>
      <div>
        <p className="mb-1 text-sm font-medium text-muted-foreground">Large page count</p>
        <Pagination
          label="Large page count pagination"
          pageIndex={499}
          pageSize={10}
          rowCount={10000}
          onPageIndexChange={fn()}
          onPageSizeChange={fn()}
        />
      </div>
      <div>
        <p className="mb-1 text-sm font-medium text-muted-foreground">Non-default page size</p>
        <Pagination
          label="Non-default page size pagination"
          pageIndex={0}
          pageSize={50}
          rowCount={200}
          onPageIndexChange={fn()}
          onPageSizeChange={fn()}
        />
      </div>
    </div>
  ),
};

export const Interactions: Story = {
  args: { rowCount: 25 },
  play: async ({ canvas, canvasElement, userEvent, step, args }) => {
    const body = within(canvasElement.ownerDocument.body);

    await step('Paging forward updates the range text and calls onPageIndexChange', async () => {
      await expect(canvas.findByText('1-10 of 25')).resolves.toBeVisible();
      await userEvent.click(canvas.getByRole('button', { name: 'Next page' }));
      await expect(canvas.findByText('11-20 of 25')).resolves.toBeVisible();
      await waitFor(() => expect(args.onPageIndexChange).toHaveBeenCalledWith(1));
    });

    await step('Changing the page size resets to page 1 and calls onPageSizeChange', async () => {
      await userEvent.click(canvas.getByRole('combobox', { name: 'Rows per page' }));
      await userEvent.click(await body.findByRole('option', { name: '20 / page' }));
      await expect(canvas.findByText('1-20 of 25')).resolves.toBeVisible();
      await waitFor(() => expect(args.onPageSizeChange).toHaveBeenCalledWith(20));
    });
  },
};

/** A list read by position has no total, so `hasNextPage` replaces `rowCount` and the page numbers and the range are gone. */
function ByPositionDemo({
  onPageIndexChange,
  onPageSizeChange,
}: Pick<PlaygroundArgs, 'onPageIndexChange' | 'onPageSizeChange'>) {
  const [state, setState] = useState({ pageIndex: 0, pageSize: 10 });
  // Three pages of ten, so the last page has no page after it.
  const hasNextPage = (state.pageIndex + 1) * state.pageSize < 25;
  return (
    <Pagination
      label="Position pagination"
      pageIndex={state.pageIndex}
      pageSize={state.pageSize}
      hasNextPage={hasNextPage}
      onPageIndexChange={(next) => {
        setState((current) => ({ ...current, pageIndex: next }));
        onPageIndexChange(next);
      }}
      onPageSizeChange={(next) => {
        setState({ pageIndex: 0, pageSize: next });
        onPageSizeChange(next);
      }}
    />
  );
}

export const ByPosition: Story = {
  parameters: {
    controls: { disable: true },
  },
  render: (args) => (
    <ByPositionDemo onPageIndexChange={args.onPageIndexChange} onPageSizeChange={args.onPageSizeChange} />
  ),
  play: async ({ canvas, userEvent, step, args }) => {
    await step('Starts on page 1 with Previous off and no page numbers or range', async () => {
      await expect(canvas.findByText('Page 1')).resolves.toBeVisible();
      await expect(canvas.getByRole('button', { name: 'Previous page' })).toBeDisabled();
      await expect(canvas.queryByRole('button', { name: /^Page 2$/ })).toBeNull();
      await expect(canvas.queryByText(/ of /)).toBeNull();
    });

    await step('Steps to the last page, where Next is off', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Next page' }));
      await userEvent.click(canvas.getByRole('button', { name: 'Next page' }));
      await expect(canvas.findByText('Page 3')).resolves.toBeVisible();
      await expect(canvas.getByRole('button', { name: 'Next page' })).toBeDisabled();
      await waitFor(() => expect(args.onPageIndexChange).toHaveBeenLastCalledWith(2));
    });
  },
};
