// How high each part stands at a given moment between the ruin (0) and the whole (1).
// The shader in view/material.ts does the same sum; tests hold this one to account.
import type { Part } from './parts.ts';

export const FULL = 14;
/** The great temple stands higher than everything else, and needs its own sum. */
export const TALL = 34;
export const COURSE = 0.075;
/** The rising starts beside the person holding the button and reaches this far last. */
export const REACH = 50;

export const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

export function riseAt(rise: number, distance: number): number {
  const r = clamp(rise * 2 - Math.min(distance / REACH, 1));
  return r * r * (3 - 2 * r);
}

/** The height up to which this part exists now, in whole courses of brick. */
export function cutAt(part: Part, rise: number, eye: { x: number; z: number }): number {
  const cx = (part.x0 + part.x1) / 2, cz = (part.z0 + part.z1) / 2;
  const r = riseAt(rise, Math.hypot(cx - eye.x, cz - eye.z));
  return Math.floor((part.ruin + ((part.phase ? TALL : FULL) - part.ruin) * r) / COURSE + 0.001) * COURSE;
}

/** The part's top now, or null if none of it stands (yet). `age` counts the temple's buildings, 1 to 7. */
export function topAt(part: Part, rise: number, eye: { x: number; z: number }, age = 7): number | null {
  if (part.phase && part.phase > age) return null;
  const cut = cutAt(part, rise, eye);
  return part.y0 >= cut - 0.001 ? null : Math.min(part.y1, cut);
}
