import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: [
    { directory: '../stories/foundations', titlePrefix: 'Foundations', files: '**/*.stories.@(ts|tsx)' },
    // Composite components live under stories/components too, but are listed in their own section.
    {
      directory: '../stories/components',
      titlePrefix: 'Components',
      files: '!(form|data-table|date-picker|relative-date-range-picker|sidebar)/*.stories.@(ts|tsx)',
    },
    { directory: '../stories/components/form', titlePrefix: 'Composites', files: '**/*.stories.@(ts|tsx)' },
    { directory: '../stories/components/data-table', titlePrefix: 'Composites', files: '**/*.stories.@(ts|tsx)' },
    { directory: '../stories/components/date-picker', titlePrefix: 'Composites', files: '**/*.stories.@(ts|tsx)' },
    {
      directory: '../stories/components/relative-date-range-picker',
      titlePrefix: 'Composites',
      files: '**/*.stories.@(ts|tsx)',
    },
    { directory: '../stories/components/sidebar', titlePrefix: 'Composites', files: '**/*.stories.@(ts|tsx)' },
  ],
  addons: ['@storybook/addon-a11y', '@storybook/addon-docs', '@storybook/addon-vitest'],
  framework: { name: '@storybook/react-vite', options: {} },
  typescript: {
    reactDocgen: 'react-docgen-typescript',
    reactDocgenTypescriptOptions: {
      shouldExtractLiteralValuesFromEnum: true,
      shouldRemoveUndefinedFromOptional: true,
      // react-docgen-typescript drops `children` by default when it has no JSDoc, which is
      // exactly the case for every component here since it comes from React's own DOMAttributes.
      skipChildrenPropWithoutDoc: false,
      // Keep our own props, Base UI props, and `children`; hide the hundreds of other native DOM
      // attributes (aria-*, on* DOM events, etc.) that are declared in @types/react.
      propFilter: (prop) => {
        // Allowlist common native HTML props that improve component documentation.
        const nativePropsAllowlist = [
          'children',
          'disabled',
          'required',
          'readOnly',
          'placeholder',
          'name',
          'value',
          'defaultValue',
          'type',
          'onClick',
          'onChange',
        ];
        return (
          prop.name === 'children' ||
          nativePropsAllowlist.includes(prop.name) ||
          !prop.parent ||
          !/node_modules\/@types\/react/.test(prop.parent.fileName)
        );
      },
    },
  },
  async viteFinal(viteConfig) {
    const { mergeConfig } = await import('vite');
    const { default: tailwindcss } = await import('@tailwindcss/vite');
    return mergeConfig(viteConfig, {
      plugins: [tailwindcss()],
    });
  },
};

export default config;
