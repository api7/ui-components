import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { FileText, Key, Route, Server, Settings, Shield, Users } from 'lucide-react';
import { Sidebar, SidebarGroup, SidebarItem } from '@api7/ui-components';

const meta = {
  title: 'Sidebar',
  component: Sidebar,
  args: {
    'aria-label': 'Main navigation',
  },
} satisfies Meta<typeof Sidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

const ACTIVE_OPTIONS = ['routes', 'services', 'consumers', 'ssl', 'plugins', 'settings', 'audit'] as const;

function PlaygroundSidebar({ active }: { active: string }) {
  return (
    <Sidebar aria-label="Main navigation">
      <SidebarGroup label="Resources">
        <SidebarItem href="#routes" icon={<Route />} active={active === 'routes'}>
          Routes
        </SidebarItem>
        <SidebarItem href="#services" icon={<Server />} active={active === 'services'}>
          Services
        </SidebarItem>
        <SidebarItem href="#consumers" icon={<Users />} active={active === 'consumers'}>
          Consumers
        </SidebarItem>
      </SidebarGroup>
      <SidebarGroup label="Security">
        <SidebarItem href="#ssl" icon={<Key />} active={active === 'ssl'}>
          SSL Certificates
        </SidebarItem>
        <SidebarItem href="#plugins" icon={<Shield />} active={active === 'plugins'}>
          Plugins
        </SidebarItem>
      </SidebarGroup>
      <SidebarGroup label="System" separator>
        <SidebarItem href="#settings" icon={<Settings />} active={active === 'settings'}>
          Settings
        </SidebarItem>
        <SidebarItem href="#audit" icon={<FileText />} active={active === 'audit'}>
          Audit Log
        </SidebarItem>
      </SidebarGroup>
    </Sidebar>
  );
}

type PlaygroundStory = StoryObj<{ active: (typeof ACTIVE_OPTIONS)[number] }>;

export const Playground: PlaygroundStory = {
  args: { active: 'routes' },
  argTypes: {
    active: {
      control: 'select',
      options: ACTIVE_OPTIONS,
      description: 'Key of the item shown as the active/selected item.',
    },
  },
  render: ({ active }) => <PlaygroundSidebar active={active} />,
};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-8">
      <Sidebar aria-label="Active item variant">
        <SidebarGroup label="Active">
          <SidebarItem href="#a" icon={<Route />} active>
            Active item
          </SidebarItem>
          <SidebarItem href="#b" icon={<Server />}>
            Regular item
          </SidebarItem>
        </SidebarGroup>
      </Sidebar>
      <Sidebar aria-label="Disabled item variant">
        <SidebarGroup label="Disabled">
          <SidebarItem href="#c" icon={<Shield />} disabled disabledReason="You do not have access to this section.">
            No access
          </SidebarItem>
        </SidebarGroup>
      </Sidebar>
      <Sidebar aria-label="No icon variant">
        <SidebarGroup label="No icon">
          <SidebarItem href="#d">Text only item</SidebarItem>
        </SidebarGroup>
      </Sidebar>
      <Sidebar aria-label="Group without label variant">
        <SidebarGroup>
          <SidebarItem href="#e" icon={<Key />}>
            Ungrouped item
          </SidebarItem>
        </SidebarGroup>
      </Sidebar>
    </div>
  ),
  parameters: { controls: { disable: true } },
};

// Real apps navigate with a router; the story stays on the page so the test runner keeps its frame.
const handleClick = fn((event: { preventDefault: () => void }) => event.preventDefault());

export const Interactions: Story = {
  render: () => (
    <Sidebar aria-label="Main navigation">
      <SidebarGroup label="Resources">
        <SidebarItem href="#routes" icon={<Route />} onClick={handleClick}>
          Routes
        </SidebarItem>
        <SidebarItem
          href="#locked"
          icon={<Shield />}
          disabled
          disabledReason="You do not have access to this section."
        >
          Locked section
        </SidebarItem>
      </SidebarGroup>
    </Sidebar>
  ),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    await step('Clicking an item calls the handler', async () => {
      const routes = canvas.getByRole('link', { name: 'Routes' });
      await userEvent.click(routes);
      await expect(handleClick).toHaveBeenCalledTimes(1);
    });
    await step('Tabbing to the disabled item shows its tooltip', async () => {
      await userEvent.tab();
      // The reason is also a hidden description, so check the tooltip popup itself.
      await waitFor(() =>
        expect(canvasElement.ownerDocument.querySelector('[data-slot="tooltip-content"]')?.textContent).toContain(
          'You do not have access to this section.',
        ),
      );
    });
  },
};
