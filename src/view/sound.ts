// All sound is made here. Outside: wind and birds. As the walls rise, the outside closes: the birds
// grow dull, and a court's echo comes in. While the walls grow there is the small knock of brick on brick.
import { clamp, riseAt } from '../core/rise.ts';

/** How shut in a person feels who stands where the rising began. */
export const enclosure = (rise: number) => riseAt(rise, 0);

function noiseBuffer(ctx: BaseAudioContext, seconds: number, decay = 0) {
  const b = ctx.createBuffer(2, Math.ceil(seconds * ctx.sampleRate), ctx.sampleRate);
  let seed = 7;
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < d.length; i++) {
      seed = (seed * 16807 + c) % 2147483647;
      d[i] = (seed / 1073741823 - 1) * (decay ? Math.pow(1 - i / d.length, decay) : 1);
    }
  }
  return b;
}

export function makeScene(ctx: BaseAudioContext) {
  const master = ctx.createGain();
  master.gain.value = 0.7;
  master.connect(ctx.destination);

  // Everything from outside the walls passes this.
  const outside = ctx.createBiquadFilter();
  outside.type = 'lowpass';
  outside.frequency.value = 16000;
  const outsideLevel = ctx.createGain();
  outside.connect(outsideLevel).connect(master);

  const room = ctx.createConvolver();
  room.buffer = noiseBuffer(ctx, 1.6, 3.2);
  const roomLevel = ctx.createGain();
  roomLevel.gain.value = 0;
  room.connect(roomLevel).connect(master);

  const wind = ctx.createBufferSource();
  wind.buffer = noiseBuffer(ctx, 4);
  wind.loop = true;
  const windBand = ctx.createBiquadFilter();
  windBand.type = 'bandpass';
  windBand.frequency.value = 420;
  windBand.Q.value = 0.5;
  const windLevel = ctx.createGain();
  windLevel.gain.value = 0.09;
  // The wind breathes.
  const breath = ctx.createOscillator(), depth = ctx.createGain();
  breath.frequency.value = 0.11;
  depth.gain.value = 0.035;
  breath.connect(depth).connect(windLevel.gain);
  breath.start();
  wind.connect(windBand).connect(windLevel).connect(outside);
  wind.start();

  /** One whistled note, gliding. */
  function note(t: number, from: number, to: number, length: number, level: number, into: AudioNode) {
    const o = ctx.createOscillator(), e = ctx.createGain();
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + length);
    e.gain.setValueAtTime(0, t);
    e.gain.linearRampToValueAtTime(level, t + length * 0.25);
    e.gain.linearRampToValueAtTime(0, t + length);
    o.connect(e).connect(into);
    o.start(t);
    o.stop(t + length + 0.02);
  }
  const myna = (t: number) => {
    for (let i = 0; i < 5; i++) note(t + i * 0.13, 2200 + (i % 3) * 500, 1700 + (i % 2) * 900, 0.09, 0.05, outside);
  };
  const koel = (t: number) => {
    for (let i = 0; i < 3; i++) {
      note(t + i * 0.95, 720 + i * 45, 760 + i * 45, 0.2, 0.05, outside);
      note(t + i * 0.95 + 0.27, 900 + i * 55, 1180 + i * 70, 0.38, 0.065, outside);
    }
  };
  /** A brick settling on the one below: heard close, with the court's echo. */
  function knock(t: number, level: number) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), e = ctx.createGain();
    s.buffer = noiseBuffer(ctx, 0.08, 4);
    f.type = 'bandpass';
    f.frequency.value = 260 + ((t * 977) % 420);
    f.Q.value = 2.5;
    e.gain.value = level;
    s.connect(f).connect(e);
    e.connect(master);
    e.connect(room);
    s.start(t);
  }

  function set(rise: number, t = ctx.currentTime) {
    const shut = enclosure(rise);
    outside.frequency.setTargetAtTime(16000 * Math.pow(1100 / 16000, shut), t, 0.15);
    outsideLevel.gain.setTargetAtTime(1 - 0.45 * shut, t, 0.15);
    roomLevel.gain.setTargetAtTime(clamp(shut) * 0.9, t, 0.2);
    windBand.frequency.setTargetAtTime(420 - 190 * shut, t, 0.3);
  }

  /** A stiff broom, three strokes, somewhere across the court. */
  function broom(t: number) {
    for (let i = 0; i < 3; i++) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), e = ctx.createGain();
      const at = t + i * 0.9;
      s.buffer = noiseBuffer(ctx, 0.6);
      f.type = 'bandpass';
      f.frequency.setValueAtTime(3200, at);
      f.frequency.exponentialRampToValueAtTime(1700, at + 0.5);
      f.Q.value = 1.2;
      e.gain.setValueAtTime(0, at);
      e.gain.linearRampToValueAtTime(0.06, at + 0.18);
      e.gain.linearRampToValueAtTime(0, at + 0.55);
      s.connect(f).connect(e).connect(outside);
      e.connect(room);
      s.start(at);
    }
  }
  const pigeon = (t: number) => {
    for (let i = 0; i < 3; i++) note(t + i * 0.5, 430, 360, 0.36, 0.05, outside);
  };

  /** One soft struck note, for coming near a listening stone. */
  function chime(t: number) {
    for (const [hz, level, long] of [[392, 0.09, 2.8], [587, 0.035, 2], [1176, 0.012, 1.1]] as const) {
      const o = ctx.createOscillator(), e = ctx.createGain();
      o.frequency.value = hz;
      e.gain.setValueAtTime(0, t);
      e.gain.linearRampToValueAtTime(level, t + 0.04);
      e.gain.exponentialRampToValueAtTime(0.0005, t + long);
      o.connect(e);
      e.connect(master);
      e.connect(room);
      o.start(t);
      o.stop(t + long + 0.05);
    }
  }

  return { set, myna, koel, knock, broom, pigeon, chime };
}

export interface Sound { update: (rise: number, held: boolean, sitting?: boolean) => void; resume: () => void; mute: (off: boolean) => void; chime: () => void }

/** The live scene. Sound may only start after a touch, so call this from one. */
export function makeSound(): Sound | undefined {
  let ctx: AudioContext;
  try { ctx = new AudioContext(); } catch { return undefined; }
  const scene = makeScene(ctx);
  let bird = ctx.currentTime + 1;
  let turn = 0;
  let nextKnock = 0;
  let before = 0;
  let muted = false;
  const wake = () => void (document.hidden || muted ? ctx.suspend() : ctx.resume());
  document.addEventListener('visibilitychange', wake);
  return {
    resume: wake,
    chime: () => scene.chime(ctx.currentTime + 0.05),
    mute(off) { muted = off; wake(); },
    update(rise, held, sitting = false) {
      const t = ctx.currentTime;
      scene.set(rise);
      if (t > bird) {
        // Someone who sits long enough also hears the sweeping, and the pigeons come back.
        const calls = sitting ? [scene.myna, scene.broom, scene.pigeon, scene.koel] : [scene.myna, scene.koel, scene.myna];
        calls[turn % calls.length]!(t + 0.05);
        turn++;
        bird = t + 4 + ((turn * 2.3) % 5);
      }
      if (rise !== before && rise > 0 && rise < 1 && t > nextKnock) {
        scene.knock(t + 0.01, held ? 0.5 : 0.25);
        nextKnock = t + 0.07 + ((t * 613) % 0.11);
      }
      before = rise;
    },
  };
}
