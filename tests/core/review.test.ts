// What the first review found, kept from coming back.
import { describe, expect, it } from 'vitest';
import { H, monastery, START, VER } from '../../src/core/monastery.ts';
import { FIELD, precinct, STREET, stoneParts, TEMPLE } from '../../src/core/precinct.ts';
import { CLAIMS, type Kind, standingMark } from '../../src/core/site.ts';
import { STONES } from '../../src/core/stones.ts';
import { sunAt } from '../../src/core/sun.ts';
import { TOUR } from '../../src/core/tour.ts';
import { ground, STEP, type Walker } from '../../src/core/walk.ts';

const parts = [...monastery(), ...precinct(), ...stoneParts(STONES)];
const eye = { x: START.x, z: START.z };
const canStir = (land: ReturnType<typeof ground>, at: Walker) =>
  [[0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]].some(([dx, dz]) => {
    const to = land.move(at, dx!, dz!);
    return Math.hypot(to.x - at.x, to.z - at.z) > 0.1;
  });

describe('the walls sink while someone is upstairs', () => {
  const upstairs: Walker[] = TOUR.filter((s) => s.floor === 1).map((s) => ({ x: s.x, y: H, z: s.z }));
  // And all along the upper verandah, on the four sides.
  for (let u = -12; u <= 12; u += 3) {
    for (const v of [-(VER - 0.8), VER - 0.8]) upstairs.push({ x: u, y: H, z: v }, { x: v, y: H, z: u });
  }
  const whole = ground(parts, 1, eye);
  const starts = upstairs.flatMap((s) => { const y = whole.free(s.x, s.z, s.y); return y !== null && y > H - STEP ? [{ ...s, y }] : []; });

  it('has people to try it with', () => expect(starts.length).toBeGreaterThan(20));

  it.each([0, 0.3, 0.6, 0.9])('brings them to where they can still walk, straight down to %s', (rise) => {
    const land = ground(parts, rise, eye);
    for (const s of starts) {
      const at = land.settle(s);
      const where = `${s.x},${s.z} -> ${at.x.toFixed(1)},${at.y.toFixed(2)},${at.z.toFixed(1)}`;
      expect(land.free(at.x, at.z, at.y), where).not.toBeNull();
      expect(canStir(land, at), where).toBe(true);
    }
  });

  it('does the same while the slider is drawn down and up again, never leaving anyone on a wall', () => {
    const steps = [0.95, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.15, 0, 0.5, 1];
    const lands = steps.map((r) => ground(parts, r, eye));
    for (const s of starts) {
      let at = s;
      lands.forEach((land, i) => {
        at = land.settle(at);
        expect(canStir(land, at), `${s.x},${s.z} at ${steps[i]}`).toBe(true);
        if (steps[i] === 0) expect(at.y).toBeLessThanOrEqual(STEP);
      });
    }
  });
});

describe('solid brick means found', () => {
  it('draws nothing solid whose size and look are both our own', () => {
    for (const kind of Object.keys(CLAIMS) as Kind[]) {
      const c = CLAIMS[kind];
      if (c.size.level === 3 && c.look.level === 3) expect(standingMark(kind), kind).not.toBe('solid');
    }
    expect(standingMark('temple')).toBe('sparse');
    expect(standingMark('farTemple')).toBe('sparse');
    expect(standingMark('cellWall')).toBe('solid');
  });
});

describe('the sun', () => {
  it('climbs and goes south in the morning, sinks towards the west in the evening', () => {
    const [dawn, later] = [sunAt('dawn'), sunAt('dawn', 1)];
    expect(later[1]).toBeGreaterThan(dawn[1]);
    expect(later[2]).toBeGreaterThan(dawn[2]);
    const [evening, after] = [sunAt('evening'), sunAt('evening', 1)];
    expect(after[1]).toBeLessThan(evening[1]);
    expect(after[1]).toBeGreaterThan(0);
    expect(after[2]).toBeLessThan(evening[2]);
    expect(sunAt('night')[2]).toBeGreaterThan(0);
  });
});

describe('the empty field', () => {
  it('is on grass, past the end of the paving', () => {
    expect(FIELD.z).toBeLessThan(STREET.z0 - 5);
    for (const s of TOUR.filter((s) => s.says === 'tourField')) expect(s.z).toBeLessThan(STREET.z0 - 5);
  });
});

describe('the temple slider, tried from close by', () => {
  const temple = parts.filter((p) => p.kind === 'temple');
  const half = (age: number) => Math.max(...temple.filter((p) => p.phase === age && p.y0 === 0 && p.x1 - p.x0 > 8).map((p) => (p.x1 - p.x0) / 2));
  const ages = [1, 2, 3, 4, 5, 6, 7];
  it('never closes a building over whoever stood at the wall of a smaller one', () => {
    for (const small of ages) {
      const d = half(small) + 0.4;
      const spots = [[TEMPLE.x + d, TEMPLE.z], [TEMPLE.x - d, TEMPLE.z], [TEMPLE.x, TEMPLE.z + d], [TEMPLE.x + d, TEMPLE.z + d]];
      for (const big of ages.filter((a) => a !== small)) {
        const land = ground(parts, 1, eye, big);
        for (const [x, z] of spots) {
          const at = land.settle({ x: x!, y: 0, z: z! });
          expect(land.free(at.x, at.z, at.y), `${small} to ${big} at ${x},${z}`).not.toBeNull();
          expect(canStir(land, at), `${small} to ${big} at ${x},${z}`).toBe(true);
        }
      }
    }
  });
});
