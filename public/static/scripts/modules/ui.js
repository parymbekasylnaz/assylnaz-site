// Interface behaviour: theme, sound, header, menu, scroll effects, cursor, motion details,
// language links, project filter and the contact form.
import { playNote, sound } from "./audio.js?v=eecfb829";
import { $, $$, clamp, finePointer, reducedMotion, store } from "./store.js?v=eecfb829";

/* toasts ------------------------------------------------------------------ */
export function toast(msg, ms = 2600) {
  const box = $("[data-toasts]");
  if (!box) return;
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  box.appendChild(el);
  while (box.children.length > 3) box.firstElementChild.remove();
  setTimeout(() => {
    el.classList.add("out");
    setTimeout(() => el.remove(), 320);
  }, ms);
}

/* theme ------------------------------------------------------------------- */
export function applyStoredTheme() {
  const saved = store.get("theme");
  const theme = saved === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = theme;
  return theme;
}

export function initTheme(S, onChange) {
  const btn = $("[data-theme-toggle]");
  const label = () => {
    if (!btn) return;
    const dark = document.documentElement.dataset.theme === "dark";
    btn.setAttribute("aria-label", dark ? btn.dataset.labelLight : btn.dataset.labelDark);
  };
  label();
  if (!btn) return;
  btn.addEventListener("click", (e) => toggleTheme(e, S, () => { label(); onChange?.(); }));
}

export function toggleTheme(e, S, done) {
  const root = document.documentElement;
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  const set = () => {
    root.dataset.theme = next;
    store.set("theme", next);
    done?.();
  };
  const r = e?.currentTarget?.getBoundingClientRect?.();
  const x = r ? r.left + r.width / 2 : innerWidth / 2;
  const y = r ? r.top + r.height / 2 : 0;
  if (!document.startViewTransition || reducedMotion()) {
    set();
  } else {
    const vt = document.startViewTransition(set);
    vt.ready.then(() => {
      const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 700, easing: "cubic-bezier(.2,.8,.2,1)", pseudoElement: "::view-transition-new(root)" }
      );
    });
  }
  playNote(next === "light" ? 79 : 55, { velocity: 0.5 });
  toast(next === "light" ? S.theme_light : S.theme_dark, 1600);
}

/* sound ------------------------------------------------------------------- */
export function initSoundToggle(S) {
  const btn = $("[data-sound-toggle]");
  const sync = (on) => {
    if (!btn) return;
    btn.setAttribute("aria-pressed", String(on));
    btn.setAttribute("aria-label", on ? btn.dataset.labelOn : btn.dataset.labelOff);
  };
  sync(sound.enabled);
  sound.onChange((on) => {
    sync(on);
    toast(on ? S.sound_on : S.sound_off, 1500);
    if (on) playNote(72, { velocity: 0.6 });
  });
  btn?.addEventListener("click", () => sound.toggle());
}

/* notes on links: piano-key nav, buttons ---------------------------------- */
export function initNoteLinks() {
  $$("[data-note]").forEach((el) => {
    el.addEventListener("pointerdown", () => {
      sound.unlock();
      playNote(Number(el.dataset.note), { velocity: 0.7 });
      el.classList.add("is-down");
    });
    const up = () => setTimeout(() => el.classList.remove("is-down"), 140);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointerleave", up);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter") playNote(Number(el.dataset.note), { velocity: 0.7 });
    });
  });
}

/* header + menu ----------------------------------------------------------- */
export function initHeader() {
  const header = $("[data-header]");
  const menuBtn = $("[data-menu-toggle]");
  const nav = $("[data-nav]");
  if (!header) return;

  const setMenu = (open) => {
    nav.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? menuBtn.dataset.labelClose : menuBtn.dataset.labelOpen);
    document.body.classList.toggle("menu-open", open);
    header.classList.remove("is-hidden");
    if (open) nav.querySelector("a")?.focus({ preventScroll: true });
  };
  menuBtn?.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  nav?.addEventListener("click", (e) => e.target.closest("a") && setMenu(false));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav?.classList.contains("is-open")) {
      setMenu(false);
      menuBtn.focus();
    }
  });
  window.matchMedia("(min-width: 921px)").addEventListener("change", (m) => m.matches && setMenu(false));

  let lastY = scrollY;
  return () => {
    const y = scrollY;
    header.classList.toggle("is-scrolled", y > 24);
    const goingDown = y > lastY + 4, goingUp = y < lastY - 4;
    if (!nav?.classList.contains("is-open")) {
      if (goingDown && y > innerHeight * 0.9) header.classList.add("is-hidden");
      else if (goingUp || y < 120) header.classList.remove("is-hidden");
    }
    lastY = y;
  };
}

/* active section in the nav ----------------------------------------------- */
export function initNavSpy() {
  const links = $$("[data-nav-link]");
  const sections = $$("[data-section]");
  if (!links.length || !sections.length) return;
  const set = (id) => links.forEach((l) => {
    const on = l.dataset.navLink === id;
    l.classList.toggle("is-active", on);
    on ? l.setAttribute("aria-current", "location") : l.removeAttribute("aria-current");
  });
  const io = new IntersectionObserver(
    (entries) => entries.forEach((en) => en.isIntersecting && set(en.target.id)),
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => io.observe(s));
}

/* scroll-linked visuals (one rAF loop) ------------------------------------ */
export function initScrollFx(extra = []) {
  const prog = $(".progress");
  const top = $("[data-to-top]");
  const pool = $("[data-pool]");
  const lanes = pool ? $$(".lane", pool) : [];
  const stairs = $("[data-stairs]");
  let ticking = false;
  if (stairs) buildStairs(stairs);

  const sectionProgress = (el, startAt = 0.85, endAt = 0.35) => {
    const r = el.getBoundingClientRect();
    const start = innerHeight * startAt, end = innerHeight * endAt - r.height;
    return clamp((start - r.top) / (start - end), 0, 1);
  };

  function update() {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? clamp(scrollY / max, 0, 1) : 0;
    prog?.style.setProperty("--p", p.toFixed(4));
    if (top) {
      top.style.setProperty("--p", p.toFixed(4));
      const showTop = scrollY > innerHeight * 0.8;
      top.classList.toggle("show", showTop);
      top.inert = !showTop;
    }
    if (lanes.length) {
      const lp = sectionProgress(pool) * lanes.length;
      lanes.forEach((l, i) => l.style.setProperty("--lp", clamp(lp - i, 0, 1).toFixed(3)));
    }
    if (stairs) stairs.style.setProperty("--draw", sectionProgress(stairs, 0.9, 0.55).toFixed(3));
    extra.forEach((fn) => fn && fn());
  }
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
}

/* plans: a step-shaped path drawn above the three cards, measured from the real layout */
function buildStairs(box) {
  const svg = $("[data-stairs-svg]", box);
  const start = $("[data-stairs-start]", box);
  const steps = $$("[data-step]", box);
  if (!svg || !start || !steps.length) return;
  const draw = () => {
    if (getComputedStyle(svg).display === "none") return;
    const b = box.getBoundingClientRect();
    svg.setAttribute("viewBox", `0 0 ${b.width} ${b.height}`);
    const s = start.getBoundingClientRect();
    let x = s.left + s.width / 2 - b.left, y = s.top + s.height / 2 - b.top;
    let d = `M${x.toFixed(1)} ${y.toFixed(1)}`;
    steps.forEach((st) => {
      // measure without the reveal offset
      const r = st.getBoundingClientRect();
      const shift = st.classList.contains("pre") ? 34 : 0;
      const top = r.top - b.top - shift - 18;
      const px = r.left - b.left + 28, qx = r.right - b.left - 28;
      const k = Math.max(30, (px - x) * 0.6);
      d += ` C${(x + k).toFixed(1)} ${y.toFixed(1)} ${(px - k).toFixed(1)} ${top.toFixed(1)} ${px.toFixed(1)} ${top.toFixed(1)}`;
      d += ` L${qx.toFixed(1)} ${top.toFixed(1)}`;
      x = qx;
      y = top;
    });
    $$("path", svg).forEach((p) => p.setAttribute("d", d));
  };
  draw();
  document.fonts?.ready.then(draw);
  let t = 0;
  window.addEventListener("resize", () => {
    clearTimeout(t);
    t = setTimeout(draw, 120);
  });
}

/* reveal on scroll --------------------------------------------------------- */
export function initReveal() {
  const els = $$("[data-reveal]");
  if (reducedMotion() || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        en.target.classList.remove("pre");
        io.unobserve(en.target);
      }),
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );
  els.forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top > innerHeight * 0.92) {
      el.classList.add("pre");
      io.observe(el);
    }
  });
}

/* custom cursor, magnetic buttons, tilt cards ------------------------------ */
export function initCursor() {
  if (!finePointer() || reducedMotion()) return;
  const ring = document.createElement("div");
  ring.className = "cursor hide";
  const dot = document.createElement("div");
  dot.className = "cursor-dot";
  ring.setAttribute("aria-hidden", "true");
  dot.setAttribute("aria-hidden", "true");
  document.body.append(ring, dot);
  let x = -100, y = -100, cx = x, cy = y;
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    x = e.clientX;
    y = e.clientY;
    dot.style.setProperty("--dx", x + "px");
    dot.style.setProperty("--dy", y + "px");
    ring.classList.remove("hide");
    const hot = e.target.closest?.("a, button, [data-tilt], input, textarea, .pkey");
    ring.classList.toggle("big", !!hot);
  }, { passive: true });
  document.addEventListener("pointerleave", () => ring.classList.add("hide"));
  (function loop() {
    cx += (x - cx) * 0.18;
    cy += (y - cy) * 0.18;
    ring.style.setProperty("--cx", cx.toFixed(1) + "px");
    ring.style.setProperty("--cy", cy.toFixed(1) + "px");
    requestAnimationFrame(loop);
  })();
}

export function initMagnetic() {
  if (!finePointer() || reducedMotion()) return;
  $$("[data-magnetic]").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const mx = (e.clientX - r.left - r.width / 2) * 0.22;
      const my = (e.clientY - r.top - r.height / 2) * 0.32;
      el.style.setProperty("--mx", mx.toFixed(1) + "px");
      el.style.setProperty("--my", my.toFixed(1) + "px");
    });
    el.addEventListener("pointerleave", () => {
      el.style.setProperty("--mx", "0px");
      el.style.setProperty("--my", "0px");
    });
  });
}

export function initTilt() {
  if (!finePointer() || reducedMotion()) return;
  $$("[data-tilt]").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.classList.add("tilting");
      card.style.setProperty("--ry", ((px - 0.5) * 7).toFixed(2) + "deg");
      card.style.setProperty("--rx", ((0.5 - py) * 6).toFixed(2) + "deg");
      card.style.setProperty("--gx", (px * 100).toFixed(1) + "%");
      card.style.setProperty("--gy", (py * 100).toFixed(1) + "%");
    });
    card.addEventListener("pointerleave", () => {
      card.classList.remove("tilting");
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });
}


/* Almaty clock ------------------------------------------------------------- */
export function initClock(lang) {
  const el = $("[data-clock]");
  if (!el) return;
  const loc = { kk: "kk-KZ", ru: "ru-RU", en: "en-GB" }[lang] || "en-GB";
  let fmt;
  try {
    fmt = new Intl.DateTimeFormat(loc, { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Almaty" });
  } catch {
    fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Almaty" });
  }
  const run = () => {
    const now = new Date();
    el.textContent = fmt.format(now);
    el.dateTime = now.toISOString();
  };
  run();
  setInterval(run, 15000);
}

/* language links: remember choice, keep the current section --------------- */
export function initLangs(lang) {
  store.set("lang", lang);
  $$("[data-lang-link]").forEach((a) =>
    a.addEventListener("click", () => {
      store.set("lang", a.dataset.langLink);
      const hash = location.hash || currentSectionHash();
      if (hash && !a.href.includes("#")) a.href = a.href + hash;
    })
  );
  const box = $(".langs");
  const pill = $(".langs__pill");
  const cur = $(".langs__a[aria-current='true']");
  const place = () => {
    if (!box || !pill || !cur || !box.offsetParent) return;
    box.style.setProperty("--pl", cur.offsetLeft + "px");
    box.style.setProperty("--pw", cur.offsetWidth + "px");
    pill.style.left = cur.offsetLeft + "px";
    pill.style.width = cur.offsetWidth + "px";
  };
  place();
  document.fonts?.ready.then(place);
  window.addEventListener("resize", place);
}
function currentSectionHash() {
  const active = $("[data-nav-link].is-active");
  return active ? "#" + active.dataset.navLink : "";
}

/* project filter ----------------------------------------------------------- */
export function initProjectFilter() {
  const chips = $$("[data-pfilter]");
  const cards = $$("[data-cards] .card-li");
  chips.forEach((c) =>
    c.addEventListener("click", () => {
      const v = c.dataset.pfilter;
      chips.forEach((x) => x.setAttribute("aria-pressed", String(x === c)));
      cards.forEach((card) => {
        const show = v === "all" || card.dataset.lang === v;
        if (show && card.hidden) {
          card.hidden = false;
          card.animate?.([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: 450, easing: "cubic-bezier(.2,.8,.2,1)" });
        } else if (!show) card.hidden = true;
      });
    })
  );
}

/* contact form: client-side validation in three languages ----------------- */
export function initForm(i18n) {
  const form = $("[data-form]");
  if (!form) return;
  const S = i18n.s;
  const summary = $("[data-form-summary]", form);
  const count = $("[data-count]", form);
  const fields = {
    name: { el: form.elements.name, ok: (v) => v.trim().length >= 2, msg: S.err_name },
    email: { el: form.elements.email, ok: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()), msg: S.err_email },
    message: { el: form.elements.message, ok: (v) => v.trim().length >= 10, msg: S.err_message },
  };
  const err = (k) => $(`[data-err-for="${k}"]`, form);

  function check(k, show = true) {
    const f = fields[k];
    const good = f.ok(f.el.value);
    if (show) {
      f.el.setAttribute("aria-invalid", String(!good));
      f.el.classList.toggle("valid", good);
      err(k).textContent = good ? "" : f.msg;
    }
    return good;
  }

  Object.keys(fields).forEach((k) => {
    const el = fields[k].el;
    el.addEventListener("blur", () => el.value && check(k));
    el.addEventListener("input", () => {
      if (el.getAttribute("aria-invalid") === "true") check(k);
      if (k === "message" && count) count.textContent = `${el.value.length} / 2000`;
    });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const bad = Object.keys(fields).filter((k) => !check(k));
    if (bad.length) {
      summary.hidden = false;
      summary.textContent = S.err_summary;
      fields[bad[0]].el.focus();
      return;
    }
    summary.hidden = true;
    const name = fields.name.el.value.trim();
    const email = fields.email.el.value.trim();
    const message = fields.message.el.value.trim();
    const body = `${message}\n\n${name} <${email}>`;
    const to = (form.dataset.email || i18n.email || "").trim();
    if (to) {
      toast(S.ok_mailto);
      location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(S.mail_subject)}&body=${encodeURIComponent(body)}`;
    } else {
      try {
        await navigator.clipboard.writeText(body);
      } catch {
        /* clipboard may be blocked; the text stays in the form */
      }
      toast(S.copied, 4200);
      window.open(i18n.github, "_blank", "noopener");
    }
    playNote(72); playNote(76, { when: 0.12 }); playNote(79, { when: 0.24 });
  });
}

/* easter egg: type a-s-y-l anywhere ---------------------------------------- */
export function initEgg(onFound) {
  const seq = ["KeyA", "KeyS", "KeyY", "KeyL"];
  let pos = 0;
  window.addEventListener("keydown", (e) => {
    if (/input|textarea/i.test(e.target.tagName) || e.target.closest?.("[data-piano]")) return;
    pos = e.code === seq[pos] ? pos + 1 : e.code === seq[0] ? 1 : 0;
    if (pos === seq.length) {
      pos = 0;
      onFound();
    }
  });
}

export function confetti() {
  if (reducedMotion()) return;
  const glyphs = ["♪", "♫", "♩", "♬"];
  for (let i = 0; i < 36; i++) {
    const s = document.createElement("span");
    s.className = "confetti";
    s.textContent = glyphs[i % glyphs.length];
    s.style.left = Math.random() * 100 + "vw";
    s.style.setProperty("--d", 2.2 + Math.random() * 2 + "s");
    s.style.setProperty("--dx", (Math.random() - 0.5) * 200 + "px");
    s.style.setProperty("--r", (Math.random() - 0.5) * 720 + "deg");
    s.style.animationDelay = Math.random() * 0.6 + "s";
    s.style.color = ["var(--a1)", "var(--a2)", "var(--a3)"][i % 3];
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 5000);
  }
}
