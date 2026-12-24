// Outside the gate: the wide way, the great temple with its seven buildings, the neighbours as simple
// masses, and the field where people ask about the library. Only the monastery is built in detail.
import { OUT } from './monastery.ts';
import type { Part } from './parts.ts';
import { type Kind, V } from './site.ts';

export const STREET = { x0: -OUT - V.streetWidth, x1: -OUT, z0: -76, z1: 56 };
export const TEMPLE = { x: -45, z: 76 };
/** The library's place is unknown. This is only a quiet spot, on grass past the end of the paving. */
export const FIELD = { x: -41, z: -90 };

/** A far monastery: four ranges round a court, with a way in from the street. */
function ranges(cx: number, cz: number, half: number, kind: Kind): Part[] {
  const t = 6.2;
  const box = (x0: number, x1: number, z0: number, z1: number): Part => ({ kind, material: 'brick', x0: cx + x0, x1: cx + x1, y0: 0, y1: 10.9, z0: cz + z0, z1: cz + z1, ruin: 0.9 });
  return [
    box(-half, half, -half, -half + t),
    box(-half, half, half - t, half),
    box(half - t, half, -half + t, half - t),
    box(-half, -half + t, -half + t, -2),
    box(-half, -half + t, 2, half - t),
  ];
}

export function precinct(): Part[] {
  const parts: Part[] = [];
  parts.push({ kind: 'street', material: 'earth', ...STREET, y0: -0.3, y1: 0, ruin: 0.075 });

  // Monasteries in a line with ours, and temples facing them across the way.
  parts.push(...ranges(0, -62, OUT, 'farMonastery'), ...ranges(0, 62, OUT, 'farMonastery'));
  for (const z of [-58, 2]) {
    let half = 15;
    for (let i = 0, y = 0; i < 4; i++) {
      const h = i === 0 ? 2.4 : 2.1;
      parts.push({ kind: 'farTemple', material: 'brick', x0: STREET.x0 - 34 + (15 - half), x1: STREET.x0 - 4 - (15 - half), y0: y, y1: y + h, z0: z - half, z1: z + half, ruin: i < 2 ? y + h : 0 });
      y += h;
      half -= 3;
    }
  }

  // The great temple. Each building is larger and later than the one inside it.
  const phases = V.templePhases;
  for (let k = 1; k <= phases; k++) {
    const half = 3.2 + k * 2;
    const top = (V.templeHeight * (k + 1)) / (phases + 1);
    // Three setbacks to each building, so it reads as built and not as a block.
    for (const [from, to, w] of [[0, 0.45, 1], [0.45, 0.75, 0.72], [0.75, 1, 0.45]] as const) {
      const r = half * w;
      const y0 = top * from, y1 = top * to;
      // What still stands: the lower body of the last building.
      const ruin = k === phases && from === 0 ? y1 : k === phases && to <= 0.75 ? y0 + (y1 - y0) * 0.6 : 0;
      parts.push({ kind: 'temple', material: k % 2 ? 'brick' : 'plaster', x0: TEMPLE.x - r, x1: TEMPLE.x + r, y0, y1, z0: TEMPLE.z - r, z1: TEMPLE.z + r, ruin: Math.round(ruin / 0.075) * 0.075, phase: k });
    }
  }
  // The stair up its face, seen and not climbed.
  for (let i = 0; i < 24; i++) {
    const half = 3.2 + phases * 2;
    parts.push({ kind: 'temple', material: 'brick', x0: TEMPLE.x - 3, x1: TEMPLE.x + 3, y0: 0, y1: 0.55 * (i + 1), z0: TEMPLE.z - half - 0.55 * (24 - i), z1: TEMPLE.z - half - 0.55 * (23 - i), ruin: i < 16 ? Math.round((0.55 * (i + 1)) / 0.075) * 0.075 : 0, phase: phases });
  }

  return parts;
}

/** A low grey stone with a small warm light on it, so it can be found. Low enough to step over. */
export const stoneParts = (stones: { x: number; z: number }[]): Part[] =>
  stones.flatMap((s) => [
    { kind: 'listeningStone', material: 'stone', x0: s.x - 0.3, x1: s.x + 0.3, y0: 0, y1: 0.375, z0: s.z - 0.22, z1: s.z + 0.22, ruin: 0.375 },
    { kind: 'listeningStone', material: 'lamp', x0: s.x - 0.07, x1: s.x + 0.07, y0: 0.375, y1: 0.45, z0: s.z - 0.07, z1: s.z + 0.07, ruin: 0.45 },
  ]);
