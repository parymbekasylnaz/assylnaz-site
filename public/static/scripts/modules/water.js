// Interactive water surface: a classic two-buffer height-field ripple simulation
// rendered at low resolution and scaled up by the browser.
// Pauses when off-screen or when the tab is hidden; static under reduced motion.
import { reducedMotion } from "./store.js?v=eecfb829";

const CELL = 5; // CSS pixels per simulation cell

function readColors() {
  const cs = getComputedStyle(document.documentElement);
  const parse = (v) => v.split(",").map((n) => parseInt(n, 10));
  return { a: parse(cs.getPropertyValue("--water-a")), b: parse(cs.getPropertyValue("--water-b")) };
}

export function initWater(canvas) {
  if (!canvas) return null;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return null;
  let w = 0, h = 0, cur, prev, img, colors = readColors();
  let running = false, visible = true, raf = 0, last = 0, dropTimer = 0;
  const still = reducedMotion();

  function resize() {
    const r = canvas.getBoundingClientRect();
    w = Math.max(40, Math.round(r.width / CELL));
    h = Math.max(30, Math.round(r.height / CELL));
    canvas.width = w;
    canvas.height = h;
    cur = new Float32Array(w * h);
    prev = new Float32Array(w * h);
    img = ctx.createImageData(w, h);
    if (still) {
      for (let i = 0; i < 7; i++) drop(Math.random() * w, Math.random() * h, 3 + Math.random() * 3, 260);
      for (let i = 0; i < 18; i++) step();
      render();
    }
  }

  function drop(x, y, radius = 3, strength = 300) {
    x = Math.round(x);
    y = Math.round(y);
    const r2 = radius * radius;
    for (let j = -radius; j <= radius; j++) {
      for (let i = -radius; i <= radius; i++) {
        const xx = x + i, yy = y + j;
        if (xx < 1 || yy < 1 || xx >= w - 1 || yy >= h - 1) continue;
        const d = i * i + j * j;
        if (d <= r2) cur[yy * w + xx] += strength * (1 - d / r2);
      }
    }
  }

  function step() {
    for (let y = 1; y < h - 1; y++) {
      const row = y * w;
      for (let x = 1; x < w - 1; x++) {
        const i = row + x;
        const v = (cur[i - 1] + cur[i + 1] + cur[i - w] + cur[i + w]) / 2 - prev[i];
        prev[i] = v * 0.982;
      }
    }
    const t = prev; prev = cur; cur = t;
  }

  function render() {
    const d = img.data, { a, b } = colors;
    for (let y = 0; y < h; y++) {
      const row = y * w;
      const fade = 0.55 + 0.45 * (y / h); // calmer at the top, brighter near the keys
      for (let x = 0; x < w; x++) {
        const i = row + x;
        const dx = (cur[i + 1] || 0) - (cur[i - 1] || 0);
        const dy = (cur[i + w] || 0) - (cur[i - w] || 0);
        let s = (dx + dy) * 0.012;
        s = s > 1 ? 1 : s < -1 ? -1 : s;
        const light = s > 0 ? s : 0;
        const k = Math.abs(s) * fade;
        const p = i * 4;
        d[p] = a[0] + (b[0] - a[0]) * k + 255 * light * 0.25;
        d[p + 1] = a[1] + (b[1] - a[1]) * k + 255 * light * 0.25;
        d[p + 2] = a[2] + (b[2] - a[2]) * k + 255 * light * 0.25;
        d[p + 3] = Math.min(150, 255 * k * 1.1);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function frame(t) {
    raf = requestAnimationFrame(frame);
    if (t - last < 1000 / 50) return; // ~50 fps cap
    last = t;
    if (t > dropTimer) {
      drop(Math.random() * w, Math.random() * h, 2 + Math.random() * 2, 180 + Math.random() * 160);
      dropTimer = t + 900 + Math.random() * 1400;
    }
    step();
    render();
  }

  function start() {
    if (running || still || !visible || document.hidden) return;
    running = true;
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  let lastPt = null;
  function onMove(e) {
    if (e.target.closest?.("a, button, input, textarea")) return;
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / CELL, y = (e.clientY - r.top) / CELL;
    if (lastPt) {
      const dist = Math.hypot(x - lastPt.x, y - lastPt.y);
      if (dist < 1.2) return;
    }
    lastPt = { x, y };
    drop(x, y, 2, 120);
  }
  function onDown(e) {
    if (e.target.closest?.("a, button, input, textarea, [data-cover]")) return;
    const r = canvas.getBoundingClientRect();
    drop((e.clientX - r.left) / CELL, (e.clientY - r.top) / CELL, 4, 420);
  }

  if (!still) {
    const host = canvas.parentElement;
    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerdown", onDown, { passive: true });
    new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      visible ? start() : stop();
    }).observe(canvas);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  }

  let rt = 0;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(resize, 150);
  });

  resize();
  start();

  return {
    drop: (fx, fy, s = 600) => drop(fx * w, fy * h, 5, s),
    recolor() {
      colors = readColors();
      if (still) render();
    },
  };
}
