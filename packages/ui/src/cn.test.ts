import { cn } from '@/lib/cn';
import { describe, expect, it } from 'vitest';

describe('cn', () => {
  it('joins conditional classes', () => {
    // eslint-disable-next-line no-constant-binary-expression
    expect(cn('a', false && 'b', undefined, 'c')).toBe('a c');
  });

  it('lets later utilities override conflicting earlier ones', () => {
    expect(cn('px-3', 'p-6')).toBe('p-6');
    expect(cn('bg-primary', 'bg-muted')).toBe('bg-muted');
    expect(cn('rounded-md', 'rounded-sm')).toBe('rounded-sm');
    expect(cn('hover:bg-primary', 'hover:bg-muted')).toBe('hover:bg-muted');
  });

  it('keeps font size and text color together', () => {
    expect(cn('text-sm', 'text-primary-text')).toBe('text-sm text-primary-text');
  });

  it('lets a later text color replace an earlier one', () => {
    expect(cn('text-muted-foreground', 'text-foreground')).toBe('text-foreground');
    expect(cn('text-foreground', 'text-(color:--badge-red-fg)')).toBe('text-(color:--badge-red-fg)');
  });

  it('lets a later background variable replace an earlier background color', () => {
    expect(cn('bg-primary', 'bg-(--badge-red-bg)')).toBe('bg-(--badge-red-bg)');
  });

  it('keeps classes of other names', () => {
    expect(cn('w-full', 'w-64 my-card')).toBe('w-64 my-card');
  });
});
