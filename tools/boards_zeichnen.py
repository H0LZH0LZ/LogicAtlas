# Zeichnet die Boards ohne Fritzing-Vorlage im Fritzing-Stil (Steckplatinen-Ansicht, flache Farben, Stiftleisten mit
# vergoldeten Stiften, Bestückungsdruck in OCR-A) und schreibt src/fzx.js: Object.assign(FZ, {id: {vb, rot, k, pins, svg}}).
# Einheiten wie Fritzing: 72 je Zoll (Rastermaß 2,54 mm = 7,2). pins in der Reihenfolge von p (data.js).
# Aufruf: python3 tools/boards_zeichnen.py
import json, math, pathlib

MM = 72 / 25.4
OCR = "font-family=\"OCRA,'OCR A Std','OCR A Extended',monospace\""

def f(v): return f"{v:.2f}".rstrip("0").rstrip(".")

class S:
    def __init__(self): self.o = []
    def add(self, s): self.o.append(s); return self
    def rect(self, x, y, w, h, fill, rx=0, stroke=None, sw=0.3, extra=""):
        st = f' stroke="{stroke}" stroke-width="{f(sw)}"' if stroke else ""
        return self.add(f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}"{f" rx=\"{f(rx)}\"" if rx else ""} fill="{fill}"{st}{extra}/>')
    def circ(self, x, y, r, fill, stroke=None, sw=0.3):
        st = f' stroke="{stroke}" stroke-width="{f(sw)}"' if stroke else ""
        return self.add(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="{fill}"{st}/>')
    def path(self, d, fill="none", stroke=None, sw=0.3, extra=""):
        st = f' stroke="{stroke}" stroke-width="{f(sw)}"' if stroke else ""
        return self.add(f'<path d="{d}" fill="{fill}"{st}{extra}/>')
    def text(self, x, y, t, size=2.6, fill="#fff", anchor="middle", rot=0, bold=False):
        tr = f' transform="rotate({rot} {f(x)} {f(y)})"' if rot else ""
        return self.add(f'<text x="{f(x)}" y="{f(y)}" {OCR} font-size="{f(size)}" fill="{fill}" text-anchor="{anchor}"{" font-weight=\"bold\"" if bold else ""}{tr}>{t}</text>')
    def g(self, tr, inner): return self.add(f'<g transform="{tr}">{"".join(inner.o)}</g>')

# ── Bauteile im Fritzing-Stil
def hdr(s, x, y):   # Stift einer Stiftleiste (Draufsicht): schwarzer Kunststoffwürfel mit Fase, vergoldeter Vierkantstift
    s.rect(x-3.6, y-3.6, 7.2, 7.2, "#2A2A29"); s.rect(x-3.0, y-3.0, 6.0, 6.0, "#373737"); s.rect(x-2.4, y-2.4, 4.8, 4.8, "#474747")
    s.rect(x-1.3, y-1.3, 2.6, 2.6, "#9A916C"); s.path(f"M{f(x-1.3)},{f(y-1.3)}h2.6l-0.5,0.5h-1.6z", "#B8AF82"); s.path(f"M{f(x-1.3)},{f(y+1.3)}h2.6l-0.5,-0.5h-1.6z", "#80795B")
def hole(s, x, y, r=1.8): s.circ(x, y, r+0.6, "#9A916C"); s.circ(x, y, r, "#FFFFFF")
def qfn(s, x, y, a, rot=0, label=None, lsize=2.0):
    t = S(); n = max(4, int(a/1.0)); p = ""
    for i in range(n):
        o = -a/2+0.8+i*(a-1.6)/(n-1)
        p += f"M{f(x+o)},{f(y-a/2-0.7)}v0.7M{f(x+o)},{f(y+a/2)}v0.7M{f(x-a/2-0.7)},{f(y+o)}h0.7M{f(x+a/2)},{f(y+o)}h0.7"
    t.path(p, stroke="#8C8C8C", sw=0.45); t.rect(x-a/2, y-a/2, a, a, "#333333", 0.4); t.circ(x-a/2+1.2, y-a/2+1.2, 0.45, "#8C8C8C")
    if label: t.text(x, y+lsize*0.35, label, lsize, "#8C8C8C")
    s.g(f"rotate({rot} {f(x)} {f(y)})", t)
def soic(s, x, y, w, h, label=None, vert=True):
    p = ""
    for i in range(4):
        o = -h/2+1.4+i*(h-2.8)/3
        p += f"M{f(x-w/2-1.2)},{f(y+o)}h1.2M{f(x+w/2)},{f(y+o)}h1.2" if vert else f"M{f(x+o)},{f(y-w/2-1.2)}v1.2M{f(x+o)},{f(y+w/2)}v1.2"
    s.path(p, stroke="#8C8C8C", sw=0.7)
    s.rect(x-w/2, y-h/2, w, h, "#333333", 0.3) if vert else s.rect(x-h/2, y-w/2, h, w, "#333333", 0.3)
    if label: s.text(x, y+0.7, label, 1.6, "#8C8C8C", rot=-90 if vert else 0)
def sot23(s, x, y, rot=0):
    t = S(); t.rect(x-1.5, y-0.8, 3.0, 1.6, "#333333", 0.2)
    for o in (-1.0, 1.0): t.rect(x+o-0.25, y+0.8, 0.5, 0.7, "#AAAAAA")
    t.rect(x-0.25, y-1.5, 0.5, 0.7, "#AAAAAA"); s.g(f"rotate({rot} {f(x)} {f(y)})", t)
def sot223(s, x, y, rot=0):
    t = S(); t.rect(x-1.6, y-3.6, 3.2, 1.6, "#AAAAAA"); t.rect(x-3.3, y-2.0, 6.6, 3.6, "#333333", 0.3)
    for o in (-2.3, 0, 2.3): t.rect(x+o-0.35, y+1.6, 0.7, 1.4, "#AAAAAA")
    s.g(f"rotate({rot} {f(x)} {f(y)})", t)
def res(s, x, y, rot=0, body="#333333"):   # SMD 0603: Körper mit verzinnten Enden
    t = S(); t.rect(x-2.2, y-1.0, 4.4, 2.0, "#DDDDDD", 0.2); t.rect(x-1.4, y-1.0, 2.8, 2.0, body); s.g(f"rotate({rot} {f(x)} {f(y)})", t)
def cap(s, x, y, rot=0): res(s, x, y, rot, "#C9A06A")
def led(s, x, y, col, rot=0):
    t = S(); t.rect(x-2.2, y-1.1, 4.4, 2.2, "#DDDDDD", 0.2); t.rect(x-1.3, y-1.1, 2.6, 2.2, "#F4F4F4"); t.rect(x-0.8, y-0.7, 1.6, 1.4, col, 0.2)
    s.g(f"rotate({rot} {f(x)} {f(y)})", t)
def xtal(s, x, y, w=4.6, h=3.4):
    s.rect(x-w/2, y-h/2, w, h, "#8C8C8C", 0.4); s.rect(x-w/2+0.5, y-h/2+0.5, w-1, h-1, "#CCCCCC", 0.3)
def button(s, x, y, w=8.4, h=6.0):   # SMD-Taster: Metallrahmen mit schwarzem Stößel
    s.rect(x-w/2-0.8, y-h/2+0.6, 0.8, 1.6, "#AAAAAA"); s.rect(x+w/2, y-h/2+0.6, 0.8, 1.6, "#AAAAAA")
    s.rect(x-w/2-0.8, y+h/2-2.2, 0.8, 1.6, "#AAAAAA"); s.rect(x+w/2, y+h/2-2.2, 0.8, 1.6, "#AAAAAA")
    s.rect(x-w/2, y-h/2, w, h, "#DDDDDD", 0.5, "#AAAAAA"); s.circ(x, y, min(w, h)*0.3, "#333333")
def usbc(s, x, y):   # USB-C-Buchse in reiner Draufsicht: flache Blechoberseite (Rechteck), zwei Rastfenster hinten, Lötfahnen seitlich
    w, d = 25.0, 20.0
    for o in (-1, 1):
        s.rect(x+o*(w/2+0.7)-0.9, y+d*0.30, 1.8, 2.8, "#AAAAAA"); s.rect(x+o*(w/2+0.7)-0.9, y+d*0.70, 1.8, 2.8, "#AAAAAA")
    s.rect(x-w/2, y, w, d, "#D9D9D9", 0.8, "#9A9A9A", 0.5)
    for o in (-1, 1): s.rect(x+o*6.0-1.6, y+d-5.2, 3.2, 2.4, "#A8A8A8", 0.3)
def usbmicro(s, x, y):   # Micro-USB, Öffnung unten (y = Vorderkante)
    w, d = 21.0, 15.0
    s.rect(x-w/2-1.4, y-d*0.6, 1.6, 3.0, "#AAAAAA"); s.rect(x+w/2-0.2, y-d*0.6, 1.6, 3.0, "#AAAAAA")
    s.rect(x-w/2, y-d, w, d, "#DDDDDD", 0.8, "#AAAAAA", 0.4); s.rect(x-w/2-0.8, y-2.0, w+1.6, 2.0, "#CCCCCC", 0.4, "#AAAAAA", 0.3)
    s.path(f"M{f(x-w/2+2)},{f(y-d*0.5)}h{f(w-4)}", stroke="#AAAAAA", sw=0.4)
def usba_plug(s, x, y):   # USB-A-Stecker (Board im Stick-Format), ragt nach oben heraus; y = Platinenkante
    w, d = 34.0, 34.0
    s.rect(x-w/2, y-d, w, d+4, "#DDDDDD", 0.8, "#AAAAAA", 0.4)
    for o in (-1, 1): s.rect(x+o*7.5-2.4, y-d+4, 4.8, 3.6, "#555555", 0.3)
    s.path(f"M{f(x-w/2+1)},{f(y-d+1.4)}h{f(w-2)}", stroke="#AAAAAA", sw=0.4)
def shield(s, x, y, w, h, lines, size=2.6):
    s.rect(x, y, w, h, "#DDDDDD", 0.8, "#AAAAAA", 0.5); s.rect(x+1.2, y+1.2, w-2.4, h-2.4, "none", 0.6, "#CCCCCC", 0.4)
    for i, t in enumerate(lines): s.text(x+w/2, y+h/2+(i-(len(lines)-1)/2)*size*1.45+size*0.35, t, size*(1.25 if i == 0 else 1), "#8C8C8C", bold=(i == 0))
def meander(s, x, y, w, h, n):
    d = f"M{f(x)},{f(y+h)}"
    for i in range(n):
        xx = x+i*w/n
        d += f"V{f(y)}H{f(xx+w/n/2)}V{f(y+h-2.4)}H{f(xx+w/n)}"
    d += f"V{f(y+h)}"; s.path(d, stroke="#9A916C", sw=1.1, extra=' stroke-linejoin="miter"')
def ceramic(s, x, y, w=10.0, h=3.2, col="#E8B0A6"):
    s.rect(x-w/2, y-h/2, w, h, col, 0.4); s.rect(x-w/2, y-h/2, 1.4, h, "#CCCCCC"); s.rect(x+w/2-1.4, y-h/2, 1.4, h, "#CCCCCC")
def display(s, x, y, w, h, lines, r=5.0):   # LCD in schwarzem Rahmen (r = Eckenradius, 0 = eckig), Glanz und Flexkabel
    s.rect(x, y, w, h, "#1A1A1A", r); s.rect(x+1.6, y+2.0, w-3.2, h-6.4, "#2E3440", r*0.72)
    s.path(f"M{f(x+2)},{f(y+h*0.45)}L{f(x+w*0.55)},{f(y+2.4)}H{f(x+w*0.75)}L{f(x+2)},{f(y+h*0.62)}z", "#FFFFFF", extra=' fill-opacity="0.06"')
    for i, t in enumerate(lines): s.text(x+w/2, y+h/2+(i-(len(lines)-1)/2)*4.2, t, 2.8, "#8C8C8C")
    s.rect(x+w/2-5, y+h-3.6, 10, 2.4, "#C9A04A", 0.4)

def board(w, h, col, r=3.0, y0=0):
    s = S(); s.rect(0, y0, w, h, col, r); return s

OUT = {}
def put(id, s, w, h, pins, k=None, rot=0, side=None, ts=None):
    OUT[id] = {"vb": [round(w, 3), round(h, 3)], "rot": rot, "pins": [[round(a, 2), round(b, 2)] for a, b in pins], "svg": "".join(s.o)}
    if k: OUT[id]["k"] = k
    if side: OUT[id]["side"] = side
    if ts: OUT[id]["ts"] = ts

# ── ESP-01 (Ai-Thinker, 24,8 × 14,3 mm): Hochformat, Antenne oben, 2×4-Stiftleiste unten
w, h = 14.3*MM, 24.8*MM
s = board(w, h, "#1F4E8C", 1.6)
meander(s, 4.0, 3.2, w-8.0, 13.0, 6)
qfn(s, 15.5, 33.0, 14.0, 0, "ESP8266EX", 1.5); soic(s, 31.0, 33.0, 5.6, 13.0, "25Q80")
xtal(s, 15.5, 45.5); led(s, 5.2, 24.0, "#FF3B30", 90); led(s, 35.3, 24.0, "#2F6CFF", 90)
for (a, b, r) in [(6.0, 33, 90), (6.0, 40, 90), (25.5, 45.5, 0), (34.5, 45.5, 0), (25.5, 22.5, 0)]: (res if a < 20 else cap)(s, a, b, r)
xs = [w/2-10.8, w/2-3.6, w/2+3.6, w/2+10.8]; yi, yo = h-10.8, h-3.6
pins = [(x, yi) for x in xs]+[(x, yo) for x in xs]
for x, y in pins: hdr(s, x, y)
# Bestückungsdruck: Typ unter der Antenne, Pinnamen über der Leiste (obere Zeile = äußere Reihe, untere Zeile = innere Reihe)
s.text(w/2, 20.6, "ESP-01", 2.6); s.text(5.2, 30.0, "PWR", 1.6); s.text(35.0, 30.0, "LINK", 1.6)
for x, t in zip(xs, ["TX", "EN", "RST", "3V3"]): s.text(x, yi-8.2, t, 1.9)
for x, t in zip(xs, ["GND", "IO2", "IO0", "RX"]): s.text(x, yi-5.0, t, 1.9)
s.path(f"M2.6,{f(yi-11.2)}H{f(w-2.6)}", stroke="#FFFFFF", sw=0.25)
put("ESP-01", s, w, h, pins, side="B")

# ── ESP32-C3 SuperMini (22,52 × 18 mm): USB-C oben, links GPIO5–10, 20, 21, rechts 5V, GND, 3V3, GPIO4–0
w, h = 18*MM, 22.52*MM+6
s = S(); s.rect(0, 6, w, h-6, "#262626", 1.6)
usbc(s, w/2, 0.5)
xl, xr = w/2-0.3*72, w/2+0.3*72; ys = [6+9.0+7.2*i for i in range(8)]
pins = [(xl, y) for y in ys]+[(xr, y) for y in ys]
for x, y in pins: hdr(s, x, y)
for y, t in zip(ys, ["5", "6", "7", "8", "9", "10", "20", "21"]): s.text(xl+4.4, y+0.9, t, 2.6, anchor="start")
for y, t in zip(ys, ["5V", "G", "3.3", "4", "3", "2", "1", "0"]): s.text(xr-4.4, y+0.9, t, 2.6, anchor="end")
button(s, 18.5, 29.5, 6.0, 4.8); button(s, 32.5, 29.5, 6.0, 4.8)
s.text(18.5, 34.6, "BOOT", 1.6); s.text(32.5, 34.6, "RST", 1.6)
led(s, 13.0, 22.0, "#FF3B30", 0); s.text(13.0, 25.6, "PWR", 1.5)
qfn(s, 26.0, 44.0, 12.0, 45, "C3", 2.2); sot23(s, 14.0, 41.0, 90); xtal(s, 14.0, 52.0, 4.0, 3.0)
led(s, 37.0, 37.0, "#2F6CFF", 90); s.text(37.0, 42.0, "IO8", 1.5)
for (a, b, r, c) in [(19.0, 36.5, 0, 0), (33.0, 50.0, 90, 1), (37.0, 50.0, 90, 0), (19.5, 52.0, 90, 1)]: (cap if c else res)(s, a, b, r)
ceramic(s, w/2, h-4.2, 12.0, 3.6)
put("ESP32-C3 SuperMini", s, w, h, pins)

# ── ESP32-DevKitC V4 (54,4 × 27,9 mm): Modul ESP32-WROOM-32E oben (Antenne über den Rand), Micro-USB unten
w, h = 27.9*MM, 54.4*MM+6
s = S(); s.rect(0, 6, w, h-6, "#262626", 2.0)
xl, xr = w/2-0.9*36, w/2+0.9*36; ys = [6+13.0+7.2*i for i in range(19)]
pins = [(xl, ys[18-i]) for i in range(19)]+[(xr, ys[18-i]) for i in range(19)]
mx, mw = w/2-18*MM/2, 18*MM
s.rect(mx, 0, mw, 25.5*MM, "#1A1A1A", 0.6)
meander(s, mx+3.0, 2.0, mw-6.0, 14.0, 7)
for i in range(14): s.circ(mx+0.9, 22+i*3.6, 0.7, "#9A916C"); s.circ(mx+mw-0.9, 22+i*3.6, 0.7, "#9A916C")
shield(s, mx+2.4, 19.0, mw-4.8, 25.5*MM-21.4, ["ESP32-WROOM-32E", "4 MB Flash"], 2.4)
for x, y in pins: hdr(s, x, y)
for i, t in enumerate(["3V3", "EN", "VP", "VN", "34", "35", "32", "33", "25", "26", "27", "14", "12", "GND", "13", "D2", "D3", "CMD", "5V"]):
    if ys[i] > 6+25.5*MM-2: s.text(xl+4.4, ys[i]+0.9, t, 2.4, anchor="start")
for i, t in enumerate(["GND", "23", "22", "TX", "RX", "21", "GND", "19", "18", "5", "17", "16", "4", "0", "2", "15", "D1", "D0", "CLK"]):
    if ys[i] > 6+25.5*MM-2: s.text(xr-4.4, ys[i]+0.9, t, 2.4, anchor="end")
qfn(s, w/2-6, 100.0, 10.0, 0, "CP2102N", 1.3); sot223(s, w/2+8, 88.0, 0); led(s, w/2+9.0, 104.0, "#FF3B30", 0)
for (a, b, r, c) in [(w/2-9, 86, 0, 1), (w/2-3, 86, 0, 0), (w/2-9, 112, 0, 0), (w/2+1, 112, 0, 1), (w/2+9, 114, 0, 0), (w/2-12, 124, 90, 1), (w/2+12, 124, 90, 1)]: (cap if c else res)(s, a, b, r)
sot23(s, w/2-1, 124.0); sot23(s, w/2+5, 124.0)
button(s, w/2-17.5, h-12.0, 7.2, 5.4); button(s, w/2+17.5, h-12.0, 7.2, 5.4)
s.text(w/2-17.5, h-16.6, "EN", 2.2); s.text(w/2+17.5, h-16.6, "BOOT", 2.2)
usbmicro(s, w/2, h+1.0)
put("ESP32-DevKitC", s, w, h, pins)

# ── Waveshare ESP32-C6-LCD-1.47 / ESP32-S3-LCD-1.47: Display über der Platine, Lötreihen links und rechts
def lcdboard(id, top, chip):
    o = 6.0 if top == "C" else 30.0   # Platz über der Platine für Buchse bzw. Stecker
    w, h = 70.0, 118.0+o
    s = S(); s.rect(0, o, w, h-o, "#262626", 7.0)
    if top == "C": usbc(s, w/2, 0.5)
    else: usba_plug(s, w/2, o)
    ys = [o+30.0+7.2*i for i in range(9)]; xl, xr = 4.4, w-4.4
    pins = [(xl, y) for y in ys]+[(xr, y) for y in ys]
    for x, y in pins: hole(s, x, y, 1.3)
    button(s, 16.0, o+21.0, 7.2, 5.4); button(s, w-16.0, o+21.0, 7.2, 5.4)
    s.text(16.0, o+27.6, "BOOT", 2.0); s.text(w-16.0, o+27.6, "RST", 2.0)
    display(s, 10.5, o+31.0, w-21.0, 74.0, ["1.47\u2033 LCD", "172×320", chip])
    ceramic(s, w/2-8, h-6.0, 11.0, 3.4, "#DDDDDD"); led(s, w/2+12, h-6.0, "#FFFFFF", 0)
    for x in (w/2-20, w/2+20): res(s, x, h-6.0, 90)
    for i, y in enumerate(ys):   # Bestückungsdruck: Nummern der Steckerleiste U2 wie in der Pinbelegung (C6: links 9–1, rechts 10–18; S3: links 18–10, rechts 1–9)
        a, b = (9-i, 10+i) if top == "C" else (18-i, 1+i)
        s.text(xl+2.9, y+0.8, str(a), 2.2, anchor="start"); s.text(xr-2.9, y+0.8, str(b), 2.2, anchor="end")
    put(id, s, w, h, pins)
# ── LILYGO T-Display (ESP32, 1,14″-LCD): Display oben, USB-C unten mittig, Tasten GPIO0 links und GPIO35 rechts, RST seitlich
w, h = 71.4, 144.8+8
s = S(); s.rect(0, 0, w, 144.8, "#1E1E1E", 2.0)
s.rect(17.7, 2.2, 35.3, 11.8, "#F2F2F2", 0.6); s.text(w/2, 10.6, "T-Display", 5.2, "#333333")
display(s, 11.0, 21.0, 49.4, 88.0, ["1.14\u2033 IPS", "ST7789V", "ESP32"], r=0)
ys = [20.7+7.2*i for i in range(12)]; xl, xr = 2.6, 67.8
pins = [(xl, y) for y in ys]+[(xr, y) for y in ys]
for x, y in pins: hole(s, x, y, 1.3)
for y, t in zip(ys, ["G", "G", "21", "22", "17", "2", "15", "13", "12", "G", "G", "3V"]): s.text(xl+3.4, y+0.9, t, 2.4, anchor="start")
for y, t in zip(ys, ["3V", "36", "37", "38", "39", "32", "33", "25", "26", "27", "G", "5V"]): s.text(xr-3.4, y+0.9, t, 2.4, anchor="end")
button(s, 12.0, 135.0, 7.2, 6.0); button(s, 59.4, 135.0, 7.2, 6.0)
s.rect(w-2.8, 104.0, 3.6, 7.0, "#DDDDDD", 0.6, "#AAAAAA", 0.4)
s.text(12.0, 128.6, "IO0", 2.0); s.text(59.4, 128.6, "IO35", 2.0); s.text(w-5.0, 115.6, "RST", 2.0, anchor="end")
for (a_, b_, r_, c_) in [(20, 117, 0, 1), (28, 117, 0, 0), (44, 117, 0, 0), (52, 117, 0, 1), (22, 124, 90, 0), (50, 124, 90, 1)]: (cap if c_ else res)(s, a_, b_, r_)
t = S(); usbc(t, w/2, h-20.6); s.g(f"rotate(180 {f(w/2)} {f(h-10.6)})", t)
put("LILYGO T-Display", s, w, h, pins)

# ── Raspberry Pi Pico (Rev3, 51 × 21 mm, Maße nach pico-datasheet Bild 3): Micro-USB oben (1,3 mm Überstand), 2 × 20 Pins im Raster
#    2,54 mm, Reihenabstand 17,78 mm, zugleich Castellated-Pads an der Kante; Pin 1 oben links, Pin 21–40 rechts von unten nach oben
o = 1.3*MM+1.0
w, h = 21*MM, 51*MM+o
s = S(); s.rect(0, o, w, h-o, "#1E7B3C", 1.2)
xl, xr = 1.61*MM, w-1.61*MM; ys = [o+1.37*MM+2.54*MM*i for i in range(20)]
pins = [(xl, y) for y in ys]+[(xr, ys[19-i]) for i in range(20)]
for x, y in pins:   # Castellated-Pad: vergoldete Fläche bis zur Kante, halbe Bohrung an der Kante, Lötauge mit Bohrung 1 mm
    e = 0 if x < w/2 else w
    s.rect(min(e, x)-(0.3 if e else 0), y-0.85*MM, abs(x-e)+0.3, 1.7*MM, "#9A916C"); s.circ(e, y, 0.5*MM, "#FFFFFF"); hole(s, x, y, 0.5*MM)
for x in (4.8*MM, w-4.8*MM):
    for y in (o+2.0*MM, h-2.0*MM): s.circ(x, y, 1.05*MM+0.8, "#9A916C"); s.circ(x, y, 1.05*MM, "#FFFFFF")
t = S(); usbmicro(t, w/2, 15.0); s.g(f"translate(0 {f(o-1.3*MM)}) rotate(180 {f(w/2)} 7.5)", t)   # Öffnung oben
led(s, 18.0, o+9.0, "#2BD94A", 90); s.text(18.0, o+15.0, "LED", 1.8)
button(s, 21.0, o+23.0, 6.4, 7.6); s.text(13.6, o+23.0, "BOOTSEL", 1.8, rot=-90)
qfn(s, w/2+1.0, o+62.0, 19.8, 0, "RP2040", 2.6)
soic(s, w/2+1.0, o+86.0, 5.6, 14.0, "W25Q16", vert=False)
xtal(s, w/2-6.0, o+100.0, 5.6, 3.6)
sot23(s, 41.0, o+30.0, 0); s.rect(34.0, o+16.0, 9.0, 9.0, "#333333", 0.6); s.rect(35.2, o+17.2, 6.6, 6.6, "#555555", 0.4)   # Schaltregler RT6150 mit Spule
for (a_, b_, r_, c_) in [(30.0, o+30.0, 90, 1), (24.0, o+44.0, 0, 1), (35.0, o+44.0, 0, 0), (19.0, o+62.0, 90, 1), (41.0, o+62.0, 90, 1),
                         (22.0, o+76.0, 0, 0), (38.0, o+76.0, 0, 1), (38.0, o+100.0, 90, 1), (26.0, o+114.0, 0, 0), (34.0, o+114.0, 0, 1)]:
    (cap if c_ else res)(s, a_, b_, r_)
for x in (w/2-2.54*MM, w/2, w/2+2.54*MM): hole(s, x, h-1.9*MM, 1.1)
s.text(w/2, h-11.0, "DEBUG", 1.8)
for i, (x, y) in enumerate(pins):   # Bestückungsdruck: Pinnummern innen neben den Pads
    s.text(x+(3.0 if x < w/2 else -3.0), y+0.8, str(i+1), 2.2, anchor="start" if x < w/2 else "end")
put("Raspberry Pi Pico", s, w, h, pins)

# ── Waveshare ESP32-C5-WIFI6-KIT (61,4 × 25,4 mm): Modul ESP32-C5-WROOM-1 oben (Antenne am Rand), zwei USB-C unten (USB, UART),
#    Lötreihen 2 × 16 im Abstand 22,86 mm, erster Pin 8,76 mm unter der Antennenkante
w, h = 25.4*MM, 61.4*MM+8
s = S(); s.rect(0, 0, w, 61.4*MM, "#1E1E1E", 3.0)
mx, mw = w/2-9*MM, 18*MM
s.rect(mx, 0, mw, 25.5*MM, "#1A1A1A", 0.6); meander(s, mx+3.0, 2.0, mw-6.0, 14.0, 7)
for i in range(13): s.circ(mx+0.9, 22+i*3.6, 0.7, "#9A916C"); s.circ(mx+mw-0.9, 22+i*3.6, 0.7, "#9A916C")
shield(s, mx+2.4, 19.0, mw-4.8, 25.5*MM-21.4, ["ESP32-C5-WROOM-1", "Wi-Fi 6 · 2,4/5 GHz"], 2.2)
xl, xr = 1.27*MM, 24.13*MM; ys = [8.76*MM+7.2*i for i in range(16)]
pins = [(xl, y) for y in ys]+[(xr, y) for y in ys]
for x, y in pins: hole(s, x, y, 1.3)
for y, t in zip(ys, ["3V3", "RST", "2", "3", "0", "1", "6", "7", "8", "9", "10", "26", "25", "5V", "G", "VBAT"]):
    if y > 25.5*MM: s.text(xl+3.0, y+0.8, t, 2.1, anchor="start")
for y, t in zip(ys, ["G", "TX", "RX", "24", "23", "N/15", "27", "4", "5", "NC", "28", "G", "14", "13", "G", "VBAT"]):
    if y > 25.5*MM: s.text(xr-3.0, y+0.8, t, 2.1, anchor="end")
qfn(s, w/2+4, 92.0, 11.0, 0); sot23(s, w/2-10, 86.0); sot23(s, w/2-10, 98.0, 90); xtal(s, w/2+4, 106.0, 4.0, 3.0)
for (a_, b_, r_, c_) in [(w/2-2, 116, 0, 1), (w/2+8, 116, 0, 0), (w/2-12, 112, 90, 1), (w/2+14, 84, 90, 0), (w/2-4, 80, 0, 1), (w/2+10, 124, 0, 1)]: (cap if c_ else res)(s, a_, b_, r_)
button(s, 13.0, 141.0, 7.2, 5.6); button(s, w-13.0, 141.0, 7.2, 5.6); s.text(13.0, 148.4, "RST", 2.0); s.text(w-13.0, 148.4, "BOOT", 2.0)
s.rect(w/2-7, 128.0, 14, 7.0, "#EFEFEF", 0.8, "#BBBBBB", 0.4); s.text(w/2, 126.4, "BAT", 1.8)
led(s, w/2-9, 152.0, "#FF3B30", 90); led(s, w/2+9, 152.0, "#30D158", 90); led(s, w/2, 144.0, "#FFFFFF", 0)
s.text(w/2-9, 157.6, "PWR", 1.6); s.text(w/2+9, 157.6, "CHG", 1.6); s.text(w/2, 140.6, "IO27", 1.6)
for cx, t in ((w/2-6.375*MM, "USB"), (w/2+6.375*MM, "UART")):
    u = S(); usbc(u, cx, 61.4*MM-12.0); s.g(f"rotate(180 {f(cx)} {f(61.4*MM-2.0)})", u)
put("ESP32-C5-WIFI6-KIT", s, w, h, pins)

# ── Arduino Nano 33 IoT (ABX00027, 43,16 × 17,77 mm nach Datenblatt Abschnitt 6): Micro-USB oben, Reihen im Abstand 15,24 mm,
#    Bohrungen 1,27 mm von den Ecken, Pins im Raster 2,54 mm (Pin 1 D13 oben links neben USB, 16–30 rechts von unten nach oben, also oben 30);
#    SAMD21G18A in der Mitte, Funkmodul NINA-W102 unten, Reset-Taster, LEDs; Bestückungsdruck: Pinnummern wie im Datenblatt
o = 1.3*MM+1.0
w, h = 17.77*MM, 43.16*MM+o
s = S(); s.rect(0, o, w, h-o, "#0E7C86", 1.0)
xl, xr = w/2-7.62*MM, w/2+7.62*MM; ys = [o+3.81*MM+2.54*MM*i for i in range(15)]
pins = [(xl, y) for y in ys]+[(xr, y) for y in ys]   # Reihenfolge wie p: rechts von oben (Pin 30) nach unten (Pin 16)
for x, y in pins:
    e = 0 if x < w/2 else w
    s.rect(min(e, x)-(0.3 if e else 0), y-0.85*MM, abs(x-e)+0.3, 1.7*MM, "#9A916C"); s.circ(e, y, 0.5*MM, "#FFFFFF"); hole(s, x, y, 0.5*MM)
for x in (xl, xr):
    for y in (o+1.27*MM, h-1.27*MM): s.circ(x, y, 0.83*MM+0.7, "#9A916C"); s.circ(x, y, 0.83*MM, "#FFFFFF")
t = S(); usbmicro(t, w/2, 15.0); s.g(f"translate(0 {f(o-1.3*MM)}) rotate(180 {f(w/2)} 7.5)", t)
led(s, 14.0, o+12.0, "#FFB020", 90); led(s, w-14.0, o+12.0, "#30D158", 90); s.text(14.0, o+17.6, "L", 1.8); s.text(w-14.0, o+17.6, "ON", 1.8)
qfn(s, w/2-4.0, o+31.0, 6.0, 0); sot23(s, w/2+8.0, o+26.0, 90)   # Spannungsregler und Kryptochip
button(s, w/2+2.0, o+44.0, 7.6, 5.0)
qfn(s, w/2, o+66.0, 20.0, 0, "SAMD21G18A", 2.0)
qfn(s, w/2-10.0, o+84.0, 7.0, 0)   # IMU
for (a_, b_, r_, c_) in [(w/2+10, o+38, 90, 1), (w/2-10, o+46, 90, 0), (w/2+12, o+52, 0, 1), (w/2-12, o+66, 90, 1), (w/2+12, o+80, 90, 0), (w/2+4, o+84, 0, 1)]: (cap if c_ else res)(s, a_, b_, r_)
shield(s, w/2-8.0*MM/2-4.2, h-17.5*MM+2.0, 8.0*MM+8.4, 13.4*MM, ["NINA-W102", "Wi-Fi · BLE"], 2.0)
for i, (x, y) in enumerate(pins):   # Bestückungsdruck: Pinnummern innen neben den Pads
    if y < h-17.5*MM: s.text(x+(3.0 if x < w/2 else -3.0), y+0.8, str(i+1 if i < 15 else 45-i), 2.2, anchor="start" if x < w/2 else "end")
put("Arduino Nano 33 IoT", s, w, h, pins)

# ── Waveshare ESP32-S2-LCD-0.96 (21 × 54 mm nach Maßbild ESP32-S2-Pico-details-size): Vorderseite mit Display, USB-C oben,
#    40 Lötpunkte mit Halbbohrung wie beim Pico (Reihenabstand 17,78 mm, erster Pin 1,41 mm unter der Kante), Pin 1–20 links,
#    21–40 rechts von unten nach oben; Tasten BOOT und RESET unter der Buchse, Display 13,5 mm breit mit Flexkabel oben; ohne Logo
o = 1.65*MM
w, h = 21*MM, 54*MM+o
s = S(); usbc(s, w/2, 0); s.rect(0, o, w, h-o, "#1E4493", 1.6)
xl, xr = 1.61*MM, w-1.61*MM; ys = [o+1.41*MM+2.54*MM*i for i in range(20)]
pins = [(xl, y) for y in ys]+[(xr, ys[19-i]) for i in range(20)]
for x, y in pins:
    e = 0 if x < w/2 else w
    s.rect(min(e, x)-(0.3 if e else 0), y-0.85*MM, abs(x-e)+0.3, 1.7*MM, "#C9A227"); s.circ(e, y, 0.5*MM, "#FFFFFF"); hole(s, x, y, 0.5*MM)
for bx, t in ((w/2-3.6*MM, "BOOT"), (w/2+3.6*MM, "RESET")):
    button(s, bx, o+8.9*MM, 3.4*MM, 3.4*MM); s.text(bx, o+6.6*MM, t, 1.9)
s.rect(w/2-4.0*MM, o+11.2*MM, 8.0*MM, 2.2*MM, "#C9822E", 0.6)   # Flexkabel des Displays
s.rect(3.75*MM, o+12.8*MM, 13.5*MM, 29.0*MM, "#1A1A1A", 1.2); s.rect(4.25*MM, o+14.0*MM, 12.5*MM, 26.4*MM, "#2E3440", 0.8)
s.path(f"M{f(4.6*MM)},{f(o+24*MM)}L{f(11.5*MM)},{f(o+14.4*MM)}H{f(14.0*MM)}L{f(4.6*MM)},{f(o+29*MM)}z", "#FFFFFF", extra=' fill-opacity="0.06"')
for i, t in enumerate(["0.96\u2033 IPS", "160×80", "ST7735"]): s.text(w/2, o+25.0*MM+(i-1)*4.2, t, 2.8, "#8C8C8C")
s.text(w/2, o+50.6*MM, "ESP32-S2-LCD-0.96", 3.4, bold=True)
put("ESP32-S2-LCD-0.96", s, w, h, pins)

# ── LILYGO T-Display-S3, Vorderseite (Display oben wie bei den anderen Display-Boards), USB-C unten. Maße aus dem Pinbild
#    image/T-DISPLAY-S3.jpg (Raster 2,54 mm als Maßstab): etwa 25,4 × 60,4 mm, Reihen 22,86 mm, erster Pin 8,8 mm unter der Oberkante.
#    Von vorn: links P1 (G, G, 43, 44, 18, 17, 21, 16, NC, G, G, 3V), rechts P2 (3V, 1, 2, 3, 10–13, NC, NC, G, +5V).
#    Das Display (4,3 bis 54 mm) deckt die Lötaugen ab – sie sind gestrichelt als verdeckte Kanten gezeichnet. Unten BOOT (GPIO0)
#    links, USB-C mittig, Taste GPIO14 rechts; RST seitlich (von vorn links). Ohne Logo.
o = 1.6*MM
w, hb = 25.4*MM, 60.4*MM
h = hb+o
s = S(); s.rect(0, 0, w, hb, "#1E1E1E", 2.0*MM)
t = S(); usbc(t, w/2, h-24.0); s.g(f"rotate(180 {f(w/2)} {f(h-12.0)})", t)   # USB-C sitzt vorn zwischen den Tasten
s.rect(-1.0*MM, 46.6*MM, 1.4*MM, 3.4*MM, "#DDDDDD", 0.6, "#AAAAAA", 0.4)   # RST, seitlich
xl, xr = 1.27*MM, 24.13*MM; ys = [8.8*MM+2.54*MM*i for i in range(12)]
pins = [(xl, y) for y in ys]+[(xr, y) for y in ys]
# Displaymodul: schwarzer Rahmen über fast die ganze Breite, aktive Fläche 1,9″ 170×320, unten der Streifen mit dem Flexkabel
s.rect(0.15*MM, 4.3*MM, w-0.3*MM, 49.7*MM, "#0E0E0E", 1.0*MM, "#2A2A2A", 0.4)
s.rect(1.3*MM, 5.4*MM, w-2.6*MM, 44.6*MM, "#2E3440", 0.6*MM)
s.path(f"M{f(1.8*MM)},{f(24*MM)}L{f(13*MM)},{f(5.9*MM)}H{f(18*MM)}L{f(1.8*MM)},{f(32*MM)}z", "#FFFFFF", extra=' fill-opacity="0.06"')
for i, tx in enumerate(["1.9″ IPS", "170×320", "ST7789"]): s.text(w/2, 27.5*MM+(i-1)*4.2, tx, 2.8, "#8C8C8C")
s.rect(1.3*MM, 51.0*MM, w-2.6*MM, 2.2*MM, "#1F3550", 0.4)
for x, y in pins: s.add(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(1.9)}" fill="none" stroke="#9A9A9A" stroke-width="0.4" stroke-dasharray="0.9 0.7"/>')
for bx, tx in ((3.2*MM, "BOOT"), (w-3.2*MM, "IO14")):
    button(s, bx, 57.6*MM, 4.6*MM, 3.4*MM); s.text(bx, 55.2*MM, tx, 1.7, "#E6E6E6")
put("LILYGO T-Display-S3", s, w, h, pins)

# ── Waveshare ESP32-S3-Touch-LCD-1.69, Vorderseite (Maßbild ESP32-S3-Touch-LCD-1.69_Dim): Glas 41,13 × 33,13 mm, aktive Fläche
#    32,634 × 27,972 mm (links 3,1 mm, oben 2,2 mm Rand), Platine 37,12 × 29,83 mm mittig darunter. Die elf Lötpunkte liegen auf der
#    Rückseite 1,84 mm vom linken Platinenrand (Pinbild details-5), von vorn also rechts unter dem Rahmen (gestrichelt); Abstand und
#    Lage der Punkte aus dem Maßbild abgemessen (erster 5,8 mm unter der Platinenoberkante, Teilung ≈ 2,07 mm). Tasten an der Oberkante
#    (von vorn PWR, BOOT, RST), USB-C unten mittig. Ohne Logo.
gw, gh, ox, oy = 41.13*MM, 33.13*MM, 2.0*MM, 1.65*MM
top, bot = 1.2*MM, 3.0*MM   # Platz für Tasten oben und USB-C unten
w, h = gw, gh+top+bot
s = S()
for bx in (11.3, 20.7, 28.7): s.rect((bx-1.5)*MM, 0, 3.0*MM, top+1.0*MM, "#CFCFCF", 0.4, "#9A9A9A", 0.3)
t = S(); usbc(t, w/2, h-20.0); s.g(f"rotate(180 {f(w/2)} {f(h-10.0)})", t)
s.rect(0, top, gw, gh, "#0B0B0B", 5.0*MM, "#2A2A2A", 0.5)
s.rect(3.1*MM, top+2.2*MM, 32.634*MM, 27.972*MM, "#2E3440", 3.4*MM)
s.path(f"M{f(3.6*MM)},{f(top+14*MM)}L{f(16*MM)},{f(top+2.6*MM)}H{f(22*MM)}L{f(3.6*MM)},{f(top+20*MM)}z", "#FFFFFF", extra=' fill-opacity="0.06"')
for i, tx in enumerate(["1.69″ Touch", "240×280", "ST7789V2"]): s.text(3.1*MM+32.634*MM/2, top+16.2*MM+(i-1)*4.4, tx, 2.9, "#8C8C8C")
for bx, tx in ((11.3, "PWR"), (20.7, "BOOT"), (28.7, "RST")): s.text(bx*MM, top+1.5*MM, tx, 1.8, "#BDBDBD")
px = ox+37.12*MM-1.84*MM; ys = [top+oy+5.8*MM+2.07*MM*i for i in range(11)]
pins = [(px, y) for y in ys]
for x, y in pins: s.add(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(1.9)}" fill="none" stroke="#9A9A9A" stroke-width="0.4" stroke-dasharray="0.9 0.7"/>')
put("ESP32-S3-Touch-LCD-1.69", s, w, h, pins, side=["R"]*11)

lcdboard("ESP32-C6-LCD-1.47", "C", "ESP32-C6")
lcdboard("ESP32-S3-LCD-1.47", "A", "ESP32-S3")

# ── Pollin AVR-NET-IO (108 × 76 mm nach Bauanleitung V3, Lagen nach dem Bestückungsplan S. 3): RJ45 und Sub-D 9 links,
#    Sub-D 25 rechts, Schraubklemmen unten, ISP- und EXT-Wannenstecker oben rechts. mm-Koordinaten → Fritzing-Einheiten (× MM)
def M(x, y): return (x*MM, y*MM)
w, h = 108*MM, 76*MM
s = S(); s.rect(0, 0, w, h, "#1F7A3A", 2.0)
for a, b in [(4.5, 3.5), (103.5, 3.5), (7.0, 72.0), (103.0, 72.0)]: hole(s, *M(a, b), 1.6*MM)
def dip(s, x, y, n, vert=False, label=None):   # DIP-Gehäuse (mm, Mitte), Pin 1 links unten bzw. oben links bei senkrecht
    L = n/2*2.54
    if vert:
        s.rect((x-3.8)*MM, (y-L/2)*MM, 7.6*MM, L*MM, "#333333", 0.6)
        for i in range(n//2):
            for o in (-1, 1): s.rect((x+o*4.4)*MM-1.2, (y-L/2+1.27+i*2.54)*MM-1.0, 2.4, 2.0, "#AAAAAA")
        s.path(f"M{f((x-1.2)*MM)},{f((y-L/2)*MM)}a{f(1.2*MM)},{f(1.2*MM)} 0 0 0 {f(2.4*MM)},0", "#222222")
        if label: s.text(x*MM, y*MM, label, 3.0, "#8C8C8C", rot=-90)
    else:
        s.rect((x-L/2)*MM, (y-3.8)*MM, L*MM, 7.6*MM, "#333333", 0.6)
        for i in range(n//2):
            for o in (-1, 1): s.rect((x-L/2+1.27+i*2.54)*MM-1.0, (y+o*4.4)*MM-1.2, 2.0, 2.4, "#AAAAAA")
        s.path(f"M{f((x+L/2)*MM)},{f((y-1.2)*MM)}a{f(1.2*MM)},{f(1.2*MM)} 0 0 0 0,{f(2.4*MM)}", "#222222")
        if label: s.text(x*MM, (y+1.0)*MM, label, 3.2, "#8C8C8C")
def elko(s, x, y, r):   # Elektrolytkondensator von oben
    s.circ(x*MM, y*MM, r*MM, "#1E3F8A", "#AAAAAA", 0.5); s.path(f"M{f((x-r*0.7)*MM)},{f((y-r*0.7)*MM)}l{f(r*1.4*MM)},{f(r*1.4*MM)}", stroke="#8FA3D6", sw=0.8)
def axial(s, x, y, l, col, vert=False):   # Widerstand/Diode bedrahtet (mm)
    if vert:
        s.path(f"M{f(x*MM)},{f((y-l/2-1.5)*MM)}v{f((l+3)*MM)}", stroke="#AAAAAA", sw=1.0); s.rect((x-1.2)*MM, (y-l/2)*MM, 2.4*MM, l*MM, col, 1.2)
    else:
        s.path(f"M{f((x-l/2-1.5)*MM)},{f(y*MM)}h{f((l+3)*MM)}", stroke="#AAAAAA", sw=1.0); s.rect((x-l/2)*MM, (y-1.2)*MM, l*MM, 2.4*MM, col, 1.2)
def to220(s, x, y):   # TO-220 liegend von oben: Fahne oben
    s.rect((x-5)*MM, (y-3.5)*MM, 10*MM, 2.2*MM, "#BDBDBD", 0.4); s.rect((x-5)*MM, (y-1.4)*MM, 10*MM, 4.4*MM, "#333333", 0.4)
def term(s, x0, y, n, vert=False):   # Schraubklemmen, Raster 5 mm, blau
    if vert: s.rect((x0-3.0)*MM, (y-2.6)*MM, 6.0*MM, (n*5.0)*MM, "#2C6FB7", 0.8)
    else: s.rect((x0-2.6)*MM, (y-3.0)*MM, (n*5.0)*MM, 6.0*MM, "#2C6FB7", 0.8)
    for i in range(n):
        cx, cy = ((x0, y+i*5.0) if vert else (x0+i*5.0, y))
        s.circ(cx*MM, cy*MM, 1.7*MM, "#C9C9C9", "#8C8C8C", 0.4); s.path(f"M{f((cx-1.2)*MM)},{f((cy+1.2)*MM)}l{f(2.4*MM)},{f(-2.4*MM)}", stroke="#6E6E6E", sw=0.8)
def wanne(s, xs, ys, label):   # Wannenstecker 2 × 5 (mm-Mitten der Stifte)
    x0, x1, y0, y1 = min(xs)-2.6, max(xs)+2.6, min(ys)-3.6, max(ys)+3.6
    s.rect(x0*MM, y0*MM, (x1-x0)*MM, (y1-y0)*MM, "#2A2A29", 0.6); s.rect((x0+0.8)*MM, (y0+0.8)*MM, (x1-x0-1.6)*MM, (y1-y0-1.6)*MM, "#3A3A3A", 0.4)
    s.rect((x0-0.6)*MM, ((y0+y1)/2-2.2)*MM, 0.8*MM, 4.4*MM, "#2A2A29")
    s.text((x0+x1)/2*MM, (y0-1.0)*MM, label, 2.8)
# Stifte (mm) in der Reihenfolge von p: J3 1–13, J3 14–25, EXT 1–10, ISP 1–10, Klemmen J6–J10, J1, J5 1–9
j3a = [(100.0, 22.2+i*2.77) for i in range(13)]; j3b = [(97.2, 23.6+i*2.77) for i in range(12)]
ext = [(88.0 if i % 2 == 0 else 90.54, 7.6+(i//2)*2.54) for i in range(10)]
isp = [(79.4 if i % 2 == 0 else 76.86, 31.4-(i//2)*2.54) for i in range(10)]
klm = [(37.9+i*5.0, 71.6) for i in range(10)]
j1 = [(4.2, 10.3), (4.2, 15.3)]
j5 = [(7.8, 59.2-i*2.77) for i in range(5)]+[(10.6, 57.8-i*2.77) for i in range(4)]
# Platine bestücken (Lagen nach Bestückungsplan, Werte nach Stückliste)
RC = {"sw": "#1A1A1A", "br": "#7B3F00", "rt": "#D32F2F", "or": "#F57C00", "ge": "#FBC02D", "gn": "#2E7D32", "bl": "#1565C0", "vi": "#7B1FA2",
      "gr": "#9E9E9E", "ws": "#FFFFFF", "au": "#C9A227", "ag": "#C0C0C0"}
def rbands(s, x, y, ringe, vert=False, l=6.4, body="#D8C29D"):   # bedrahteter Widerstand / Spule mit Farbringen (mm)
    axial(s, x, y, l, body, vert)
    n = len(ringe); xs = [-l/2+1.0+k*(l-2.6)/max(1, n-2) for k in range(n-1)]+[l/2-1.1]   # letzter Ring (Toleranz) abgesetzt
    for k, c in enumerate(ringe):
        o = xs[k]
        if vert: s.rect((x-1.2)*MM, (y+o-0.35)*MM, 2.4*MM, 0.7*MM, RC[c])
        else: s.rect((x+o-0.35)*MM, (y-1.2)*MM, 0.7*MM, 2.4*MM, RC[c])
def diode(s, x, y, l=5.2, body="#1A1A1A", ring="#C0C0C0", kat=1, vert=False):   # Diode mit Kathodenring (kat = +1 rechts/unten, −1 links/oben)
    axial(s, x, y, l, body, vert); o = kat*(l/2-0.9)
    if vert: s.rect((x-1.2)*MM, (y+o-0.4)*MM, 2.4*MM, 0.8*MM, ring)
    else: s.rect((x+o-0.4)*MM, (y-1.2)*MM, 0.8*MM, 2.4*MM, ring)
def kerko(s, x, y, txt, rot=0):   # Keramik-Scheibenkondensator, Raster 5 mm
    t = S(); t.path(f"M{f((x-2.5)*MM)},{f(y*MM)}h{f(5*MM)}", stroke="#AAAAAA", sw=1.0)
    t.rect((x-1.9)*MM, (y-1.3)*MM, 3.8*MM, 2.6*MM, "#E3A84A", 1.2*MM); t.text(x*MM, (y+0.55)*MM, txt, 1.9, "#5A3A10")
    s.g(f"rotate({rot} {f(x*MM)} {f(y*MM)})", t)
def elko2(s, x, y, r, txt):   # Elko von oben: blauer Becher, Minus-Streifen, Wert
    s.circ(x*MM, y*MM, r*MM, "#1E3F8A", "#AAAAAA", 0.5)
    s.path(f"M{f((x+r*0.55)*MM)},{f((y-r*0.83)*MM)}A{f(r*MM)},{f(r*MM)} 0 0 1 {f((x+r*0.55)*MM)},{f((y+r*0.83)*MM)}Z", "#C9D3EE")
    s.text((x-r*0.15)*MM, (y+0.6)*MM, txt, 2.0 if r > 3 else 1.6, "#E8ECF7")
def quarz(s, x, y, txt):   # HC-49-Quarz liegend
    s.rect((x-5.5)*MM, (y-2.3)*MM, 11*MM, 4.6*MM, "#C9C9C9", 2.3*MM, "#8C8C8C", 0.5); s.text(x*MM, (y+0.6)*MM, txt, 2.0, "#5A5A5A")
for k, yy in enumerate([3.5, 7.6, 11.6, 15.2]): diode(s, 15.1, yy, 5.4, kat=-1 if k % 2 else 1)   # D1, D2, D4, D5: 1N4936 (Brückengleichrichter)
diode(s, 69.8, 8.6, 5.4, kat=-1)   # D3
elko2(s, 26.6, 8.6, 4.0, "470µ"); elko2(s, 37.7, 13.7, 2.6, "100µ")
to220(s, 36.7, 4.6); s.text(36.7*MM, 5.6*MM, "7805", 2.0, "#8C8C8C"); to220(s, 53.0, 4.6); s.text(53.0*MM, 5.6*MM, "LM317", 2.0, "#8C8C8C")
s.circ(67.8*MM, 4.2*MM, 1.6*MM, "#E53935", "#B71C1C", 0.5)
rbands(s, 48.2, 8.6, ["rt", "vi", "br", "au"]); rbands(s, 48.2, 12.7, ["ge", "vi", "br", "au"])          # R1 270 Ω, R2 470 Ω
rbands(s, 48.2, 16.2, ["rt", "rt", "rt", "au"]); rbands(s, 48.2, 19.8, ["or", "or", "rt", "au"])          # R4 2,2 kΩ, R5 3,3 kΩ
rbands(s, 68.8, 12.7, ["rt", "rt", "br", "au"])                                                           # R3 220 Ω
rbands(s, 63.3, 16.2, ["br", "sw", "sw", "ag"], body="#7FA7D9"); rbands(s, 63.3, 19.8, ["br", "sw", "sw", "ag"], body="#7FA7D9")   # L1, L2 10 µH
for xx in (26.6, 30.2): rbands(s, xx, 22.8, ["rt", "rt", "br", "au"], True)                               # R6, R7 220 Ω
rbands(s, 23.6, 22.8, ["gn", "br", "sw", "au", "au"], True, body="#8FB3D9")                                 # R8 51 Ω
for xx in (23.6, 26.6, 30.2): rbands(s, xx, 34.4, ["gn", "br", "sw", "au", "au"], True, body="#8FB3D9")   # R9–R11 51 Ω
rbands(s, 75.9, 36.5, ["br", "sw", "or", "au"]); rbands(s, 75.9, 42.0, ["br", "sw", "or", "au"])          # R12, R13 10 kΩ
for (xx, yy, t) in [(58.3, 8.6, "104"), (58.3, 12.7, "104"), (37.2, 8.6, "104"), (35.2, 19.8, "103"), (65.3, 36.5, "22"), (65.3, 42.0, "22"),
                    (46.7, 36.5, "22"), (46.7, 42.0, "22"), (35.2, 36.5, "103"), (65.3, 39.3, "104")]: kerko(s, xx, yy, t)
elko2(s, 34.7, 41.5, 2.4, "10µ")
for yy in (47.1, 54.2, 61.3): elko2(s, 28.1, yy, 2.4, "10µ")
elko2(s, 17.6, 67.4, 2.4, "10µ")
dip(s, 52.8, 26.4, 28, label="ENC28J60"); dip(s, 59.1, 53.9, 40, label="ATmega32"); dip(s, 17.8, 51.2, 16, True, "MAX232")
quarz(s, 54.8, 36.5, "25.000"); quarz(s, 54.8, 42.0, "16.000")
# RJ45 (ragt links über), Sub-D 9 links, Sub-D 25 rechts
s.rect(-4.0*MM, 18.7*MM, 25.6*MM, 17.8*MM, "#C9C9C9", 0.6, "#8C8C8C", 0.5); s.rect(-4.0*MM, 22.0*MM, 9.0*MM, 11.0*MM, "#4A4A4A", 0.4)
s.rect(1.0*MM, 19.6*MM, 2.4*MM, 1.8*MM, "#F2C14E", 0.3); s.rect(1.0*MM, 33.6*MM, 2.4*MM, 1.8*MM, "#7BC67B", 0.3)
def dsub(s, xf, yc, flange, shroud, body, mount, right):   # Sub-D-Winkelstecker von oben: Blechflansch an der Kante, Steckteil außerhalb,
    d = 1 if right else -1                                  # Kunststoffkörper und Befestigungswinkel auf der Platine, Lötstifte dahinter
    sx = xf+d*0.6
    s.rect(min(sx, sx+d*5.8)*MM, (yc-shroud)*MM, 5.8*MM, 2*shroud*MM, "#D0D0D0", 0.8, "#8C8C8C", 0.4)
    s.path(f"M{f((sx+d*1.2)*MM)},{f((yc-shroud+1.2)*MM)}V{f((yc+shroud-1.2)*MM)}", stroke="#A8A8A8", sw=0.6)
    for o in (-1, 1): s.rect(min(xf-d*0.6, xf-d*7.0)*MM, (yc+o*mount-2.6)*MM, 6.4*MM, 5.2*MM, "#BFBFBF", 0.4, "#8C8C8C", 0.3); hole(s, *M(xf-d*3.8, yc+o*mount), 1.1*MM)
    s.rect(min(xf-d*0.6, xf-d*6.6)*MM, (yc-body)*MM, 6.0*MM, 2*body*MM, "#2A2A29", 0.6)
    s.rect((xf-0.6)*MM, (yc-flange)*MM, 1.2*MM, 2*flange*MM, "#B5B5B5", 0.3, "#8C8C8C", 0.3)
dsub(s, 0.0, 53.7, 15.4, 8.5, 9.2, 12.5, False); dsub(s, 108.0, 38.8, 26.5, 19.2, 20.4, 23.5, True)
for x, y in j3a+j3b+j5: s.circ(x*MM, y*MM, 0.9*MM, "#9A916C"); s.circ(x*MM, y*MM, 0.45*MM, "#5A5A5A")
wanne(s, [x for x, _ in ext], [y for _, y in ext], "EXT."); wanne(s, [x for x, _ in isp], [y for _, y in isp], "ISP")
for x, y in ext+isp: hdr(s, x*MM, y*MM)
# Pinnummern (Bestückungsdruck): neben jedem Stift, Zählung wie in der Pinbelegung
def num(x, y, t, a): s.text(x*MM, (y+0.55)*MM, t, 3.0, anchor=a)
for i, (x, y) in enumerate(j3a): num(x+1.3, y, str(i+1), "start")
for i, (x, y) in enumerate(j3b): num(x-1.3, y, str(i+14), "end")
for i, (x, y) in enumerate(j5[:5]): num(x-1.3, y, str(i+1), "end")
for i, (x, y) in enumerate(j5[5:]): num(x+1.3, y, str(i+6), "start")
for i, (x, y) in enumerate(ext): num(x-1.4, y, str(i+1), "end") if i % 2 == 0 else num(x+1.4, y, str(i+1), "start")
for i, (x, y) in enumerate(isp): num(x+1.4, y, str(i+1), "start") if i % 2 == 0 else num(x-1.4, y, str(i+1), "end")
for i, (x, y) in enumerate(klm): num(x, y+3.0, str(i+1), "middle")
for i, (x, y) in enumerate(j1): num(x+3.4, y, str(i+1), "start")
term(s, 37.9, 71.6, 10); term(s, 4.2, 10.3, 2, True)
# Fugen zwischen den zweipoligen Klemmen J6–J10: mittig zwischen Klemme 2/3, 4/5, 6/7, 8/9, nur innerhalb des Blocks
for x in (45.4, 55.4, 65.4, 75.4): s.path(f"M{f(x*MM)},{f(68.6*MM)}v{f(6.0*MM)}", stroke="#1F4F84", sw=0.8)
for i, t in enumerate(["5V", "GND", "ADC4", "ADC3", "5V", "GND", "ADC2", "ADC1", "GND", "AREF"]): s.text((37.9+i*5.0)*MM, 67.0*MM, t, 1.9)
for i, t in enumerate(["J6", "J7", "J8", "J9", "J10"]): s.text((35.6+i*10.0)*MM, 65.2*MM, t, 1.9, anchor="start")
for k in range(3): hdr(s, 89.4*MM, (67.4+k*2.54)*MM)
s.text(91.4*MM, 68.1*MM, "int.", 2.0, anchor="start"); s.text(91.4*MM, 70.6*MM, "AREF", 2.0, anchor="start"); s.text(91.4*MM, 73.2*MM, "ext.", 2.0, anchor="start")
s.text(89.4*MM, 64.6*MM, "J4", 2.2)
for k in range(3): hdr(s, (87.9+k*2.54)*MM, 31.0*MM)
s.text(90.4*MM, 27.6*MM, "J11", 2.2); s.text(86.6*MM, 35.0*MM, "prog", 1.6, anchor="start"); s.text(94.4*MM, 35.0*MM, "normal", 1.6, anchor="end")
s.text(93.2*MM, 50.0*MM, "AVR-NET-IO", 3.4, rot=-90); s.text(104.0*MM, 66.5*MM, "J3", 2.6); s.text(5.5*MM, 37.2*MM, "J5", 2.6); s.text(9.0*MM, 7.0*MM, "J1", 2.2)
s.text(67.8*MM, 8.0*MM, "NETZ", 1.8); s.text(10.0*MM, 21.5*MM, "J2", 2.2)
o = 6.5   # Rand für Steckteile, die über die Platine ragen (Sub-D links und rechts)
s2 = S(); s2.g(f"translate({f(o*MM)} 0)", s)
put("AVR-NET-IO", s2, w+2*o*MM, h, [M(x+o, y) for x, y in j3a+j3b+ext+isp+klm+j1+j5], k=2.0,
    side=["R"]*25+["R"]*10+["T"]*10+["B"]*10+["L"]*2+["L"]*9)
OUT["AVR-NET-IO"]["nolab"] = list(range(35, 45))   # ISP: Stifte stehen hintereinander – Belegung nur in der Tabelle
OUT["AVR-NET-IO"]["edge"] = 1   # Hinweislinien erst ab dem Bildrand (nicht über Stecker und Bauteile)

# ── USBasp-Programmer (Nachbau „USBASP V2.0“, etwa 18 × 44 mm Platine): USB-A-Stecker oben, 2×5-Wannenstecker unten.
#    Schaltung nach Thomas Fischl (usbasp.2011-05-28), Stecker 1 MOSI … 10 GND. Stifte: ungerade Reihe außen.
w, h = 18*MM, 44*MM; top = 12*MM
s = S(); usba_plug(s, w/2, top); s.rect(0, top, w, h, "#1F5FA8", 1.2)
isp = [(w/2+((i//2)-2)*7.2, top+h-(3.4 if i % 2 == 0 else 6.0)*MM) for i in range(10)]
s.rect(w/2-20.0, top+h-12.0*MM, 40.0, 11.2*MM, "#2A2A29", 0.6); s.rect(w/2-18.0, top+h-11.2*MM, 36.0, 9.6*MM, "#3A3A3A", 0.4)
s.rect(w/2-6.0, top+h-0.8*MM, 12.0, 0.8*MM, "#2A2A29")
for x, y in isp: hdr(s, x, y)
for i, (x, y) in enumerate(isp):
    if i in (0, 1, 8, 9): s.text(x+(4.2 if i % 2 == 0 else 4.2), y+(5.0 if i % 2 == 0 else -2.6), str(i+1), 2.4, anchor="middle")
qfn(s, w/2-3.4*MM, top+16*MM, 7.0*MM, 0, "ATMEGA8A", 1.5)
s.rect(w/2+2.6*MM, top+10.5*MM, 4.4*MM, 11*MM, "#C9C9C9", 2.2*MM, "#8C8C8C", 0.5); s.text(w/2+4.8*MM, top+16.0*MM, "12.000", 1.9, "#5A5A5A", rot=-90)
led(s, w/2-5.5*MM, top+22.5*MM, "#E53935", 0); led(s, w/2-5.5*MM, top+25.5*MM, "#43A047", 0)
s.text(w/2-7.6*MM, top+23.0*MM, "R", 2.0, anchor="end"); s.text(w/2-7.6*MM, top+26.0*MM, "G", 2.0, anchor="end")
for (a, b, r) in [(w/2-1.5*MM, top+4.5*MM, 0), (w/2+1.5*MM, top+4.5*MM, 0), (w/2-1.6*MM, top+22.5*MM, 0), (w/2-1.6*MM, top+25.5*MM, 0)]: res(s, a, b, r)
cap(s, w/2-5.0*MM, top+4.5*MM, 90); cap(s, w/2+5.6*MM, top+4.5*MM, 90)
for k in range(2): hdr(s, w/2-6.0*MM+k*7.2, top+8.5*MM)                            # JP3 (Slow SCK)
s.text(w/2-4.7*MM, top+6.9*MM, "JP3", 1.8)
for k in range(3): hdr(s, w/2-5.4*MM+k*7.2, top+29.2*MM)                           # JP1 5V/3.3V
s.text(w/2-5.4*MM, top+27.4*MM, "5V", 1.7); s.text(w/2-0.3*MM, top+27.4*MM, "3.3V", 1.7); s.text(w/2-3.0*MM, top+31.9*MM, "JP1", 1.7)
for k in range(2): hdr(s, w/2+3.4*MM+k*7.2, top+29.2*MM)                            # JP2 Self-Prog
s.text(w/2+4.7*MM, top+27.4*MM, "JP2", 1.7)
s.text(w/2, top+9.6*MM, "USBASP", 2.4)
put("USBasp", s, w, h+top, isp, k=2.6, side=["B"]*10)
OUT["USBasp"]["edge"] = 1

# ── ATmega16/32-Minimum-Board (Silkscreen „YL-3“, Verkäuferangabe 90 × 40 mm; MUSTER: keine Herstellerunterlagen).
#    Hochformat: Hohlbuchse und Schalter oben, ISP-Wannenstecker unten; rechts PA0–PA7 und PC7–PC0 (laut Fotos),
#    links PB und PD (Reihenfolge der Ziffern auf Fotos nicht lesbar, hier nach DIP angenommen), oben links VCC/GND 2×4.
w, h = 40*MM, 90*MM
s = S(); s.rect(0, 0, w, h, "#1F5FA8", 1.6)
for a, b in [(3.2, 3.2), (36.8, 3.2), (3.2, 86.8), (36.8, 86.8)]: s.circ(a*MM, b*MM, 2.4*MM, "#C9A227", "#8C6D1A", 0.5); s.circ(a*MM, b*MM, 1.2*MM, "#E7D08A")
pa = [(36.5, 22.0+k*2.54) for k in range(8)]; pc = [(36.5, 46.0+k*2.54) for k in range(8)]
pb = [(3.5, 22.0+k*2.54) for k in range(8)]; pd = [(3.5, 46.0+k*2.54) for k in range(8)]
pw = [(3.5 if i % 2 == 0 else 6.04, 7.0+(i//2)*2.54) for i in range(8)]
isp2 = [(15.0+(i//2)*2.54, 86.0-(0 if i % 2 == 0 else 2.54)) for i in range(10)]
# Nullkraftsockel (Textool) mit Hebel
s.rect(11.0*MM, 17.0*MM, 18.0*MM, 56.0*MM, "#3FA796", 1.0, "#2C7D70", 0.5)
for k in range(20):
    for xx in (13.0, 27.0): s.rect((xx-0.9)*MM, (20.0+k*2.54-0.5)*MM, 1.8*MM, 1.0*MM, "#2C7D70", 0.3)
s.rect(19.0*MM, 30.0*MM, 2.0*MM, 26.0*MM, "#35907F", 0.6); s.text(20.0*MM, 45.0*MM, "TEXTOOL", 2.2, "#2C7D70", rot=-90)
# Hebel: Lagerbock an der oberen rechten Sockelecke (gehört zum Sockelgehäuse), Hebel steht nach oben, Griffkugel am Ende
s.rect(11.0*MM, 15.0*MM, 20.8*MM, 5.0*MM, "#3FA796", 1.0, "#2C7D70", 0.5); s.rect(11.5*MM, 19.4*MM, 17.0*MM, 0.4*MM, "#3FA796")
s.rect(13.0*MM, 16.6*MM, 14.0*MM, 0.6*MM, "#35907F", 0.3); s.circ(30.2*MM, 17.5*MM, 1.1*MM, "#2C7D70")
s.rect(29.5*MM, 8.4*MM, 1.4*MM, 9.0*MM, "#BDBDBD", 0.4, "#8C8C8C", 0.3); s.circ(30.2*MM, 7.8*MM, 1.4*MM, "#3FA796", "#2C7D70", 0.4)
# Hohlbuchse, Schalter, LEDs, Reset, Quarz
# Hohlbuchse 5,5/2,1 mm in Draufsicht: Gehäuse mit Steckseite an der oberen Kante (1 mm Überstand), vorn der runde Kragen
# (von oben als Band mit Glanzlinien), dahinter das kantige Gehäuse mit Rippen
s.rect(19.6*MM, -1.0*MM, 8.4*MM, 14.0*MM, "#1A1A1A", 0.8, "#000000", 0.4)
s.rect(20.2*MM, -1.0*MM, 7.2*MM, 4.6*MM, "#2E2E2E", 1.4)
for yy in (0.2, 1.2, 2.2): s.rect(20.8*MM, yy*MM, 6.0*MM, 0.25*MM, "#4A4A4A")
for yy in (7.0, 8.6, 10.2): s.rect(20.6*MM, yy*MM, 6.4*MM, 0.3*MM, "#2A2A2A")
s.rect(12.5*MM, 1.5*MM, 7.0*MM, 5.0*MM, "#F2F2F2", 0.4, "#AAAAAA", 0.4); s.rect(13.5*MM, 2.5*MM, 3.0*MM, 3.0*MM, "#3B82F6", 0.3)
led(s, 14.0*MM, 9.5*MM, "#E53935", 0); led(s, 14.0*MM, 12.5*MM, "#E53935", 0); s.text(11.6*MM, 10.0*MM, "D1", 1.9, anchor="end"); s.text(11.6*MM, 13.0*MM, "D2", 1.9, anchor="end")
for yy in (9.5, 12.5): res(s, 18.0*MM, yy*MM, 0)
s.rect(29.5*MM, 74.5*MM, 6.0*MM, 6.0*MM, "#DDDDDD", 0.5, "#AAAAAA"); s.circ(32.5*MM, 77.5*MM, 1.6*MM, "#D32F2F"); s.text(32.5*MM, 73.4*MM, "K1", 1.9)
s.rect(7.0*MM, 34.0*MM, 3.6*MM, 10.0*MM, "#C9C9C9", 1.8*MM, "#8C8C8C", 0.5); s.text(8.8*MM, 39.0*MM, "8.000", 1.8, "#5A5A5A", rot=-90)
cap(s, 8.8*MM, 31.5*MM, 0); cap(s, 8.8*MM, 46.5*MM, 0); res(s, 37.2*MM, 77.5*MM, 90); cap(s, 26.0*MM, 78.0*MM, 90)
s.text(33.0*MM, 69.0*MM, "C3", 1.6)
# Stiftleisten, ISP-Wannenstecker
for x, y in pa+pc+pb+pd+pw: hdr(s, x*MM, y*MM)
for (lst, xx, a, nm) in [(pa, 34.6, "end", [f"PA{k}" for k in range(8)]), (pc, 34.6, "end", [f"PC{7-k}" for k in range(8)]),
                         (pb, 5.4, "start", [f"PB{k}" for k in range(8)]), (pd, 5.4, "start", [f"PD{k}" for k in range(8)])]:
    for (x, y), t in zip(lst, nm): s.text(xx*MM, (y+0.6)*MM, t, 2.0, anchor=a)
s.text(3.5*MM, 4.6*MM, "VCC", 1.7); s.text(6.04*MM, 4.6*MM, "GND", 1.7)
xs = [x for x, _ in isp2]; s.rect((min(xs)-2.6)*MM, 80.6*MM, (max(xs)-min(xs)+5.2)*MM, 8.6*MM, "#2A2A29", 0.6); s.rect((min(xs)-1.8)*MM, 81.4*MM, (max(xs)-min(xs)+3.6)*MM, 7.0*MM, "#3A3A3A", 0.4)
for x, y in isp2: hdr(s, x*MM, y*MM)
s.text((min(xs)-3.4)*MM, 86.6*MM, "1", 2.0, anchor="end"); s.text(20.0*MM, 79.6*MM, "ISP", 2.2)
s.text(24.0*MM, 15.0*MM, "YL-3", 2.0)
put("ATmega16/32 Minimum-Board", s, w, h, [M(x, y) for x, y in pa+pc+pb+pd+pw+isp2], k=2.6,
    side=["R"]*16+["L"]*16+["L"]*8+["B"]*10)
OUT["ATmega16/32 Minimum-Board"]["edge"] = 1

p = pathlib.Path(__file__).resolve().parent.parent / "src" / "fzx.js"
p.write_text("// Erzeugt von tools/boards_zeichnen.py – nicht von Hand bearbeiten.\n// Eigene Board-Zeichnungen im Stil der Fritzing-Grafiken (keine Logos).\nObject.assign(FZ," + json.dumps(OUT, ensure_ascii=False, separators=(",", ":")) + ");\n")
print("fzx.js:", len(p.read_text()), "Zeichen,", ", ".join(OUT))
