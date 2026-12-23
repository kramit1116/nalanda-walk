// What it costs to look, from fifty places, and what it weighs to arrive. `npm run measure`
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright';
import { monastery, START } from '../src/core/monastery.ts';
import { precinct } from '../src/core/precinct.ts';
import { ground } from '../src/core/walk.ts';
// @ts-expect-error a plain script shared with the tests
import { serve } from './serve.mjs';

mkdirSync('results', { recursive: true });
const files: { file: string; bytes: number; gzip: number }[] = [];
const walk = (dir: string) => {
  for (const f of readdirSync(dir)) {
    const path = `${dir}/${f}`;
    if (statSync(path).isDirectory()) walk(path);
    else files.push({ file: path.slice(5).replace(/-[\w-]{8}(?=\.\w+$)/, ''), bytes: statSync(path).size, gzip: gzipSync(readFileSync(path)).length });
  }
};
walk('dist');
files.sort((a, b) => a.file.localeCompare(b.file));
const sum = (k: 'bytes' | 'gzip') => files.reduce((n, f) => n + f[k], 0);
writeFileSync('results/weight.json', `${JSON.stringify({ budgetBytes: 1_500_000, bytes: sum('bytes'), gzipBytes: sum('gzip'), files }, null, 2)}\n`);

const server = await serve();
const browser = await chromium.launch();
const land = ground([...monastery(), ...precinct()], 1, START);
let seed = 11;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const places: [number, number, number][] = [];
while (places.length < 50) {
  const x = -70 + random() * 100, z = -95 + random() * 180;
  if (land.free(x, z, 0) !== null) places.push([x, z, random() * Math.PI * 2]);
}
const page = await browser.newPage({ viewport: { width: 390, height: 780 } });
const views: { x: number; z: number; triangles: number; calls: number }[] = [];
for (const [x, z, yaw] of places) {
  await page.goto(`${server.url}?rise=1&x=${x.toFixed(2)}&z=${z.toFixed(2)}&yaw=${yaw.toFixed(2)}`);
  await page.waitForFunction(() => document.body.dataset.cost, null, { timeout: 90000 });
  const [triangles, calls] = (await page.evaluate(() => document.body.dataset.cost!)).split(' ').map(Number) as [number, number];
  views.push({ x: Math.round(x), z: Math.round(z), triangles, calls });
}
const worst = { triangles: Math.max(...views.map((v) => v.triangles)), calls: Math.max(...views.map((v) => v.calls)) };
writeFileSync('results/views.json', `${JSON.stringify({ note: 'first frame at each place, shadows included; real frame rates cannot be measured on the build machine', budget: { triangles: 150000, calls: 40 }, worst, views }, null, 2)}\n`);

// The first picture on a slow link: 1.6 Mbit/s, 150 ms away, gzip as any static host would send.
const slow = await browser.newContext({ viewport: { width: 390, height: 780 } });
const first = await slow.newPage();
const bytesBeforePicture = files.filter((f) => !/png|svg|webmanifest|sw\.js|latin-700/.test(f.file)).reduce((n, f) => n + f.gzip, 0);
const cdp = await slow.newCDPSession(first);
await cdp.send('Network.enable');
await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 90_000 });
const started = Date.now();
await first.goto(server.url as string);
await first.waitForFunction(() => document.body.dataset.drawn !== undefined, null, { timeout: 120000 });
writeFileSync('results/load.json', `${JSON.stringify({ link: '1.6 Mbit/s, 150 ms', note: 'build machine draws in software, so this is mostly download time; no real phone was measured', msToFirstPicture: Date.now() - started, gzipBytesNeeded: bytesBeforePicture }, null, 2)}\n`);
console.log({ worst, bytes: sum('bytes') });
await browser.close();
await server.close();
