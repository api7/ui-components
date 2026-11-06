import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(path.resolve('packages/storybook/package.json'));
const { chromium } = require('playwright');
const output = path.resolve(process.argv[2] ?? 'cascader-appearance');
const origin = process.env.STORYBOOK_URL ?? 'http://127.0.0.1:26183';
const sourceCommit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 820, height: 400 } });
const captures = [];
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
try {
  for (const theme of ['light', 'dark']) {
    const story = 'components-cascader--clearable';
    await page.goto(`${origin}/iframe.html?id=${story}&viewMode=story&globals=theme:${theme}`);
    await page.getByRole('combobox').waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
    assert.equal(await page.getByRole('combobox').inputValue(), 'Books / Fiction / Classics');
    await page.getByRole('combobox').click();
    const selected = page.getByRole('option', { name: 'Classics', exact: true });
    await selected.waitFor();
    assert.equal(await selected.getAttribute('aria-selected'), 'true');
    const clip = { x: 0, y: 0, width: 570, height: 220 };
    const file = `appearance-${theme}.png`;
    await page.screenshot({ path: path.join(output, file), clip, animations: 'disabled' });
    captures.push({ file, story, theme, viewport: page.viewportSize(), clip });
  }
  assert.deepEqual(errors, []);
  await writeFile(path.join(output, 'capture.json'), JSON.stringify({
    sourceCommit,
    capturedAt: new Date().toISOString(),
    browser: `Chromium ${browser.version()}`,
    deviceScaleFactor: 1,
    state: 'The same selected path with the popup open and the clear button available.',
    captures,
  }, null, 2) + '\n');
  console.log(JSON.stringify({ screenshots: captures.length, sourceCommit, errors }));
} finally {
  await browser.close();
}
