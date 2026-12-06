// "Moments": a draggable photo strip (mouse drag, touch scroll, arrow buttons)
// and an accessible lightbox with keyboard, buttons and swipe navigation.
import { playNote } from "./audio.js?v=eecfb829";
import { $, $$, reducedMotion } from "./store.js?v=eecfb829";

const NOTES = [72, 74, 76, 79, 81, 84, 86];

export function initGallery(i18n) {
  const strip = $("[data-gallery]");
  if (!strip) return;
  const items = i18n.gallery || [];
  const frames = $$(".frame", strip);

  /* arrows scroll by one frame */
  const step = () => (frames[0]?.getBoundingClientRect().width || 300) + 28;
  $$("[data-strip]").forEach((b) =>
    b.addEventListener("click", () => strip.scrollBy({ left: b.dataset.strip === "next" ? step() : -step(), behavior: reducedMotion() ? "auto" : "smooth" }))
  );

  /* mouse drag with a little momentum (touch uses native scrolling) */
  let down = false, moved = 0, startX = 0, startScroll = 0, lastX = 0, v = 0, raf = 0;
  strip.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    down = true;
    moved = 0;
    startX = lastX = e.clientX;
    startScroll = strip.scrollLeft;
    cancelAnimationFrame(raf);
  });
  window.addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    moved = Math.max(moved, Math.abs(dx));
    if (moved > 6) strip.classList.add("dragging");
    v = e.clientX - lastX;
    lastX = e.clientX;
    strip.scrollLeft = startScroll - dx;
  });
  window.addEventListener("pointerup", () => {
    if (!down) return;
    down = false;
    const glide = () => {
      v *= 0.94;
      strip.scrollLeft -= v;
      if (Math.abs(v) > 0.5) raf = requestAnimationFrame(glide);
      else strip.classList.remove("dragging");
    };
    if (!reducedMotion() && Math.abs(v) > 2) raf = requestAnimationFrame(glide);
    else setTimeout(() => strip.classList.remove("dragging"), 0);
  });

  /* lightbox */
  const lb = $("[data-lightbox]");
  if (!lb || typeof lb.showModal !== "function") return;
  const img = $("[data-lb-img]", lb), cap = $("[data-lb-cap]", lb), count = $("[data-lb-count]", lb);
  let cur = 0, opener = null;

  function show(i, dir = 1) {
    cur = (i + items.length) % items.length;
    const it = items[cur];
    img.classList.remove("swap");
    img.style.setProperty("--dir", dir);
    img.src = it.src;
    img.alt = it.alt;
    void img.offsetWidth;
    img.classList.add("swap");
    cap.textContent = it.alt;
    count.textContent = lb.dataset.counter.replace("{i}", cur + 1).replace("{n}", items.length);
    playNote(NOTES[cur % NOTES.length], { velocity: 0.5 });
  }

  $$("[data-photo]", strip).forEach((btn) =>
    btn.addEventListener("click", () => {
      if (moved > 6) return; // it was a drag, not a click
      opener = btn;
      show(Number(btn.dataset.index));
      lb.showModal();
    })
  );
  lb.addEventListener("close", () => opener?.focus());
  $("[data-lb='prev']", lb).addEventListener("click", () => show(cur - 1, -1));
  $("[data-lb='next']", lb).addEventListener("click", () => show(cur + 1, 1));
  $("[data-lb='close']", lb).addEventListener("click", () => lb.close());
  lb.addEventListener("click", (e) => {
    if (e.target === lb || e.target.classList.contains("lightbox__in")) lb.close();
  });
  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") show(cur + 1, 1);
    else if (e.key === "ArrowLeft") show(cur - 1, -1);
  });
  let sx = null;
  img.addEventListener("pointerdown", (e) => (sx = e.clientX));
  img.addEventListener("pointerup", (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx;
    sx = null;
    if (Math.abs(dx) > 40) dx < 0 ? show(cur + 1, 1) : show(cur - 1, -1);
  });
}
