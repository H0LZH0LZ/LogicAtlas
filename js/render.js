// LogicAtlas – zeichnet einen Chip als Anschlussbild (Draufsicht) in SVG.
// Gattersymbole nach DIN EN 60617 / IEC: Rechteck mit Funktionszeichen.

const NS = "http://www.w3.org/2000/svg";
export const P = 24;            // Rasterabstand der Pins (Einheiten)
const PIN_LEN = 14;             // Pinlänge außerhalb des Gehäuses
const FS = 10;                  // Schriftgröße Pinnamen
const CW = 0.5;                 // geschätzte Zeichenbreite (em) für Barlow Condensed

export function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}

export const pinNames = (chip) => chip.p.split("|");
export const plain = (n) => n.replace(/~/g, "");

// Text mit Überstrich für low-aktive Signale ("~CLR", "SH/~LD").
function label(parent, name, x, y, anchor, fs = FS, cls = "pn") {
  const txt = plain(name);
  const w = txt.length * fs * CW;
  const x0 = anchor === "end" ? x - w : anchor === "middle" ? x - w / 2 : x;
  el("text", { x: x0, y, class: cls, "font-size": fs }, parent).textContent = txt;
  // Überstriche: von "~" bis zum nächsten Leerzeichen
  let i = 0, out = 0;
  while (i < name.length) {
    if (name[i] === "~") {
      let j = i + 1; while (j < name.length && name[j] !== " ") j++;
      const len = j - i - 1;
      el("line", { x1: x0 + out * fs * CW, x2: x0 + (out + len) * fs * CW,
        y1: y - fs * 0.82, y2: y - fs * 0.82, class: "ovl" }, parent);
      out += len; i = j;
    } else { out++; i++; }
  }
  return w;
}

const SYM = { and: "&", nand: "&", or: "≥1", nor: "≥1", xor: "=1", inv: "1", buf: "1",
  tri: "1", darl: "1", opamp: "▷∞", cmp: "▷", bidir: "⇄" };
const NEG = { nand: 1, nor: 1, inv: 1, darl: 1 };

// Geometrie eines Pins: Seite und Zeile
function pinPos(pin, n) {
  const rows = n / 2;
  return pin <= rows ? { side: "L", row: pin - 1 } : { side: "R", row: n - pin };
}

// Kann die Innenschaltung verdrahtet gezeichnet werden?
function wiringMode(chip, n) {
  if (!chip.g) return null;
  for (const [, ins, out, o = {}] of chip.g) {
    const sides = new Set(ins.map((p) => pinPos(p, n).side));
    if (o.en) sides.add(pinPos(o.en, n).side);
    if (sides.size > 1) return null;
  }
  return "wired";
}

export function blockText(chip) {
  if (chip.b) return chip.b;
  if (!chip.g) return "";
  const t = chip.g[0][0];
  return (chip.g.length > 1 ? chip.g.length + "× " : "") + SYM[t];
}

// Zeichnet den Chip. Gibt {w,h} zurück. (ox,oy) = linke obere Ecke des Zeichenbereichs.
export function drawChip(parent, chip, ox, oy, maxW) {
  const names = pinNames(chip);
  const n = names.length, rows = n / 2;
  const mode = wiringMode(chip, n);
  const g = el("g", { class: "chip" }, parent);

  // Gehäusebreite aus Pinnamen ableiten
  const fs = mode ? 8.5 : FS;
  const lw = Math.max(...names.slice(0, rows).map((s) => plain(s).length)) * fs * CW;
  const rw = Math.max(...names.slice(rows).map((s) => plain(s).length)) * fs * CW;
  let center = mode ? 120 : Math.max(64, blockText(chip).length * 11 + 24);
  if (mode && new Set(chip.g.map((x) => pinPos(x[1][0], n).side)).size > 1) center = 168;
  if (chip.g && chip.g.some((x) => pinPos(x[1][0], n).side !== pinPos(x[2], n).side)) center = 110;
  let bw = Math.round(lw + rw + center + 20);
  bw = Math.max(bw, rows <= 2 ? 120 : 150);
  bw = Math.min(bw, maxW - 2 * (PIN_LEN + 22));
  const bh = rows * P + P * 0.5;
  const totalW = bw + 2 * (PIN_LEN + 22);
  const x0 = ox + (maxW - bw) / 2, x1 = x0 + bw;
  const y0 = oy, yRow = (r) => y0 + P * 0.75 + r * P;

  // Pins + Nummern
  for (let i = 0; i < n; i++) {
    const { side, row } = pinPos(i + 1, n);
    const y = yRow(row);
    const px = side === "L" ? x0 - PIN_LEN : x1;
    el("rect", { x: px, y: y - 3.5, width: PIN_LEN, height: 7, class: "pin" }, g);
    el("text", { x: side === "L" ? px - 4 : px + PIN_LEN + 4, y: y + 3.5,
      "text-anchor": side === "L" ? "end" : "start", class: "pnum" }, g).textContent = i + 1;
  }
  // Gehäuse mit Kerbe
  const nr = 9, cx = (x0 + x1) / 2;
  el("path", { d: `M${x0},${y0} H${cx - nr} A${nr},${nr} 0 0 0 ${cx + nr},${y0} H${x1} V${y0 + bh} H${x0} Z`,
    class: "body" }, g);
  el("circle", { cx: cx - nr - 9, cy: y0 + 7, r: 2.6, class: "dot" }, g);

  // Pinnamen
  for (let i = 0; i < n; i++) {
    const { side, row } = pinPos(i + 1, n);
    const y = yRow(row) + (mode ? -3 : fs * 0.35);
    if (side === "L") label(g, names[i], x0 + 5, y, "start", fs);
    else label(g, names[i], x1 - 5, y, "end", fs);
  }

  if (mode) drawGates(g, chip, n, x0, x1, yRow, lw, rw);
  else {
    const bt = blockText(chip);
    const bx0 = x0 + lw + 12, bx1 = x1 - rw - 12;
    if (bt && bx1 - bx0 > 30) {
      const by0 = y0 + P * 0.45, by1 = y0 + bh - P * 0.45;
      el("rect", { x: bx0, y: by0, width: bx1 - bx0, height: by1 - by0, class: "blk" }, g);
      const fsB = Math.min(17, ((bx1 - bx0) - 10) / (bt.length * 0.56));
      const words = bt.length > 9 && bt.includes(" ") && fsB < 13 ? bt.split(" ") : [bt];
      const f = words.length > 1 ? Math.min(17, ((bx1 - bx0) - 10) / (Math.max(...words.map(w=>w.length)) * 0.56)) : fsB;
      words.forEach((w, i) => {
        el("text", { x: (bx0 + bx1) / 2, y: (by0 + by1) / 2 + f * 0.35 + (i - (words.length - 1) / 2) * f * 1.15,
          "text-anchor": "middle", class: "btxt", "font-size": f.toFixed(1) }, g).textContent = w;
      });
    }
  }
  return { w: totalW, h: bh };
}

function drawGates(g, chip, n, x0, x1, yRow, lw, rw) {
  const GW = 30;
  chip.g.forEach(([type, ins, out, o = {}], idx) => {
    const sIn = pinPos(ins[0], n).side, sOut = pinPos(out, n).side;
    const rIn = ins.map((p) => pinPos(p, n).row);
    const rOut = pinPos(out, n).row;
    const dirR = sIn === "L";               // Signalfluss nach rechts?
    const edgeIn = dirR ? x0 : x1, edgeOut = sOut === "L" ? x0 : x1;
    const sgn = dirR ? 1 : -1;

    if (sIn === sOut) {
      // ── Gatter auf einer Seite: Eingänge direkt, Ausgang läuft zurück zum Pin
      const minR = Math.min(...rIn), maxR = Math.max(...rIn);
      const yc = (yRow(minR) + yRow(maxR)) / 2;
      const h = Math.max((maxR - minR) * P + P * 0.62, P * 0.9);
      const gx = edgeIn + sgn * (Math.max(dirR ? lw : rw, 22) + 14);
      const gxa = dirR ? gx : gx - GW;      // linke Kante der Box
      ins.forEach((p, k) => {
        const y = yRow(pinPos(p, n).row);
        el("line", { x1: edgeIn, y1: y, x2: gx, y2: y, class: "w" }, g);
      });
      if (o.en) {
        const ye = yRow(pinPos(o.en, n).row), xm = gxa + GW / 2;
        const yb = ye < yc ? yc - h / 2 : yc + h / 2;
        el("polyline", { points: `${edgeIn},${ye} ${xm},${ye} ${xm},${yb - (ye < yc ? (o.low ? 5 : 0) : -(o.low ? 5 : 0))}`, class: "w", fill: "none" }, g);
        if (o.low) el("circle", { cx: xm, cy: ye < yc ? yb - 2.5 : yb + 2.5, r: 2.5, class: "bub" }, g);
      }
      gateBox(g, type, gxa, yc - h / 2, GW, h, o, dirR, ins.length);
      const neg = NEG[type];
      const xo = dirR ? gxa + GW : gxa;
      const xs = xo + sgn * (neg ? 5 : 0);
      if (neg) el("circle", { cx: xo + sgn * 2.5, cy: yc, r: 2.5, class: "bub" }, g);
      const yo = yRow(rOut), xj = xs + sgn * (10 + (idx % 2) * 0);
      el("polyline", { points: `${xs},${yc} ${xj},${yc} ${xj},${yo} ${edgeOut},${yo}`, class: "w", fill: "none" }, g);
      // Überkreuzung des Rückwegs mit Eingangsleitung vermeiden: Rückweg liegt auf eigener Pinzeile
      if (type === "opamp" || type === "cmp") signs(g, ins, n, dirR, gxa, GW, yRow);
    } else {
      // ── Durchfluss: Eingänge auf einer Seite, Ausgang auf der anderen
      const yIs = rIn.map((r) => yRow(r)), yO = yRow(rOut);
      const multi = ins.length > 1;
      const yc = multi ? (Math.min(...yIs) + Math.max(...yIs)) / 2 : (yIs[0] + yO) / 2;
      const h = multi ? (Math.max(...yIs) - Math.min(...yIs)) + P * 0.62 : Math.min(P * 0.72, 18);
      const gxa = (x0 + x1) / 2 - GW / 2;
      const a1 = edgeIn + sgn * (Math.max(dirR ? lw : rw, 16) + 6), a2 = a1 + sgn * 10;
      const gin = dirR ? gxa : gxa + GW;
      yIs.forEach((yI) => {
        const pts = multi ? `${edgeIn},${yI} ${gin},${yI}` : `${edgeIn},${yI} ${a1},${yI} ${a2},${yc} ${gin},${yc}`;
        el("polyline", { points: pts, class: "w", fill: "none" }, g);
      });
      gateBox(g, type, gxa, yc - h / 2, GW, h, o, dirR, ins.length);
      const neg = NEG[type];
      const xo = dirR ? gxa + GW : gxa;
      if (neg) el("circle", { cx: xo + sgn * 2.5, cy: yc, r: 2.5, class: "bub" }, g);
      const b1 = edgeOut - sgn * (Math.max(dirR ? rw : lw, 16) + 6), b2 = b1 - sgn * 10;
      el("polyline", { points: `${xo + sgn * (neg ? 5 : 0)},${yc} ${b2},${yc} ${b1},${yO} ${edgeOut},${yO}`, class: "w", fill: "none" }, g);
      if (type === "opamp" || type === "cmp") signs(g, ins, n, dirR, gxa, GW, yRow);
    }
  });
}

function signs(g, ins, n, dirR, gxa, GW, yRow) {
  const xt = dirR ? gxa + 5 : gxa + GW - 5;
  [["−", ins[0]], ["+", ins[1]]].forEach(([t, p]) =>
    el("text", { x: xt, y: yRow(pinPos(p, n).row) + 3.5, "text-anchor": dirR ? "start" : "end", class: "gsign" }, g).textContent = t);
}

function gateBox(g, type, x, y, w, h, o, dirR, nIn) {
  el("rect", { x, y, width: w, height: h, class: "gate" }, g);
  const sym = SYM[type];
  const fs = sym.length > 1 ? 10 : 11;
  if (type === "opamp" || type === "cmp") {
    el("text", { x: x + w / 2 + (dirR ? 4 : -4), y: y + h / 2 + 3.5, "text-anchor": "middle", class: "gsym", "font-size": 9 }, g).textContent = sym;
  } else {
    el("text", { x: x + w / 2, y: y + Math.min(h / 2 + 4, 13), "text-anchor": "middle", class: "gsym", "font-size": fs }, g).textContent = sym;
  }
  // Schmitt-Trigger: Hysteresezeichen
  if (o.st) {
    const cx = x + w / 2, cy = y + h - 6;
    el("path", { d: `M${cx - 7},${cy + 2} H${cx + 2} V${cy - 3} M${cx - 2},${cy + 2} V${cy - 3} H${cx + 7}`, class: "hyst" }, g);
  }
  // Open Collector: Raute; Tri-State: Dreieck
  const xo = dirR ? x + w - 6 : x + 6;
  if (o.oc || type === "darl") {
    el("path", { d: `M${xo},${y + 2.5} l3,3 l-3,3 l-3,-3 Z M${xo - 3},${y + 8.5} h6`, class: "mark" }, g);
  }
  if (o.tri || type === "tri") {
    el("path", { d: `M${xo - 3},${y + 3} h6 l-3,5 Z`, class: "mark" }, g);
  }
}
