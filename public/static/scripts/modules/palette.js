// Command menu (Ctrl/Cmd + K): jump to sections, switch language, run actions.
import { $ } from "./store.js?v=eecfb829";

export function initPalette(commands) {
  const dlg = $("[data-palette]");
  if (!dlg || typeof dlg.showModal !== "function") return null;
  const input = $("[data-palette-input]", dlg);
  const list = $("[data-palette-list]", dlg);
  const empty = $("[data-palette-empty]", dlg);
  let filtered = [], active = 0, opener = null;

  const norm = (s) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");

  function render() {
    const q = norm(input.value.trim());
    filtered = commands.filter((c) => !q || norm(`${c.label} ${c.hint || ""} ${c.keywords || ""}`).includes(q));
    list.textContent = "";
    let group = null;
    filtered.forEach((c, i) => {
      if (c.group !== group) {
        group = c.group;
        const g = document.createElement("li");
        g.className = "palette__group";
        g.setAttribute("role", "presentation");
        g.textContent = group;
        list.appendChild(g);
      }
      const li = document.createElement("li");
      li.className = "palette__item";
      li.id = `pal-${i}`;
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", String(i === active));
      const ico = document.createElement("span");
      ico.className = "palette__ico";
      ico.textContent = c.icon || "·";
      const label = document.createElement("span");
      label.textContent = c.label;
      li.append(ico, label);
      if (c.hint) {
        const small = document.createElement("small");
        small.textContent = c.hint;
        li.appendChild(small);
      }
      li.addEventListener("mousemove", () => select(i));
      li.addEventListener("click", () => run(i));
      list.appendChild(li);
    });
    empty.hidden = filtered.length > 0;
    input.setAttribute("aria-activedescendant", filtered.length ? `pal-${active}` : "");
  }

  function select(i) {
    if (!filtered.length) return;
    active = (i + filtered.length) % filtered.length;
    list.querySelectorAll(".palette__item").forEach((el, j) => el.setAttribute("aria-selected", String(j === active)));
    const el = list.querySelector(`#pal-${active}`);
    el?.scrollIntoView({ block: "nearest" });
    input.setAttribute("aria-activedescendant", `pal-${active}`);
  }

  function run(i) {
    const c = filtered[i];
    if (!c) return;
    close();
    setTimeout(() => c.run(), 60);
  }

  function open() {
    if (dlg.open) return;
    opener = document.activeElement;
    input.value = "";
    active = 0;
    render();
    dlg.showModal();
    input.focus();
  }
  function close() {
    if (!dlg.open) return;
    dlg.close();
  }
  dlg.addEventListener("close", () => opener?.focus?.());

  input.addEventListener("input", () => {
    active = 0;
    render();
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); select(active + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); select(active - 1); }
    else if (e.key === "Enter") { e.preventDefault(); run(active); }
  });
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) close(); // click on backdrop
  });
  document.querySelectorAll("[data-palette-open]").forEach((b) => b.addEventListener("click", open));
  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.code === "KeyK") {
      e.preventDefault();
      dlg.open ? close() : open();
    }
  });
  return { open, close };
}
