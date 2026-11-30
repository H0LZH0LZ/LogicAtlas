# LogicAtlas

Nachschlagewerk für klassische Chips – Anschlussbild in der Draufsicht mit Innenschaltung, zweisprachig (DE/EN).

**Live:** https://h0lzh0lz.github.io/LogicAtlas/

- 140 Bausteine: 74xx-Logik, 4000er-CMOS, Analog, Treiber, Speicher, Prozessoren
- Innenleben: Gatter verdrahtet, komplexe Chips als Funktionsblöcke – alle Anschlüsse mit den Pins verbunden, Busse als dicke Linien
- Simulation zum Ausprobieren: Gatter, Flipflops, Zähler, Dekoder, Schieberegister – Eingänge antippen, Leitungen mit Pegel 1 leuchten
- Symbole je Sprache: Deutsch nach DIN EN 60617, Englisch nach ANSI/IEEE Std 91
- Pinbelegung als Tabelle, Link zur Datenblatt-Suche, Suche nach Typnummer
- Hell/Dunkel/Automatisch, Deutsch/Englisch (`?lang=en`)
- Direktlinks auf Chips, z. B. `…/LogicAtlas/#c-74595`

Eine einzige Datei (`index.html`) ohne Frameworks; einzige externe Quelle ist Google Fonts (Raleway).
Design wie die Seiten [ESP32 Mini CPU](https://h0lzh0lz.github.io/esp32-mini-cpu/) und ESP32 Oscilloscope Clock, angelehnt an Siemens iX.

## Einen Chip ergänzen

In `index.html` im Feld `CHIPS` einen Eintrag hinzufügen:

```js
{id:"7400", s:"ttl", c:"gate",                        // Baureihe, Funktionsgruppe
 p:"1A|1B|1Y|2A|2B|2Y|GND|3Y|3A|3B|4Y|4A|4B|VCC",    // Pin 1 … n, "~" = low-aktiv
 g:[["nand",[1,2],3], …],                             // Gatter (verdrahtet, interaktiv)
 e:[["D-FF",["1D",">1CLK"],["1Q","~1Q"]], …],          // oder Funktionsblöcke (">" = Takt, "!" = Negation)
 t:["Titel","Title"], d:["Beschreibung","Description"], u:["Einsatz","Typical use"]}
```

## Hinweise

Alle Zeichnungen sind selbst erstellt, keine Datenblatt-Scans. Angaben ohne Gewähr – maßgeblich ist immer das Datenblatt des Herstellers.

© Christian Holz
