import { highlightLines, tokenClassName } from './highlight';
import { describe, expect, it } from 'vitest';

describe('code highlighting', () => {
  it.each(['yaml', 'yml'])('colors keys in %s configuration', (language) => {
    const code = 'apiVersion: v1\nkind: Service\nmetadata:\n  name: example';
    const tokens = highlightLines(code, language).flat();
    for (const key of ['apiVersion', 'kind', 'metadata', 'name']) {
      const token = tokens.find((item) => item.content === key);
      expect(token).toBeDefined();
      expect(tokenClassName(token!.types)).toBe('text-primary-text');
    }
  });

  it.each(['bash', 'shell', 'sh'])('colors command parameters and variables in %s', (language) => {
    const tokens = highlightLines('kubectl --namespace $NAMESPACE apply -f manifest.yaml', language).flat();
    for (const value of ['--namespace', '$NAMESPACE', '-f']) {
      const token = tokens.find((item) => item.content === value);
      expect(token).toBeDefined();
      expect(tokenClassName(token!.types)).toBe('text-primary-text');
    }
  });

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
