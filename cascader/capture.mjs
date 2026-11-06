import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(path.resolve('packages/storybook/package.json'));
const { chromium } = require('playwright');
const output = path.resolve(process.argv[2] ?? 'cascader-captures');
const origin = process.env.STORYBOOK_URL ?? 'http://127.0.0.1:26183';
const sourceCommit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 820, height: 400 } });
const errors = [];
const captures = [];
page.on('pageerror', (error) => errors.push(error.message));
let story;
let theme;
async function open(nextStory, nextTheme = 'light') {
  story = `components-cascader--${nextStory}`;
  theme = nextTheme;
  await page.goto(`${origin}/iframe.html?id=${story}&viewMode=story&globals=theme:${theme}`);
  await page.getByRole('combobox').waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
}
async function capture(file, state, width = 370, height = 120) {
  const clip = { x: 0, y: 0, width, height };
  await page.screenshot({ path: path.join(output, file), clip, animations: 'disabled' });
  captures.push({ file, state, story, theme, viewport: page.viewportSize(), clip });
}
try {
  await open('selected-path');
  assert.equal(await page.getByRole('combobox').inputValue(), 'Books / Fiction / Classics');
  assert.equal(await page.getByRole('button', { name: 'Clear selection' }).count(), 0);
  await capture('selected-no-clear.png', 'A selected path with clearable disabled.');

  await open('clearable');
  await page.getByRole('button', { name: 'Clear selection' }).hover();
  await capture('selected-clearable.png', 'A selected path with the clear button available.');
  await page.getByRole('button', { name: 'Clear selection' }).click();
  assert.equal(await page.getByRole('combobox').inputValue(), '');
  assert.equal(await page.getByRole('combobox').getAttribute('placeholder'), 'Choose an option');
  assert.equal(await page.getByRole('button', { name: 'Clear selection' }).count(), 0);
  await capture('cleared.png', 'The empty state after clicking the clear button.');

  await page.getByRole('combobox').fill('class');
  await page.getByRole('option', { name: 'Music / Classical', exact: true }).waitFor();
  assert.equal(await page.getByRole('searchbox').count(), 0);
  await capture('inline-search.png', 'Search typed directly in the original input.', 370, 180);
  await page.getByRole('option', { name: 'Books / Fiction / Classics', exact: true }).click();
  await page.getByRole('combobox').click();
  const selected = page.getByRole('option', { name: 'Classics', exact: true });
  await selected.waitFor();
  assert.equal(await selected.getAttribute('aria-selected'), 'true');
  await capture('selected-expanded.png', 'The selected path restored when the popup is reopened.', 570, 220);

  await open('playground', 'dark');
  await page.getByRole('combobox').fill('class');
  await page.getByRole('option', { name: 'Music / Classical', exact: true }).waitFor();
  await capture('inline-search-dark.png', 'Inline search in the dark theme.', 370, 180);

  await page.setViewportSize({ width: 375, height: 550 });
  await open('playground');
  await page.getByRole('combobox').click();
  await page.getByRole('option', { name: 'Books', exact: true }).click();
  await page.getByRole('option', { name: 'Fiction', exact: true }).click();
  await page.getByRole('option', { name: 'Classics', exact: true }).waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  await capture('narrow.png', 'Newly opened levels scroll into view at a 375px viewport.', 375, 245);
  assert.deepEqual(errors, []);
  await writeFile(path.join(output, 'capture.json'), JSON.stringify({
    sourceCommit,
    capturedAt: new Date().toISOString(),
    browser: `Chromium ${browser.version()}`,
    deviceScaleFactor: 1,
    captures,
  }, null, 2) + '\n');
  console.log(JSON.stringify({ sourceCommit, screenshots: captures.length, errors }));
} finally {
  await browser.close();
}
