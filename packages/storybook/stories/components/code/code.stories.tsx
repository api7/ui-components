import { Code, ConfigProvider } from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';

const meta = {
  title: 'Code',
  component: Code,
  args: { children: 'npm install', copyable: false },
  argTypes: {
    children: { control: 'text' },
    copyable: { control: 'boolean' },
    copyValue: { control: 'text' },
  },
} satisfies Meta<typeof Code>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Examples: Story = {
  render: () => (
    <div className="flex max-w-lg flex-col gap-6">
      <p>
        Run <Code>npm install</Code> to install dependencies, then edit <Code>config.json</Code>.
      </p>
      <p>
        Copy a command: <Code copyable>npm run build</Code>
      </p>
      <p>
        Display a short value:{' '}
        <Code copyable copyValue="example-identifier-0001">
          example…0001
        </Code>
      </p>
      <ConfigProvider locale="zh-CN">
        <p>
          复制命令：<Code copyable>npm run dev</Code>
        </p>
      </ConfigProvider>
      <div className="w-60">
        <Code copyable>https://example.com/resources/a-long-resource-name-without-spaces</Code>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('button', { name: 'Copy code' })).toHaveLength(3);
    await expect(canvas.getByRole('button', { name: '复制代码' })).toBeVisible();
  },
  parameters: { controls: { disable: true } },
};
