import { precinct } from '../../src/core/precinct.ts';
import { describe, expect, it } from 'vitest';
import { CARDS } from '../../src/cards.ts';
import { monastery, START } from '../../src/core/monastery.ts';
import { pick } from '../../src/core/pick.ts';
import { CLAIMS } from '../../src/core/site.ts';

const parts = [...monastery(), ...precinct()];
const eye = { x: START.x, z: START.z };
const from = (dx: number, dy: number, dz: number) => ({ x: eye.x, y: 1.6, z: eye.z, dx, dy, dz });

describe('asking about a thing', () => {
  it('finds what stands there now, not what once did', () => {
    // Looking straight up: sky today, a ceiling when whole.
    expect(pick(parts, from(0, 1, 0), 0, eye)).toBeNull();
    expect(pick(parts, from(0, 1, 0), 1, eye)!.kind).toBe('floor');
    expect(pick(parts, from(0, -1, 0), 0, eye)!.kind).toBe('ground');
  });

  it('has a card with a name and a reason in both languages for every kind', () => {
    expect(Object.keys(CARDS).sort()).toEqual(Object.keys(CLAIMS).sort());
    for (const c of Object.values(CARDS)) for (const text of [c.name.hi, c.name.en, c.why.hi, c.why.en]) expect(text.length).toBeGreaterThan(2);
  });
});
