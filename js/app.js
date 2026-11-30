import { CHIPS, SERIES } from "./chips.js";
import { el, drawChip, pinNames, plain, P } from "./render.js";

const CARD_W = 340, GAP = 26, COLS = 7, PAD = 20, HEAD = 104;
const svg = document.getElementById("atlas");
const world = el("g", { id: "world" }, svg);

// ── Hintergrundraster
const defs = el("defs", {}, svg);
const pat = el("pattern", { id: "grid", width: 24, height: 24, patternUnits: "userSpaceOnUse" }, defs);
el("path", { d: "M24 0H0V24", class: "gridline" }, pat);
const pat5 = el("pattern", { id: "grid5", width: 120, height: 120, patternUnits: "userSpaceOnUse" }, defs);
el("rect", { width: 120, height: 120, fill: "url(#grid)" }, pat5);
el("path", { d: "M120 0H0V120", class: "gridline5" }, pat5);
const bg = el("rect", { fill: "url(#grid5)" }, world);

// ── Layout: Abschnitte je Baureihe, Karten in Zeilen
const cards = new Map();      // id -> {x,y,w,h,g,chip}
const sections = [];
const ordered = [];
let y = 0;
const wallW = COLS * CARD_W + (COLS - 1) * GAP;

for (const s of SERIES) {
  const list = CHIPS.filter((c) => c.s === s.id);
  if (!list.length) continue;
  const sec = { s, y };
  const hg = el("g", { class: "sechead" }, world);
  el("text", { x: 0, y: y + 70, class: "sectitle" }, hg).textContent = s.long;
  el("text", { x: wallW, y: y + 70, class: "seccount", "text-anchor": "end" }, hg).textContent =
    `${list.length} Bausteine`;
  el("line", { x1: 0, x2: wallW, y1: y + 88, y2: y + 88, class: "secrule" }, hg);
  y += 116;
  for (let i = 0; i < list.length; i += COLS) {
    const row = list.slice(i, i + COLS);
    let rowH = 0;
    row.forEach((chip, j) => {
      const x = j * (CARD_W + GAP);
      const g = el("g", { class: "card", "data-id": chip.id, tabindex: "-1" }, world);
      const frame = el("rect", { x, y, width: CARD_W, rx: 3, class: "cardbg" }, g);
      el("text", { x: x + PAD, y: y + 42, class: "cid" }, g).textContent = chip.id;
      el("text", { x: x + CARD_W - PAD, y: y + 42, class: "cpins", "text-anchor": "end" }, g).textContent =
        `DIP-${pinNames(chip).length}`;
      wrap(chip.t, 40).forEach((line, k) =>
        el("text", { x: x + PAD, y: y + 66 + k * 17, class: "ctitle" }, g).textContent = line);
      const { h } = drawChip(g, chip, x, y + HEAD, CARD_W);
      const ch = HEAD + h + 30;
      rowH = Math.max(rowH, ch);
      cards.set(chip.id, { x, y, w: CARD_W, h: ch, g, frame, chip });
      ordered.push(chip.id);
    });
    row.forEach((c) => cards.get(c.id).frame.setAttribute("height", rowH));
    row.forEach((c) => (cards.get(c.id).h = rowH));
    y += rowH + GAP;
  }
  sec.h = y - sec.y;
  sections.push(sec);
  y += 70;
}
const worldH = y;
bg.setAttribute("x", -600); bg.setAttribute("y", -600);
bg.setAttribute("width", wallW + 1200); bg.setAttribute("height", worldH + 1200);

function wrap(t, n) {
  const out = []; let line = "";
  for (const w of t.split(" ")) {
    if ((line + " " + w).trim().length > n) { out.push(line.trim()); line = w; } else line += " " + w;
  }
  if (line.trim()) out.push(line.trim());
  return out.slice(0, 2);
}

// ── Pan & Zoom
const view = { k: 1, x: 0, y: 0 };
const MIN_K = 0.04, MAX_K = 6;
let raf = 0;
function apply() {
  if (raf) return;
  raf = requestAnimationFrame(() => {
    raf = 0;
    world.setAttribute("transform", `translate(${view.x},${view.y}) scale(${view.k})`);
    updateTitleBlock();
  });
}
function zoomAt(px, py, f) {
  const k = Math.min(MAX_K, Math.max(MIN_K, view.k * f));
  f = k / view.k;
  view.x = px - (px - view.x) * f;
  view.y = py - (py - view.y) * f;
  view.k = k; apply();
}
function fit(x, y, w, h, pad = 40, animate = true, top = false) {
  const r = svg.getBoundingClientRect();
  const panel = document.body.classList.contains("panel-open") ? panelOffset() : { r: 0, b: 0 };
  const inset = document.querySelector(".tools").getBoundingClientRect().bottom + 4;
  const W = r.width - panel.r, H = r.height - panel.b - inset;
  const k = Math.min(MAX_K, Math.min((W - 2 * pad) / w, (H - 2 * pad) / h));
  const target = { k, x: (W - w * k) / 2 - x * k,
    y: inset + (top ? pad : (H - h * k) / 2) - y * k };
  animate ? flyTo(target) : (Object.assign(view, target), apply());
}
function panelOffset() {
  const p = document.getElementById("panel").getBoundingClientRect();
  return innerWidth > 760 ? { r: p.width, b: 0 } : { r: 0, b: p.height };
}
let flight = 0;
function flyTo(t) {
  cancelAnimationFrame(flight);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { Object.assign(view, t); return apply(); }
  const s = { ...view }, t0 = performance.now(), D = 520;
  const step = (now) => {
    const u = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - u, 3);
    // Zoom logarithmisch interpolieren
    const k = Math.exp(Math.log(s.k) + (Math.log(t.k) - Math.log(s.k)) * e);
    const sx = (s.x - 0) / s.k, tx = t.x / t.k;
    view.k = k;
    view.x = s.x + (t.x - s.x) * e;
    view.y = s.y + (t.y - s.y) * e;
    apply();
    if (u < 1) flight = requestAnimationFrame(step);
  };
  flight = requestAnimationFrame(step);
}

const pointers = new Map();
let gesture = null;
svg.addEventListener("pointerdown", (e) => {
  cancelAnimationFrame(flight);
  svg.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 1) gesture = { sx: e.clientX, sy: e.clientY, t: performance.now(), moved: false, target: e.target };
  else gesture && (gesture.moved = true);
  svg.classList.add("dragging");
});
svg.addEventListener("pointermove", (e) => {
  const prev = pointers.get(e.pointerId);
  if (!prev) return;
  const cur = { x: e.clientX, y: e.clientY };
  if (pointers.size === 1) {
    view.x += cur.x - prev.x; view.y += cur.y - prev.y; apply();
    if (gesture && Math.hypot(cur.x - gesture.sx, cur.y - gesture.sy) > 6) gesture.moved = true;
  } else if (pointers.size === 2) {
    const [a, b] = [...pointers.entries()].map(([id, p]) => (id === e.pointerId ? cur : p));
    const [pa, pb] = [...pointers.entries()].map(([, p]) => p);
    const d0 = Math.hypot(pa.x - pb.x, pa.y - pb.y), d1 = Math.hypot(a.x - b.x, a.y - b.y);
    const r = svg.getBoundingClientRect();
    const mx = (a.x + b.x) / 2 - r.left, my = (a.y + b.y) / 2 - r.top;
    const pmx = (pa.x + pb.x) / 2 - r.left, pmy = (pa.y + pb.y) / 2 - r.top;
    view.x += mx - pmx; view.y += my - pmy;
    if (d0 > 0) zoomAt(mx, my, d1 / d0); else apply();
  }
  pointers.set(e.pointerId, cur);
});
const end = (e) => {
  pointers.delete(e.pointerId);
  if (!pointers.size) {
    svg.classList.remove("dragging");
    if (gesture && !gesture.moved && performance.now() - gesture.t < 500) tap(gesture.target);
    gesture = null;
  }
};
svg.addEventListener("pointerup", end);
svg.addEventListener("pointercancel", end);
svg.addEventListener("wheel", (e) => {
  e.preventDefault();
  const r = svg.getBoundingClientRect();
  const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
  zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-d * (e.ctrlKey ? 0.01 : 0.0015)));
}, { passive: false });
svg.addEventListener("dblclick", (e) => {
  const r = svg.getBoundingClientRect();
  zoomAt(e.clientX - r.left, e.clientY - r.top, 2);
});

function tap(target) {
  const card = target.closest && target.closest(".card");
  if (card) select(card.dataset.id, true);
}

// ── Auswahl & Infopanel
const panel = document.getElementById("panel");
let current = null;
function select(id, zoom = true) {
  const c = cards.get(id);
  if (!c) return;
  if (current) cards.get(current).g.classList.remove("sel");
  current = id;
  c.g.classList.add("sel");
  fillPanel(c.chip);
  document.body.classList.add("panel-open");
  history.replaceState(null, "", "#" + encodeURIComponent(id));
  if (zoom) requestAnimationFrame(() => fit(c.x, c.y, c.w, c.h, 24));
}
function fillPanel(chip) {
  const s = SERIES.find((x) => x.id === chip.s);
  const names = pinNames(chip), n = names.length, rows = n / 2;
  const i = ordered.indexOf(chip.id);
  panel.querySelector(".p-id").textContent = chip.id;
  panel.querySelector(".p-title").textContent = chip.t;
  panel.querySelector(".p-meta").textContent = `${s.long}, Gehäuse DIP-${n}`;
  panel.querySelector(".p-desc").textContent = chip.d;
  panel.querySelector(".p-use").textContent = chip.u || "";
  const tb = panel.querySelector(".p-pins tbody");
  tb.innerHTML = "";
  for (let r = 0; r < rows; r++) {
    const tr = document.createElement("tr");
    const L = r + 1, R = n - r;
    tr.innerHTML = `<td class="num">${L}</td><td>${fmt(names[L - 1])}</td><td class="r">${fmt(names[R - 1])}</td><td class="num r">${R}</td>`;
    tb.appendChild(tr);
  }
  const q = encodeURIComponent(`${chip.s === "ttl" ? "74LS" + chip.id.slice(2) + " OR 74HC" + chip.id.slice(2) : chip.s === "cmos" ? "CD" + chip.id + "B" : chip.id} datasheet`);
  panel.querySelector(".p-ds").href = `https://www.google.com/search?q=${q}`;
  panel.querySelector(".p-prev").disabled = i <= 0;
  panel.querySelector(".p-next").disabled = i >= ordered.length - 1;
  panel.scrollTop = 0;
}
const fmt = (name) => name.split(" ").map((tok) => {
  const k = tok.indexOf("~");
  if (k < 0) return esc(tok);
  return esc(tok.slice(0, k)) + `<span class="ol">${esc(tok.slice(k + 1).replace(/~/g, ""))}</span>`;
}).join(" ");
const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

function closePanel() {
  document.body.classList.remove("panel-open");
  if (current) cards.get(current).g.classList.remove("sel");
  current = null;
  history.replaceState(null, "", location.pathname);
}
panel.querySelector(".p-close").onclick = closePanel;
panel.querySelector(".p-prev").onclick = () => select(ordered[ordered.indexOf(current) - 1]);
panel.querySelector(".p-next").onclick = () => select(ordered[ordered.indexOf(current) + 1]);
document.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT") return;
  if (e.key === "Escape") closePanel();
  if (current && (e.key === "ArrowRight" || e.key === "ArrowDown")) { e.preventDefault(); panel.querySelector(".p-next").click(); }
  if (current && (e.key === "ArrowLeft" || e.key === "ArrowUp")) { e.preventDefault(); panel.querySelector(".p-prev").click(); }
  if (e.key === "+" || e.key === "=") zoomAt(innerWidth / 2, innerHeight / 2, 1.4);
  if (e.key === "-") zoomAt(innerWidth / 2, innerHeight / 2, 1 / 1.4);
});

// ── Suche
const input = document.getElementById("search");
const dl = document.getElementById("chiplist");
for (const c of CHIPS) {
  const o = document.createElement("option");
  o.value = c.id; o.label = c.t; dl.appendChild(o);
}
function findChip(q) {
  q = q.trim().toLowerCase().replace(/^(sn|cd|hef|lm|ne|74(ls|hct|hc|f|als|act|ac|lvc)?)/, (m) => m.startsWith("74") ? "74" : "");
  if (!q) return null;
  const all = CHIPS;
  return all.find((c) => c.id.toLowerCase() === q)
    || all.find((c) => c.id.toLowerCase().replace(/^(lm|ne|tl)/, "") === q)
    || all.find((c) => c.id.toLowerCase().includes(q))
    || all.find((c) => c.t.toLowerCase().includes(q) || c.d.toLowerCase().includes(q));
}
document.getElementById("searchform").addEventListener("submit", (e) => {
  e.preventDefault();
  const c = findChip(input.value);
  const msg = document.getElementById("searchmsg");
  if (c) { msg.textContent = ""; select(c.id); input.blur(); }
  else msg.textContent = `Kein Baustein zu „${input.value}“ gefunden.`;
});
input.addEventListener("input", () => (document.getElementById("searchmsg").textContent = ""));

// ── Baureihen-Sprungmarken
const nav = document.getElementById("series");
for (const sec of sections) {
  const b = document.createElement("button");
  b.textContent = sec.s.name; b.type = "button";
  b.onclick = () => { closePanel(); innerWidth < 760 ? fit(-12, sec.y + 40, 2 * CARD_W + GAP + 24, 400, 0, true, true) : fit(-20, sec.y + 40, wallW + 40, Math.min(sec.h, 1500), 10, true, true); };
  nav.appendChild(b);
}
document.getElementById("overview").onclick = () => { closePanel(); fit(-40, 0, wallW + 80, worldH, 20); };

// ── Schriftfeld (Maßstab live)
const tbScale = document.getElementById("tb-scale"), tbSheet = document.getElementById("tb-sheet");
function updateTitleBlock() {
  const k = view.k;
  tbScale.textContent = k >= 1 ? `${round(k)} : 1` : `1 : ${round(1 / k)}`;
  const r = svg.getBoundingClientRect();
  const cy = (r.height / 2 - view.y) / view.k;
  const sec = sections.find((s) => cy >= s.y - 40 && cy < s.y + s.h + 40);
  tbSheet.textContent = sec ? `${sections.indexOf(sec) + 1}/${sections.length}  ${sec.s.name}` : "—";
}
const round = (v) => (v >= 10 ? Math.round(v) : Math.round(v * 10) / 10).toLocaleString("de-DE");
document.getElementById("tb-count").textContent = CHIPS.length;

// ── Start
addEventListener("resize", () => apply());
const start = decodeURIComponent(location.hash.slice(1));
if (start && cards.has(start)) {
  fit(-40, 0, wallW + 80, worldH, 20, false);
  select(start, true);
} else {
  const first = sections[0];
  if (innerWidth < 760) fit(-12, first.y + 40, 2 * CARD_W + GAP + 24, 400, 0, false, true);
  else fit(-20, first.y + 40, wallW + 40, 600, 10, false, true);
}
document.body.classList.add("ready");
