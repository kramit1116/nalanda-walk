// All the parts in one mesh. Each corner carries its own part's story, so the card can do the rest.
import { BoxGeometry, BufferAttribute, BufferGeometry, Color } from 'three';
import type { Material, Part } from '../core/parts.ts';
import { CLAIMS, standingMark, weakest } from '../core/site.ts';

export const COLOUR: Record<Material, string> = {
  brick: '#b0806a', plaster: '#ead9b4', wood: '#96503c', tile: '#a5715c', stone: '#8f897c', lamp: '#ffc46b', earth: '#9d8060',
};
const ID: Record<Material, number> = { brick: 0, plaster: 1, wood: 2, tile: 3, stone: 4, lamp: 5, earth: 6 };

export function build(parts: Part[]): BufferGeometry {
  const unit = new BoxGeometry(1, 1, 1).toNonIndexed();
  const corner = unit.getAttribute('position'), normal = unit.getAttribute('normal');
  const n = corner.count;
  const pos = new Float32Array(parts.length * n * 3), nor = new Float32Array(pos.length), col = new Float32Array(pos.length);
  const part = new Float32Array(parts.length * n * 4), info = new Float32Array(parts.length * n * 4), face = new Float32Array(parts.length * n * 4);
  const uv = unit.getAttribute('uv');
  parts.forEach((p, k) => {
    const c = new Color(COLOUR[p.material]);
    const level = weakest(p.kind);
    for (let i = 0; i < n; i++) {
      const at = k * n + i;
      pos.set([corner.getX(i) > 0 ? p.x1 : p.x0, corner.getY(i) > 0 ? p.y1 : p.y0, corner.getZ(i) > 0 ? p.z1 : p.z0], at * 3);
      nor.set([normal.getX(i), normal.getY(i), normal.getZ(i)], at * 3);
      col.set([c.r, c.g, c.b], at * 3);
      part.set([p.y0, p.ruin, (p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2], at * 4);
      // 0: stands as found. 10: found, but the shape we give it is ours. Otherwise, how sure that it was there.
      const stands = standingMark(p.kind) === 'sparse' ? 10 : CLAIMS[p.kind].there.level;
      info.set([level, ID[p.material], stands, p.phase ?? 0], at * 4);
      // Where on its face this corner is, in metres, and how large the face is: for drawing outlines.
      const nx = normal.getX(i), ny = normal.getY(i);
      const su = nx ? p.z1 - p.z0 : p.x1 - p.x0;
      const sv = ny ? p.z1 - p.z0 : p.y1 - p.y0;
      // A seam across the run of a wall is not an edge of anything: push it out of sight.
      const skipU = p.run && ((p.run === 'x' && !nx) || (p.run === 'z' && !!nx));
      const skipV = p.run === 'z' && !!ny;
      face.set([skipU ? 50 : uv.getX(i) * su, skipV ? 50 : uv.getY(i) * sv, skipU ? 100 : su, skipV ? 100 : sv], at * 4);
    }
  });
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('normal', new BufferAttribute(nor, 3));
  g.setAttribute('color', new BufferAttribute(col, 3));
  g.setAttribute('aPart', new BufferAttribute(part, 4));
  g.setAttribute('aInfo', new BufferAttribute(info, 4));
  g.setAttribute('aFace', new BufferAttribute(face, 4));
  g.computeBoundingSphere();
  unit.dispose();
  return g;
}
