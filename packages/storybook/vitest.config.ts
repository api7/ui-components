import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const storybookDir = fileURLToPath(new URL('./.storybook', import.meta.url));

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
      {
        extends: true,
        plugins: [storybookTest({ configDir: storybookDir })],
        test: {
          name: 'storybook',
          setupFiles: [fileURLToPath(new URL('./.storybook/vitest.setup.ts', import.meta.url))],
          // Stories that open popups move focus on mount; running files one at a time keeps
          // one story's focus from stealing another story's keyboard input.
          fileParallelism: false,
          browser: {
            enabled: true,
            headless: true,
            // Vitest's browser API server defaults to port 63315 and scans upward from
            // there when taken. On Windows/WSL2 that range falls inside the host's
            // reserved dynamic port block, so an explicit low base port is used instead.
            api: { port: 15100, strictPort: false },
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
