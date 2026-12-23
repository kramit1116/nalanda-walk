import './style.css';
import { CARDS, cardName, LEVELS, STANDING } from './cards.ts';
import { START } from './core/monastery.ts';
import { pick } from './core/pick.ts';
import { clamp } from './core/rise.ts';
import { CLAIMS, type Kind, SOURCES, weakest } from './core/site.ts';
import { type Key, type Lang, say } from './strings.ts';
import { makeSound, type Sound } from './view/sound.ts';
import { EYE, makeWorld } from './view/world.ts';

const query = new URLSearchParams(location.search);
/** Seconds of holding from ruin to whole. */
const SECONDS = 9;

const canvas = document.getElementById('world') as HTMLCanvasElement;
const holdButton = document.getElementById('hold') as HTMLButtonElement;
const langButton = document.getElementById('lang') as HTMLButtonElement;
const words = document.getElementById('words')!;
const controls = document.getElementById('controls')!;
const slider = document.getElementById('slider') as HTMLInputElement;
const sureButton = document.getElementById('sure') as HTMLButtonElement;
const legend = document.getElementById('legend')!;
const card = document.getElementById('card') as HTMLDialogElement;

const stored = () => { try { return localStorage.getItem('nalanda-lang'); } catch { return null; } };
let lang: Lang = (query.get('lang') ?? stored()) === 'en' ? 'en' : 'hi';
let stage: 'holdHelp' | 'risen' | 'sureHelp' | 'free' = 'holdHelp';
let cloth = false;

const t = (key: Key) => say(key, lang);
function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, string> = {}, ...children: (Node | string)[]) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) e.setAttribute(k, v);
  e.append(...children);
  return e;
}
const button = (label: string, onclick: () => void, cls = '') => {
  const b = el('button', { type: 'button', class: cls }, label);
  b.addEventListener('click', onclick);
  return b;
};
const mark = (level: number) => el('span', { class: `mark ${LEVELS[level]!.mark}`, 'aria-hidden': 'true' });

/** Kinds of which something still stands today. */
const standing = new Set<Kind>();

/** Three answers, each with how sure we are of it and where it came from. */
function showCard(kind: Kind) {
  const c = CARDS[kind], claims = CLAIMS[kind];
  const row = (question: Key, claim: (typeof claims)['there']) => {
    const s = SOURCES[claim.source]!;
    const from = s.url
      ? el('small', {}, `${t('source')}: `, el('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, s.title), s.checked ? '' : ` ${t('unchecked')}`)
      : el('small', {}, s.title);
    // A guess needs no link, and its name already says what it is.
    return el('div', {}, el('dt', {}, t(question)), el('dd', {}, mark(claim.level)), el('dd', {}, LEVELS[claim.level]![lang], claim.source === 'ours' ? '' : from));
  };
  card.replaceChildren(
    el('h2', { id: 'card-name' }, c.name[lang]),
    el('p', {}, c.why[lang]),
    ...(claims.there.level === 0 && standing.has(kind) ? [el('p', {}, STANDING[lang])] : []),
    el('dl', {}, row('there', claims.there), row('size', claims.size), row('looked', claims.look)),
    button(t('close'), () => card.close(), 'close'),
  );
  card.dataset.kind = kind;
  if (!card.open) card.showModal();
}

/** Every kind of thing, for those who cannot point at it. */
function showAll() {
  card.replaceChildren(
    el('h2', { id: 'card-name' }, t('allThings')),
    el('ul', {}, ...(Object.keys(CARDS) as Kind[]).map((k) => el('li', {}, button(`${cardName(k, lang)} — ${LEVELS[weakest(k)]![lang]}`, () => showCard(k))))),
    button(t('close'), () => card.close(), 'close'),
  );
  delete card.dataset.kind;
  if (!card.open) card.showModal();
}

function drawLegend() {
  legend.hidden = !cloth;
  legend.replaceChildren(
    el('ul', {}, ...LEVELS.map((l, i) => el('li', {}, mark(i), l[lang]))),
    button(t('allThings'), showAll),
  );
}

function speakPage() {
  document.documentElement.lang = lang;
  document.title = say('title', lang);
  canvas.setAttribute('aria-label', say('view', lang));
  words.textContent = say(stage, lang);
  holdButton.replaceChildren(say('hold', lang), document.createElement('i'));
  slider.setAttribute('aria-label', t('slider'));
  sureButton.textContent = t('sure');
  drawLegend();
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

if (world) {
  for (const p of world.parts) if (p.ruin > 0) standing.add(p.kind);
  run(world);
}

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
  let know = 0;

  /** Once they have seen the walls rise, the button becomes a strip they can leave anywhere. */
  const free = () => {
    if (!controls.hidden) return;
    press(false);
    holdButton.hidden = true;
    controls.hidden = false;
    slider.value = String(Math.round(rise * 100));
    slider.focus({ preventScroll: true });
  };
  slider.addEventListener('input', () => {
    rise = Number(slider.value) / 100;
    stage = cloth ? 'sureHelp' : 'free';
    words.textContent = t(stage);
    dirty = true;
    w.shadows();
  });
  sureButton.addEventListener('click', () => {
    cloth = !cloth;
    sureButton.setAttribute('aria-pressed', String(cloth));
    stage = cloth ? 'sureHelp' : 'free';
    speakPage();
  });
  const ask = (nx: number, ny: number) => {
    const part = pick(w.parts, w.rayAt(nx, ny), rise, { x: w.uniforms.eye.value.x, z: w.uniforms.eye.value.y });
    if (part) showCard(part.kind);
  };
  canvas.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); ask(0, 0); }
  });
  // The rising begins where they stood when they began to hold.
  w.uniforms.eye.value.set(x, z);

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

  let drag: { id: number; x: number; y: number; far: number } | null = null;
  canvas.addEventListener('pointerdown', (e) => {
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0 };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (drag?.id !== e.pointerId) return;
    const k = 2.2 / Math.max(innerWidth, innerHeight);
    yaw += (e.clientX - drag.x) * k;
    pitch = clamp(pitch + (e.clientY - drag.y) * k, -0.9, 1.1);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, far: drag.far + Math.abs(e.movementX) + Math.abs(e.movementY) };
    dirty = true;
  });
  // A touch that did not travel is a question.
  canvas.addEventListener('pointerup', (e) => {
    if (drag && drag.far < 8) ask((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
    drag = null;
  });
  canvas.addEventListener('pointercancel', () => { drag = null; });

  if (query.get('know') === '1') { cloth = true; know = 1; sureButton.setAttribute('aria-pressed', 'true'); stage = 'sureHelp'; }
  if (fixed !== null) free();
  speakPage();

  let last = performance.now();
  const frame = (now: number) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (fixed === null && controls.hidden) {
      // It can be let go at any moment, and it sinks back as it came.
      const next = clamp(rise + ((held ? 1 : -1) * dt) / SECONDS);
      if (next !== rise) {
        rise = next;
        dirty = true;
        w.shadows();
        if (rise === 1 && stage !== 'risen') { stage = 'risen'; speakPage(); free(); }
      }
    }
    const want = cloth ? 1 : 0;
    if (know !== want) {
      know = matchMedia('(prefers-reduced-motion: reduce)').matches ? want : clamp(know + (want > know ? dt : -dt) / 0.8);
      dirty = true;
    }
    sound?.update(rise, held);
    if (dirty) {
      w.uniforms.rise.value = rise;
      w.uniforms.know.value = know;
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
