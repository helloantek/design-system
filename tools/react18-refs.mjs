// The React adapter declares React 18 and 19. React 18 strips `ref` from a function component's props unless it is
// made with forwardRef, so this renders components with React 18 (tools/react18, apart from the workspace's React 19)
// and checks that refs reach their elements and that menus opened from a Button give it the focus back.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { build } from 'esbuild';
import { chromium } from 'playwright';

const dir = join(import.meta.dirname, 'react18');
if (!existsSync(join(dir, 'node_modules/react'))) execFileSync('npm', ['ci', '--prefix', dir, '--no-audit', '--no-fund'], { stdio: 'inherit' });
const modules = join(dir, 'node_modules');
const { outputFiles } = await build({
  entryPoints: [join(dir, 'refs.tsx')],
  bundle: true,
  write: false,
  format: 'iife',
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"development"' },
  alias: { react: join(modules, 'react'), 'react-dom': join(modules, 'react-dom') },
  logLevel: 'error',
});

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
await page.setContent('<div id="root"></div>');
await page.addScriptTag({ content: outputFiles[0].text });
await page.getByRole('button', { name: 'Open menu' }).waitFor();

let failed = 0;
const check = async (name, run) => {
  try {
    await run();
    console.log(`ok   ${name}`);
  } catch (error) {
    failed++;
    console.log(`FAIL ${name}\n     ${error.message.split('\n').join('\n     ')}`);
  }
};

await check('React 18: refs reach the elements', async () => {
  assert.deepEqual(await page.evaluate(() => window.refsReached()), { Button: 'button', Input: 'input', Textarea: 'textarea', Select: 'div', Checkbox: 'input', Switch: 'input', Card: 'div', Badge: 'span' });
});
await check('React 18: a DropdownMenu opened from a Button gives it the focus back on Escape', async () => {
  const trigger = page.getByRole('button', { name: 'Open menu' });
  await trigger.focus();
  await page.keyboard.press('ArrowDown');
  await page.getByRole('menuitem', { name: 'Profile' }).waitFor();
  await page.waitForFunction(() => document.activeElement?.getAttribute('role') === 'menuitem');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.activeElement?.textContent === 'Open menu', null, { timeout: 2000 });
});
await check('React 18: a Popover opened from a Button gives it the focus back on Escape', async () => {
  const trigger = page.getByRole('button', { name: 'Open popover' });
  await trigger.click();
  await page.getByText('Popover body').waitFor();
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.activeElement?.textContent === 'Open popover', null, { timeout: 2000 });
});
await check('React 18: no errors or warnings about refs', async () => {
  assert.deepEqual(errors.filter((e) => /ref|forwardRef/i.test(e)), []);
});

await browser.close();
process.exit(failed ? 1 : 0);
