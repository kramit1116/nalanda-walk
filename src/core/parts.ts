import type { Kind } from './site.ts';

export type Material = 'brick' | 'plaster' | 'wood' | 'tile' | 'stone' | 'lamp' | 'earth';

/** One box of the world. x is east, z is south, y is up, in metres. */
export interface Part {
  kind: Kind;
  material: Material;
  x0: number; x1: number; y0: number; y1: number; z0: number; z1: number;
  /** How high it still stands today, measured from the ground. 0 means nothing is left. */
  ruin: number;
  /** Set on a short length of a longer wall: the axis the wall runs along, so no seam is drawn across it. */
  run?: 'x' | 'z';
  /** For the great temple: which of its seven buildings this belongs to, the oldest first. */
  phase?: number;
}

/** A small repeatable noise, so the ruin is the same ruin every visit. */
export function noise(x: number, z: number): number {
  const hash = (i: number, j: number) => {
    const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const i = Math.floor(x), j = Math.floor(z);
  const fx = x - i, fz = z - j;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}
