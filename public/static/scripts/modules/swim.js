// A small top-down pool with lane ropes and a swimmer doing freestyle laps.
// Counts laps while the page is open; pauses off-screen; static under reduced motion.
import { reducedMotion } from "./store.js?v=eecfb829";

export function initSwim(canvas, counter) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const still = reducedMotion();
  let W = 0, H = 0, dpr = 1, x = 0.1, dir = 1, laps = 0, t = 0, raf = 0, last = 0, running = false;
  const LANES = 4, SWIM_LANE = 1;
  const rings = [];

  function size() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width;
    H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function rope(y) {
    for (let px = 8; px < W - 8; px += 11) {
      ctx.fillStyle = Math.floor(px / 11) % 6 < 3 ? "#d6243c" : "#fff6ef";
      ctx.beginPath();
      ctx.arc(px, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function swimmer(cx, cy) {
    const s = Math.max(0.75, Math.min(1.2, W / 520));
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(dir * s, s);
    // wake
    ctx.strokeStyle = "rgba(255,255,255,.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      ctx.moveTo(-28 - i * 9, -6 + Math.sin(t * 6 + i) * 2);
      ctx.lineTo(-34 - i * 9, -6 + Math.sin(t * 6 + i) * 2);
      ctx.moveTo(-28 - i * 9, 6 - Math.sin(t * 6 + i) * 2);
      ctx.lineTo(-34 - i * 9, 6 - Math.sin(t * 6 + i) * 2);
    }
    ctx.stroke();
    // body and legs
    ctx.fillStyle = "#1a2b47";
    ctx.beginPath();
    ctx.ellipse(-6, 0, 18, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    const kick = Math.sin(t * 14) * 3;
    ctx.strokeStyle = "#1a2b47";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-22, -2); ctx.lineTo(-34, -3 + kick);
    ctx.moveTo(-22, 2); ctx.lineTo(-34, 3 - kick);
    ctx.stroke();
    // arms: alternating freestyle stroke
    const a = t * 5;
    ctx.strokeStyle = "#e9c9a8";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(4, -5); ctx.lineTo(4 + Math.cos(a) * 16, -6 - Math.abs(Math.sin(a)) * 7);
    ctx.moveTo(4, 5); ctx.lineTo(4 + Math.cos(a + Math.PI) * 16, 6 + Math.abs(Math.sin(a + Math.PI)) * 7);
    ctx.stroke();
    // head with a swim cap
    ctx.fillStyle = "#d6243c";
    ctx.beginPath();
    ctx.arc(14, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function draw() {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#8cc8ee");
    g.addColorStop(1, "#5aa6d8");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // caustics
    ctx.strokeStyle = "rgba(255,255,255,.06)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 14; i++) {
      ctx.beginPath();
      const yy = (i / 14) * H + Math.sin(t * 0.8 + i) * 6;
      for (let px = 0; px <= W; px += 20) ctx.lineTo(px, yy + Math.sin(px * 0.03 + t * 1.6 + i * 2) * 5);
      ctx.stroke();
    }
    const laneH = H / LANES;
    // lane floor stripes and T-ends
    ctx.fillStyle = "rgba(20,60,110,.28)";
    for (let i = 0; i < LANES; i++) {
      const cy = laneH * i + laneH / 2;
      ctx.fillRect(28, cy - 2.5, W - 56, 5);
      ctx.fillRect(28, cy - 9, 5, 18);
      ctx.fillRect(W - 33, cy - 9, 5, 18);
    }
    for (let i = 1; i < LANES; i++) rope(laneH * i);
    // ripples left at the walls
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.r += 0.8;
      r.a -= 0.012;
      if (r.a <= 0) { rings.splice(i, 1); continue; }
      ctx.strokeStyle = `rgba(255,255,255,${r.a})`;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    const cy = laneH * SWIM_LANE + laneH / 2;
    swimmer(40 + x * (W - 80), cy);
  }

  function frame(ts) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (ts - (last || ts)) / 1000);
    last = ts;
    t += dt;
    x += dir * dt * 0.16;
    if (x > 1 || x < 0) {
      x = x > 1 ? 1 : 0;
      dir *= -1;
      laps += 1;
      if (counter) counter.textContent = String(laps);
      const laneH = H / LANES;
      rings.push({ x: 40 + x * (W - 80), y: laneH * SWIM_LANE + laneH / 2, r: 6, a: 0.5 });
    }
    draw();
  }

  function start() {
    if (running || still) return;
    running = true;
    last = 0;
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  let inView = false;
  new IntersectionObserver(([en]) => {
    inView = en.isIntersecting;
    inView ? start() : stop();
  }).observe(canvas);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : inView && start()));
  window.addEventListener("resize", size);
  size();
}
