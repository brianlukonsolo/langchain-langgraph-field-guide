import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { lessons } from '../src/course.js';

const base = process.env.COURSE_PAGES_URL || 'http://127.0.0.1:4174/langchain-langgraph-field-guide/';
assert.ok(base.endsWith('/'), 'COURSE_PAGES_URL must end in /');
const browser = await chromium.launch();
try {
  for (const width of [1440, 390]) {
    const context = await browser.newContext({ viewport: { width, height: 1000 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('response', r => { if (r.url().startsWith(base) && r.status() >= 400) errors.push(`${r.status()}: ${r.url()}`); });
    await page.goto(base);
    await page.getByRole('heading', { name: 'Build agents. Understand the system.' }).waitFor();
    await page.getByRole('combobox', { name: 'Colour theme' }).waitFor();
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
    const moduleSrc = await page.locator('script[type="module"]').getAttribute('src');
    const native = new URL(moduleSrc, base).pathname.endsWith('/src/main.js');
    const assetBase = native ? new URL('public/', base).href : base;
    await page.getByRole('link', { name: 'Start the field guide' }).click();
    await page.getByRole('heading', { name: 'What an enterprise agent actually is' }).waitFor();
    for (const lesson of lessons) {
      await page.goto(`${base}#lesson/${lesson.slug}`);
      await page.getByRole('heading', { name: lesson.title, exact: true }).waitFor();
      assert.equal(await page.locator('pre code').textContent(), lesson.code);
    }
    await page.goto(`${base}#architecture`);
    const poster = page.locator('.map-poster img');
    assert.equal(await poster.getAttribute('src'), new URL('architecture.svg', assetBase).pathname);
    assert.equal(await page.locator('a[download]').getAttribute('href'), new URL('architecture.svg', assetBase).pathname);
    await page.goto(`${base}#sources`);
    assert.equal(await page.locator('a[download]').getAttribute('href'), new URL('source-register.md', assetBase).pathname);
    for (const path of ['architecture.svg', 'source-register.md', 'favicon.svg', 'brand.png']) {
      const response = await page.request.get(new URL(path, assetBase).href);
      assert.equal(response.status(), 200, `Missing published asset ${path}`);
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Layout overflows');
    for (const theme of ['paper', 'dark', 'light']) {
      await page.getByRole('combobox', { name: 'Colour theme' }).selectOption(theme);
      await page.reload();
      await page.getByRole('combobox', { name: 'Colour theme' }).waitFor();
      assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Layout overflows in ${theme}`);
    }
    assert.deepEqual(errors, [], 'Browser errors or failed assets');
    await context.close();
    console.log(`Pages site passed: ${width}px viewport, routes, downloads, assets, and browser errors.`);
  }
} finally {
  await browser.close();
}
