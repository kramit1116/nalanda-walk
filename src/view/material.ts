// One material does it all: the rising (the same sum as core/rise.ts), the brick courses, the plaster
// that belongs only to the past, and the drawing that shows how sure we are.
import { Color, type IUniform, type Material, MeshDepthMaterial, MeshLambertMaterial, RGBADepthPacking, Vector2 } from 'three';
import { COURSE, FULL, REACH, ROOF, TALL } from '../core/rise.ts';
import { OUT, VER } from '../core/monastery.ts';
import { COLOUR } from './geometry.ts';

export interface Uniforms {
  [name: string]: IUniform;
  rise: { value: number };
  know: { value: number };
  age: { value: number };
  eye: { value: Vector2 };
  /** How dark it is, 0 at noon to 1 at night: flames show by it, and rooms are dim. */
  night: { value: number };
}

export const uniforms = (): Uniforms => ({ rise: { value: 0 }, know: { value: 0 }, age: { value: 7 }, eye: { value: new Vector2() }, night: { value: 0 } });

const float = (n: number) => n.toFixed(4);

const VERTEX_HEAD = `
attribute vec4 aPart; attribute vec4 aInfo; attribute vec4 aFace;
uniform float rise; uniform float age; uniform vec2 eye;
varying vec4 vInfo; varying vec4 vFace; varying float vRuin; varying vec3 vW; varying vec3 vN2; varying float vRise; varying float vEdge;`;
const VERTEX = `
  float d = distance(aPart.zw, eye);
  float wait = min(1.0, 0.7 * min(d / ${float(REACH)}, 1.0) + 0.3 * clamp((d - 4.5) / 3.0, 0.0, 1.0) + (aInfo.w < 0.5 && aPart.x >= ${float(ROOF)} ? 0.15 : 0.0));
  float r = clamp(rise * 2.0 - wait, 0.0, 1.0); r = r * r * (3.0 - 2.0 * r);
  float cut = floor((aPart.y + ((aInfo.w > 0.5 ? ${float(TALL)} : ${float(FULL)}) - aPart.y) * r) / ${float(COURSE)} + 0.001) * ${float(COURSE)};
  vN2 = normal; vInfo = aInfo; vFace = aFace; vRuin = aPart.y; vRise = r;
  if (aPart.x >= cut - 0.001 || aInfo.w > age + 0.5) transformed = vec3(0.0, -30.0, 0.0);
  else transformed.y = min(transformed.y, cut);
  // The lamplit line along the top of a wall that is still growing.
  vEdge = (r > 0.01 && r < 0.985) ? cut - transformed.y : 9.0;
  vW = transformed;`;

const NOISE = `
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }`;

const COLOURING = `
  float mat = floor(vInfo.y + 0.5);
  vec2 uvw = abs(vN2.y) > 0.5 ? vW.xz : (abs(vN2.x) > 0.5 ? vW.zy : vW.xy);
  // Plaster belongs to the past: on the ruin the same wall is bare brick.
  if (mat == 1.0) diffuseColor.rgb = mix(brickColour, diffuseColor.rgb, smoothstep(0.02, 0.3, vRise));
  bool bricks = mat == 0.0 || (mat == 1.0 && vRise < 0.15) || mat == 6.0;
  if (bricks) {
    vec2 size = mat == 6.0 ? vec2(0.36, 0.36) : vec2(0.3, ${float(COURSE)});
    vec2 b = uvw / size; b.x += 0.5 * mod(floor(b.y), 2.0); vec2 id = floor(b), f = fract(b);
    float fade = clamp(1.0 - distance(vW, cameraPosition) / 28.0, 0.0, 1.0);
    float joint = min(smoothstep(0.0, 0.06, f.x), smoothstep(0.0, mat == 6.0 ? 0.06 : 0.18, f.y));
    diffuseColor.rgb *= mix(1.0, 0.7 + 0.3 * joint, fade) * mix(1.0, 0.82 + 0.36 * h2(id), 0.35 + 0.65 * fade) * (0.82 + 0.34 * n2(uvw * 0.7));
  } else {
    diffuseColor.rgb *= 0.9 + 0.2 * n2(uvw * 1.3);
  }
  // Damp and dust gather at the foot of a wall.
  diffuseColor.rgb *= mix(0.72, 1.0, smoothstep(0.0, 1.2, vW.y < 0.02 ? 1.2 : vW.y));
  // Old brick is never one colour across a great wall.
  if (mat == 0.0 || mat == 1.0) diffuseColor.rgb *= 0.88 + 0.24 * n2(vec2(uvw.x * 0.16, uvw.y * 0.3));`;

const DRAWING = `
  if (know > 0.0) {
    // A different hand-drawn mark for each, never only a colour.
    vec2 p = abs(vN2.y) > 0.5 ? vW.xz : (abs(vN2.x) > 0.5 ? vW.zy : vW.xy);
    float d = min(max(fwidth(p.x), fwidth(p.y)), 0.5);
    // Far off, a pattern becomes its own average tone instead of shimmering.
    float soft = smoothstep(0.035, 0.11, d);
    vec3 paper = vec3(0.95, 0.80, 0.52), k; float ink;
    float level = floor(vInfo.x + 0.5);
    // What still stands in the ground today was found there: drawn solid, brick by brick.
    bool standing = vRuin > 0.0 && vW.y <= vRuin + 0.01;
    bool found = standing && vInfo.z < 0.5;
    if (standing && vInfo.z > 9.5) {
      // It stands there, but its shape is ours: paper, with only an open, red web of brick.
      vec2 b = p / vec2(0.6, 0.3); b.x += 0.5 * mod(floor(b.y), 2.0); vec2 f = fract(b);
      k = vec3(0.30, 0.025, 0.004);
      ink = mix(1.0 - min(smoothstep(0.07, 0.07 + d * 3.0, f.x), smoothstep(0.14, 0.14 + d * 6.0, f.y)), 0.25, soft);
    }
    else if (found) {
      vec2 b = p / vec2(0.3, ${float(COURSE)}); b.x += 0.5 * mod(floor(b.y), 2.0); vec2 f = fract(b);
      if (floor(vInfo.y + 0.5) == 6.0) { b = p / 0.36; b.x += 0.5 * mod(floor(b.y), 2.0); f = fract(b); }
      k = vec3(0.30, 0.025, 0.004);
      ink = mix(min(smoothstep(0.0, 0.08, f.x), smoothstep(0.0, 0.14, f.y)), 0.85, soft);
      if (floor(vInfo.y + 0.5) == 6.0) ink *= 0.55;
    }
    else if (level == 0.0) { k = vec3(0.30, 0.025, 0.004); ink = 1.0; }
    else if (level == 1.0) { k = vec3(0.004, 0.055, 0.10); ink = mix(1.0 - smoothstep(0.2, 0.2 + d * 3.0, abs(fract((p.x + p.y) * 4.0) - 0.5)), 0.45, soft); }
    else if (level == 2.0) { k = vec3(0.22, 0.11, 0.006); vec2 c = fract(p * 6.0) - 0.5; ink = mix(1.0 - smoothstep(0.24, 0.24 + d * 6.0, length(c)), 0.3, soft); }
    else { k = paper; ink = 0.0; }
    // A steady drawn light, so each face of a thing can be told from the next.
    float shade = vN2.y > 0.5 ? 1.0 : (vN2.y < -0.5 ? 0.62 : (vN2.x < -0.5 ? 0.92 : (vN2.x > 0.5 ? 0.7 : (vN2.z > 0.5 ? 0.84 : 0.76))));
    vec3 drawn = mix(paper, k, ink) * shade;
    // The outline, in ink. It is nearly all a guess has.
    float edge = min(min(vFace.x, vFace.z - vFace.x), min(vFace.y, vFace.w - vFace.y));
    float line = 1.0 - smoothstep(d * 0.7, d * 1.6 + 0.004, edge);
    if (floor(vInfo.y + 0.5) != 6.0) drawn = mix(drawn, vec3(0.045, 0.028, 0.016), line * (1.0 - 0.6 * soft) * 0.9);
    outgoingLight = mix(outgoingLight, drawn, know);
  }
  float glow = smoothstep(0.45, 0.0, vEdge);
  outgoingLight += vec3(1.0, 0.55, 0.16) * glow * 0.85;
  if (floor(vInfo.y + 0.5) == 5.0) outgoingLight = mix(mix(outgoingLight, vec3(2.4, 1.3, 0.4), night), outgoingLight, know);`;

/** Under a roof the sky's light does not reach. Only once the walls and roof are there. */
const INDOORS = `
  {
    float out_ = max(abs(vW.x), abs(vW.z));
    float in_ = step(${float(VER + 0.1)}, out_) * step(out_, ${float(OUT - 0.1)}) * step(vW.y, ${float(ROOF)}) * smoothstep(0.7, 1.0, vRise);
    reflectedLight.indirectDiffuse *= 1.0 - in_ * mix(0.3, 0.6, night);
  }`;

function patch(material: Material, u: Uniforms, colour: boolean) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u, { brickColour: { value: new Color(COLOUR.brick) } });
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', `${VERTEX_HEAD}\nvoid main() {`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${VERTEX}`);
    if (!colour) return;
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `uniform float know; uniform float night; uniform vec3 brickColour;\nvarying vec4 vInfo; varying vec4 vFace; varying float vRuin; varying vec3 vW; varying vec3 vN2; varying float vRise; varying float vEdge;\n${NOISE}\nvoid main() {`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${COLOURING}`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n${INDOORS}`)
      .replace('#include <opaque_fragment>', `${DRAWING}\n#include <opaque_fragment>`);
  };
}

export function materials(u: Uniforms) {
  const surface = new MeshLambertMaterial({ vertexColors: true });
  patch(surface, u, true);
  const depth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
  patch(depth, u, false);
  return { surface, depth };
}
