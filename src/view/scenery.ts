// What is round the buildings and claims nothing about the past: trees, grass, a pond. Also the warm light round a
// flame and a listening stone. None of it is a Part: it is not walked into, asked about or risen.
import {
  AdditiveBlending, CanvasTexture, CircleGeometry, Color, ConeGeometry, CylinderGeometry, Group, IcosahedronGeometry, InstancedMesh, Matrix4, Mesh,
  MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, Quaternion, Sprite, SpriteMaterial, Vector3,
} from 'three';
import { noise } from '../core/parts.ts';
import { STREET, TEMPLE } from '../core/precinct.ts';
import { STONES } from '../core/stones.ts';

export const POND = { x: -52, z: -126, r: 13 };
/** Trees keep outside the ground that can be walked, so that nobody goes through a trunk. */
const WALKED = 115;

interface Spot { x: number; z: number; s: number; turn: number }

/** Scattered the same way every visit: a belt all round, and groves near the field and beyond the gate. */
function spots(): Spot[] {
  const out: Spot[] = [];
  const add = (x: number, z: number, s: number) => {
    if (Math.hypot(x, z) > WALKED && Math.hypot(x - POND.x, z - POND.z) > POND.r + 2) out.push({ x, z, s, turn: noise(x, z) * 6 });
  };
  for (let i = 0; i < 1400 && out.length < 180; i++) {
    const a = i * 2.39996, r = WALKED + ((i * 37) % 170) + noise(i * 0.3, 1) * 20;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (noise(x * 0.03 + 9, z * 0.03) > 0.45) add(x, z, 0.8 + noise(i * 1.7, 5) * 0.8);
  }
  for (const [cx, cz] of [[-85, -115], [-20, -135], [-130, 0], [-118, 45]] as const) {
    for (let i = 0; i < 18; i++) add(cx + (noise(i * 2.1, cx) - 0.5) * 36, cz + (noise(i * 1.3, cz) - 0.5) * 36, 0.8 + noise(i, 3) * 0.6);
  }
  return out;
}

function instances(geometry: ConeGeometry | CylinderGeometry | IcosahedronGeometry | CircleGeometry, colour: string, matrices: Matrix4[], shade?: (i: number) => Color) {
  const mesh = new InstancedMesh(geometry, new MeshLambertMaterial({ color: colour, flatShading: true }), matrices.length);
  matrices.forEach((m, i) => { mesh.setMatrixAt(i, m); if (shade) mesh.setColorAt(i, shade(i)); });
  return mesh;
}

const UP = new Vector3(0, 1, 0);
const at = (x: number, y: number, z: number, sx: number, sy: number, sz: number, q = new Quaternion()) => new Matrix4().compose(new Vector3(x, y, z), q, new Vector3(sx, sy, sz));

function trees(): Group {
  const trunks: Matrix4[] = [], mango: Matrix4[] = [], fronds: Matrix4[] = [];
  spots().forEach((t, k) => {
    if (k % 3 === 0) {
      // A palm: a tall bare trunk, and long leaves that bend away from its head.
      const h = 9 * t.s;
      trunks.push(at(t.x, h / 2, t.z, 0.6, h, 0.6));
      for (let i = 0; i < 8; i++) {
        const q = new Quaternion().setFromAxisAngle(UP, t.turn + (i * Math.PI) / 4).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), -Math.PI / 2 - 0.45 + (i % 2) * 0.35));
        const out = new Vector3(0, 1, 0).applyQuaternion(q).multiplyScalar(1.9 * t.s);
        fronds.push(at(t.x + out.x, h + out.y * 0.6, t.z + out.z, 0.55 * t.s, 4 * t.s, 0.12, q));
      }
    } else {
      // A mango: a short trunk under a wide, dense, many-lobed head.
      const h = 2.2 * t.s;
      trunks.push(at(t.x, h / 2, t.z, 1, h, 1));
      for (const [dx, dy, dz, r] of [[0, 1.8, 0, 2.6], [1.7, 0.9, 0.5, 1.8], [-1.5, 1, -0.7, 1.9], [0.2, 0.9, -1.7, 1.6]] as const) {
        mango.push(at(t.x + dx * t.s, h + dy * t.s, t.z + dz * t.s, r * t.s, r * t.s * 0.75, r * t.s));
      }
    }
  });
  const g = new Group();
  const green = (i: number) => new Color('#46562f').lerp(new Color('#6f7540'), noise(i * 0.7, 2));
  g.add(
    instances(new CylinderGeometry(0.22, 0.32, 1, 5, 1, true), '#6d5a47', trunks),
    instances(new IcosahedronGeometry(1, 0), '#ffffff', mango, green),
    instances(new ConeGeometry(1, 1, 4), '#ffffff', fronds, green),
  );
  return g;
}

/** Tufts of grass where nothing was paved: thickest round the field. */
function grass(): InstancedMesh {
  const blades: Matrix4[] = [];
  const bare = (x: number, z: number) =>
    Math.max(Math.abs(x), Math.abs(z)) < 28 || (Math.abs(x) < 28 && Math.abs(z) < 90) || (x > STREET.x0 - 1 && x < STREET.x1 && z > STREET.z0 - 1 && z < STREET.z1 + 1)
    || Math.hypot(x - TEMPLE.x, z - TEMPLE.z) < 34 || (x < -59 && x > -92 && (Math.abs(z - 2) < 17 || Math.abs(z + 58) < 17))
    || Math.hypot(x - POND.x, z - POND.z) < POND.r;
  for (let i = 0; i < 700; i++) {
    // Half all over, half in the field.
    const near = i % 2 === 0;
    const a = i * 2.39996, r = near ? 3 + noise(i * 0.71, 4) * 34 : 30 + noise(i * 0.37, 8) * 90;
    const x = (near ? -41 : 0) + Math.cos(a) * r, z = (near ? -90 : 0) + Math.sin(a) * r;
    if (bare(x, z)) continue;
    for (let b = 0; b < 3; b++) {
      const q = new Quaternion().setFromAxisAngle(new Vector3(Math.cos(b * 2.1 + i), 0, Math.sin(b * 2.1 + i)), 0.4);
      const h = 0.25 + noise(i * 1.9, b) * 0.3;
      blades.push(at(x + (b - 1) * 0.07, -0.31 + h / 2, z, 0.035, h, 0.035, q));
    }
  }
  return instances(new ConeGeometry(1, 1, 3, 1, true), '#ffffff', blades, (i) => new Color('#66753a').lerp(new Color('#948a52'), noise(i * 0.13, 1)));
}

function pond(): Group {
  const g = new Group();
  const water = new Mesh(new CircleGeometry(POND.r, 48), new MeshLambertMaterial({ color: '#5d7e86', emissive: '#27343c' }));
  water.rotation.x = -Math.PI / 2;
  water.position.set(POND.x, -0.29, POND.z);
  const pads: Matrix4[] = [], flowers: Matrix4[] = [];
  const flat = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2);
  for (let i = 0; i < 90; i++) {
    const a = i * 2.39996, r = POND.r * 0.92 * Math.sqrt(noise(i * 0.83, 6));
    const x = POND.x + Math.cos(a) * r, z = POND.z + Math.sin(a) * r, s = 0.3 + noise(i, 9) * 0.35;
    pads.push(at(x, -0.27 + (i % 5) * 0.001, z, s, s, 1, flat));
    if (i % 6 === 0) flowers.push(at(x, -0.1, z, 0.22, 0.3, 0.22));
  }
  g.add(water, instances(new CircleGeometry(1, 9, 0.5, 5.8), '#4f6b36', pads), instances(new ConeGeometry(1, 1, 7), '#d98a94', flowers));
  return g;
}

export const scenery = () => new Group().add(trees(), grass(), pond());

function warmth(): CanvasTexture {
  const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 });
  const g = c.getContext('2d')!, fade = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  fade.addColorStop(0, 'rgba(255,190,100,1)');
  fade.addColorStop(0.25, 'rgba(255,160,70,0.45)');
  fade.addColorStop(1, 'rgba(255,140,40,0)');
  g.fillStyle = fade;
  g.fillRect(0, 0, 64, 64);
  return new CanvasTexture(c);
}

/** The glow round each flame, and the pool of warm light round each listening stone. */
export function glows(flames: { x: number; y: number; z: number; size: number }[]) {
  const map = warmth();
  const flame = new SpriteMaterial({ map, blending: AdditiveBlending, depthWrite: false, transparent: true });
  const lamps = new Group().add(...flames.map((f) => {
    const s = new Sprite(flame);
    s.position.set(f.x, f.y, f.z);
    s.scale.setScalar(f.size);
    return s;
  }));
  const pool = new MeshBasicMaterial({ map, blending: AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.55 });
  const flat = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2);
  const stones = new InstancedMesh(new PlaneGeometry(2.8, 2.8), pool, STONES.length);
  STONES.forEach((s, i) => stones.setMatrixAt(i, at(s.x, 0.03, s.z, 1, 1, 1, flat)));
  return { lamps, stones, flame, pool };
}
