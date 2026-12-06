// Completed subjects as a musical score: filter by voice, open a note to read the course,
// switch between the score and an accessible list view.
import { playNote } from "./audio.js?v=eecfb829";
import { $, $$, store } from "./store.js?v=eecfb829";

export function initScore(i18n) {
  const ui = $("[data-score]");
  if (!ui) return;
  const notes = $$(".note", ui);
  const items = $$(".subject", ui);
  const chips = $$("[data-filter]", ui);
  const views = $$("[data-view]", ui);
  const detail = $("[data-score-detail]", ui);
  const dCat = $("[data-detail-cat]", ui), dT = $("[data-detail-t]", ui), dD = $("[data-detail-d]", ui);
  const staff = $(".staff", ui);
  const head = document.createElement("span");
  head.className = "staff__playhead";
  head.setAttribute("aria-hidden", "true");
  staff.appendChild(head);
  const COLORS = { prog: "var(--a1)", math: "var(--a2)", gen: "var(--a3)" };

  // drop the notes in when the staff scrolls into view
  ui.classList.add("pre-notes");
  new IntersectionObserver(
    ([en], obs) => {
      if (!en.isIntersecting) return;
      ui.classList.add("notes-in");
      requestAnimationFrame(() => ui.classList.remove("pre-notes"));
      setTimeout(() => ui.classList.remove("notes-in"), 1600);
      obs.disconnect();
    },
    { threshold: 0.3 }
  ).observe(staff);

  function open(note) {
    const id = note.dataset.subject;
    const s = i18n.subjects[id];
    notes.forEach((n) => n.classList.toggle("is-active", n === note));
    detail.style.setProperty("--c", COLORS[s.cat]);
    detail.classList.remove("swap");
    void detail.offsetWidth;
    detail.classList.add("swap");
    dCat.textContent = s.catName;
    dCat.classList.add("has-cat");
    dT.textContent = s.t;
    dD.textContent = s.d;
    head.style.setProperty("--px", note.style.getPropertyValue("--x"));
    head.classList.add("on");
    playNote(Number(note.dataset.midi));
  }

  notes.forEach((n) => n.addEventListener("click", () => open(n)));

  // arrow keys move between visible notes
  staff.addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    const visible = notes.filter((n) => !n.classList.contains("is-dim"));
    const i = visible.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    const next = visible[(i + (e.key === "ArrowRight" ? 1 : -1) + visible.length) % visible.length];
    next.focus();
    open(next);
  });

  function filter(cat) {
    chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.filter === cat)));
    notes.forEach((n) => {
      const off = cat !== "all" && n.dataset.cat !== cat;
      n.classList.toggle("is-dim", off);
      n.tabIndex = off ? -1 : 0;
      n.setAttribute("aria-hidden", String(off));
    });
    items.forEach((it) => (it.hidden = cat !== "all" && it.dataset.cat !== cat));
    const active = notes.find((n) => n.classList.contains("is-active"));
    if (active && active.classList.contains("is-dim")) {
      active.classList.remove("is-active");
      head.classList.remove("on");
    }
  }
  chips.forEach((c) => c.addEventListener("click", () => filter(c.dataset.filter)));

  function setView(v) {
    views.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === v)));
    ui.classList.toggle("is-list", v === "list");
    store.set("subjects-view", v);
  }
  views.forEach((b) => b.addEventListener("click", () => setView(b.dataset.view)));
  setView(store.get("subjects-view", "score"));
}
