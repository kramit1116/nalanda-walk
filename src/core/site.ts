// The numbers and claims in data/site.json, typed. Change a number there and the world follows.
import data from '../../data/site.json' with { type: 'json' };

/** 0 excavated, 1 a witness wrote it, 2 found at similar places, 3 our guess. */
export type Level = 0 | 1 | 2 | 3;
export interface Source { title: string; url: string; words: string; checked: boolean }
export interface Claim { level: Level; source: string }
export interface Claims { there: Claim; size: Claim; look: Claim }
export type Kind = keyof typeof data.claims;

export const SOURCES: Record<string, Source> = data.sources;
export const V = Object.fromEntries(Object.entries(data.values).map(([k, v]) => [k, v.value])) as Record<keyof typeof data.values, number>;
export const VALUE_SOURCES = Object.fromEntries(Object.entries(data.values).map(([k, v]) => [k, v.source]));

const claim = ([level, source]: (number | string)[]): Claim => ({ level: level as Level, source: source as string });
export const CLAIMS = Object.fromEntries(
  Object.entries(data.claims).map(([k, c]) => [k, { there: claim(c.there), size: claim(c.size), look: claim(c.look) }]),
) as Record<Kind, Claims>;

/** A part is only as sure as the weakest of its three answers. */
export const weakest = (kind: Kind): Level => Math.max(CLAIMS[kind].there.level, CLAIMS[kind].size.level, CLAIMS[kind].look.level) as Level;

/**
 * How what still stands today is drawn. Solid brick says "found in the ground", so it is kept from
 * anything whose size and look are both our own.
 */
export const standingMark = (kind: Kind): 'solid' | 'sparse' | null => {
  const c = CLAIMS[kind];
  if (c.there.level !== 0) return null;
  return c.size.level === 3 && c.look.level === 3 ? 'sparse' : 'solid';
};
