import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { fileURLToPath } from 'node:url';
import { type TestProjectInlineConfiguration, defineConfig } from 'vitest/config';

const storybookDir = fileURLToPath(new URL('./.storybook', import.meta.url));

// Every story runs once per theme, as two projects that differ only in the theme the preview renders.
// The preview reads `VITE_STORYBOOK_THEME` for its initial theme global and writes it to <html>.
function storybookProject(theme: 'light' | 'dark', port: number): TestProjectInlineConfiguration {
  return {
    extends: true,
    plugins: [storybookTest({ configDir: storybookDir })],
    test: {
      name: `storybook-${theme}`,
      env: { VITE_STORYBOOK_THEME: theme },
      setupFiles: [fileURLToPath(new URL('./.storybook/vitest.setup.ts', import.meta.url))],
      // Stories that open popups move focus on mount; running files one at a time keeps
      // one story's focus from stealing another story's keyboard input.
      fileParallelism: false,
      browser: {
        enabled: true,
        headless: true,
        // Vitest's browser API server defaults to port 63315 and scans upward from
        // there when taken. On Windows/WSL2 that range falls inside the host's
        // reserved dynamic port block, so an explicit low base port is used instead. The two
        // projects take different base ports so they never race for the same one.
        api: { port, strictPort: false },
        provider: playwright(),
        instances: [{ browser: 'chromium' }],
      },
    },
  };
}

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          environment: 'node',
          include: ['test/**/*.test.ts'],
        },
      },
      storybookProject('light', 15100),
      storybookProject('dark', 15101),
    ],
  },
});
