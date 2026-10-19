import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { palette } from '../src/tokens/palette';
import { renderStoryThemeCss, renderThemeCss } from '../src/tokens/render-css';
import { themes } from '../src/tokens/semantic';

const themeTarget = fileURLToPath(new URL('../src/theme.css', import.meta.url));
writeFileSync(themeTarget, renderThemeCss(palette, themes));
console.log(`Wrote ${themeTarget}`);

const storyThemeTarget = fileURLToPath(new URL('../../storybook/.storybook/story-theme.css', import.meta.url));
mkdirSync(dirname(storyThemeTarget), { recursive: true });
writeFileSync(storyThemeTarget, renderStoryThemeCss(palette, themes));
console.log(`Wrote ${storyThemeTarget}`);
