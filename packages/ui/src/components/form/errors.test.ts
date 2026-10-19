import { describe, expect, it } from 'vitest';
import { formatFieldErrors } from './errors';

describe('formatFieldErrors', () => {
  it('keeps strings and Standard Schema issue messages in order', () => {
    expect(formatFieldErrors(['Required', { message: 'Too short', path: ['name'] }])).toEqual([
      'Required',
      'Too short',
    ]);
  });
  it('drops duplicates, empty values and unknown shapes', () => {
    expect(
      formatFieldErrors(['Required', undefined, '', null, 42, { code: 'x' }, { message: 3 }, 'Required']),
    ).toEqual(['Required']);
  });
});
