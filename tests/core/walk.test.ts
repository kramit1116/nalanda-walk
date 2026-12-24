import { precinct, TEMPLE, viewpoints } from '../../src/core/precinct.ts';
import { describe, expect, it } from 'vitest';
import { H, monastery, OUT, START } from '../../src/core/monastery.ts';
import { BOUND, ground, STEP, type Walker } from '../../src/core/walk.ts';

const parts = [...monastery(), ...precinct()];
const eye = { x: START.x, z: START.z };
const start: Walker = { x: START.x, y: 0, z: START.z };

/** A repeatable bot: walks a while one way, turns, walks again. */
function wander(rise: number, seconds: number, seed: number) {
  const g = ground(parts, rise, eye);
  let at = g.settle(start);
  let a = seed, heading = 0, stuck = 0, worstDrop = 0, far = 0;
  const random = () => (a = (a * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < seconds * 10; i++) {
    if (i % 25 === 0) heading = random() * Math.PI * 2;
    const next = g.move(at, Math.cos(heading) * 0.16, Math.sin(heading) * 0.16);
    worstDrop = Math.max(worstDrop, at.y - next.y);
    stuck = next === at ? stuck + 1 : 0;
    if (stuck > 3) { heading = random() * Math.PI * 2; }
    expect(stuck).toBeLessThan(80);
    at = next;
    far = Math.max(far, Math.hypot(at.x, at.z));
  }
  return { worstDrop, far, at };
}

describe('walking', () => {
  it.each([0, 0.5, 1])('a bot walking for twenty minutes never falls, gets shut in or leaves (rise %f)', (rise) => {
    const r = wander(rise, 3600 / 3, 7 + rise * 10);
    expect(r.worstDrop).toBeLessThanOrEqual(STEP + 1e-9);
    expect(r.far).toBeLessThanOrEqual(BOUND);
  });

  it('cannot pass the outer wall except by the gate', () => {
    const g = ground(parts, 1, eye);
    let at = g.settle({ x: 0, y: 0, z: 0 });
    for (let i = 0; i < 600; i++) at = g.move(at, 0.1, 0);
    expect(at.x).toBeLessThan(OUT);
    at = g.settle({ x: 0, y: 0, z: 0 });
    for (let i = 0; i < 600; i++) at = g.move(at, -0.1, 0);
    expect(at.x).toBeLessThan(-OUT - 3);
    // And out on the wide way they can go on to the temples.
    expect(Math.hypot(at.x, at.z)).toBeLessThanOrEqual(BOUND);
  });

  it('climbs the stair to the upper floor', () => {
    const g = ground(parts, 1, eye);
    const stairs = parts.filter((p) => p.kind === 'stair');
    const west = Math.min(...stairs.map((p) => p.x0)), east = Math.max(...stairs.map((p) => p.x1));
    const wide = (east - west) / 2, door = Math.min(...stairs.map((p) => p.z0)), back = Math.max(...stairs.map((p) => p.z1));
    let at: Walker = g.settle({ x: east - wide / 2, y: 0, z: door - 0.4 });
    const go = (x: number, z: number) => { for (let i = 0; i < 90; i++) { const dx = x - at.x, dz = z - at.z, d = Math.hypot(dx, dz); if (d < 0.1) break; at = g.move(at, (dx / d) * 0.1, (dz / d) * 0.1); } };
    go(east - wide / 2, back - 0.4);
    expect(at.y).toBeCloseTo(H / 2, 1);
    go(west + wide / 2, back - 0.4);
    go(west + wide / 2, door - 0.6);
    expect(at.y).toBeCloseTo(H, 1);
  });

  it('steps aside when a wall grows where they stand', () => {
    const g = ground(parts, 1, eye);
    const post = parts.find((p) => p.kind === 'post')!;
    const at = g.settle({ x: (post.x0 + post.x1) / 2, y: 0.45, z: (post.z0 + post.z1) / 2 });
    expect(g.free(at.x, at.z, at.y)).not.toBeNull();
  });
});

describe('set down by the temple slider', () => {
  it('stands several metres off the new building, on any age', () => {
    for (let age = 1; age <= 7; age++) {
      const land = ground(parts, 1, { x: 0, z: 0 }, age);
      const half = 3.2 + age * 2;
      for (const from of [{ x: TEMPLE.x + half, z: TEMPLE.z }, { x: TEMPLE.x, z: TEMPLE.z - half }, { x: TEMPLE.x - half, z: TEMPLE.z }]) {
        const clear = viewpoints(age, from).find((p) => land.free(p.x, p.z, 0) !== null)!;
        expect(clear, `age ${age}`).toBeDefined();
        const off = Math.max(Math.abs(clear.x - TEMPLE.x), Math.abs(clear.z - TEMPLE.z)) - half;
        expect(off, `age ${age}`).toBeGreaterThanOrEqual(6);
      }
    }
  });
});
