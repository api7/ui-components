import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');

describe('storybook test projects', () => {
  const config = read('../vitest.config.ts');

  it('runs every story once per theme', () => {
    expect(config).toContain("storybookProject('light'");
    expect(config).toContain("storybookProject('dark'");
    expect(config).toContain('name: `storybook-${theme}`');
    expect(config).not.toContain("name: 'storybook'");
  });

  it('tells the preview which theme each project renders', () => {
    expect(config).toContain('env: { VITE_STORYBOOK_THEME: theme }');
  });

  it('runs both projects from the test script', () => {
    const { scripts } = JSON.parse(read('../package.json')) as { scripts: Record<string, string> };
    expect(scripts.test).toContain('--project storybook-light');
    expect(scripts.test).toContain('--project storybook-dark');
  });

  it('themes the docs pages with the toolbar', () => {
    const preview = read('../.storybook/preview.ts');
    expect(preview).toContain('docs: { container: ThemedDocsContainer }');
    expect(preview).toContain('themes.dark');
  });

  it('gives the preview a theme toolbar that writes the attribute on <html>', () => {
    const preview = read('../.storybook/preview.ts');
    expect(preview).toContain('globalTypes');
    expect(preview).toContain('document.documentElement.dataset.theme');
    expect(preview).toContain('VITE_STORYBOOK_THEME');
  });
});
