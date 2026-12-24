// Where someone is, in a few words, so that a walk has names to it. Only places we can tell apart.
import { COURT, H, OUT, VER } from './monastery.ts';
import { FIELD, STREET, TEMPLE } from './precinct.ts';
import type { Key } from '../strings.ts';

export function placeAt(x: number, y: number, z: number): Key | null {
  const far = Math.max(Math.abs(x), Math.abs(z));
  if (far <= OUT) {
    if (y > H / 2) return 'atUpper';
    if (far < COURT) return 'atCourt';
    if (far < VER) return 'atVerandah';
    if (Math.abs(z) < 1.5) return x > 0 ? 'atShrine' : 'atGate';
    return 'atCell';
  }
  if (Math.hypot(x - FIELD.x, z - FIELD.z) < 14) return 'atField';
  if (Math.hypot(x - TEMPLE.x, z - TEMPLE.z) < 36) return 'atTemple';
  if (x >= STREET.x0 && x <= STREET.x1 && z >= STREET.z0 && z <= STREET.z1) return 'atStreet';
  return null;
}
