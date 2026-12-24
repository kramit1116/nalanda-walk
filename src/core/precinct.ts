// Outside the gate: the wide way, the great temple with its seven buildings, the neighbours as simple
// masses, and the field where people ask about the library. Only the monastery is built in detail.
import { OUT } from './monastery.ts';
import type { Material, Part } from './parts.ts';
import { type Kind, V } from './site.ts';

export const STREET = { x0: -OUT - V.streetWidth, x1: -OUT, z0: -76, z1: 56 };
export const TEMPLE = { x: -45, z: 76 };
/** The library's place is unknown. This is only a quiet spot, on grass past the end of the paving. */
export const FIELD = { x: -41, z: -90 };

/** A far monastery: four ranges round a court, with a way in from the street. */
function ranges(cx: number, cz: number, half: number, kind: Kind): Part[] {
  const t = 6.2;
  const box = (x0: number, x1: number, z0: number, z1: number): Part => ({ kind, material: 'brick', x0: cx + x0, x1: cx + x1, y0: 0, y1: 10.9, z0: cz + z0, z1: cz + z1, ruin: 0.9 });
  const walls = [
    box(-half, half, -half, -half + t),
    box(-half, half, half - t, half),
    box(half - t, half, -half + t, half - t),
    box(-half, -half + t, -half + t, -2),
    box(-half, -half + t, 2, half - t),
  ];
  // A ledge at each floor and an eave of tiles, so that a long wall has a measure to it.
  const ledges = walls.flatMap((w) => ([[3.5, 3.75, 0.25, 'plaster'], [7.15, 7.4, 0.25, 'plaster'], [10.6, 10.9, 0.7, 'tile'], [0, 0.5, 0.3, 'brick']] as const)
    .map(([y0, y1, out, material]): Part => ({ ...w, material, y0, y1, x0: w.x0 - out, x1: w.x1 + out, z0: w.z0 - out, z1: w.z1 + out, ruin: 0 })));
  return [...walls, ...ledges];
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

  temple(parts);
  votives(parts);
  return parts;
}

const snap = (h: number) => Math.round(h / 0.075) * 0.075;

/** A box round a middle, `rx` and `rz` to each side. */
function block(parts: Part[], kind: Kind, material: Material, x: number, z: number, rx: number, rz: number, y0: number, y1: number, ruin = 0, phase?: number) {
  parts.push({ kind, material, x0: x - rx, x1: x + rx, z0: z - rz, z1: z + rz, y0, y1, ruin: snap(ruin), ...(phase ? { phase } : {}) });
}

/** A round top made as brick is laid: course on course, each drawn in a little. Then a mast with its parasols. */
function dome(parts: Part[], kind: Kind, x: number, z: number, y: number, r: number, ruin: number, phase?: number) {
  block(parts, kind, 'brick', x, z, r * 1.12, r * 1.12, y, y + r * 0.34, ruin, phase);
  y += r * 0.34;
  for (const [w, h] of [[1, 0.22], [0.96, 0.2], [0.88, 0.18], [0.76, 0.16], [0.58, 0.14], [0.36, 0.1]] as const) {
    block(parts, kind, 'plaster', x, z, r * w, r * w, y, y + r * h, ruin, phase);
    y += r * h;
  }
  block(parts, kind, 'brick', x, z, r * 0.24, r * 0.24, y, y + r * 0.26, ruin, phase);
  y += r * 0.26;
  block(parts, kind, 'wood', x, z, r * 0.04, r * 0.04, y, y + r * 0.8, ruin, phase);
  for (const [at, w] of [[0.2, 0.3], [0.42, 0.23], [0.62, 0.16]] as const) block(parts, kind, 'stone', x, z, r * w, r * w, y + r * at, y + r * (at + 0.06), ruin, phase);
}

/** Runs along one face of a square building: `u` across it, `out` proud of the wall. */
type Face = (u0: number, u1: number, y0: number, y1: number, proud: number, material: Material) => void;
function faces(parts: Part[], kind: Kind, x: number, z: number, r: number, phase: number, ruin: number): { side: number; put: Face }[] {
  return [0, 1, 2, 3].map((side) => ({
    side,
    put: (u0, u1, y0, y1, proud, material) => {
      const along = side % 2 === 0, sign = side === 0 || side === 3 ? -1 : 1;
      const a = sign > 0 ? r : -r - proud, b = sign > 0 ? r + proud : -r;
      parts.push({
        kind, material, y0, y1, phase, ruin: y1 <= ruin ? snap(y1) : 0,
        x0: x + (along ? u0 : a), x1: x + (along ? u1 : b), z0: z + (along ? a : u0), z1: z + (along ? b : u1),
      });
    },
  }));
}

/** An empty niche: a shaded back, two half pillars, and a stepped hood over them. */
function niche(put: Face, u: number, y: number, w: number) {
  put(u - w / 2, u + w / 2, y, y + w * 1.5, 0.06, 'wood');
  for (const at of [u - w / 2 - 0.2, u + w / 2]) put(at, at + 0.2, y, y + w * 1.5, 0.3, 'plaster');
  put(u - w / 2 - 0.3, u + w / 2 + 0.3, y - 0.22, y, 0.38, 'plaster');
  put(u - w / 2 - 0.3, u + w / 2 + 0.3, y + w * 1.5, y + w * 1.5 + 0.22, 0.42, 'plaster');
  put(u - w * 0.4, u + w * 0.4, y + w * 1.5 + 0.22, y + w * 1.5 + 0.45, 0.3, 'plaster');
  put(u - w * 0.18, u + w * 0.18, y + w * 1.5 + 0.45, y + w * 1.5 + 0.7, 0.24, 'plaster');
}

/** A building's whole height, and how much of it is the walls under the stupa. */
const height = (k: number) => (V.templeHeight * (k + 1)) / (V.templePhases + 1);
const WALLS = 0.75;
/** The radius that makes a stupa this tall: `dome` rises 2.4 times its radius. */
const domeFor = (h: number) => h / 2.4;

/** The great temple. Each building is larger and later than the one inside it, and each ends in a stupa. */
function temple(parts: Part[]) {
  const phases = V.templePhases;
  for (let k = 1; k <= phases; k++) {
    const half = 3.2 + k * 2;
    const top = height(k) * WALLS;
    const last = k === phases;
    const body: Material = k % 2 ? 'brick' : 'plaster', trim: Material = k % 2 ? 'plaster' : 'brick';
    // Three setbacks to each building, so it reads as built and not as a block.
    for (const [from, to, w] of [[0, 0.45, 1], [0.45, 0.75, 0.72], [0.75, 1, 0.45]] as const) {
      const r = half * w;
      const y0 = top * from, y1 = top * to;
      // What still stands: the lower body of the last building.
      const ruin = last && from === 0 ? y1 : last && to <= 0.75 ? y0 + (y1 - y0) * 0.6 : 0;
      block(parts, 'temple', body, TEMPLE.x, TEMPLE.z, r, r, y0, y1, ruin, k);
      // Mouldings: a plinth, and ledges that throw a line of shadow.
      block(parts, 'temple', trim, TEMPLE.x, TEMPLE.z, r + 0.35, r + 0.35, y1 - 0.45, y1 - 0.15, 0, k);
      if (from === 0) {
        block(parts, 'temple', 'brick', TEMPLE.x, TEMPLE.z, r + 0.5, r + 0.5, 0, 0.6, last ? 0.6 : 0, k);
        for (const at of [0.26, 0.74]) block(parts, 'temple', trim, TEMPLE.x, TEMPLE.z, r + 0.22, r + 0.22, y1 * at, y1 * at + 0.22, last ? y1 * at + 0.22 : 0, k);
      }
      if (!last || from === 0.75) continue;
      // Rows of empty niches on the lower two stages.
      const y = from === 0 ? y1 * 0.26 + 1.1 : y0 + 2.4, wide = 1.3;
      for (const { side, put } of faces(parts, 'temple', TEMPLE.x, TEMPLE.z, r, k, 0)) {
        for (let u = -r + 5; u <= r - 5 + 0.01; u += (2 * r - 10) / Math.max(1, Math.round((2 * r - 10) / 3.6))) {
          // The stair hides the middle of the north face.
          if (side === 0 && from === 0 && Math.abs(u) < 4.2) continue;
          niche(put, u, y, wide);
        }
      }
    }
    // The stupa on top. The first building was little more than this.
    dome(parts, 'temple', TEMPLE.x, TEMPLE.z, top, domeFor(height(k) - top), 0, k);
  }
  // The stair up its face, seen and not climbed, with a low wall on each hand.
  for (let i = 0; i < 24; i++) {
    const half = 3.2 + phases * 2;
    const z = TEMPLE.z - half - 0.55 * (23.5 - i), h = 0.55 * (i + 1);
    block(parts, 'temple', 'brick', TEMPLE.x, z, 3, 0.275, 0, h, i < 16 ? h : 0, phases);
    for (const side of [-1, 1]) block(parts, 'temple', 'plaster', TEMPLE.x + side * 3.35, z, 0.35, 0.275, 0, h + 0.7, i < 16 ? h : 0, phases);
  }
  // Towers at the corners, on a later building and on the last.
  for (const k of [5, phases]) {
    const half = 3.2 + k * 2, r = half * 0.16, high = height(k) * WALLS * 0.66;
    for (const [i, [sx, sz]] of ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).entries()) {
      const x = TEMPLE.x + sx * (half - r * 0.35), z = TEMPLE.z + sz * (half - r * 0.35);
      // Three of the four were found standing high enough to know.
      const ruin = k === phases ? (i === 3 ? 1.8 : 5.4 + i * 0.9) : 0;
      block(parts, 'templeTower', 'brick', x, z, r, r, 0, high, ruin, k);
      for (const at of [0.04, 0.34, 0.66, 0.96]) block(parts, 'templeTower', 'plaster', x, z, r + 0.28, r + 0.28, high * at, high * at + 0.3, high * at + 0.3 <= ruin ? high * at + 0.3 : 0, k);
      if (k === phases) {
        for (const { side, put } of faces(parts, 'templeTower', x, z, r, k, ruin)) {
          // Only the two faces that look away from the temple.
          if (side !== (sz < 0 ? 0 : 2) && side !== (sx < 0 ? 3 : 1)) continue;
          for (const at of [0.14, 0.45, 0.75]) niche(put, 0, high * at, r * 0.62);
        }
      }
      dome(parts, 'templeTower', x, z, high, r * 1.02, 0, k);
    }
  }
}

/** Small stupas crowd the temple's court. Where each stands is our choice; the way in and the stone are left clear. */
export const VOTIVES: [number, number, number][] = [
  [-52, 50, 1.5], [-55.5, 46, 1], [-58, 53, 1.9], [-62, 48, 1.2], [-52, 42.5, 0.9], [-39, 51, 1.3], [-31, 52, 1.7], [-29, 46, 1], [-33.5, 57, 1.1],
  [-66, 60, 1.7], [-67, 68, 1.1], [-66.5, 75, 2.1], [-68, 84, 1.3], [-65, 91, 1.6], [-58, 97, 1], [-48, 98, 1.5], [-37, 97, 1.2],
];

function votives(parts: Part[]) {
  for (const [x, z, s] of VOTIVES) {
    block(parts, 'votive', 'brick', x, z, s, s, 0, s * 0.45, s * 0.45);
    block(parts, 'votive', 'plaster', x, z, s * 1.08, s * 1.08, s * 0.45, s * 0.57, s * 0.57);
    block(parts, 'votive', 'brick', x, z, s * 0.72, s * 0.72, s * 0.57, s * 1.35, s * 0.85);
    block(parts, 'votive', 'plaster', x, z, s * 0.8, s * 0.8, s * 1.0, s * 1.1);
    dome(parts, 'votive', x, z, s * 1.35, s * 0.66, 0);
  }
}

/**
 * Places from which the temple's building of this age can be taken in, a little way off: to its north, west and
 * south. (To the east the neighbouring monastery stands too close.) Nearest to `from` first.
 */
export function viewpoints(age: number, from: { x: number; z: number }): { x: number; z: number }[] {
  const half = 3.2 + age * 2;
  return [13, 9, 6].flatMap((back) => [{ x: TEMPLE.x + 4, z: TEMPLE.z - half - back }, { x: TEMPLE.x - half - back, z: TEMPLE.z }, { x: TEMPLE.x, z: TEMPLE.z + half + back }]
    .sort((a, b) => Math.hypot(a.x - from.x, a.z - from.z) - Math.hypot(b.x - from.x, b.z - from.z)));
}

/** A low grey stone with a small warm light on it, so it can be found. Low enough to step over. */
export const stoneParts = (stones: { x: number; z: number }[]): Part[] =>
  stones.flatMap((s) => [
    { kind: 'listeningStone', material: 'stone', x0: s.x - 0.3, x1: s.x + 0.3, y0: 0, y1: 0.375, z0: s.z - 0.22, z1: s.z + 0.22, ruin: 0.375 },
    { kind: 'listeningStone', material: 'lamp', x0: s.x - 0.07, x1: s.x + 0.07, y0: 0.375, y1: 0.45, z0: s.z - 0.07, z1: s.z + 0.07, ruin: 0.45 },
  ]);
