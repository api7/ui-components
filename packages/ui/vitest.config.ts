import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const src = fileURLToPath(new URL('./src', import.meta.url));

export default defineConfig({
  resolve: { alias: { '@': src } },
  optimizeDeps: { include: ['@base-ui/react/direction-provider', 'react-dom/client', 'react-dom/server'] },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'node',
          include: ['src/**/*.test.ts'],
        },
      },
      {
        extends: true,
        plugins: [react(), tailwindcss()],
        test: {
          name: 'browser',
          include: ['src/**/*.test.tsx'],
          setupFiles: [fileURLToPath(new URL('./src/test/setup.ts', import.meta.url))],
          // A shared CI runner is slower and less steady than a workstation. Headroom on
          // the timeout, and a retry of a failed test only on CI, keep a slow moment from
          // failing the build. A test that passes on retry is reported as flaky in the run
          // output, so it still shows up. A test file that fails to import is not retried.
          testTimeout: 30_000,
          retry: process.env.CI ? 2 : 0,
          browser: {
            enabled: true,
            headless: true,
            // Vitest's browser API server defaults to port 63315 and scans upward from
            // there when taken. On Windows/WSL2 that range falls inside the host's
            // reserved dynamic port block, so an explicit low base port with
            // strictPort left at its default (false, scan on conflict) is used instead.
            api: { port: 15000, strictPort: false },
            provider: playwright(),
            // Firefox runs only on CI, so a machine without it installed can still run the suite.
            instances: process.env.CI ? [{ browser: 'chromium' }, { browser: 'firefox' }] : [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
