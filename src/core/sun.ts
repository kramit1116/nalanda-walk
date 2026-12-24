// Where the sun (or at night the moon) stands. x is east, y up, z south.
export type Hour = 'dawn' | 'noon' | 'evening' | 'night';

const AT: Record<Hour, [number, number, number]> = {
  dawn: [0.78, 0.36, 0.52], noon: [0.2, 0.93, 0.32], evening: [-0.8, 0.24, 0.46], night: [-0.3, 0.75, 0.5],
};
/** How much it climbs or sinks while someone sits, `later` going from 0 to 1. */
const CLIMB: Record<Hour, number> = { dawn: 0.22, noon: 0, evening: -0.14, night: 0 };

/** Seen from Bihar, it passes through the southern sky from left to right: east, south, west. */
export function sunAt(hour: Hour, later = 0): [number, number, number] {
  const [x, y, z] = AT[hour];
  const turn = -later * 0.35, c = Math.cos(turn), s = Math.sin(turn);
  const v: [number, number, number] = [x * c + z * s, y + CLIMB[hour] * later, z * c - x * s];
  const n = Math.hypot(...v);
  return [v[0] / n, v[1] / n, v[2] / n];
}
