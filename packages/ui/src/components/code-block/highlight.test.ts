import { highlightLines } from './highlight';
import { describe, expect, it } from 'vitest';

describe('code highlighting', () => {
  it.each([
    ['bash', 'echo "Hello"'],
    ['shell', 'echo "Hello"'],
    ['sh', 'echo "Hello"'],
    ['json', '{"enabled": true}'],
    ['yaml', 'enabled: true'],
    ['yml', 'enabled: true'],
    ['lua', 'local value = true'],
    ['javascript', 'const value = true'],
    ['js', 'const value = true'],
    ['typescript', 'const value: boolean = true'],
    ['ts', 'const value: boolean = true'],
    ['html', '<p>Hello</p>'],
    ['xml', '<value>true</value>'],
    ['css', 'p { color: red; }'],
  ])('highlights %s without changing the source', (language, code) => {
    const tokens = highlightLines(code, language).flat();
    expect(tokens.map((token) => token.content).join('')).toBe(code);
    expect(tokens.some((token) => token.types.length > 0)).toBe(true);
  });

  it.each(['javascript', 'text', 'unknown'])('preserves multiline tokens and blank lines in %s', (language) => {
    const code = '/* first\r\n\r\nlast */\n\tconst x = `a\nb`;\r';
    const lines = highlightLines(code, language);
    expect(lines).toHaveLength(6);
    expect(
      lines
        .flat()
        .map((token) => token.content)
        .join('')
    ).toBe(code);
  });
});
