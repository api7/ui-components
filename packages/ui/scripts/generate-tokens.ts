import { palette } from '../src/tokens/palette';
import { renderThemeCss } from '../src/tokens/render-css';
import { themes } from '../src/tokens/semantic';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const themeTarget = fileURLToPath(new URL('../src/theme.css', import.meta.url));
writeFileSync(themeTarget, renderThemeCss(palette, themes));
console.log(`Wrote ${themeTarget}`);
