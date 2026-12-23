// The sky, the sun, the land, and the monastery standing in it.
import {
  AgXToneMapping, BackSide, BufferAttribute, CircleGeometry, Color, DirectionalLight, Fog, HemisphereLight, IcosahedronGeometry, InstancedMesh,
  Matrix4, Mesh, MeshLambertMaterial, PerspectiveCamera, Raycaster, Scene, ShaderMaterial, SphereGeometry, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { monastery } from '../core/monastery.ts';
import { noise } from '../core/parts.ts';
import { build } from './geometry.ts';
import { materials, uniforms } from './material.ts';

export const EYE = 1.6;

export function makeWorld(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = AgXToneMapping;
  renderer.toneMappingExposure = 1.3;

  const scene = new Scene();
  const haze = new Color('#dfae87');
  scene.fog = new Fog(haze, 35, 230);

  const sunDir = new Vector3(0.78, 0.36, 0.52).normalize();
  const sky = new Mesh(new SphereGeometry(500, 32, 16), new ShaderMaterial({
    side: BackSide, depthWrite: false, fog: false,
    uniforms: { sun: { value: sunDir }, low: { value: new Color('#ecb287') }, high: { value: new Color('#7f9cc0') }, glow: { value: new Color('#ffe2ad') } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 sun, low, high, glow; varying vec3 vD;
      void main(){ vec3 d = normalize(vD); vec3 c = mix(low, high, pow(clamp(d.y * 1.5, 0.0, 1.0), 0.8));
        float a = max(dot(d, sun), 0.0); c += glow * (pow(a, 12.0) * 0.4 + smoothstep(0.99965, 0.99985, a) * 0.6);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  scene.add(sky);

  scene.add(new HemisphereLight('#c9cbe0', '#c4936a', 3.0));
  const sun = new DirectionalLight('#ffb474', 4.4);
  sun.position.copy(sunDir).multiplyScalar(90);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 10, far: 180 });
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.05;
  scene.add(sun);

  const u = uniforms();
  const parts = monastery();
  const { surface, depth } = materials(u);
  const mesh = new Mesh(build(parts), surface);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.customDepthMaterial = depth;
  // Its corners move in the shader, so the box round it cannot be trusted.
  mesh.frustumCulled = false;
  scene.add(mesh);

  scene.add(land(), trees());

  const camera = new PerspectiveCamera(62, 1, 0.1, 900);
  camera.rotation.order = 'YXZ';

  function resize(width: number, height: number, ratio: number) {
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = width < height ? 76 : 60;
    camera.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = true;
  }

  const caster = new Raycaster();
  /** The line from the eye through a point of the picture, given as -1 to 1 across and up. */
  function rayAt(nx: number, ny: number) {
    camera.updateMatrixWorld();
    caster.setFromCamera(new Vector2(nx, ny), camera);
    const { origin: o, direction: d } = caster.ray;
    return { x: o.x, y: o.y, z: o.z, dx: d.x, dy: d.y, dz: d.z };
  }

  return { rayAt, renderer, scene, camera, uniforms: u, parts, resize, draw: () => renderer.render(scene, camera), shadows: () => { renderer.shadowMap.needsUpdate = true; } };
}

/** Flat fields to the horizon, patched green and dust. */
function land(): Mesh {
  const g = new CircleGeometry(480, 96, 0, Math.PI * 2);
  g.rotateX(-Math.PI / 2);
  const p = g.getAttribute('position');
  const colours = new Float32Array(p.count * 3);
  const grass = new Color('#7d8250'), dust = new Color('#a68a62');
  for (let i = 0; i < p.count; i++) {
    const c = grass.clone().lerp(dust, noise(p.getX(i) * 0.05, p.getZ(i) * 0.05));
    colours.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new BufferAttribute(colours, 3));
  const m = new Mesh(g, new MeshLambertMaterial({ vertexColors: true }));
  m.position.y = -0.31;
  m.receiveShadow = true;
  return m;
}

/** A belt of mango and palm far off, so the walls have something to stand against. */
function trees(): InstancedMesh {
  const count = 700;
  const crown = new IcosahedronGeometry(1, 1);
  const mesh = new InstancedMesh(crown, new MeshLambertMaterial({ color: '#ffffff', flatShading: true }), count);
  const m = new Matrix4();
  const colour = new Color();
  let k = 0;
  for (let i = 0; k < count && i < 4000; i++) {
    const a = i * 2.39996, r = 55 + ((i * 37) % 190) + noise(i * 0.3, 1) * 20;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (noise(x * 0.03 + 9, z * 0.03) < 0.45) continue;
    const s = 2 + noise(i * 1.7, 5) * 3.5;
    m.makeScale(s, s * 0.8, s).setPosition(x, s * 0.75, z);
    mesh.setMatrixAt(k, m);
    mesh.setColorAt(k, colour.set('#56603a').lerp(new Color('#7b7c48'), noise(i, 2)));
    k++;
  }
  mesh.count = k;
  return mesh;
}

