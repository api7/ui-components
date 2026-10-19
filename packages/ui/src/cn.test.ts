import { describe, expect, it } from 'vitest';
import { cn } from '@/lib/cn';

describe('cn', () => {
  it('joins conditional classes', () => {
    // eslint-disable-next-line no-constant-binary-expression
    expect(cn('a', false && 'b', undefined, 'c')).toBe('a c');
  });

  it('lets later prefixed utilities override conflicting earlier ones', () => {
    expect(cn('asu:px-2', 'asu:px-4')).toBe('asu:px-4');
    expect(cn('asu:bg-primary', 'asu:bg-muted')).toBe('asu:bg-muted');
    expect(cn('asu:rounded-sm', 'asu:rounded-md')).toBe('asu:rounded-md');
    expect(cn('asu:hover:bg-primary', 'asu:hover:bg-muted')).toBe('asu:hover:bg-muted');
  });

  it('keeps font size and text color together', () => {
    expect(cn('asu:text-sm', 'asu:text-primary')).toBe('asu:text-sm asu:text-primary');
  });

  it('keeps consumer classes that are not prefixed', () => {
    expect(cn('asu:w-full', 'w-64 my-card')).toBe('asu:w-full w-64 my-card');
  });
});
