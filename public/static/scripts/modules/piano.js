// Two-octave playable piano: pointer (with glissando), touch and physical keys.
// Records a phrase with timing, plays it back, and draws the notes on a mini staff.
import { playNote, sound } from "./audio.js?v=eecfb829";
import { $, $$ } from "./store.js?v=eecfb829";

const LETTER = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6]; // C C# D D# E F F# G G# A A# B -> letter index
const SHARP = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0];
const NAMES = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];

// Für Elise (L. van Beethoven, public domain), opening phrase. [midi, beats]
const ELISE = [
  [76, 1], [75, 1], [76, 1], [75, 1], [76, 1], [71, 1], [74, 1], [72, 1], [69, 3],
  [60, 1], [64, 1], [69, 1], [71, 3], [64, 1], [68, 1], [71, 1], [72, 3],
  [64, 1], [76, 1], [75, 1], [76, 1], [75, 1], [76, 1], [71, 1], [74, 1], [72, 1], [69, 3],
  [60, 1], [64, 1], [69, 1], [71, 3], [64, 1], [72, 1], [71, 1], [69, 4],
];
const BEAT = 185; // ms

export function initPiano(i18n, toast) {
  const root = $("[data-piano]");
  if (!root) return null;
  const keys = new Map($$(".pkey", root).map((k) => [Number(k.dataset.midi), k]));
  const staff = $("[data-mini-notes]");
  const btn = (a) => $(`[data-piano-act="${a}"]`);
  const recBtn = btn("record"), playBtn = btn("play"), clearBtn = btn("clear"), eliseBtn = btn("elise");
  const recLabel = $("[data-rec-label]");
  const S = i18n.s;

  let recording = false, recStart = 0, take = [], timers = [];
  let inView = false;
  const shown = [];

  function staffY(midi) {
    const step = Math.floor(midi / 12 - 1) * 7 + LETTER[midi % 12];
    return 70 - (step - 30) * 6; // bottom line E4 at 70px, 6px per diatonic step
  }

  function drawNote(midi) {
    if (!staff) return;
    const el = document.createElement("span");
    el.className = "mnote" + (SHARP[midi % 12] ? " sharp" : "");
    el.style.setProperty("--y", staffY(midi) + "px");
    staff.appendChild(el);
    shown.push(el);
    if (shown.length > 18) shown.shift().remove();
    shown.forEach((n, i) => n.style.setProperty("--x", `calc(5% + ${i} * 5%)`));
  }

  function press(midi, { record = true, label = true } = {}) {
    const k = keys.get(midi);
    playNote(midi, { force: true, velocity: 0.85 });
    drawNote(midi);
    if (k) {
      k.classList.add("down");
      clearTimeout(k._t);
      k._t = setTimeout(() => k.classList.remove("down"), 220);
      if (label) {
        const b = document.createElement("span");
        b.className = "burst";
        b.textContent = NAMES[midi % 12];
        k.appendChild(b);
        setTimeout(() => b.remove(), 1000);
      }
    }
    if (recording && record) take.push({ m: midi, t: performance.now() - recStart });
  }

  function stopPlayback() {
    timers.forEach(clearTimeout);
    timers = [];
    eliseBtn.classList.remove("is-playing");
    playBtn.classList.remove("is-playing");
  }

  function schedule(seq, button) {
    stopPlayback();
    sound.unlock();
    button?.classList.add("is-playing");
    seq.forEach(({ m, t }) => timers.push(setTimeout(() => press(m, { record: false }), t)));
    const end = seq.length ? seq[seq.length - 1].t + 600 : 0;
    timers.push(setTimeout(() => button?.classList.remove("is-playing"), end));
  }

  function playElise() {
    let t = 0;
    const seq = ELISE.map(([m, b]) => {
      const n = { m, t };
      t += b * BEAT;
      return n;
    });
    schedule(seq, eliseBtn);
  }

  function setRecording(on) {
    recording = on;
    recBtn.setAttribute("aria-pressed", String(on));
    recLabel.textContent = on ? recLabel.dataset.stop : recLabel.dataset.rec;
    if (on) {
      stopPlayback();
      take = [];
      recStart = performance.now();
      toast(S.rec_start);
    } else {
      if (take.length) {
        const t0 = take[0].t;
        take = take.map((n) => ({ m: n.m, t: n.t - t0 }));
        toast(S.rec_done.replace("{n}", take.length));
      } else toast(S.rec_empty);
    }
    playBtn.disabled = clearBtn.disabled = on || !take.length;
  }

  recBtn.addEventListener("click", () => setRecording(!recording));
  playBtn.addEventListener("click", () => (take.length ? schedule(take, playBtn) : toast(S.rec_empty)));
  clearBtn.addEventListener("click", () => {
    take = [];
    shown.splice(0).forEach((n) => n.remove());
    playBtn.disabled = clearBtn.disabled = true;
  });
  eliseBtn.addEventListener("click", playElise);

  // Pointer with glissando
  let downId = null, lastKey = null;
  const keyAt = (x, y) => document.elementFromPoint(x, y)?.closest?.(".pkey");
  root.addEventListener("pointerdown", (e) => {
    const k = e.target.closest(".pkey");
    if (!k) return;
    e.preventDefault();
    sound.unlock();
    downId = e.pointerId;
    lastKey = k;
    press(Number(k.dataset.midi));
  });
  root.addEventListener("pointermove", (e) => {
    if (downId !== e.pointerId) return;
    const k = keyAt(e.clientX, e.clientY);
    if (k && k !== lastKey && root.contains(k)) {
      lastKey = k;
      press(Number(k.dataset.midi), { label: false });
    }
  });
  const up = (e) => {
    if (downId === e.pointerId) downId = lastKey = null;
  };
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  // keyboard activation of a focused key (Enter / Space) comes in as click with detail 0
  root.addEventListener("click", (e) => {
    const k = e.target.closest(".pkey");
    if (k && e.detail === 0) press(Number(k.dataset.midi));
  });

  // Physical keys by position (event.code) so any layout works
  new IntersectionObserver(([en]) => (inView = en.isIntersecting), { threshold: 0.35 }).observe(root);
  const held = new Set();
  window.addEventListener("keydown", (e) => {
    // WCAG 2.1.4: letter keys play notes only while focus is inside the piano
    if (!inView || !root.contains(document.activeElement) || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || e.target.isContentEditable) return;
    if (document.querySelector("dialog[open]")) return;
    const midi = i18n.keyMap[e.code];
    if (midi === undefined) return;
    e.preventDefault();
    if (held.has(e.code)) return;
    held.add(e.code);
    press(midi);
  });
  window.addEventListener("keyup", (e) => held.delete(e.code));

  return { playElise, press };
}
