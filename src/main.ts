import './style.css';
import { START, H } from './core/monastery.ts';
import { hit } from './core/pick.ts';
import { placeAt } from './core/places.ts';
import { clamp } from './core/rise.ts';
import { TEMPLE, viewpoints } from './core/precinct.ts';
import { nearestStone, STONES } from './core/stones.ts';
import { TOUR } from './core/tour.ts';
import { ground, type Walker } from './core/walk.ts';
import { type Key, type Lang, say } from './strings.ts';
import { makeSheet } from './view/sheet.ts';
import { makeSound, type Sound } from './view/sound.ts';
import { EYE, type Hour, makeWorld } from './view/world.ts';

const query = new URLSearchParams(location.search);
if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('sw.js').catch(() => {});
/** Seconds of holding from ruin to whole. */
const SECONDS = 9;
/** Metres a second on foot: a stroll. */
const PACE = 1.9;
const SITTING = 0.95;
const DWELL = 16;

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const canvas = $<HTMLCanvasElement>('world');
const holdButton = $('hold'), langButton = $('lang'), words = $('words'), controls = $('controls'), tourBar = $('tour'), fade = $('fade');
const slider = $<HTMLInputElement>('slider');

const stored = () => { try { return localStorage.getItem('nalanda-lang'); } catch { return null; } };
let lang: Lang = (query.get('lang') ?? stored()) === 'en' ? 'en' : 'hi';
const t = (key: Key) => say(key, lang);
let message: Key = 'holdHelp';
let cloth = query.get('know') === '1';
let hour: Hour = (['noon', 'evening', 'night'] as const).find((h) => h === query.get('hour')) ?? 'dawn';
const sheet = makeSheet($('legend'), $<HTMLDialogElement>('card'), () => lang);

let fading = 0;
function tell(key: Key) {
  message = key;
  words.textContent = t(key);
  // How to walk is said for a while, then leaves the picture to them (screen readers have heard it).
  clearTimeout(fading);
  words.classList.remove('gone');
  if (key === 'walkHelp') fading = window.setTimeout(() => words.classList.add('gone'), 12000);
}

let muted = (() => { try { return localStorage.getItem('nalanda-mute') === '1'; } catch { return false; } })();
let paused = false;
let folded = false;
/** The buttons whose words change with what they would do. */
function speakButtons() {
  $('mute').textContent = t(muted ? 'soundOn' : 'soundOff');
  $('pause').textContent = t(paused ? 'paused' : 'pause');
  $('pause').setAttribute('aria-pressed', String(paused));
  $('fold').setAttribute('aria-label', t(folded ? 'unfold' : 'fold'));
  $('fold').setAttribute('aria-expanded', String(!folded));
}

let saying: Key | null = null;
let hushed = 0;
/** A line that shows for a while and goes; a screen reader hears it once. */
function murmur(key: Key | null, ms = 3500) {
  clearTimeout(hushed);
  saying = key;
  const line = $('where');
  line.classList.toggle('on', !!key);
  if (!key) return;
  line.textContent = t(key);
  hushed = window.setTimeout(() => line.classList.remove('on'), ms);
}

function speakPage() {
  document.documentElement.lang = lang;
  document.title = t('title');
  canvas.setAttribute('aria-label', t('view'));
  words.textContent = t(message);
  if (saying) $('where').textContent = t(saying);
  holdButton.replaceChildren(t('hold'), document.createElement('i'));
  slider.setAttribute('aria-label', t('slider'));
  $('age').setAttribute('aria-label', t('templeSlider'));
  $('age-label').textContent = t('templeSlider');
  $('sure').textContent = t('sure');
  $('led').textContent = t('led');
  $('listen').textContent = t('listen');
  $('sit').textContent = t('sit');
  $('court').textContent = t('toCourt');
  $('hour').textContent = `${t(hour)} ◐`;
  $('hour').setAttribute('aria-label', `${t('hour')}: ${t(hour)}`);
  $('onward').textContent = t('onward');
  $('stop').textContent = t('stopLed');
  langButton.textContent = t('otherLang');
  langButton.lang = lang === 'hi' ? 'en' : 'hi';
  sheet.legend(cloth);
  $('lead-first').textContent = t('led');
  speakButtons();
  const page = $('plain');
  if (!page.hidden) sheet.plain(page);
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
  message = 'noWebGL';
  for (const id of ['world', 'leaf', 'mute']) $(id).hidden = true;
  $('plain').hidden = false;
  document.body.classList.add('flat');
}
$('fold').onclick = () => {
  folded = !folded;
  $('leaf').classList.toggle('folded', folded);
  speakButtons();
};
speakPage();
if (world) run(world);

function run(w: ReturnType<typeof makeWorld>) {
  sheet.standing(w.parts);
  const number = (name: string, otherwise: number) => (query.has(name) ? Number(query.get(name)) : otherwise);
  const fixed = query.has('rise') ? number('rise', 0) : null;
  let rise = fixed ?? 0;
  let know = cloth ? 1 : 0;
  let yaw = number('yaw', START.yaw), pitch = number('pitch', START.pitch);
  let held = false;
  /** Set by one tap: the walls rise by themselves, for someone who cannot keep a button down. */
  let raising = false;
  let wasRaising = false, pressedAt = 0, released = -1000;
  let sound: Sound | undefined;
  let dirty = true;
  let sitting = 0; // seconds, while sitting
  let tour: { at: number; left: number; moving: boolean } | null = null;
  let target: { x: number; z: number } | null = null;
  const keys = new Set<string>();
  const eye = { x: number('x', START.x), z: number('z', START.z) };
  /** Which of the temple's buildings is shown, 1 (oldest) to 7 (all of them). */
  let age = number('age', 7);
  let at: Walker = { x: eye.x, y: 0, z: eye.z };
  let height = EYE;
  let land = ground(w.parts, rise, eye, age);
  w.uniforms.eye.value.set(eye.x, eye.z);

  /** The walls have changed: what can be walked on has too. */
  const rebuild = (shadows = true) => {
    w.uniforms.eye.value.set(eye.x, eye.z);
    land = ground(w.parts, rise, eye, age);
    at = land.settle(at);
    if (shadows) w.shadows();
    dirty = true;
  };
  const listen = () => {
    if (muted) return;
    sound ??= makeSound();
    sound?.resume();
  };

  $('mute').addEventListener('click', () => {
    muted = !muted;
    try { localStorage.setItem('nalanda-mute', muted ? '1' : '0'); } catch { /* remembered for this visit only */ }
    if (!muted) listen();
    sound?.mute(muted);
    speakButtons();
  });

  /** The wave begins beside wherever they are when the ruin first stirs. */
  const stir = () => {
    if (rise !== 0) return;
    eye.x = at.x;
    eye.z = at.z;
    rebuild();
  };
  /** A tap, or a screen reader's or switch's click, raises the walls; another lets them sink. */
  const tap = (on: boolean) => {
    raising = on;
    if (on) { listen(); stir(); }
    tell(on ? 'raising' : 'holdHelp');
  };

  /** Once they have seen the walls rise, the button becomes a strip they can leave anywhere. */
  const open = () => {
    if (!controls.hidden) return;
    press(false);
    const had = document.activeElement === holdButton;
    holdButton.hidden = true;
    $('lead-first').hidden = true;
    controls.hidden = false;
    slider.value = String(Math.round(rise * 100));
    if (message === 'holdHelp' || message === 'raising') tell('walkHelp');
    if (had) slider.focus({ preventScroll: true });
  };
  const press = (on: boolean, let_go = false) => {
    if (on === held) return;
    held = on;
    holdButton.classList.toggle('down', on);
    if (!on) {
      released = performance.now();
      if (let_go && released - pressedAt < 350) tap(!wasRaising);
      return;
    }
    pressedAt = performance.now();
    wasRaising = raising;
    raising = false;
    listen();
    stir();
  };
  holdButton.addEventListener('click', () => {
    // A finger or a key has already been answered; this is for a click that came with neither.
    if (!held && performance.now() - released > 200) tap(!raising);
  });
  holdButton.addEventListener('pointerdown', (e) => { holdButton.setPointerCapture(e.pointerId); press(true); });
  holdButton.addEventListener('pointerup', () => press(false, true));
  for (const type of ['pointercancel', 'lostpointercapture'] as const) holdButton.addEventListener(type, () => press(false));
  holdButton.addEventListener('contextmenu', (e) => e.preventDefault());

  slider.addEventListener('input', () => {
    if (Number(slider.value) > 0) stir();
    rise = Number(slider.value) / 100;
    tell(cloth ? 'sureHelp' : 'walkHelp');
    rebuild();
  });
  const drape = (on: boolean) => {
    cloth = on;
    $('sure').setAttribute('aria-pressed', String(cloth));
    sheet.legend(cloth);
    dirty = true;
  };
  /** What the visitor had chosen, while the led walk shows the drawing for one stop. */
  let chosen: boolean | null = null;
  const undrape = () => {
    if (chosen !== null) drape(chosen);
    chosen = null;
  };
  $('sure').setAttribute('aria-pressed', String(cloth));
  $('sure').addEventListener('click', () => {
    drape(!cloth);
    tell(cloth ? 'sureHelp' : 'walkHelp');
  });
  const ages = $<HTMLInputElement>('age');
  ages.addEventListener('input', () => {
    age = Number(ages.value);
    // Its buildings can only be told apart when they are whole.
    if (rise < 1) { rise = 1; slider.value = '100'; }
    words.textContent = t('templeAge').replace('{n}', String(age));
    const before = at;
    rebuild();
    // A building has grown over them: set them down far enough off to see it, and turn them to it.
    if (Math.hypot(at.x - before.x, at.z - before.z) > 1) {
      const clear = viewpoints(age, before).find((p) => land.free(p.x, p.z, 0) !== null);
      if (clear) at = { x: clear.x, y: land.free(clear.x, clear.z, 0)!, z: clear.z };
      yaw = Math.atan2(at.x - TEMPLE.x, at.z - TEMPLE.z);
      pitch = 0.3;
      height = at.y + EYE;
    }
  });
  $('hour').addEventListener('click', () => {
    const order: Hour[] = ['dawn', 'noon', 'evening', 'night'];
    hour = order[(order.indexOf(hour) + 1) % order.length]!;
    w.setHour(hour);
    speakPage();
    dirty = true;
  });

  const stand = (x: number, z: number, floor = 0) => {
    target = null;
    at = land.settle({ x, y: floor * H, z });
    height = at.y + EYE;
    dirty = true;
  };
  $('listen').addEventListener('click', () => sheet.stones());
  $('court').addEventListener('click', () => {
    stand(-8, 2);
    yaw = -1.57;
    pitch = 0.05;
    tell('walkHelp');
  });

  // Being led: the dark comes, they are somewhere else, the light comes. Nothing ever moves under them.
  const show = (i: number) => {
    const s = TOUR[i]!;
    tour = { at: i, left: DWELL, moving: true };
    fade.classList.add('on');
    setTimeout(() => {
      if (tour?.at !== i) return;
      if (rise < 1 && !(raising && i === 0)) { raising = false; rise = 1; slider.value = '100'; rebuild(); }
      stand(s.x, s.z, s.floor);
      w.setHour(s.hour ?? hour);
      undrape();
      if (s.drawing) { chosen = cloth; drape(true); }
      yaw = s.yaw;
      pitch = s.pitch;
      tell(s.says);
      tour.moving = false;
      fade.classList.remove('on');
      if (s.sit) {
        endTour();
        sitDown(s.hour, s.says);
      }
    }, 700);
  };
  const endTour = () => {
    tour = null;
    raising = false;
    undrape();
    slider.value = String(Math.round(rise * 100));
    tourBar.hidden = true;
    controls.hidden = false;
  };
  const stopTour = () => {
    if (!tour) return;
    endTour();
    w.setHour(hour);
    dirty = true;
    fade.classList.remove('on');
    tell('walkHelp');
    $('led').focus({ preventScroll: true });
  };
  const lead = () => {
    listen();
    controls.hidden = true;
    tourBar.hidden = false;
    pause(false);
    $('onward').focus({ preventScroll: true });
    show(0);
  };
  const pause = (on: boolean) => {
    paused = on;
    speakButtons();
  };
  $('pause').addEventListener('click', () => pause(!paused));
  $('led').addEventListener('click', lead);
  // Offered before anything has risen: the first stop then lets them watch the walls come up.
  $('lead-first').addEventListener('click', () => {
    const slowly = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    stir();
    open();
    raising = slowly && rise < 1;
    lead();
  });
  $('onward').addEventListener('click', () => {
    if (!tour) return;
    pause(false);
    if (tour.at + 1 < TOUR.length) show(tour.at + 1);
    else stopTour();
  });
  $('stop').addEventListener('click', stopTour);

  /** The light they sit in: their own, unless the led walk has brought them to another. */
  let seat: Hour = hour;
  const sitDown = (light: Hour = hour, says: Key = 'sitting') => {
    listen();
    seat = light;
    sitting = 0.001;
    sunMoved = 0;
    target = null;
    document.body.classList.add('sitting');
    tell(says);
    // The strip is put away, so the words are said above, and go.
    murmur(says, 9000);
    w.setHour(seat);
    dirty = true;
    canvas.focus({ preventScroll: true });
    pitch = clamp(pitch, -0.1, 0.25);
  };
  const standUp = () => {
    sitting = 0;
    document.body.classList.remove('sitting');
    murmur(null);
    tell('walkHelp');
    w.setHour(hour);
    dirty = true;
    $('sit').focus({ preventScroll: true });
  };
  $('sit').addEventListener('click', (e) => { e.stopPropagation(); sitDown(); });
  let sunMoved = 0;

  const moving: Record<string, [number, number, number]> = {
    // forward, sideways, turn
    ArrowUp: [1, 0, 0], KeyW: [1, 0, 0], ArrowDown: [-1, 0, 0], KeyS: [-1, 0, 0], KeyA: [0, -1, 0], KeyD: [0, 1, 0],
    ArrowLeft: [0, 0, 1], KeyQ: [0, 0, 1], ArrowRight: [0, 0, -1], KeyE: [0, 0, -1],
  };
  addEventListener('keydown', (e) => {
    if (sitting) {
      if (e.code !== 'Tab') { e.preventDefault(); standUp(); }
      return;
    }
    if (sheet.open() || e.target === slider) return;
    // Any other button keeps its own keys: Space on "Lead me" or "Sound off" must press that.
    const onPage = e.target === holdButton || e.target === canvas || e.target === document.body;
    if (!holdButton.hidden && onPage && (e.code === 'Space' || (e.code === 'Enter' && e.target === holdButton))) {
      e.preventDefault();
      if (!e.repeat) press(true);
    } else if (e.code === 'Escape') stopTour();
    else if (tour && e.code === 'Space' && e.target === canvas) { e.preventDefault(); pause(!paused); }
    else if (e.code === 'Enter' && e.target === canvas) { e.preventDefault(); ask(0, 0, true); }
    else if (e.code === 'KeyP' || e.code === 'PageUp') { pitch = clamp(pitch + 0.1, -0.9, 1.1); dirty = true; }
    else if (e.code === 'KeyL' || e.code === 'PageDown') { pitch = clamp(pitch - 0.1, -0.9, 1.1); dirty = true; }
    else if (moving[e.code] && !tour) {
      e.preventDefault();
      target = null;
      keys.add(e.code);
    }
  });
  addEventListener('keyup', (e) => {
    keys.delete(e.code);
    if (e.code === 'Space' || e.code === 'Enter') press(false, true);
  });
  addEventListener('blur', () => { press(false); keys.clear(); });

  /** A touch on the picture: a question while the cloth is on, otherwise "take me there". */
  function ask(nx: number, ny: number, asking = false) {
    const ray = w.rayAt(nx, ny);
    const found = hit(w.parts, ray, rise, eye, age);
    if (found?.part.kind === 'listeningStone' && !cloth) {
      sheet.stone(nearestStone((found.part.x0 + found.part.x1) / 2, (found.part.z0 + found.part.z1) / 2));
      return;
    }
    if (cloth || asking) {
      if (found) sheet.show(found.part.kind);
      return;
    }
    if (tour) return;
    // Where the finger points on the ground; a wall stops them short of it.
    const far = found ? found.far : ray.dy < 0 ? (at.y - ray.y) / ray.dy : 0;
    if (far > 0) target = { x: ray.x + ray.dx * Math.min(far, 30), z: ray.z + ray.dz * Math.min(far, 30) };
  }
  let drag: { id: number; x: number; y: number; far: number; held: boolean } | null = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (sitting) { standUp(); return; }
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0, held: paused };
    // Any touch holds the led walk where it is.
    if (tour) pause(true);
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (drag?.id !== e.pointerId) return;
    const k = 2.2 / Math.max(innerWidth, innerHeight);
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    yaw += dx * k;
    pitch = clamp(pitch + dy * k, -0.9, 1.1);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, far: drag.far + Math.abs(dx) + Math.abs(dy), held: drag.held };
    dirty = true;
  });
  canvas.addEventListener('pointerup', (e) => {
    // A touch that did not travel.
    // A second touch lets it go on.
    if (tour && drag?.held && drag.far < 8) pause(false);
    else if (drag && drag.far < 8) ask((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
    drag = null;
  });
  canvas.addEventListener('pointercancel', () => { drag = null; });

  let ratio = 1.75;
  const fit = () => {
    w.resize(innerWidth, innerHeight, Math.min(devicePixelRatio, ratio));
    dirty = true;
  };
  addEventListener('resize', fit);
  fit();
  w.setHour(hour);
  if (cloth) message = 'sureHelp';
  if (fixed !== null) {
    open();
    at = land.settle(at);
  }
  speakPage();

  function walk(dt: number) {
    let forward = 0, side = 0, turn = 0;
    for (const k of keys) {
      const [f, s, r] = moving[k]!;
      forward += f;
      side += s;
      turn += r;
    }
    if (turn) { yaw += clamp(turn, -1, 1) * 1.3 * dt; dirty = true; }
    const before = at;
    if (forward || side) {
      const step = (PACE * dt) / Math.hypot(forward, side);
      const sin = Math.sin(yaw), cos = Math.cos(yaw);
      at = land.move(at, (-sin * forward + cos * side) * step, (-cos * forward - sin * side) * step);
    } else if (target) {
      const dx = target.x - at.x, dz = target.z - at.z, d = Math.hypot(dx, dz);
      const step = Math.min(d, PACE * dt);
      if (d > 0.3) at = land.move(at, (dx / d) * step, (dz / d) * step);
      if (d <= 0.3 || Math.hypot(at.x - before.x, at.z - before.z) < step * 0.1) target = null;
    }
    const want = at.y + (sitting ? SITTING : EYE);
    if (at !== before || Math.abs(height - want) > 0.002) {
      // Coming down from a floor that has sunk away is slow enough to follow.
      height += (want - height) * Math.min(1, dt * (sitting ? 2 : height - want > 0.6 ? 2.5 : 10));
      dirty = true;
    }
  }

  let nearTemple = false;
  const temple = () => {
    const near = Math.hypot(at.x - TEMPLE.x, at.z - TEMPLE.z) < 55;
    if (near === nearTemple) return;
    nearTemple = near;
    $('ages').hidden = !near;
    if (!near && age !== 7) { age = 7; ages.value = '7'; rebuild(); }
  };

  // A slow phone gets a smaller picture, then no shadows. Judged only on frames that were drawn.
  let quality = 0, slow = 0, seen = 0;
  const judge = (ms: number) => {
    seen++;
    slow += ms;
    if (seen < 40 || quality >= 2) return;
    if (slow / seen > 42) {
      quality++;
      if (quality === 1) { ratio = 1; fit(); }
      else { w.renderer.shadowMap.enabled = false; w.shadows(); w.recompile(); }
      dirty = true;
    }
    seen = slow = 0;
  };
  let drewLast = false;

  let frames = 0;
  let last = performance.now();
  let place = placeAt(at.x, at.y, at.z);
  // Not for the stone they happen to start beside.
  let ringing = STONES.find((s) => Math.hypot(s.x - at.x, s.z - at.z) < 3.5)?.id ?? '';
  let breathed = 0, breath = 1, breatheUntil = 0;
  const frame = (now: number) => {
    const dt = clamp((now - last) / 1000, 0, 0.1);
    if (drewLast && now - last < 500) judge(now - last);
    drewLast = dirty;
    last = now;
    if (fixed === null && (tour ? raising && !tour.moving : controls.hidden)) {
      // It can be let go at any moment, and it sinks back as it came.
      const next = clamp(rise + ((held || raising ? 1 : -1) * dt) / SECONDS);
      if (next !== rise) {
        rise = next;
        // Drawing the shadows again is the dear part: every third frame is enough while walls move.
        rebuild(++frames % 3 === 0 || rise === 0 || rise === 1);
        if (rise === 1) {
          raising = false;
          slider.value = '100';
          if (!tour) { tell('risen'); open(); }
        }
      }
    }
    const want = cloth ? 1 : 0;
    if (know !== want) {
      know = matchMedia('(prefers-reduced-motion: reduce)').matches ? want : clamp(know + (want > know ? dt : -dt) / 0.8);
      dirty = true;
    }
    walk(dt);
    temple();
    if (tour && !tour.moving && !paused && !sheet.open()) {
      tour.left -= dt;
      if (tour.left <= 0 && tour.at + 1 < TOUR.length) show(tour.at + 1);
    }
    if (sitting) {
      sitting += dt;
      // The sun goes on, slowly.
      if (sitting - sunMoved > 4 || sunMoved > sitting) {
        sunMoved = sitting;
        w.setHour(seat, Math.min(1, sitting / 600));
        dirty = true;
      }
    }
    // A stone they come near lets them know it is there: its light breathes, and it gives one note.
    const stone = nearestStone(at.x, at.z);
    const off = Math.hypot(stone.x - at.x, stone.z - at.z);
    if (off < 3.5 && ringing !== stone.id) {
      ringing = stone.id;
      breatheUntil = now + 7000;
      if (!muted) sound?.chime();
    } else if (off > 6 && ringing === stone.id) ringing = '';
    if (now < breatheUntil && !know && now - breathed > 120 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      breathed = now;
      breath = 0.5 + 0.5 * Math.sin(now / 700);
      dirty = true;
    }
    // Coming somewhere new on their own feet, they are told its name.
    const here = placeAt(at.x, at.y, at.z);
    if (here !== place) {
      place = here;
      if (!tour && !sitting && !controls.hidden) murmur(here);
    }
    sound?.update(rise, held || raising, !!sitting);
    if (dirty) {
      w.uniforms.rise.value = rise;
      w.uniforms.know.value = know;
      w.uniforms.age.value = age;
      w.glow(breath, know, rise);
      w.camera.position.set(at.x, height, at.z);
      w.camera.rotation.set(pitch, yaw, 0);
      holdButton.style.setProperty('--rise', rise.toFixed(3));
      w.draw();
      dirty = false;
      document.body.dataset.quality = String(quality);
      document.body.dataset.cost = `${w.renderer.info.render.triangles} ${w.renderer.info.render.calls}`;
      document.body.dataset.drawn = rise.toFixed(2);
      document.body.dataset.at = `${at.x.toFixed(2)} ${at.y.toFixed(2)} ${at.z.toFixed(2)}`;
    }
    requestAnimationFrame(frame);
  };
  w.shadows();
  requestAnimationFrame(frame);
}
