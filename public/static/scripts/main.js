// Entry point for language pages. Every feature is an enhancement:
// the content is complete static HTML and stays usable if this file fails to load.
import { playNote, sound } from "./modules/audio.js?v=eecfb829";
import { initIntro, initLyrics, initPlayer } from "./modules/album.js?v=eecfb829";
import { initGallery } from "./modules/gallery.js?v=eecfb829";
import { initPalette } from "./modules/palette.js?v=eecfb829";
import { initPiano } from "./modules/piano.js?v=eecfb829";
import { initScore } from "./modules/score.js?v=eecfb829";
import { $ } from "./modules/store.js?v=eecfb829";
import { initSwim } from "./modules/swim.js?v=eecfb829";
import {
  applyStoredTheme, confetti, initClock, initCursor, initEgg, initForm, initHeader, initLangs,
  initMagnetic, initNavSpy, initNoteLinks, initProjectFilter, initReveal, initScrollFx,
  initSoundToggle, initTheme, initTilt, toast, toggleTheme,
} from "./modules/ui.js?v=eecfb829";

applyStoredTheme();

let i18n;
try {
  i18n = JSON.parse(document.getElementById("i18n").textContent);
} catch {
  i18n = null;
}

function safe(name, fn) {
  try {
    return fn();
  } catch (err) {
    console.error(`[site] ${name} failed`, err);
    return null;
  }
}

document.documentElement.classList.add("js");

if (i18n) {
  const S = i18n.s;
  const G = i18n.groups;
  const headerTick = safe("header", initHeader);

  safe("theme", () => initTheme(S));
  safe("sound", () => initSoundToggle(S));
  safe("notes", initNoteLinks);
  safe("navspy", initNavSpy);
  const playerTick = safe("player", () => initPlayer(i18n));
  const lyricsTick = safe("lyrics", initLyrics);
  safe("intro", () => initIntro(() => { playNote(57, { force: true }); playNote(64, { force: true, when: 0.08 }); playNote(69, { force: true, when: 0.16 }); }));
  safe("scroll", () => initScrollFx([headerTick, playerTick, lyricsTick]));
  safe("reveal", initReveal);
  safe("cursor", initCursor);
  safe("magnetic", initMagnetic);
  safe("tilt", initTilt);
  safe("clock", () => initClock(i18n.lang));
  safe("langs", () => initLangs(i18n.lang));
  safe("score", () => initScore(i18n));
  safe("projects", initProjectFilter);
  safe("form", () => initForm(i18n));
  safe("swim", () => initSwim($("[data-swim]"), $("[data-laps]")));
  safe("gallery", () => initGallery(i18n));
  const piano = safe("piano", () => initPiano(i18n, toast));

  const home = $(".page-home") ? "" : "index.html";
  const go = (id) => {
    if (home) {
      location.href = `${home}#${id}`;
      return;
    }
    const el = document.getElementById(id);
    if (!el) {
      location.href = `index.html#${id}`;
      return;
    }
    el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    history.replaceState(null, "", `#${id}`);
  };

  const commands = [
    ...i18n.pages.map((pg, n) => ({ group: G.go, icon: String(n + 1).padStart(2, "0"), label: pg.name, run: () => go(pg.file.split("#")[1]) })),
    ...i18n.langs.filter((l) => l !== i18n.lang).map((l) => ({
      group: G.lang, icon: l.toUpperCase(), label: i18n.langNames[l], keywords: l,
      run: () => {
        const file = location.pathname.split("/").pop() || "index.html";
        location.href = `../${l}/${file}${location.hash}`;
      },
    })),
    { group: G.do, icon: "◐", label: S.cmd_theme, run: () => toggleTheme(null, S, onTheme) },
    { group: G.do, icon: "♪", label: S.cmd_sound, run: () => sound.toggle() },
    { group: G.do, icon: "♫", label: S.cmd_elise, run: () => (piano ? (go("piano"), setTimeout(piano.playElise, 500)) : (location.href = "index.html#piano")) },
    { group: G.do, icon: "↑", label: S.cmd_top, run: () => scrollTo({ top: 0, behavior: "smooth" }) },
    { group: G.do, icon: "§", label: S.cmd_privacy, run: () => (location.href = "privacy.html") },
    { group: G.do, icon: "↗", label: S.cmd_github, run: () => window.open(i18n.github, "_blank", "noopener") },
  ];
  safe("palette", () => initPalette(commands));

  safe("egg", () =>
    initEgg(() => {
      confetti();
      toast(S.egg, 3000);
      if (piano) setTimeout(piano.playElise, 300);
    })
  );

  // Hash links: move focus to the target section for keyboard and screen reader users
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href").slice(1);
    const target = id && document.getElementById(id);
    if (!target) return;
    setTimeout(() => {
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    }, 450);
  });
}
