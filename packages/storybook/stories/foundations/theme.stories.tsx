import {
  Badge,
  Button,
  Field,
  FieldLabel,
  Input,
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

function Samples() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button>Save</Button>
      <Button variant="outline">Cancel</Button>
      <Badge color="green">Healthy</Badge>
      <Field>
        <FieldLabel>Name</FieldLabel>
        <Input placeholder="my-route" />
      </Field>
    </div>
  );
}

// A popup is rendered into <body>, so it follows the theme of <html>, not the region that opened it.
// The attribute on the popup element is what themes the popup itself.
function NestedThemes() {
  return (
    <div data-theme="dark" className="flex flex-col gap-4 rounded-md bg-background p-4 text-foreground">
      <p>A dark page</p>
      <Samples />
      <div data-theme="light" className="flex flex-col gap-4 rounded-md bg-background p-4 text-foreground">
        <p>A light region inside it</p>
        <Samples />
        <Popover>
          <PopoverTrigger>Open a light popup</PopoverTrigger>
          <PopoverContent data-theme="light">
            <PopoverTitle>Light popup</PopoverTitle>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}

const meta = {
  title: 'Theming',
  component: NestedThemes,
} satisfies Meta<typeof NestedThemes>;

export default meta;

export const Nested: StoryObj<typeof meta> = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open a light popup' }));
    await waitFor(() => expect(document.querySelector('[data-slot="popover-content"]')).not.toBeNull());
    const popup = document.querySelector('[data-slot="popover-content"]') as HTMLElement;
    // The minified stylesheet may write white as #FFF.
    expect(['#FFF', '#FFFFFF']).toContain(
      getComputedStyle(popup).getPropertyValue('--asu-popover').trim().toUpperCase()
    );
  },
};
