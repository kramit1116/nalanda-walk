// The one moment the project is for: hold one button and the walls rise out of the ruin; let go and they sink.
import { readFileSync } from 'node:fs';
import { chromium, type Browser, type Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
// @ts-expect-error a plain script shared with the tools
import { serve } from '../../tools/serve.mjs';

let server: { url: string; close: () => Promise<void> };
let browser: Browser;
beforeAll(async () => { server = await serve(); browser = await chromium.launch(); });
afterAll(async () => { await browser.close(); await server.close(); });

async function open(query = '', size = { width: 390, height: 780 }) {
  const page = await browser.newPage({ viewport: size });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`${server.url}?${query}`);
  await page.waitForFunction(() => document.body.dataset.drawn !== undefined, null, { timeout: 90000 });
  return { page, errors };
}
const risen = (page: Page) => page.evaluate(() => Number(document.body.dataset.drawn));

describe('holding the button', () => {
  it('raises the walls while it is held and lets them sink when it is let go', async () => {
    const { page, errors } = await open();
    expect(await risen(page)).toBe(0);
    await page.locator('#hold').hover();
    await page.mouse.down();
    await expect.poll(() => risen(page), { timeout: 30000 }).toBeGreaterThan(0.2);
    await page.mouse.up();
    const then = await risen(page);
    await expect.poll(() => risen(page), { timeout: 30000 }).toBeLessThan(then);
    expect(errors).toEqual([]);
  });

  it('works with the space bar, and says when the walls are up', async () => {
    const { page, errors } = await open('lang=en', { width: 320, height: 200 });
    await page.keyboard.down('Space');
    await expect.poll(() => risen(page), { timeout: 100000, interval: 500 }).toBe(1);
    await page.keyboard.up('Space');
    expect(await page.locator('#words').textContent()).toBe('The walls have risen all round the court.');
    expect(errors).toEqual([]);
  });

  it('speaks Hindi first, and English when asked', async () => {
    const { page } = await open();
    expect(await page.locator('#hold').textContent()).toBe('दबाए रखिए');
    await page.click('#lang');
    expect(await page.locator('#hold').textContent()).toBe('Hold');
    const box = (await page.locator('#hold').boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(48);
  });
});

describe('the sound', () => {
  it('dulls the birds when the walls are up', () => {
    const report = JSON.parse(readFileSync('results/sound.json', 'utf8')) as { birdHighKept: number };
    expect(report.birdHighKept).toBeLessThan(0.5);
  });
});
