# LogicAtlas

Ein zoombarer Atlas mit Anschlussbildern klassischer Logik-ICs – von 7400 bis Z80.
Inspiriert von der Galerie auf [everycircuit.com](https://everycircuit.com/gallery).

**Live:** https://h0lzh0lz.github.io/LogicAtlas/

- Alle Chips sortiert nach Baureihe und Nummer auf einer großen Wand
- Ziehen, Mausrad oder zwei Finger zum Zoomen
- Klick auf einen Chip: Beschreibung, typischer Einsatz, Pinbelegung, Link zum Datenblatt
- Gattersymbole nach DIN EN 60617 (&, ≥1, =1 …), Überstrich = low-aktiv
- Direktlinks auf einzelne Chips, z. B. `…/LogicAtlas/#74595`

## Aufbau

Reine statische Seite ohne Build-Schritt. Die Zeichnungen entstehen im Browser als SVG.

| Datei | Inhalt |
|---|---|
| `js/chips.js` | Chipdaten: Pinbelegung, Gatter, Beschreibungen |
| `js/render.js` | Zeichnet ein Anschlussbild |
| `js/app.js` | Wand-Layout, Zoom, Suche, Infopanel |
| `css/style.css` | Gestaltung |

### Einen Chip hinzufügen

In `js/chips.js` einen Eintrag ergänzen:

```js
{ id:"7400", s:"ttl", t:"4 NAND-Gatter, je 2 Eingänge",
  p:"1A|1B|1Y|2A|2B|2Y|GND|3Y|3A|3B|4Y|4A|4B|VCC",   // Pin 1 … n, "~" = low-aktiv
  g:[["nand",[1,2],3], …],                           // optional: Gatter verdrahtet zeichnen
  b:"CTR DIV16",                                     // sonst: Text im Funktionsblock
  d:"Beschreibung …", u:"Typischer Einsatz …" }
```

Lokal ansehen: `python3 -m http.server` im Ordner starten und `http://localhost:8000` öffnen.

## Hinweise

Alle Zeichnungen sind selbst erstellt, keine Datenblatt-Scans. Angaben ohne Gewähr – maßgeblich ist immer das Datenblatt des Herstellers.

Schrift: [Barlow](https://github.com/jpt/barlow) (SIL Open Font License).
