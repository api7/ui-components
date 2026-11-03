import { Anchor } from '@api7/ui-components';
import type { AnchorItem, AnchorProps } from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useCallback, useRef } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

const items: AnchorItem[] = [
  { href: '#introduction', title: 'Introduction' },
  {
    href: '#configuration',
    title: 'Configuration',
    children: [
      { href: '#preferences', title: 'Preferences' },
      { href: '#notifications', title: 'Notifications' },
    ],
  },
  { href: '#review', title: 'Review' },
];

const sections = [
  {
    id: 'introduction',
    title: 'Introduction',
    description: 'A table of contents keeps every section within reach.',
    content: 'Use the links to explore the sections, or scroll the content to follow your current position.',
  },
  {
    id: 'configuration',
    title: 'Configuration',
    description: 'Organize related settings into clear sections.',
    content: 'Nested links reflect the hierarchy of the page. The active link follows the section in view.',
  },
  {
    id: 'preferences',
    title: 'Preferences',
    description: 'Choose how the workspace behaves.',
    content: 'Navigation and scrolling can use separate offsets to leave room for a fixed header.',
  },
  {
    id: 'notifications',
    title: 'Notifications',
    description: 'Decide when you want to receive updates.',
    content: 'Keyboard users can follow a link with Enter and continue from the destination.',
  },
  {
    id: 'review',
    title: 'Review',
    description: 'Check your settings before you finish.',
    content: 'Anchor navigation leaves the URL unchanged by default.',
  },
];

function ContentSections() {
  return sections.map((section) => (
    <section
      key={section.id}
      id={section.id}
      className="min-h-64 min-w-0 rounded-lg border border-border bg-card p-4 break-words sm:p-6"
    >
      <h2 className="text-lg font-semibold">{section.title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{section.description}</p>
      <p className="mt-6 text-sm">{section.content}</p>
    </section>
  ));
}

function PageScrollExample(args: AnchorProps) {
  return (
    <div className="mx-auto w-full max-w-[924px]" data-testid="anchor-example">
      <header className="top-0 z-10 mb-8 bg-background py-4 md:sticky">
        <h1 className="text-xl font-semibold">Workspace settings</h1>
      </header>
      <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[200px_minmax(0,1fr)]">
        <Anchor {...args} className={args.sticky === false ? undefined : 'static md:sticky'} />
        <div className="flex min-w-0 flex-col gap-6">
          <ContentSections />
        </div>
      </div>
    </div>
  );
}

function ScrollContainerExample(args: AnchorProps) {
  const container = useRef<HTMLDivElement>(null);
  const getContainer = useCallback(() => container.current, []);
  return (
    <div className="w-full max-w-5xl" data-testid="anchor-example">
      <header className="mb-6">
        <h1 className="text-xl font-semibold">Workspace settings</h1>
        <p className="mt-2 text-sm text-muted-foreground">Jump to a section or scroll to explore the page.</p>
      </header>
      <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-[180px_minmax(0,1fr)]">
        <div>
          <p id="contents-label" className="mb-3 text-sm font-semibold">
            On this page
          </p>
          <Anchor {...args} aria-labelledby="contents-label" getContainer={getContainer} />
        </div>
        <div
          ref={container}
          data-testid="scroll-area"
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- The scroll region needs a tab stop for keyboard scrolling.
          tabIndex={0}
          role="region"
          aria-label="Settings sections"
          className="h-[460px] overflow-y-auto rounded-lg border border-border bg-muted/30"
        >
          <div className="sticky top-0 z-10 border-b border-border bg-background px-4 py-3 text-sm font-medium">
            Settings
          </div>
          <div className="flex flex-col gap-4 p-4">
            <ContentSections />
          </div>
        </div>
      </div>
    </div>
  );
}

const meta = {
  title: 'Anchor',
  component: Anchor,
  args: { items, offsetTop: 76, targetOffset: 76, 'aria-label': 'On this page' },
  argTypes: {
    offsetTop: { control: 'number', description: 'Sticky navigation offset in pixels.' },
    targetOffset: { control: 'number', description: 'Scroll and active section offset in pixels.' },
    sticky: { control: 'boolean' },
    updateHash: { control: 'boolean' },
    scrollBehavior: { control: 'select', options: ['smooth', 'instant', 'auto'] },
    getContainer: { control: false },
    items: { control: false },
  },
  parameters: { layout: 'padded' },
  render: (args) => <PageScrollExample {...args} />,
} satisfies Meta<typeof Anchor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() =>
      expect(canvas.getByRole('link', { name: 'Introduction' })).toHaveAttribute('aria-current', 'location')
    );
  },
};

export const ScrollTracking: Story = {
  args: { scrollBehavior: 'instant', offsetTop: 0, targetOffset: 64 },
  render: (args) => <ScrollContainerExample {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const hash = window.location.hash;
    await userEvent.click(canvas.getByRole('link', { name: 'Preferences' }));
    await waitFor(() =>
      expect(canvas.getByRole('link', { name: 'Preferences' })).toHaveAttribute('aria-current', 'location')
    );
    expect(window.location.hash).toBe(hash);
    const container = canvas.getByTestId('scroll-area');
    expect(
      Math.abs(
        canvasElement.querySelector('#preferences')!.getBoundingClientRect().top -
          container.getBoundingClientRect().top -
          container.clientTop -
          64
      )
    ).toBeLessThan(1);
    container.scrollTo({ top: container.scrollHeight, behavior: 'instant' });
    await waitFor(() =>
      expect(canvas.getByRole('link', { name: 'Review' })).toHaveAttribute('aria-current', 'location')
    );
  },
};

export const ScrollContainer: Story = {
  args: { offsetTop: 0, targetOffset: 64 },
  render: (args) => <ScrollContainerExample {...args} />,
};
