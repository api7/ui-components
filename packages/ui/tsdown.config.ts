import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/index.ts', 'src/components/form/index.ts', 'src/components/data-table/index.ts', 'src/tokens/index.ts'],
  unbundle: true,
  format: 'esm',
  platform: 'neutral',
  target: 'es2022',
  dts: { tsconfig: 'tsconfig.lib.json' },
  tsconfig: 'tsconfig.lib.json',
  clean: true,
  inputOptions: {
    // Rolldown warns that module-level "use client" may be dropped, but
    // unbundle output keeps one file per module, so the directive survives.
    onLog(level, log, handler) {
      if (log.code === 'MODULE_LEVEL_DIRECTIVE') return;
      handler(level, log);
    },
  },
});
