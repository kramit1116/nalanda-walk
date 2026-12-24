// The walk that needs no steering: a few places to stand, one after another, each with a sentence or two.
import { START } from './monastery.ts';
import type { Key } from '../strings.ts';
import type { Hour } from './sun.ts';

export interface Station { x: number; z: number; floor: 0 | 1; yaw: number; pitch: number; says: Key;
  /** Seen by another light than the visitor's own. */
  hour?: Hour;
  /** Seen as the drawing that shows how sure we are. */
  drawing?: true;
  /** Where the walk ends: they are sat down, and everything else is put away. */
  sit?: true;
}

export const TOUR: Station[] = [
  { x: START.x, z: START.z, floor: 0, yaw: START.yaw, pitch: START.pitch, says: 'tourStart' },
  { x: -9, z: 1, floor: 0, yaw: -1.57, pitch: 0.08, says: 'tourCourt' },
  { x: 11, z: 0.6, floor: 0, yaw: -1.57, pitch: -0.05, says: 'tourShrine' },
  { x: -8.2, z: -21.5, floor: 0, yaw: 1.0, pitch: -0.28, says: 'tourCell' },
  { x: 10.5, z: -10.5, floor: 0, yaw: -0.79, pitch: -0.3, says: 'tourWell' },
  { x: -6, z: -18.6, floor: 1, yaw: 2.75, pitch: -0.2, says: 'tourUp' },
  { x: -21.8, z: 0, floor: 0, yaw: 1.57, pitch: 0.02, says: 'tourGate' },
  { x: -41, z: -14, floor: 0, yaw: 3.14, pitch: 0.05, says: 'tourStreet' },
  { x: -33, z: 19, floor: 0, yaw: 2.93, pitch: 0.24, says: 'tourTemple', hour: 'evening' },
  { x: -40, z: -86.5, floor: 0, yaw: 0.22, pitch: -0.2, says: 'tourField' },
  // Once, without being asked for, the cloth falls over the court.
  { x: -9, z: 1, floor: 0, yaw: -1.57, pitch: 0.16, says: 'tourSure', drawing: true },
  { x: -8, z: 5, floor: 0, yaw: -1.4, pitch: 0.1, says: 'tourEnd', hour: 'evening', sit: true },
];
