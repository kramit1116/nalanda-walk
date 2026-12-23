// What is the person looking at or touching? A line from the eye, against what stands at this moment.
import type { Part } from './parts.ts';
import { topAt } from './rise.ts';

export interface Ray { x: number; y: number; z: number; dx: number; dy: number; dz: number }

/** The nearest part the line meets, or null for sky and far fields. */
export const pick = (parts: Part[], ray: Ray, rise: number, eye: { x: number; z: number }, age = 7): Part | null => hit(parts, ray, rise, eye, age)?.part ?? null;

export function hit(parts: Part[], ray: Ray, rise: number, eye: { x: number; z: number }, age = 7): { part: Part; far: number } | null {
  let best: Part | null = null;
  let nearest = Infinity;
  for (const p of parts) {
    const top = topAt(p, rise, eye, age);
    if (top === null) continue;
    let from = 0, to = nearest;
    for (const [o, d, lo, hi] of [[ray.x, ray.dx, p.x0, p.x1], [ray.y, ray.dy, p.y0, top], [ray.z, ray.dz, p.z0, p.z1]] as const) {
      if (Math.abs(d) < 1e-9) {
        if (o < lo || o > hi) { to = -1; break; }
        continue;
      }
      const a = (lo - o) / d, b = (hi - o) / d;
      from = Math.max(from, Math.min(a, b));
      to = Math.min(to, Math.max(a, b));
    }
    if (from <= to && from < nearest) {
      nearest = from;
      best = p;
    }
  }
  return best && { part: best, far: nearest };
}
