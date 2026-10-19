import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { Alert, AlertDescription, AlertTitle } from './alert';

describe('Alert', () => {
  it('announces destructive alerts assertively', async () => {
    const screen = await render(
      <Alert variant="destructive">
        <AlertTitle>Publish failed</AlertTitle>
        <AlertDescription>Upstream is unreachable.</AlertDescription>
      </Alert>,
    );
    await expect.element(screen.getByRole('alert')).toHaveClass('asu:bg-destructive-subtle');
  });

  it('uses a polite status role for info', async () => {
    const screen = await render(<Alert>Saved as draft.</Alert>);
    await expect.element(screen.getByRole('status')).toHaveClass('asu:bg-info-subtle');
  });

  it('renders a default icon hidden from assistive tech', async () => {
    const screen = await render(<Alert>Saved as draft.</Alert>);
    const icon = screen.container.querySelector('svg');
    expect(icon).not.toBeNull();
    expect(icon?.getAttribute('aria-hidden')).toBe('true');
  });

  it('can hide the icon', async () => {
    const screen = await render(<Alert icon={false}>Plain</Alert>);
    expect(screen.container.querySelector('svg')).toBeNull();
  });
});
