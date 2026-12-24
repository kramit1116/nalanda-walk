// The first review's findings, on the real page.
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
  await page.goto(`${server.url}?${query}`);
  await page.waitForFunction(() => document.body.dataset.drawn !== undefined, null, { timeout: 90000 });
  return page;
}
const risen = (page: Page) => page.evaluate(() => Number(document.body.dataset.drawn));
const slow = { timeout: 60000 };

describe('someone who cannot hold a button', () => {
  it('raises the walls with one click, and lets them sink with another', async () => {
    const page = await open('lang=en');
    const click = () => page.evaluate(() => document.querySelector<HTMLElement>('#hold')!.click());
    await click();
    await expect.poll(() => risen(page), slow).toBeGreaterThan(0.2);
    await click();
    const then = await risen(page);
    await expect.poll(() => risen(page), slow).toBeLessThan(then);
  });

  it('can do the same with a tap or a quick key', async () => {
    const page = await open('lang=en');
    await page.click('#hold');
    await expect.poll(() => risen(page), slow).toBeGreaterThan(0.15);
    await page.locator('#hold').press('Enter');
    const then = await risen(page);
    await expect.poll(() => risen(page), slow).toBeLessThan(then);
  });

  it('can ask to be led from the first screen, and watches the walls come up', async () => {
    const page = await open('lang=en');
    await page.click('#lead-first');
    await expect.poll(() => page.locator('#pause').isVisible()).toBe(true);
    await expect.poll(() => risen(page), slow).toBeGreaterThan(0.2);
    expect(await risen(page)).toBeLessThan(1);
    expect(await page.locator('#words').textContent()).toContain('verandah');
  });
});

describe('the led walk', () => {
  it('is held by a touch, says so, and goes on with another', async () => {
    const page = await open('lang=en&rise=1', { width: 800, height: 600 });
    await page.click('#led');
    await page.waitForTimeout(1000);
    await page.mouse.click(400, 90); // the sky: a tap on a stone would open it
    expect(await page.locator('#pause').textContent()).toBe('Paused · go on');
    await page.mouse.click(400, 90); // the sky: a tap on a stone would open it
    expect(await page.locator('#pause').textContent()).toBe('Pause');
  });
});

describe('sound', () => {
  it('can be turned off, and stays off', async () => {
    const page = await open('lang=en');
    await page.click('#mute');
    expect(await page.locator('#mute').textContent()).toBe('Sound on');
    await page.reload();
    await expect.poll(() => page.locator('#mute').textContent(), slow).toBe('Sound on');
  });
});

describe('large text and small screens', () => {
  const sizes = [[360, 640, 2], [740, 360, 1], [320, 568, 1], [640, 360, 2]] as const;
  it.each(sizes)('leaves the picture to be seen at %sx%s, text %s times', async (width, height, zoom) => {
    for (const query of ['lang=en', 'lang=hi&rise=1&know=1']) {
      const page = await open(query, { width, height });
      await page.addStyleTag({ content: `html{font-size:${zoom * 100}%}` });
      const box = (s: string) => page.locator(s).boundingBox();
      const leaf = (await box('#leaf'))!;
      expect(leaf.height).toBeLessThanOrEqual(height * 0.4 + 1);
      const legend = await box('#legend');
      if (legend) expect(legend.y + legend.height).toBeLessThanOrEqual(leaf.y);
      await page.click('#fold');
      expect((await box('#leaf'))!.height).toBeLessThan(70);
      await page.click('#fold');
      expect((await box('#leaf'))!.height).toBeCloseTo(leaf.height, 0);
    }
  });
});

describe('the second look', () => {
  it.each(['lead-first', 'mute', 'fold', 'lang'])('lets Space press #%s, not raise the walls', async (id) => {
    const page = await open('lang=en');
    const before = await page.locator('#lead-first').isVisible();
    await page.locator(`#${id}`).focus();
    await page.keyboard.press('Space');
    await page.waitForTimeout(600);
    const words = await page.locator('#words').textContent();
    expect(words).not.toContain('Tap again');
    expect(before).toBe(true);
    if (id === 'lead-first') await expect.poll(() => page.locator('#pause').isVisible()).toBe(true);
    else expect(await risen(page)).toBe(0);
    if (id === 'mute') expect(await page.locator('#mute').textContent()).toBe('Sound on');
  });

  it.each([[360, 640, 2], [320, 568, 2], [360, 640, 1.5]] as const)('keeps the buttons for the moment on the panel at %sx%s, text %s times', async (width, height, zoom) => {
    for (const lang of ['en', 'hi']) {
      const page = await open(`lang=${lang}`, { width, height });
      await page.addStyleTag({ content: `html{font-size:${zoom * 100}%}` });
      const leaf = (await page.locator('#leaf').boundingBox())!;
      for (const id of ['#hold', '#lead-first']) {
        const b = (await page.locator(id).boundingBox())!;
        expect(b.x, id).toBeGreaterThanOrEqual(leaf.x);
        expect(b.x + b.width, id).toBeLessThanOrEqual(Math.min(width, leaf.x + leaf.width));
        expect(b.y, id).toBeGreaterThanOrEqual(leaf.y);
        expect(b.y + b.height, id).toBeLessThanOrEqual(Math.min(height, leaf.y + leaf.height));
      }
      for (const id of ['#leaf', '#legend']) expect(await page.locator(id).evaluate((el) => el.scrollWidth - el.clientWidth), id).toBeLessThanOrEqual(0);
    }
  });
});

describe('the legend at large text', () => {
  it('keeps words whole on a small phone', async () => {
    const page = await open('lang=en&rise=1&know=1', { width: 360, height: 640 });
    await page.addStyleTag({ content: 'html{font-size:200%}' });
    expect((await page.locator('#legend').boundingBox())!.width).toBeGreaterThan(170);
  });
});

describe('buttons on a phone', () => {
  const small = (page: Page) => page.locator('button').evaluateAll((all) => all
    .filter((b) => b.checkVisibility({ visibilityProperty: true }))
    .map((b) => { const r = b.getBoundingClientRect(); return { b: b.id || b.textContent!.trim(), w: r.width, h: r.height }; })
    .filter((x) => x.w < 47.5 || x.h < 47.5));

  it.each([320, 360, 390, 414])('are all at least 48 px each way, %s wide', async (width) => {
    for (const lang of ['en', 'hi']) {
      const size = { width, height: 700 };
      for (const query of [`lang=${lang}`, `lang=${lang}&rise=1&know=1`]) {
        const page = await open(query, size);
        expect(await small(page), query).toEqual([]);
        if (query.includes('rise')) {
          await page.click('#led');
          await expect.poll(() => page.locator('#pause').isVisible()).toBe(true);
          expect(await small(page), 'led walk').toEqual([]);
        }
        await page.close();
      }
    }
  });
});
