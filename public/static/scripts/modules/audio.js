// Small piano-like synthesiser on the Web Audio API.
// Additive synthesis (a few decaying partials) + a short generated reverb.
// Nothing is downloaded; the AudioContext is created on the first user gesture.
import { store } from "./store.js?v=eecfb829";

let ctx = null;
let master = null;
let enabled = store.get("sound", "on") !== "off";
const listeners = new Set();

function makeImpulse(context, seconds = 1.8, decay = 3) {
  const rate = context.sampleRate;
  const len = Math.floor(rate * seconds);
  const buf = context.createBuffer(2, len, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
}

function ensure() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  // never create audio before the visitor has interacted with the page
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.ratio.value = 4;
  master = ctx.createGain();
  master.gain.value = 0.55;
  const dry = ctx.createGain();
  dry.gain.value = 0.85;
  const wet = ctx.createGain();
  wet.gain.value = 0.22;
  const verb = ctx.createConvolver();
  verb.buffer = makeImpulse(ctx);
  master.connect(dry).connect(comp);
  master.connect(verb).connect(wet).connect(comp);
  comp.connect(ctx.destination);
  return ctx;
}

export const audioTime = () => (ctx ? ctx.currentTime : 0);

export const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

const PARTIALS = [
  [1, 1],
  [2, 0.42],
  [3, 0.2],
  [4, 0.11],
  [5, 0.06],
  [6, 0.035],
];

/**
 * Play one note.
 * @param {number} midi MIDI number (60 = C4)
 * @param {{velocity?: number, force?: boolean, when?: number}} opts
 *   force: play even when UI sound is muted (direct play on the piano itself).
 */
export function playNote(midi, { velocity = 0.8, force = false, when = 0 } = {}) {
  if (!enabled && !force) return;
  const c = ensure();
  if (!c) return;
  const t0 = c.currentTime + when;
  const f = midiToFreq(midi);
  // higher notes decay faster, like real strings
  const length = 2.6 - Math.min(1.8, (midi - 48) * 0.035);
  const out = c.createGain();
  out.gain.setValueAtTime(0, t0);
  out.gain.linearRampToValueAtTime(0.32 * velocity, t0 + 0.006);
  out.gain.exponentialRampToValueAtTime(0.12 * velocity, t0 + 0.25);
  out.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  const tone = c.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.setValueAtTime(Math.min(12000, f * 10), t0);
  tone.frequency.exponentialRampToValueAtTime(Math.max(600, f * 2), t0 + length * 0.6);
  tone.connect(out).connect(master);
  PARTIALS.forEach(([n, a], i) => {
    const o = c.createOscillator();
    o.type = i === 0 ? "triangle" : "sine";
    o.frequency.value = f * n * (1 + 0.0007 * n * n); // slight inharmonicity
    o.detune.value = (Math.random() - 0.5) * 4;
    const g = c.createGain();
    g.gain.setValueAtTime(a, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + length / (1 + i * 0.6));
    o.connect(g).connect(tone);
    o.start(t0);
    o.stop(t0 + length + 0.05);
  });
}

export const sound = {
  get enabled() {
    return enabled;
  },
  set(on) {
    enabled = !!on;
    store.set("sound", enabled ? "on" : "off");
    listeners.forEach((fn) => fn(enabled));
  },
  toggle() {
    this.set(!enabled);
    return enabled;
  },
  onChange(fn) {
    listeners.add(fn);
  },
  unlock: ensure,
};
