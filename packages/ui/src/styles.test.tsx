import { Button } from '@/components/button/button';
import { Input } from '@/components/input/input';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

describe('library styles', () => {
  it('styles elements inside components with the application base', async () => {
    const screen = await render(
      <div>
        <Button>Save</Button>
        <Input aria-label="Name" />
      </div>
    );
    const button = screen.getByRole('button', { name: 'Save' }).element();
    const input = screen.getByRole('textbox', { name: 'Name' }).element();
    expect(getComputedStyle(button).boxSizing).toBe('border-box');
    expect(getComputedStyle(button).fontFamily).toContain('Inter');
    expect(getComputedStyle(input).borderTopStyle).toBe('solid');
    expect(getComputedStyle(input).boxSizing).toBe('border-box');
  });
});
