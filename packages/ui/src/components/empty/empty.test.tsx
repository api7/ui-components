import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from './empty';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

describe('Empty', () => {
  it('renders the title, description and content inside a dashed centered container', async () => {
    const screen = await render(
      <Empty>
        <EmptyHeader>
          <EmptyTitle>No invoices yet</EmptyTitle>
          <EmptyDescription>Invoices appear here after your first billing period closes.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <button type="button">Contact support</button>
        </EmptyContent>
      </Empty>
    );
    await expect.element(screen.getByText('No invoices yet')).toBeVisible();
    await expect
      .element(screen.getByText('Invoices appear here after your first billing period closes.'))
      .toBeVisible();
    await expect.element(screen.getByRole('button', { name: 'Contact support' })).toBeVisible();
    const root = screen.container.querySelector('[data-slot="empty"]');
    expect(root).not.toBeNull();
    expect(root).toHaveClass('asu:border-dashed', 'asu:items-center', 'asu:justify-center', 'asu:text-center');
  });

  it('sizes the default media to 76px, the legacy empty card illustration', async () => {
    const screen = await render(
      <Empty>
        <EmptyHeader>
          <EmptyMedia>
            <img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" />
          </EmptyMedia>
        </EmptyHeader>
      </Empty>
    );
    const media = screen.container.querySelector('[data-slot="empty-media"]');
    expect(media).toHaveAttribute('data-variant', 'default');
    expect(media).toHaveClass('asu:size-[76px]');
  });

  it('wraps an icon in a small rounded square for the icon variant', async () => {
    const screen = await render(
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <svg data-testid="icon" />
          </EmptyMedia>
        </EmptyHeader>
      </Empty>
    );
    const media = screen.container.querySelector('[data-slot="empty-media"]');
    expect(media).toHaveAttribute('data-variant', 'icon');
    expect(media).toHaveClass('asu:bg-muted', 'asu:rounded-sm');
  });

  it('forwards className to every part', async () => {
    const screen = await render(
      <Empty className="x-root">
        <EmptyHeader className="x-header">
          <EmptyMedia className="x-media" />
          <EmptyTitle className="x-title">t</EmptyTitle>
          <EmptyDescription className="x-description">d</EmptyDescription>
        </EmptyHeader>
        <EmptyContent className="x-content" />
      </Empty>
    );
    const expected: Record<string, string> = {
      empty: 'x-root',
      'empty-header': 'x-header',
      'empty-media': 'x-media',
      'empty-title': 'x-title',
      'empty-description': 'x-description',
      'empty-content': 'x-content',
    };
    for (const [slot, className] of Object.entries(expected)) {
      expect(screen.container.querySelector(`[data-slot="${slot}"]`)).toHaveClass(className);
    }
  });

  it('keeps a user supplied class from being dropped by the base classes', async () => {
    const screen = await render(<Empty className="asu:py-10">content</Empty>);
    expect(screen.container.querySelector('[data-slot="empty"]')).toHaveClass('asu:py-10');
    expect(screen.container.querySelector('[data-slot="empty"]')).not.toHaveClass('asu:py-4');
  });
});
