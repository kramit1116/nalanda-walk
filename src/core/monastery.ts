// One monastery, after the plan described for Monastery 1: a square court, a pillared verandah,
// cells on four sides, the gate in the west, a shrine in the east, a stair in the south-west.
import { type Material, noise, type Part } from './parts.ts';
import { type Kind, V } from './site.ts';

const BAYS = V.baysPerSide;
export const OUT = V.side / 2;
const IN2 = OUT - V.outerWall;
const IN1 = IN2 - V.cellDepth;
export const VER = IN1 - V.cellWall;
export const COURT = VER - V.verandah;
export const PITCH = (2 * VER) / BAYS;
export const H = V.storey;
const SLAB = 0.3;
const MIDDLE = (BAYS - 1) / 2;

export type Side = 'north' | 'east' | 'south' | 'west';
const SIDES: Side[] = ['north', 'east', 'south', 'west'];

/** Where a visit begins: under the lost verandah, on the north side, looking down its length. */
export const START = { x: -10.35, z: -(VER - 0.55), yaw: -2.02, pitch: 0 };

/** How high the old walls still stand near a point. Nobody measured this: it is our guess. */
export function ruinHeight(x: number, z: number): number {
  const near = Math.min(1, Math.hypot(x - START.x, z - START.z) / 16);
  const h = 0.45 + (0.55 + 1.6 * near) * noise(x * 0.28 + 7, z * 0.28 + 3) + 0.4 * noise(x * 1.7, z * 1.7);
  return Math.round(h / 0.075) * 0.075;
}

export const LAMPS: [number, number][] = [[-15.6, -15.6], [15.6, -15.6], [-15.6, 15.6], [15.6, 15.6]];
/** The shelf lamp in the cell the led walk visits. */
export const CELL_LAMP = { x: -VER + 2.5 * PITCH - 1.15, y: 1.45, z: -(IN2 - 0.5) };

export function monastery(): Part[] {
  const parts: Part[] = [];

  /** A box given along a side: u runs along it, v runs outward from the middle of the court. */
  function place(side: Side, kind: Kind, material: Material, u0: number, u1: number, y0: number, y1: number, v0: number, v1: number, ruin: number) {
    const x = side === 'north' || side === 'south';
    const sign = side === 'north' || side === 'west' ? -1 : 1;
    const [a, b] = sign > 0 ? [v0, v1] : [-v1, -v0];
    parts.push(x ? { kind, material, x0: u0, x1: u1, y0, y1, z0: a, z1: b, ruin } : { kind, material, x0: a, x1: b, y0, y1, z0: u0, z1: u1, ruin });
  }

  /** A wall in short lengths, so it rises as a wave and its broken top is uneven. */
  function wall(side: Side, kind: Kind, material: Material, u0: number, u1: number, floor: number, v0: number, v1: number, y0 = floor * H, y1 = floor * H + H - SLAB) {
    const alongU = u1 - u0 >= v1 - v0;
    const length = alongU ? u1 - u0 : v1 - v0;
    const n = Math.max(1, Math.ceil(length / (floor === 0 ? 0.7 : 2.4)));
    for (let i = 0; i < n; i++) {
      const [a, b] = alongU ? [u0 + (length * i) / n, u0 + (length * (i + 1)) / n] : [u0, u1];
      const [c, d] = alongU ? [v0, v1] : [v0 + (length * i) / n, v0 + (length * (i + 1)) / n];
      const mid = (a + b) / 2, out = (c + d) / 2;
      const x = side === 'north' || side === 'south' ? mid : side === 'east' ? out : -out;
      const z = side === 'east' || side === 'west' ? mid : side === 'south' ? out : -out;
      const ruin = floor === 0 && y0 < 0.5 ? ruinHeight(x, z) : 0;
      place(side, kind, material, a, b, y0, y1, c, d, ruin);
      if (n > 1) parts[parts.length - 1]!.run = (side === 'north' || side === 'south') === alongU ? 'x' : 'z';
    }
  }

  for (let floor = 0; floor < V.storeys; floor++) {
    const y = floor * H, top = y + H - SLAB;
    const upper = floor > 0;
    for (const side of SIDES) {
      const ends = side === 'north' || side === 'south';
      const outerKind: Kind = upper ? 'outerWallUpper' : 'outerWall';
      const cellKind: Kind = upper ? 'cellWallUpper' : 'cellWall';

      // The thick outer wall. North and south take the corners.
      const reach = ends ? OUT : IN2;
      if (side === 'west' && !upper) {
        wall(side, outerKind, 'brick', -reach, -1.5, floor, IN2, OUT);
        wall(side, outerKind, 'brick', 1.5, reach, floor, IN2, OUT);
        place(side, 'gate', 'wood', -1.5, 1.5, 2.6, top, IN2, OUT, 0);
      } else wall(side, outerKind, 'brick', -reach, reach, floor, IN2, OUT);

      // Walls between the cells.
      for (let i = 0; i <= BAYS; i++) {
        const u = -VER + i * PITCH;
        const u0 = u - 0.45, u1 = u + 0.45;
        // The south end of the west range opens into the corner where the stair is.
        if (side === 'west' && i === BAYS) place(side, 'cellDoor', 'wood', u0, u1, y + 2.1, top, IN1, IN2, 0);
        else wall(side, cellKind, 'brick', u0, u1, floor, IN1, IN2);
      }

      // Front walls and doors.
      for (let i = 0; i < BAYS; i++) {
        const c = -VER + (i + 0.5) * PITCH;
        const open = i === MIDDLE && !upper && (side === 'east' || side === 'west');
        const half = open ? 1.4 : 0.55;
        wall(side, cellKind, 'plaster', c - PITCH / 2, c - half, floor, VER, IN1);
        wall(side, cellKind, 'plaster', c + half, c + PITCH / 2, floor, VER, IN1);
        place(side, 'cellDoor', 'wood', c - half, c + half, y + (open ? 2.6 : 2.1), top, VER, IN1, 0);
        // A wooden frame, a little proud of the plaster.
        const lintel = y + (open ? 2.6 : 2.1);
        for (const [a, b] of [[c - half - 0.02, c - half + 0.11], [c + half - 0.11, c + half + 0.02]] as const) place(side, 'cellDoor', 'wood', a, b, y, lintel, VER - 0.05, VER + 0.2, 0);
        place(side, 'cellDoor', 'wood', c - half - 0.14, c + half + 0.14, lintel, lintel + 0.16, VER - 0.07, VER, 0);
        if (open) continue;
        // A brick bed along the back of the cell.
        place(side, 'bed', 'brick', c - 1.6, c - 0.5, y, y + 0.45, IN2 - 2.1, IN2, upper ? 0 : 0.45);
        // In a few cells, a shelf in the corner with a book and a lamp, and a mat on the floor.
        if (!upper && (i + SIDES.indexOf(side)) % 3 === 2) {
          place(side, 'shelf', 'wood', c - 1.75, c - 1.05, 1.05, 1.13, IN2 - 0.5, IN2, 0);
          place(side, 'book', 'plaster', c - 1.68, c - 1.32, 1.13, 1.2, IN2 - 0.36, IN2 - 0.08, 0);
          place(side, 'book', 'wood', c - 1.7, c - 1.3, 1.2, 1.23, IN2 - 0.37, IN2 - 0.07, 0);
          place(side, 'lamp', 'tile', c - 1.22, c - 1.08, 1.13, 1.18, IN2 - 0.32, IN2 - 0.18, 0);
          place(side, 'lamp', 'lamp', c - 1.18, c - 1.12, 1.18, 1.3, IN2 - 0.28, IN2 - 0.22, 0);
          place(side, 'mat', 'tile', c + 0.15, c + 1.45, 0, 0.03, IN2 - 2.0, IN2 - 0.3, 0);
        }
        // A lamp niche beside some doors.
        if ((i * 7 + floor * 3 + SIDES.indexOf(side) * 5) % 4 === 0) place(side, 'lamp', 'lamp', c + 0.85, c + 1.0, y + 1.2, y + 1.36, VER - 0.1, VER, 0);
      }

      // The floor above: over the verandah and the cells.
      const span = ends ? IN2 : VER - V.verandah - 0.3;
      // The south-west corner is left open for the stair.
      const from = side === 'south' ? -(VER + 0.45) : -span;
      for (let u = from; u < span - 0.01; u += 4.4) {
        place(side, 'floor', 'wood', u, Math.min(span, u + 4.4), top, y + H, COURT - 0.3, IN2, 0);
      }
      if (side === 'south') place(side, 'floor', 'wood', -IN2, from, top, y + H, COURT - 0.3, VER + 0.45, 0);

      // Beams under the floor, across the verandah.
      for (let u = -COURT + 1.1; u < COURT - 0.5; u += 1.1) {
        place(side, 'floor', 'wood', u - 0.08, u + 0.08, top - 0.16, top, COURT, VER, 0);
      }

      // Posts at the edge of the verandah.
      // An odd number of gaps, so that the middle of each side is a way through.
      const posts = Math.round((2 * COURT) / V.postSpacing) | 1;
      for (let i = 0; i <= posts; i++) {
        const u = -COURT + (i * 2 * COURT) / posts;
        // The corner post belongs to the north and south sides.
        if (!ends && (i === 0 || i === posts)) continue;
        if (!upper) {
          place(side, 'postBase', 'stone', u - 0.3, u + 0.3, 0.45, 0.675, COURT - 0.3, COURT + 0.3, 0.675);
          place(side, 'post', 'wood', u - 0.16, u + 0.16, 0.675, top, COURT - 0.16, COURT + 0.16, 0);
          place(side, 'post', 'wood', u - 0.34, u + 0.34, top - 0.22, top, COURT - 0.2, COURT + 0.2, 0);
          place(side, 'post', 'wood', u - 0.23, u + 0.23, top - 0.4, top - 0.22, COURT - 0.18, COURT + 0.18, 0);
        } else {
          place(side, 'postUpper', 'wood', u - 0.16, u + 0.16, y, top, COURT - 0.16, COURT + 0.16, 0);
          if (i < posts) {
            const next = u + (2 * COURT) / posts;
            place(side, 'rail', 'wood', u + 0.16, next - 0.16, y + 0.85, y + 0.97, COURT - 0.05, COURT + 0.07, 0);
            for (let k = 1; k < 4; k++) {
              const p = u + ((next - u) * k) / 4;
              place(side, 'rail', 'wood', p - 0.04, p + 0.04, y, y + 0.85, COURT - 0.03, COURT + 0.05, 0);
            }
          }
        }
      }

      // A low wall carries the stone post bases, with a way down into the court in the middle.
      if (!upper) {
        for (const [a, b] of [[-COURT - 0.25, -0.73], [0.73, COURT + 0.25]] as const) {
          if (ends) place(side, 'parapet', 'brick', a, b, 0, 0.45, COURT - 0.25, COURT + 0.25, 0.45);
          else place(side, 'parapet', 'brick', Math.max(a, -COURT + 0.25), Math.min(b, COURT - 0.25), 0, 0.45, COURT - 0.25, COURT + 0.25, 0.45);
        }
      }
    }
  }

  // The tiled roof, stepped, over all four ranges.
  const roofBase = V.storeys * H;
  for (const side of SIDES) {
    for (let k = 0; k < 9; k++) {
      const a = COURT - 0.9 + k * ((OUT - COURT + 1.3) / 9);
      const h = roofBase + (k < 5 ? k : 8 - k) * 0.42;
      const reach = side === 'north' || side === 'south' ? a + 0.95 : a;
      for (let u = -reach; u < reach - 0.01; u += 3) place(side, 'roof', 'tile', u, Math.min(reach, u + 3), h, h + 0.3, a, a + 0.95, 0);
    }
  }

  // The stair in the south-west corner: two flights and a landing.
  const sx = -(VER + 0.45), sz = VER + 0.45;
  const wide = (IN2 + sx) / 2;
  const rise = H / 20;
  const step = (x0: number, x1: number, z0: number, z1: number, y1: number) =>
    parts.push({ kind: 'stair', material: 'brick', x0, x1, y0: Math.max(0, y1 - 0.5), y1, z0, z1, ruin: y1 < 1.2 ? y1 : 0 });
  const landing = sz + 3;
  for (let i = 0; i < 10; i++) {
    step(sx - wide, sx, sz + 0.2 + 0.28 * i, sz + 0.48 + 0.28 * i, rise * (i + 1));
    step(-IN2, sx - wide, i === 9 ? sz : landing - 0.28 * (i + 1), landing - 0.28 * i, rise * (i + 11));
  }
  parts.push({ kind: 'stair', material: 'brick', x0: -IN2, x1: sx, y0: H / 2 - 0.3, y1: H / 2, z0: landing, z1: IN2, ruin: 0 });

  // The shrine: its chamber runs back into the wall. The base that was found is empty.
  parts.push({ kind: 'pedestal', material: 'stone', x0: IN2 - 1.3, x1: IN2 - 0.1, y0: 0, y1: 0.9, z0: -1.1, z1: 1.1, ruin: 0.9 });
  parts.push({ kind: 'shrine', material: 'plaster', x0: IN2 - 0.1, x1: IN2, y0: 0, y1: H - SLAB, z0: -1.4, z1: 1.4, ruin: 1.2 });
  parts.push({ kind: 'teacherSeat', material: 'brick', x0: COURT - 3.2, x1: COURT - 1.8, y0: 0, y1: 0.45, z0: -1.2, z1: 1.2, ruin: 0.45 });
  // A small older shrine in the court, known only by its base.
  parts.push({ kind: 'courtShrine', material: 'brick', x0: 2.2, x1: 6.2, y0: 0, y1: 0.6, z0: -2, z1: 2, ruin: 0.6 });
  // A well in one corner of the court. One account says there is one, another says none was found.
  const wx = COURT - 4, wz = -(COURT - 4);
  for (const [x0, x1, z0, z1] of [[-0.9, 0.9, -0.9, -0.6], [-0.9, 0.9, 0.6, 0.9], [-0.9, -0.6, -0.6, 0.6], [0.6, 0.9, -0.6, 0.6]] as const) {
    parts.push({ kind: 'well', material: 'brick', x0: wx + x0, x1: wx + x1, y0: 0, y1: 0.6, z0: wz + z0, z1: wz + z1, ruin: 0.6 });
  }
  // Lamps standing in the court. That there were lamps at all is our guess.
  for (const [x, z] of LAMPS) {
    const lamp = (r: number, y0: number, y1: number, material: Material) => parts.push({ kind: 'lamp', material, x0: x - r, x1: x + r, y0, y1, z0: z - r, z1: z + r, ruin: 0 });
    lamp(0.22, 0, 0.15, 'stone');
    lamp(0.07, 0.15, 1.15, 'stone');
    lamp(0.2, 1.15, 1.25, 'tile');
    lamp(0.06, 1.25, 1.45, 'lamp');
  }
  parts.push({ kind: 'ground', material: 'earth', x0: -OUT, x1: OUT, y0: -0.3, y1: 0, z0: -OUT, z1: OUT, ruin: 0.075 });
  return parts;
}

/** Cells for monks: every bay on every side of one floor, but not the gate and not the shrine. */
export const cellsPerFloor = () => BAYS * 4 - 2;
