// The one moment the project is for: hold one button and the walls rise out of the ruin; let go and they sink.
import { readFileSync } from 'node:fs';
import { chromium, type Browser, type Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CARDS } from '../../src/cards.ts';
import { TOUR } from '../../src/core/tour.ts';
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

describe('how sure are we', () => {
  it('lays the cloth, names its five marks, and answers three questions about a thing', async () => {
    const { page, errors } = await open('lang=en&rise=1');
    await page.click('#sure');
    expect(await page.locator('#legend li').allTextContents()).toEqual(['Found in the ground (the height is ours)', 'Stands today, but the shape is our guess', 'Someone who saw it wrote', 'Like other places of the time', 'Our guess']);
    await page.locator('#world').focus();
    await page.keyboard.press('Enter');
    await page.locator('dialog[open] dt').first().waitFor();
    expect(await page.locator('dialog dt').allTextContents()).toEqual(['Was it there?', 'How big?', 'How did it look?']);
    await page.click('dialog .close');
    expect(errors).toEqual([]);
  });

  it('reaches every kind of thing by keyboard alone', async () => {
    const { page } = await open('lang=en&know=1&rise=1');
    await page.getByRole('button', { name: 'Everything here' }).focus();
    await page.keyboard.press('Enter');
    expect(await page.locator('dialog li button').count()).toBe(Object.keys(CARDS).length);
    await page.locator('dialog li button').filter({ hasText: 'Red post' }).focus();
    await page.keyboard.press('Enter');
    expect(await page.locator('dialog h2').textContent()).toBe('Red post');
    expect(await page.locator('dialog a').count()).toBeGreaterThan(0);
  });

  it('slides between ruin and whole once the walls have been seen', async () => {
    const { page } = await open('rise=1');
    await page.locator('#slider').fill('0');
    await expect.poll(() => risen(page)).toBe(0);
  });
});

describe('walking, being led and sitting', () => {
  const at = (page: Page) => page.evaluate(() => document.body.dataset.at!.split(' ').map(Number));

  it('walks with the arrow keys and with a touch on the ground', async () => {
    const { page, errors } = await open('rise=1');
    await page.locator('#world').focus();
    const start = await at(page);
    await page.keyboard.down('ArrowUp');
    await expect.poll(() => at(page).then((p) => p[0]!), { timeout: 30000 }).toBeGreaterThan(start[0]! + 0.5);
    await page.keyboard.up('ArrowUp');
    const then = await at(page);
    await page.mouse.click(230, 470);
    await expect.poll(() => at(page).then((p) => Math.hypot(p[0]! - then[0]!, p[2]! - then[2]!)), { timeout: 30000 }).toBeGreaterThan(0.5);
    expect(errors).toEqual([]);
  });

  it('leads them through every place, shows the drawing once, and ends sitting at evening', async () => {
    const { page, errors } = await open('lang=en&rise=1', { width: 800, height: 600 });
    await page.click('#led');
    const seen = new Set<string>();
    for (let i = 0; i < TOUR.length; i++) {
      await expect.poll(async () => { const s = (await page.locator('#words').textContent())!; return seen.has(s) ? '' : s; }, { timeout: 30000 }).not.toBe('');
      await page.waitForTimeout(300);
      seen.add((await page.locator('#words').textContent())!);
      // The cloth falls over the court for one stop only, without being asked for.
      await expect.poll(() => page.locator('#legend').isVisible(), { timeout: 30000 }).toBe(TOUR[i]!.drawing === true);
      if (i < TOUR.length - 1) await page.click('#onward');
    }
    expect(seen.size).toBe(TOUR.length);
    const sitting = () => page.evaluate(() => document.body.classList.contains('sitting'));
    await expect.poll(sitting, { timeout: 30000 }).toBe(true);
    await expect.poll(() => page.locator('#leaf').isVisible(), { timeout: 30000 }).toBe(false);
    expect(await page.locator('#where').textContent()).toContain('Sit now');
    await page.keyboard.press('a');
    await expect.poll(sitting, { timeout: 30000 }).toBe(false);
    await expect.poll(() => page.locator('#led').isVisible(), { timeout: 30000 }).toBe(true);
    await expect.poll(() => page.locator('#pause').isVisible(), { timeout: 30000 }).toBe(false);
    expect(errors).toEqual([]);
  });

  it('can be stopped on the way, and leaves the drawing as they had it', async () => {
    const { page } = await open('lang=en&rise=1', { width: 800, height: 600 });
    await page.click('#led');
    await page.click('#stop');
    await expect.poll(() => page.locator('#controls').isVisible()).toBe(true);
    expect(await page.locator('#sure').getAttribute('aria-pressed')).toBe('false');
  });

  it('names a place when they walk into it', async () => {
    const { page } = await open('lang=en&rise=1&x=-17&z=0&yaw=1.57');
    await page.locator('#world').focus();
    await page.keyboard.down('ArrowUp');
    await expect.poll(() => page.locator('#where').textContent(), { timeout: 60000 }).toBe('The verandah');
    await page.keyboard.up('ArrowUp');
  });

  it('sits with nothing on the screen, and any touch stands up', async () => {
    const { page } = await open('lang=en&rise=1');
    await page.click('#sit');
    await expect.poll(() => at(page).then(() => page.evaluate(() => document.body.classList.contains('sitting'))), { timeout: 30000 }).toBe(true);
    await page.keyboard.press('a');
    await expect.poll(() => page.evaluate(() => document.body.classList.contains('sitting')), { timeout: 30000 }).toBe(false);
  });
});

describe('listening', () => {
  it('reads a stone with a source beside each sentence, by keyboard', async () => {
    const { page, errors } = await open('lang=en&rise=1');
    await page.locator('#listen').focus();
    await page.keyboard.press('Enter');
    await page.getByRole('button', { name: 'The library' }).focus();
    await page.keyboard.press('Enter');
    expect(await page.locator('dialog .lines li').count()).toBe(5);
    expect(await page.locator('dialog .lines li small').count()).toBe(5);
    expect(errors).toEqual([]);
  });

  it('is a plain page of words where there is no 3D', async () => {
    const page = await browser.newPage();
    await page.addInitScript('HTMLCanvasElement.prototype.getContext = () => null');
    await page.goto(`${server.url}?lang=en`);
    await page.getByRole('heading', { name: 'The bell and the pools' }).waitFor();
    expect(await page.locator('#plain .lines li').count()).toBeGreaterThan(12);
    await page.click('#lang');
    await page.getByRole('heading', { name: 'घंटी और तालाब' }).waitFor();
  });
});

describe('the measurements', () => {
  const read = (name: string) => JSON.parse(readFileSync(`results/${name}.json`, 'utf8'));
  it('stay inside the budgets', () => {
    const views = read('views') as { budget: { triangles: number; calls: number }; worst: { triangles: number; calls: number }; views: unknown[] };
    expect(views.views).toHaveLength(50);
    expect(views.worst.triangles).toBeLessThanOrEqual(views.budget.triangles);
    expect(views.worst.calls).toBeLessThanOrEqual(views.budget.calls);
    const weight = read('weight') as { bytes: number; budgetBytes: number };
    expect(weight.bytes).toBeLessThan(weight.budgetBytes);
  });

  it('works with no network after one visit', async () => {
    const { page } = await open('lang=en');
    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
    await page.context().setOffline(true);
    await page.reload();
    await page.waitForFunction(() => document.body.dataset.drawn !== undefined, null, { timeout: 90000 });
  });
});
