import './style.css';
import { START } from './core/monastery.ts';
import { clamp } from './core/rise.ts';
import { type Lang, say } from './strings.ts';
import { makeSound, type Sound } from './view/sound.ts';
import { EYE, makeWorld } from './view/world.ts';

const query = new URLSearchParams(location.search);
/** Seconds of holding from ruin to whole. */
const SECONDS = 9;

const canvas = document.getElementById('world') as HTMLCanvasElement;
const holdButton = document.getElementById('hold') as HTMLButtonElement;
const langButton = document.getElementById('lang') as HTMLButtonElement;
const words = document.getElementById('words')!;

const stored = () => { try { return localStorage.getItem('nalanda-lang'); } catch { return null; } };
let lang: Lang = (query.get('lang') ?? stored()) === 'en' ? 'en' : 'hi';
let stage: 'holdHelp' | 'risen' = 'holdHelp';

function speakPage() {
  document.documentElement.lang = lang;
  document.title = say('title', lang);
  canvas.setAttribute('aria-label', say('view', lang));
  words.textContent = say(stage, lang);
  holdButton.replaceChildren(say('hold', lang), document.createElement('i'));
  langButton.textContent = say('otherLang', lang);
  langButton.lang = lang === 'hi' ? 'en' : 'hi';
}
langButton.onclick = () => {
  lang = lang === 'hi' ? 'en' : 'hi';
  try { localStorage.setItem('nalanda-lang', lang); } catch { /* remembered for this visit only */ }
  speakPage();
};

let world: ReturnType<typeof makeWorld> | undefined;
try {
  world = makeWorld(canvas);
} catch {
  words.textContent = say('noWebGL', lang);
  holdButton.hidden = true;
}
speakPage();
if (!world) words.textContent = say('noWebGL', lang);

if (world) run(world);

function run(w: ReturnType<typeof makeWorld>) {
  let yaw = query.has('yaw') ? Number(query.get('yaw')) : START.yaw;
  let pitch = query.has('pitch') ? Number(query.get('pitch')) : START.pitch;
  const x = query.has('x') ? Number(query.get('x')) : START.x;
  const z = query.has('z') ? Number(query.get('z')) : START.z;
  const fixed = query.has('rise') ? Number(query.get('rise')) : null;
  let rise = fixed ?? 0;
  let held = false;
  let sound: Sound | undefined;
  let dirty = true;

  w.camera.position.set(x, EYE, z);
  // The rising begins where they stood when they began to hold.
  w.uniforms.eye.value.set(x, z);
  w.uniforms.know.value = Number(query.get('know') ?? 0);

  const fit = () => {
    w.resize(innerWidth, innerHeight, Math.min(devicePixelRatio, 1.75));
    dirty = true;
  };
  addEventListener('resize', fit);
  fit();

  const press = (on: boolean) => {
    if (on === held) return;
    held = on;
    holdButton.classList.toggle('down', on);
    if (on) {
      sound ??= makeSound();
      sound?.resume();
      if (rise === 0) w.uniforms.eye.value.set(w.camera.position.x, w.camera.position.z);
    }
  };
  holdButton.addEventListener('pointerdown', (e) => { holdButton.setPointerCapture(e.pointerId); press(true); });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) holdButton.addEventListener(type, () => press(false));
  holdButton.addEventListener('contextmenu', (e) => e.preventDefault());
  const onKey = (e: KeyboardEvent, down: boolean) => {
    if (e.code === 'Space' || (e.code === 'Enter' && e.target === holdButton)) {
      if (e.target === langButton) return;
      e.preventDefault();
      press(down);
    }
  };
  addEventListener('keydown', (e) => {
    onKey(e, true);
    const turn = ({ ArrowLeft: [0.08, 0], ArrowRight: [-0.08, 0], ArrowUp: [0, 0.06], ArrowDown: [0, -0.06] } as Record<string, [number, number]>)[e.key];
    if (turn) {
      yaw += turn[0];
      pitch = clamp(pitch + turn[1], -0.9, 1.1);
      dirty = true;
      e.preventDefault();
    }
  });
  addEventListener('keyup', (e) => onKey(e, false));
  addEventListener('blur', () => press(false));

  let drag: { id: number; x: number; y: number } | null = null;
  canvas.addEventListener('pointerdown', (e) => {
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (drag?.id !== e.pointerId) return;
    const k = 2.2 / Math.max(innerWidth, innerHeight);
    yaw += (e.clientX - drag.x) * k;
    pitch = clamp(pitch + (e.clientY - drag.y) * k, -0.9, 1.1);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    dirty = true;
  });
  for (const type of ['pointerup', 'pointercancel'] as const) canvas.addEventListener(type, () => { drag = null; });

  let last = performance.now();
  const frame = (now: number) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (fixed === null) {
      // It can be let go at any moment, and it sinks back as it came.
      const next = clamp(rise + ((held ? 1 : -1) * dt) / SECONDS);
      if (next !== rise) {
        rise = next;
        dirty = true;
        w.shadows();
        if (rise === 1 && stage !== 'risen') { stage = 'risen'; speakPage(); }
      }
    }
    sound?.update(rise, held);
    if (dirty) {
      w.uniforms.rise.value = rise;
      w.camera.rotation.set(pitch, yaw, 0);
      holdButton.style.setProperty('--rise', rise.toFixed(3));
      w.draw();
      dirty = false;
      document.body.dataset.drawn = rise.toFixed(2);
    }
    requestAnimationFrame(frame);
  };
  w.shadows();
  requestAnimationFrame(frame);
}
