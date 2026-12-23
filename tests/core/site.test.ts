import { describe, expect, it } from 'vitest';
import { cellsPerFloor, COURT, H, monastery, OUT, START, VER } from '../../src/core/monastery.ts';
import { precinct, stoneParts } from '../../src/core/precinct.ts';
import { STONES } from '../../src/core/stones.ts';
import { cutAt, topAt } from '../../src/core/rise.ts';
import { CLAIMS, SOURCES, V, VALUE_SOURCES, weakest } from '../../src/core/site.ts';

const parts = [...monastery(), ...precinct(), ...stoneParts(STONES)];
const eye = { x: START.x, z: START.z };

describe('nothing without a reason', () => {
  it('gives every part three answers, each with a source that exists', () => {
    for (const p of parts) {
      const c = CLAIMS[p.kind];
      expect(c, p.kind).toBeTruthy();
      for (const a of [c.there, c.size, c.look]) {
        expect([0, 1, 2, 3]).toContain(a.level);
        expect(SOURCES[a.source], `${p.kind}: ${a.source}`).toBeTruthy();
      }
    }
    for (const s of Object.values(VALUE_SOURCES)) expect(SOURCES[s]).toBeTruthy();
  });

  it('calls nothing excavated or witnessed on our own word', () => {
    for (const c of Object.values(CLAIMS)) for (const a of [c.there, c.size, c.look]) if (a.source === 'ours') expect(a.level).toBe(3);
  });

  it('is only as sure of a part as of its weakest answer', () => {
    expect(weakest('post')).toBe(3);
    expect(CLAIMS.post.there.level).toBe(0);
  });

  it('uses every claim', () => {
    const used = new Set(parts.map((p) => p.kind));
    expect(Object.keys(CLAIMS).filter((k) => !used.has(k as never))).toEqual([]);
  });
});

describe('the plan', () => {
  it('has the sizes in site.json', () => {
    const ground = parts.find((p) => p.kind === 'ground')!;
    expect(ground.x1 - ground.x0).toBeCloseTo(V.side);
    expect(VER - COURT).toBeCloseTo(V.verandah);
    expect(Math.max(...parts.filter((p) => p.kind === 'post').map((p) => p.y1))).toBeCloseTo(H - 0.3);
    expect(OUT).toBe(26);
  });

  it('has the 34 cells of the description, each with its bed', () => {
    expect(cellsPerFloor()).toBe(V.cells);
    expect(parts.filter((p) => p.kind === 'bed' && p.y0 === 0)).toHaveLength(V.cells);
  });

  it('has no solid inside another, among the ground walls', () => {
    const walls = monastery().filter((p) => p.y0 < 2 && ['outerWall', 'cellWall'].includes(p.kind));
    const overlap = (a0: number, a1: number, b0: number, b1: number) => Math.min(a1, b1) - Math.max(a0, b0);
    let bad = 0;
    for (let i = 0; i < walls.length; i++) {
      for (let j = i + 1; j < walls.length; j++) {
        const a = walls[i]!, b = walls[j]!;
        if (overlap(a.x0, a.x1, b.x0, b.x1) > 0.02 && overlap(a.y0, a.y1, b.y0, b.y1) > 0.02 && overlap(a.z0, a.z1, b.z0, b.z1) > 0.02) bad++;
      }
    }
    expect(bad).toBe(0);
  });
});

describe('the rising', () => {
  it('shows only what is left today at the start, and everything at the end', () => {
    for (const p of parts) {
      const now = topAt(p, 0, eye);
      if (p.ruin === 0) expect(now, p.kind).toBeNull();
      else if (now !== null) expect(now).toBeLessThanOrEqual(p.ruin + 0.001);
      expect(topAt(p, 1, eye), p.kind).toBeCloseTo(p.y1, 5);
    }
  });

  it('begins beside the person holding the button', () => {
    const posts = parts.filter((p) => p.kind === 'post' && p.y0 < 1);
    const d = (p: (typeof posts)[number]) => Math.hypot(p.x0 - eye.x, p.z0 - eye.z);
    const near = posts.reduce((a, b) => (d(b) < d(a) ? b : a));
    const far = posts.reduce((a, b) => (d(b) > d(a) ? b : a));
    expect(topAt(near, 0.15, eye)).not.toBeNull();
    expect(topAt(far, 0.15, eye)).toBeNull();
  });

  it('never goes down while the button is held', () => {
    for (const p of parts.filter((_, i) => i % 37 === 0)) {
      let last = 0;
      for (let r = 0; r <= 1; r += 0.02) {
        const c = cutAt(p, r, eye);
        expect(c).toBeGreaterThanOrEqual(last);
        last = c;
      }
    }
  });
});

describe('the great temple', () => {
  const temple = precinct().filter((p) => p.kind === 'temple');
  it('is seven buildings, each holding the one before it', () => {
    expect(new Set(temple.map((p) => p.phase)).size).toBe(V.templePhases);
    for (let k = 2; k <= 7; k++) {
      const older = temple.find((p) => p.phase === k - 1)!, newer = temple.find((p) => p.phase === k)!;
      expect(newer.x0).toBeLessThan(older.x0);
      expect(newer.y1).toBeGreaterThan(older.y1);
    }
    expect(Math.max(...temple.map((p) => p.y1))).toBeCloseTo(V.templeHeight);
  });
  it('shows only the buildings that existed by then', () => {
    for (const p of temple) expect(topAt(p, 1, eye, 3) === null).toBe(p.phase! > 3);
  });
});
