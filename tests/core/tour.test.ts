import { precinct } from '../../src/core/precinct.ts';
import { describe, expect, it } from 'vitest';
import { H, monastery, START } from '../../src/core/monastery.ts';
import { TOUR } from '../../src/core/tour.ts';
import { ground } from '../../src/core/walk.ts';
import { S } from '../../src/strings.ts';

describe('the led walk', () => {
  const land = ground([...monastery(), ...precinct()], 1, START);

  it.each(TOUR.map((s) => [s.says, s] as const))('stands them on open floor: %s', (_, s) => {
    const y = land.free(s.x, s.z, s.floor * H);
    expect(y).not.toBeNull();
    expect(y!).toBeCloseTo(s.floor * H, 0);
  });

  it('has a sentence for each place in both languages', () => {
    for (const s of TOUR) expect(S[s.says].hi && S[s.says].en).toBeTruthy();
  });
});
