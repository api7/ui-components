import { fixupPluginRules } from '@eslint/compat';
import js from '@eslint/js';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default [
  { ignores: ['**/dist/**', '**/storybook-static/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/ban-ts-comment': 'off',
    },
  },
  {
    files: ['**/*.test.ts', '**/*.test.tsx'],
    languageOptions: { globals: { ...globals.vitest } },
  },
];

// eslint-plugin-react still calls context APIs that ESLint 10 removed, and it has no release
// that supports ESLint 10 yet, so the plugin is wrapped. Drop the wrapper once the plugin is fixed.
export function reactConfig() {
  const reactPlugin = fixupPluginRules(react);
  return [
    {
      files: ['**/*.ts', '**/*.tsx'],
      plugins: { react: reactPlugin },
      settings: { react: { version: 'detect' } },
      rules: {
        ...react.configs.flat.recommended.rules,
        ...react.configs.flat['jsx-runtime'].rules,
      },
      languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    },
    { files: ['**/*.ts', '**/*.tsx'], ...reactHooks.configs.flat.recommended },
    { files: ['**/*.ts', '**/*.tsx'], ...jsxA11y.flatConfigs.recommended },
    {
      files: ['**/*.ts', '**/*.tsx'],
      rules: {
        // Introduced as an error by eslint-plugin-react-hooks 7. The data-table page correction
        // effect resets state from an effect, and moving it to derived state changes behavior.
        'react-hooks/set-state-in-effect': 'warn',
        // Components forward a caller-provided autoFocus prop, so the rule cannot judge the use.
        'jsx-a11y/no-autofocus': 'off',
      },
    },
  ];
}
