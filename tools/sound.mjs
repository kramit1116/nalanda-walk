// Renders the sound of the court with the ruin open and with the walls up, and measures the difference.
// node tools/sound.mjs  ->  results/sound.json
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const server = await createServer({ server: { port: 0 }, logLevel: 'silent' });
await server.listen();
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(server.resolvedUrls.local[0]);
const result = await page.evaluate(async () => {
  const { makeScene } = await import('/src/view/sound.ts');
  const RATE = 44100;
  async function render(rise, birds) {
    const ctx = new OfflineAudioContext(2, RATE * 10, RATE);
    const scene = makeScene(ctx);
    scene.set(rise, 0);
    if (birds) { scene.myna(2); scene.koel(4); }
    return (await ctx.startRendering()).getChannelData(0).slice(RATE);
  }
  const rms = (d) => Math.sqrt(d.reduce((s, v) => s + v * v, 0) / d.length);
  // Energy above about 2 kHz: the difference between a sample and the one before it keeps the high end.
  const high = (d) => rms(d.map((v, i) => (i ? v - d[i - 1] : 0)));
  const out = {};
  for (const [name, rise] of [['open', 0], ['walls up', 1]]) {
    const wind = await render(rise, false);
    const all = await render(rise, true);
    const birds = all.map((v, i) => v - wind[i]);
    out[name] = { windRms: rms(wind), birdRms: rms(birds), birdHigh: high(birds) };
  }
  return out;
});
for (const v of Object.values(result)) for (const k of Object.keys(v)) v[k] = Number(v[k].toFixed(5));
const report = { measure: 'sample channel 0, seconds 1 to 10, from view/sound.ts', ...result, birdHighKept: Number((result['walls up'].birdHigh / result.open.birdHigh).toFixed(2)) };
writeFileSync('results/sound.json', `${JSON.stringify(report, null, 2)}\n`);
console.log(report);
await browser.close();
await server.close();
