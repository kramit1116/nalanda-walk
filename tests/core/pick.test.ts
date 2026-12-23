import { precinct, stoneParts } from '../../src/core/precinct.ts';
import { STONES } from '../../src/core/stones.ts';
import { SOURCES } from '../../src/core/site.ts';
import { ground } from '../../src/core/walk.ts';
import { describe, expect, it } from 'vitest';
import { CARDS } from '../../src/cards.ts';
import { monastery, START } from '../../src/core/monastery.ts';
import { pick } from '../../src/core/pick.ts';
import { CLAIMS } from '../../src/core/site.ts';

const parts = monastery();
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

describe('the listening stones', () => {
  it('give every sentence a source, or say it is ours', () => {
    for (const s of STONES) for (const line of s.lines) {
      expect(SOURCES[line.source], `${s.id}: ${line.source}`).toBeTruthy();
      expect(line.hi.length).toBeGreaterThan(5);
      expect(line.en.length).toBeGreaterThan(5);
    }
    expect(STONES).toHaveLength(6);
  });
  it('stand on open ground and can be found from where one stands', () => {
    const all = [...parts, ...precinct(), ...stoneParts(STONES)];
    const land = ground(all, 1, eye);
    for (const s of STONES) expect(land.free(s.x + 0.8, s.z, 0), s.id).not.toBeNull();
  });
});
