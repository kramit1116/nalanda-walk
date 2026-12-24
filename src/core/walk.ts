// Walking: nobody can pass through a wall, fall off a floor or be shut in.
import type { Part } from './parts.ts';
import { topAt } from './rise.ts';

export interface Walker { x: number; y: number; z: number }
export const RADIUS = 0.28;
/** The highest thing one steps onto, and the furthest one steps down. */
export const STEP = 0.5;
const HEAD = 1.7;
/** Nobody is led further than this from the middle of the court. */
export const BOUND = 112;
const CELL = 4;

interface Standing { p: Part; top: number }

/** What stands at this moment, sorted into squares of ground so that a step looks at few things. */
export function ground(parts: Part[], rise: number, eye: { x: number; z: number }, age = 7) {
  const grid = new Map<number, Standing[]>();
  const key = (i: number, j: number) => i * 1000 + j;
  for (const p of parts) {
    const top = topAt(p, rise, eye, age);
    if (top === null) continue;
    for (let i = Math.floor((p.x0 - RADIUS) / CELL); i <= Math.floor((p.x1 + RADIUS) / CELL); i++) {
      for (let j = Math.floor((p.z0 - RADIUS) / CELL); j <= Math.floor((p.z1 + RADIUS) / CELL); j++) {
        const k = key(i, j);
        let list = grid.get(k);
        if (!list) grid.set(k, (list = []));
        list.push({ p, top });
      }
    }
  }
  const near = (x: number, z: number) => grid.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) ?? [];
  const touches = (p: Part, x: number, z: number, r: number) => {
    const dx = x - Math.max(p.x0, Math.min(x, p.x1)), dz = z - Math.max(p.z0, Math.min(z, p.z1));
    return dx * dx + dz * dz <= r * r;
  };

  /** The height of the footing at a point, for someone whose feet are now at `feet`. */
  function floor(x: number, z: number, feet: number): number {
    let best = 0;
    let found = false;
    for (const { p, top } of near(x, z)) {
      if (top <= feet + STEP && touches(p, x, z, 0.01) && (!found || top > best)) { best = top; found = true; }
    }
    // Beyond the monastery the fields go on, level.
    return found ? best : 0;
  }

  /** True if a person can stand here, coming from footing `feet`. */
  function free(x: number, z: number, feet: number): number | null {
    if (Math.hypot(x, z) > BOUND) return null;
    const y = floor(x, z, feet);
    if (y < feet - STEP) return null;
    for (const { p, top } of near(x, z)) {
      if (p.y0 < y + HEAD && top > y + STEP && touches(p, x, z, RADIUS)) return null;
    }
    return y;
  }

  /** One small step; slides along a wall instead of stopping dead. */
  function move(at: Walker, dx: number, dz: number): Walker {
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.1));
    let now = at;
    for (let i = 0; i < steps; i++) {
      for (const [sx, sz] of [[dx / steps, dz / steps], [dx / steps, 0], [0, dz / steps]] as const) {
        if (!sx && !sz) continue;
        const y = free(now.x + sx, now.z + sz, now.y);
        if (y !== null) { now = { x: now.x + sx, y, z: now.z + sz }; break; }
      }
    }
    return now;
  }

  /** Is there a real floor or stair to stand on, this high up? A wall top is not one: there is no way off it. */
  const boards = (x: number, z: number, y: number) =>
    near(x, z).some(({ p, top }) => (p.kind === 'floor' || p.kind === 'stair') && Math.abs(top - y) <= STEP && touches(p, x, z, RADIUS));

  /**
   * If a wall has grown where they stand, the nearest place beside it. If what they stood on upstairs
   * has sunk away, down to the ground under them.
   */
  function settle(from: Walker): Walker {
    const under = floor(from.x, from.z, from.y);
    const fallen = from.y > STEP && (under < from.y - STEP || !boards(from.x, from.z, under));
    const at = fallen ? { x: from.x, y: 0, z: from.z } : from;
    const here = free(at.x, at.z, at.y);
    if (here !== null) return { x: at.x, y: here, z: at.z };
    // Far enough to come out from under the largest of the temple's buildings.
    for (let r = 0.2; r < 40; r += 0.2) {
      for (let a = 0; a < 16; a++) {
        const x = at.x + r * Math.cos((a * Math.PI) / 8), z = at.z + r * Math.sin((a * Math.PI) / 8);
        const y = free(x, z, at.y);
        if (y !== null) return { x, y, z };
      }
    }
    return at;
  }

  return { floor, free, move, settle };
}
