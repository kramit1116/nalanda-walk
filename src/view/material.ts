// One material does it all: the rising (the same sum as core/rise.ts), the brick courses, the plaster
// that belongs only to the past, and the drawing that shows how sure we are.
import { Color, type IUniform, type Material, MeshDepthMaterial, MeshLambertMaterial, RGBADepthPacking, Vector2 } from 'three';
import { COURSE, FULL, REACH } from '../core/rise.ts';
import { COLOUR } from './geometry.ts';

export interface Uniforms {
  [name: string]: IUniform;
  rise: { value: number };
  know: { value: number };
  eye: { value: Vector2 };
}

export const uniforms = (): Uniforms => ({ rise: { value: 0 }, know: { value: 0 }, eye: { value: new Vector2() } });

const float = (n: number) => n.toFixed(4);

const VERTEX_HEAD = `
attribute vec4 aPart; attribute vec2 aInfo;
uniform float rise; uniform vec2 eye;
varying vec2 vInfo; varying vec3 vW; varying vec3 vN2; varying float vRise; varying float vEdge;`;
const VERTEX = `
  float far = min(distance(aPart.zw, eye) / ${float(REACH)}, 1.0);
  float r = clamp(rise * 2.0 - far, 0.0, 1.0); r = r * r * (3.0 - 2.0 * r);
  float cut = floor((aPart.y + (${float(FULL)} - aPart.y) * r) / ${float(COURSE)} + 0.001) * ${float(COURSE)};
  vN2 = normal; vInfo = aInfo; vRise = r;
  if (aPart.x >= cut - 0.001) transformed = vec3(0.0, -30.0, 0.0);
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
  diffuseColor.rgb *= mix(0.72, 1.0, smoothstep(0.0, 1.2, mod(vW.y, 3.65) + (vW.y < 0.02 ? 1.2 : 0.0)));`;

const DRAWING = `
  if (know > 0.0) {
    // A different hand-drawn mark for each, never only a colour.
    vec2 p = abs(vN2.y) > 0.5 ? vW.xz : (abs(vN2.x) > 0.5 ? vW.zy : vW.xy);
    float d = min(fwidth(p.x) + fwidth(p.y), 0.2);
    vec3 paper = vec3(0.93, 0.87, 0.74), k; float ink;
    float level = floor(vInfo.x + 0.5);
    if (level == 0.0) { k = vec3(0.32, 0.03, 0.005); ink = 1.0; }
    else if (level == 1.0) { k = vec3(0.006, 0.07, 0.11); ink = 0.28 + 0.72 * (1.0 - smoothstep(0.0, 0.08 + d, abs(fract((p.x + p.y) * 2.4) - 0.5))); }
    else if (level == 2.0) { k = vec3(0.26, 0.14, 0.012); vec2 c = fract(p * 3.2) - 0.5; ink = 0.14 + 0.86 * (1.0 - smoothstep(0.2, 0.2 + d * 3.0, length(c))); }
    else { k = vec3(0.17, 0.15, 0.13); ink = 0.07; }
    vec3 lit = outgoingLight / max(diffuseColor.rgb, vec3(0.03));
    float shade = clamp(0.55 + 0.35 * dot(lit, vec3(0.2126, 0.7152, 0.0722)), 0.5, 1.08);
    outgoingLight = mix(outgoingLight, mix(paper, k, ink) * shade, know);
  }
  float glow = smoothstep(0.45, 0.0, vEdge);
  outgoingLight += vec3(1.0, 0.55, 0.16) * glow * 0.85;
  if (floor(vInfo.y + 0.5) == 5.0) outgoingLight = mix(vec3(2.2, 1.2, 0.4), outgoingLight, know);`;

function patch(material: Material, u: Uniforms, colour: boolean) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u, { brickColour: { value: new Color(COLOUR.brick) } });
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', `${VERTEX_HEAD}\nvoid main() {`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${VERTEX}`);
    if (!colour) return;
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `uniform float know; uniform vec3 brickColour;\nvarying vec2 vInfo; varying vec3 vW; varying vec3 vN2; varying float vRise; varying float vEdge;\n${NOISE}\nvoid main() {`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${COLOURING}`)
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
