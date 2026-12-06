// Language gate: water surface, piano-key language links, "last used" marker.
import { playNote, sound } from "./modules/audio.js";
import { $$, store } from "./modules/store.js";
import { applyStoredTheme } from "./modules/ui.js";
import { initWater } from "./modules/water.js";

applyStoredTheme();
initWater(document.querySelector("[data-water]"));

const last = store.get("lang");
$$("[data-lang-link]").forEach((a) => {
  if (a.dataset.langLink === last) a.querySelector("[data-last-used]")?.removeAttribute("hidden");
  a.addEventListener("pointerdown", () => {
    sound.unlock();
    playNote(Number(a.dataset.note), { velocity: 0.7 });
  });
  a.addEventListener("click", () => store.set("lang", a.dataset.langLink));
});
