import { CodeBlock } from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';

const meta = {
  title: 'CodeBlock',
  component: CodeBlock,
  args: {
    code: '# Install dependencies\nnpm install\nnpm run build',
    language: 'shell',
    copyable: true,
    showLineNumbers: true,
    wrapLines: false,
  },
  argTypes: {
    code: { control: 'text' },
    language: {
      control: 'select',
      options: ['text', 'shell', 'json', 'yaml', 'lua', 'javascript', 'typescript', 'html', 'css'],
    },
    copyValue: { control: 'text' },
  },
  render: (args) => (
    <div className="w-full max-w-2xl">
      <CodeBlock {...args} />
    </div>
  ),
} satisfies Meta<typeof CodeBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Examples: Story = {
  render: () => (
    <div className="flex w-full max-w-2xl flex-col gap-6">
      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-medium">Shell command</h3>
        <CodeBlock code={'# Install dependencies\nnpm install\nnpm run build'} language="shell" showLineNumbers />
      </section>
      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-medium">JSON configuration</h3>
        <CodeBlock
          code={'{\n  "name": "example",\n  "enabled": true,\n  "retries": 3\n}'}
          language="json"
          showLineNumbers
        />
      </section>
      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-medium">YAML without line numbers</h3>
        <CodeBlock code={'name: example\nreplicas: 3\nlabels:\n  environment: development'} language="yaml" />
      </section>
      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-medium">Lua function</h3>
        <CodeBlock
          code={'local function greet(name)\n  return "Hello, " .. name\nend\n\nprint(greet("world"))'}
          language="lua"
          showLineNumbers
        />
      </section>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('button', { name: 'Copy code' })).toHaveLength(4);
    await expect(canvasElement.querySelectorAll('[data-slot="code-block-line-number"]')).toHaveLength(13);
  },
  parameters: { controls: { disable: true } },
};

export const LongLines: Story = {
  render: () => {
    const code =
      'curl --request GET "https://example.com/resources?environment=development&include=metadata&limit=100"';
    return (
      <div className="flex w-80 max-w-full flex-col gap-6">
        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-medium">Horizontal scrolling</h3>
          <CodeBlock code={code} language="shell" showLineNumbers />
        </section>
        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-medium">Wrapped lines</h3>
          <CodeBlock code={code} language="shell" showLineNumbers wrapLines />
        </section>
        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-medium">Scrollable height</h3>
          <CodeBlock
            code={Array.from({ length: 20 }, (_, i) => `Line ${i + 1}`).join('\n')}
            preProps={{ style: { maxHeight: 144 }, 'aria-label': 'Sample output' }}
          />
        </section>
      </div>
    );
  },
  parameters: { controls: { disable: true } },
};

export const CustomCopyValue: Story = {
  args: { code: '$ npm install\n$ npm run build', copyValue: 'npm install\nnpm run build' },
};

export const PlainText: Story = {
  args: { code: 'Build completed.\n3 files generated.', language: 'text', copyable: false, showLineNumbers: false },
};
