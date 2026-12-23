// node tools/shot.mjs <folder> "<name>:<width>x<height>:<query>" ...
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const [folder, ...shots] = process.argv.slice(2);
const server = await serve();
const browser = await chromium.launch();
for (const shot of shots) {
  const [name, size, query = ''] = shot.split(':');
  const [width, height] = size.split('x').map(Number);
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`${server.url}?${query}`);
  await page.waitForFunction(() => document.body.dataset.drawn, null, { timeout: 90000 });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${folder}/${name}.png`, timeout: 90000 });
  if (errors.length) console.log(name, errors.slice(0, 3));
  await page.close();
}
await browser.close();
await server.close();
