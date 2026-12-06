// Album concept: intro sleeve, play/pause with a generated piano loop, sticky player,
// tracklist state and lyrics that light up while scrolling.
import { audioTime, playNote, sound } from "./audio.js?v=eecfb829";
import { $, $$, clamp, reducedMotion } from "./store.js?v=eecfb829";

/* intro ------------------------------------------------------------------- */
export function initIntro(onStart) {
  const intro = $("[data-intro]");
  if (!intro) return;
  let seen = false;
  try {
    seen = sessionStorage.getItem("asyl:intro") === "1";
    sessionStorage.setItem("asyl:intro", "1");
  } catch {
    /* no session storage: show the intro, it fades on its own */
  }
  if (seen || reducedMotion()) {
    intro.remove();
    return;
  }
  const close = (start) => {
    if (intro.classList.contains("out")) return;
    intro.classList.add("out");
    if (start) onStart?.();
    setTimeout(() => intro.remove(), 700);
  };
  intro.addEventListener("click", () => close(true));
  window.addEventListener("keydown", () => close(false), { once: true });
  intro.addEventListener("animationend", (e) => {
    if (e.animationName === "intro-out") intro.remove();
  });
}

/* generated music --------------------------------------------------------- */
// Am - F - C - G, arpeggiated, with a soft melody on top. Written for this site.
const CHORDS = [
  [45, 57, 60, 64], // A minor
  [41, 57, 60, 65], // F major
  [48, 55, 60, 64], // C major
  [43, 55, 59, 62], // G major
];
const MELODY = [76, 74, 72, 71, 72, 74, 76, 79, 77, 76, 74, 72, 71, 72, 74, 72];
const STEP = 0.32; // seconds per eighth note

function createLoop() {
  let timer = 0, next = 0, step = 0, running = false;
  function tick() {
    const now = audioTime();
    while (next < now + 0.6) {
      const bar = Math.floor(step / 8) % CHORDS.length;
      const c = CHORDS[bar];
      const pos = step % 8;
      const when = Math.max(0, next - now);
      if (pos === 0) playNote(c[0], { force: true, velocity: 0.45, when });
      const arp = [c[1], c[2], c[3], c[2]];
      playNote(arp[pos % 4] + (pos >= 4 ? 12 : 0), { force: true, velocity: 0.28, when });
      if (pos === 0 || pos === 4) playNote(MELODY[(step / 4) % MELODY.length], { force: true, velocity: 0.38, when: when + 0.01 });
      next += STEP;
      step++;
    }
  }
  return {
    get running() { return running; },
    start() {
      if (running) return;
      sound.unlock();
      running = true;
      next = audioTime() + 0.08;
      tick();
      timer = setInterval(tick, 150);
    },
    stop() {
      running = false;
      clearInterval(timer);
    },
  };
}

/* player + tracklist ------------------------------------------------------ */
export function initPlayer(i18n) {
  const root = document.documentElement;
  const loop = createLoop();
  const buttons = $$("[data-play]");
  const setPlaying = (on) => {
    on ? loop.start() : loop.stop();
    root.classList.toggle("is-playing", on);
    buttons.forEach((b) => {
      b.setAttribute("aria-pressed", String(on));
      b.setAttribute("aria-label", on ? b.dataset.labelPause : b.dataset.labelPlay);
    });
  };
  buttons.forEach((b) => b.addEventListener("click", () => setPlaying(!loop.running)));
  document.addEventListener("visibilitychange", () => document.hidden && loop.running && setPlaying(false));

  const player = $("[data-player]");
  const title = $("[data-player-title]");
  const seek = $("[data-seek]");
  const tracks = i18n.tracks || [];
  const present = tracks.map((t, i) => ({ t, i, el: document.getElementById(t.id) })).filter((x) => x.el);
  const links = $$(".track");
  const hero = $("#top");
  let current = -1;

  const go = (i) => {
    const t = tracks[clamp(i, 0, tracks.length - 1)];
    if (!t) return;
    const el = document.getElementById(t.id);
    if (el) el.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" });
    else location.href = `${t.page}#${t.id}`;
  };
  $("[data-player-prev]")?.addEventListener("click", () => go(current - 1));
  $("[data-player-next]")?.addEventListener("click", () => go(current + 1));

  function setCurrent(i) {
    if (i === current) return;
    current = i;
    const t = tracks[i];
    if (title && t) title.textContent = `${String(i + 1).padStart(2, "0")} · ${t.name}`;
    links.forEach((l, j) => l.classList.toggle("is-current", j === i));
  }

  let dragging = false;
  seek?.addEventListener("input", () => {
    dragging = true;
    const max = document.documentElement.scrollHeight - innerHeight;
    scrollTo({ top: (seek.value / 1000) * max });
    seek.style.setProperty("--v", seek.value / 10 + "%");
  });
  seek?.addEventListener("change", () => (dragging = false));

  return () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? scrollY / max : 0;
    if (seek && !dragging) {
      seek.value = Math.round(p * 1000);
      seek.style.setProperty("--v", (p * 100).toFixed(2) + "%");
    }
    player?.style.setProperty("--v", (p * 100).toFixed(2) + "%");
    if (player) {
      const show = scrollY > (hero ? hero.offsetHeight * 0.5 : 120) && innerHeight + scrollY < document.documentElement.scrollHeight - 40;
      player.classList.toggle("show", show);
      player.inert = !show; // R-08: off-screen controls leave the tab order
    }
    if (!present.length) return;
    let idx = present[0].i;
    const mid = innerHeight * 0.4;
    present.forEach((x) => {
      if (x.el.getBoundingClientRect().top <= mid) idx = x.i;
    });
    setCurrent(idx);
  };
}

/* lyrics ------------------------------------------------------------------ */
export function initLyrics() {
  const box = $("[data-lyrics]");
  if (!box) return null;
  const lines = $$(".lyric", box);
  box.classList.add("js");
  if (reducedMotion()) {
    box.classList.remove("js");
    return null;
  }
  let last = -1;
  return () => {
    const focus = innerHeight * 0.52;
    let on = -1;
    lines.forEach((l, i) => {
      if (l.getBoundingClientRect().top < focus) on = i;
    });
    if (on === last) return;
    last = on;
    lines.forEach((l, i) => {
      l.classList.toggle("is-on", i === on);
      l.classList.toggle("is-past", i < on);
    });
  };
}

