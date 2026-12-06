// Language gate: water surface, piano-key language links, "last used" marker.
import { playNote, sound } from "./modules/audio.js?v=eecfb829";
import { $$, store } from "./modules/store.js?v=eecfb829";
import { applyStoredTheme } from "./modules/ui.js?v=eecfb829";
import { initWater } from "./modules/water.js?v=eecfb829";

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
