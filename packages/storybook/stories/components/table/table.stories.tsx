import {
  Button,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  type TableProps,
} from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';

const routes = [
  { name: 'route-checkout', methods: 'GET, POST', upstream: 'checkout-service' },
  { name: 'route-inventory', methods: 'GET', upstream: 'inventory-service' },
  { name: 'route-payments', methods: 'POST', upstream: 'payments-service' },
  { name: 'route-shipping', methods: 'GET, PUT', upstream: 'shipping-service' },
  { name: 'route-notifications', methods: 'POST, DELETE', upstream: 'notifications-service' },
];

type TableStoryArgs = TableProps & {
  caption?: string;
};

const meta: Meta<TableStoryArgs> = {
  title: 'Table',
  component: Table,
  args: {
    caption: 'A list of recently updated routes.',
  },
  argTypes: {
    caption: { control: 'text', description: 'Optional caption rendered below the table.' },
  },
  render: ({ caption }) => (
    <Table>
      {caption ? <TableCaption>{caption}</TableCaption> : null}
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Methods</TableHead>
          <TableHead>Upstream</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {routes.map((route) => (
          <TableRow key={route.name}>
            <TableCell>{route.name}</TableCell>
            <TableCell>{route.methods}</TableCell>
            <TableCell>{route.upstream}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">With a caption</span>
        <Table>
          <TableCaption>Routes updated in the last 24 hours.</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Upstream</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>route-checkout</TableCell>
              <TableCell>checkout-service</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Long content, horizontal scroll</span>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Upstream URI</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Created at</TableHead>
              <TableHead>Updated at</TableHead>
              <TableHead>Owner</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>route-checkout</TableCell>
              <TableCell>https://checkout-service.internal.api7.ai/v2/orders/process</TableCell>
              <TableCell>Routes checkout traffic to the payments cluster with retry and circuit breaking.</TableCell>
              <TableCell>2026-01-14 09:32:00</TableCell>
              <TableCell>2026-09-27 11:05:12</TableCell>
              <TableCell>platform-team@api7.ai</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Rows with inline actions</span>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Upstream</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {routes.slice(0, 2).map((route) => (
              <TableRow key={route.name}>
                <TableCell>{route.name}</TableCell>
                <TableCell>{route.upstream}</TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm">
                      Edit
                    </Button>
                    <Button variant="ghost" size="sm">
                      Delete
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  ),
  parameters: { controls: { disable: true } },
};
