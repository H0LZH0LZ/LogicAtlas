# CLAUDE.md – LogicAtlas

Nachschlagewerk für klassische Chips: Anschlussbild (Draufsicht) mit Innenschaltung, zweisprachig DE/EN,
mit Live-Simulation. Live: https://h0lzh0lz.github.io/LogicAtlas/ (GitHub Pages über `.github/workflows/pages.yml`).

## Aufbau
| Datei | Inhalt |
|---|---|
| `index.html` | **Erzeugt** – nie direkt bearbeiten. Eine Datei, CSS und JS inline |
| `src/shell.html` | Seitengerüst, CSS, statische Abschnitte (Projekt, „Allgemeine Informationen“ mit Kennzahlen, Links, Lesen und Ausprobieren, Legende, Herkunft) |
| `src/data.js` | `SERIES`, `CATS`, `CHIPS` – alle Chipdaten (Format steht oben in der Datei) |
| `src/render.js` | SVG-Zeichner: verdrahtete Gatter (`g`), Funktionsblöcke (`e`) mit Leitungen zu den Pins, Busse; `DRAW[id]` = eigene Innenschaltung nach Datenblatt (z. B. 555 mit Spannungsteiler, Komparatoren, Flipflop, Entladetransistor; 74121 mit ODER, UND mit Schmitt-Trigger, Monoflop, Rint), wenn Blöcke die Schaltung nicht treffen. Hilfen: `sch.gate` (Gatter DE/EN an beliebiger Stelle), `sch.bus` (Sammelleitung mit Abzweigpunkten), `sch.res`, `sch.tri`, `hLines()` (freie Höhe für waagrechte Leitungen); Maße je Chip über `Object.assign(fn,{P, extra, bw})` |
| `src/pins.js` | Spalte „Funktion“ der Pinbelegung: Gatter automatisch, sonst Regeln je Funktionsgruppe, Wörterbuch und Sonderfälle `PF_CHIP` |
| `src/sim.js` | Verhaltenssimulation für Blöcke (`SIM[id] = {i: Eingänge, f: (I,S,R,F) => Ausgänge}`) |
| `src/app.js` | Abschnitte erzeugen, Menü, Auf-/Zuklappen, spy(), Sprache/Darstellung, Suche (Nummer und Funktion) |
| `src/build.py` | `python3 src/build.py` → schreibt `index.html` |
| `tools/schaltbild_check.py` | Prüft alle Schaltbilder (DE/EN) auf Mini-Knicke, übereinanderliegende Leitungen, Leitungen durch Pinbeschriftungen und überlappende Texte |
| `PRUEFPROTOKOLL.md` | Ein Eintrag pro Prüfung bzw. neuem Chip |

Nach jeder Änderung in `src/`: `python3 src/build.py`, dann `index.html` mit committen.

## Chipdaten (Kurzfassung, Details in `src/data.js`)
- `p`: Pinnamen ab Pin 1, `|`-getrennt, `~` = low-aktiv (Überstrich). Standard DIP, Draufsicht.
- `pk` (optional): Bauform-Text. Zweireihige Gehäuse (SOIC, TSSOP …) werden wie DIP gezeichnet. `TO-220`, `TO-220-5`, `TO-92`,
  `SOT-223`: Vorderansicht, Pin 1 links (`drawRow`), `tab` = Anschluss der Kühlfahne. `Board`/`Modul`: Draufsicht mit
  Stiftleisten (`drawBoard`), `hd:[[Kante L|R|T|B (L2… innere Reihe), Anzahl, "Name de§en"], …]` verbraucht `p` der Reihe nach,
  `usb`/`ant` = Kante, `mcu` = Hauptchip. Bausteine in anderer Bauform gehören in die Baureihe `mod` (Abschnitt 7, optisch abgesetzt).
- `g`: verdrahtete Gatter `[typ, [eingangspins], ausgangspin, {st, oc, tri, en, low}]` – nur wenn jedes Gatter
  seine Eingänge auf einer Gehäuseseite hat, sonst automatisch als Block gezeichnet.
- `e`: Funktionsblöcke `[titel "de§en", [eingänge], [ausgänge], [textzeilen]]`. Anschlussnamen = Pinnamen,
  dann wird automatisch zum Pin verdrahtet (auch „RXD“ in „P3.0 RXD“, Bereiche „D0–D7“, Gruppen „P0“ → Bus).
  Präfix `>` = Takt, `!` = Negation. Nicht passende Namen sind interne Signale (nur beschriftet).
- `t/d/u`: Titel, Beschreibung, Einsatz als `[de, en]`. Fakten nur, wenn sicher belegt.
- `v`: Prüfvermerk `{n: "Hersteller Typ (Dokumentnummer)", q: "URL", d: "JJJJ-MM-TT"}` – **nur setzen, wenn alle
  Pins (Nummer, Name, Funktion) und die Gatter-/Blockzuordnung mit dem Datenblatt übereinstimmen.** Der Vermerk wird auf der Seite nicht angezeigt
  (kein Prüfhinweis, kein Datenblatt-Link) und nicht gezählt.
- `k`: Vorabgleich mit dem Buch ECA „CMOS 7400 ICs Data & Comparison Tables“ (1992) `{s: PDF-Seite, d: "JJJJ-MM-TT"}`.
  Das Buch liegt als `TP - CMOS 7400 ICs - 1992.pdf` im Repo (Scan mit OCR; Seiten immer als Bild rendern, das Anschlussbild
  steht oft auf der rechten Hälfte oder der Vorseite). Sekundärquelle mit Fehlern: ersetzt `v` nicht, Korrekturen nur nach
  Gegenprüfung mit einem Herstellerdatenblatt. Neue 74er-Chips zusätzlich mit dem Buch abgleichen und `k` setzen.
- `f` (optional): Pinfunktion aus dem Datenblatt `{Pinnummer: "de§en"}` – hat Vorrang vor dem automatischen Text aus `src/pins.js`.
- `b`: Innenschaltung mit dem Logik-/Blockschaltbild des Herstellerdatenblatts abgeglichen `{d: "JJJJ-MM-TT", s: "draw"|"block"}` –
  `draw` = eigene Zeichnung `DRAW[id]` nach Datenblatt, `block` = Blockdarstellung (`g`/`e`) trifft die Funktion und bleibt.
  Wird auf der Seite nicht angezeigt.
- Innere Leitungen einer `DRAW`-Zeichnung tragen `data-n` mit „@“ (z. B. `"@t"`); gibt `SIM[id].f` gleichnamige Schlüssel zurück,
  werden sie in der Simulation mit eingefärbt. Leitungen an Pins tragen die Pinnummer.
- Digitale Chips bekommen nach Möglichkeit einen Eintrag in `SIM` (low-aktive Eingänge starten auf 1).
  Takteingänge mit Präfix `>` im Block (oder Namen wie CLK, CP, CKA) treibt der globale Takt in der Kopfleiste mit.

## Gestaltung (verbindlich, wie ESP32 Mini CPU / Oscilloscope Clock, Vorlage Siemens iX)
- Farben nur über CSS-Variablen (`--bg --card --card2 --fg --mute --line --hov --acc --accfg --hi --warn --warnbg --rad`; `--warn`/`--warnbg` nur für den orangen Hinweis „Keine Simulation“),
  Akzent grau (#5f6368 / #a1a1aa), Darstellung standardmäßig automatisch (folgt dem System), Schrift Raleway (Google Fonts) 300/400/600/700.
- Alle Abschnitte sind beim Laden aufgeklappt, nur die Pinbelegung je Chip ist zugeklappt.
- Jeder Text doppelt (`data-l="de"` / `data-l="en"`), auch in SVGs (`"de§en"`-Titel).
- Schaltbilder sauber: **niemals Leitungen übereinander** (weder waagrecht noch senkrecht, auch nicht mit kleinem
  Versatz; kein Blockanschluss auf der Höhe eines fremden Pins), **keine Mini-Knicke** in Leitungen (Anschluss liegt auf Pinhöhe oder der Knick ist deutlich,
  ≥ 8 px) und **keine überlappenden Texte/Zeichen** in Bausteinen (Anschlussnamen, Titel, Funktionszeichen,
  Schmitt-Trigger-/Open-Collector-Zeichen). Gilt auch für jeden neuen Chip; Abhilfe im Zeichner (`render.js`),
  nicht durch Sonderfälle in den Daten.
- Leitungsführung zwischen Pins und Bausteinen: jeder Knick so nah wie möglich am Baustein (innerste Spur in festem
  Abstand vor dem Baustein); nach außen gestaffelt nur, wo sich Leitungen sonst überlagern oder kreuzen würden,
  Spuren in gleichem Abstand (`route()` in `render.js`). Ein Pin, der mehrere Bausteine versorgt, bekommt eine
  gemeinsame senkrechte Leitung mit Abzweigpunkten. Gilt auch für neue Chips – beim Screenshot darauf achten.
- Symbole: Deutsch DIN EN 60617 (Rechteck), Englisch ANSI/IEEE Std 91 (Kennform) – beides in `gateBox()`.
  Ausnahme eigene Innenschaltungen (`DRAW`, z. B. 555): wie das Blockschaltbild im Hersteller-Datenblatt (TI
  „Simplified Schematic“), Komparatoren als gleich große Operationsverstärker-Dreiecke mit + und −, Treiber als Dreieck; keine Leitung durch Pinbeschriftungen; Widerstände DE Rechteck, EN Zickzack.
- Keine externen Quellen außer Google Fonts, keine Frameworks.

## Arbeitsweise
- Commit-Messages auf Deutsch. **Keine Links zu Claude-Sitzungen in Commits, Dateien oder PR-Texten.**
- Vor dem Push prüfen: `node` Syntax-Check des Skripts in `index.html` und Seite im Headless-Chrome
  (`python3 -m http.server`, Playwright mit `/usr/bin/google-chrome`) ohne Konsolenfehler; neue/geänderte
  Schaltbilder per Screenshot ansehen. `python3 tools/schaltbild_check.py` muss „0 Knicke, 0 Überlappungen“
  in beiden Sprachen melden.
- Nach dem Push den Pages-Lauf prüfen: `https://api.github.com/repos/H0LZH0LZ/LogicAtlas/actions/runs?per_page=1`.
- Sobald der Pages-Lauf erfolgreich ist (Änderung auf https://h0lzh0lz.github.io/LogicAtlas/ sichtbar): **Benachrichtigung
  an den Nutzer schicken** (PushNotification), kurz was jetzt live ist. Schlägt der Lauf fehl, ebenfalls melden.

## Nächtliche Aufgabe: fünf Datenblätter pro Nacht
1. Fünf Chips ohne `v` wählen: zuerst die ohne `v` und ohne `k` (Reihenfolge der Datei), erst wenn es keine mehr gibt, die mit `k`. Jeden einzeln abarbeiten (Schritte 2–4, 7). Ein vorhandenes `k` bleibt stehen.
2. Datenblatt des Herstellers suchen (TI, Nexperia, onsemi, Microchip, ST, Analog Devices, Renesas, WDC, Zilog …).
   Gut lesbar: TI-HTML-Datenblätter (`ti.com/document-viewer/...`, Tabelle „Pin Functions“) und PDFs mit Textebene.
   PDFs lassen sich meist direkt laden (`curl -sSL https://www.ti.com/lit/gpn/<typ>`), Text mit `pdftotext -layout`.
   **Immer zusätzlich die Seite mit dem Anschlussbild (und dem Logikbild/Blockschaltbild) als Bild rendern und
   ansehen** (`pdftoppm -f N -l N -r 110 -png`, dann mit dem Read-Werkzeug öffnen) – auch wenn es eine Texttabelle
   gibt. Die Textextraktion von Pinbildern ist oft durcheinander und darf allein nicht als Beleg dienen.
   Ist das Datenblatt weder als Text noch als Bild sicher lesbar (z. B. schlechter Scan): anderes Datenblatt
   derselben Funktion (z. B. 74HC statt 74LS) nehmen, sofern es ausdrücklich pinkompatibel ist.
3. Alle Pins vergleichen: Nummer, Name, Funktion (auch die Spalte „Funktion“ der Pinbelegung, Fehler über `f` oder
   `PF_CHIP` korrigieren), aktiv-low; bei Gattern die Zuordnung Eingänge → Ausgang (aus dem Logikbild);
   bei Blöcken die Anschlüsse. Beschreibung kurz auf Fakten prüfen. Fehler korrigieren (auch Simulation).
4. `v` setzen – nur wenn Texttabelle bzw. Text **und** das angesehene Anschlussbild übereinstimmen; gibt es weder
   lesbare Tabelle noch brauchbares Bild, kein `v`. Eintrag in `PRUEFPROTOKOLL.md` (Datum, Chip, Quelle, Ergebnis,
   Änderungen) mit der Belegart: „Pin-Functions-Tabelle (Text) + Pinbild angesehen“ oder „nur Pinbild angesehen“.
5. Lässt sich ein Chip nicht abschließend prüfen: im Protokoll vermerken und den nächsten nehmen.
6. **Haben alle Chips ein `v`:** bis zu fünf neue, gängige Chips ergänzen (Ideen unten) – vollständig: Pinbelegung,
   `g` oder `e`, `t/d/u` zweisprachig, `SIM` wenn digital, Pinfunktionen (`f`/`PF_CHIP`, falls der automatische
   Text nicht passt), und gleich gegen das Datenblatt geprüft (`v`). Schaltbild per Screenshot ansehen und
   `tools/schaltbild_check.py` ohne Befund.
7. **Innenschaltung nach Datenblatt (ein Chip pro Nacht, zusätzlich):** den ersten Chip ohne `b` (Reihenfolge der Datei)
   mit dem Logik- bzw. Blockschaltbild seines Datenblatts vergleichen (Seite als Bild rendern, bei dichten Bildern
   Ausschnitte mit 600–800 dpi). Eigene Zeichnung `DRAW[id]` nur, wo die Blockdarstellung die Funktion nicht trifft:
   Monoflops, Timer, Chips mit kleiner, aussagekräftiger Gatterlogik (Gatter, Verbindungen, Negationen, Schmitt-Trigger,
   Widerstände wie im Datenblatt; Anordnung darf der Pinlage folgen). **Keine** Zeichnung für Decoder/Zähler/ALUs mit großer
   Gattermatrix (z. B. 7447), Prozessoren, Speicher und Chips ohne Logikbild – dort `b` mit `s:"block"`, wenn der Block stimmt.
   Bei einer Zeichnung: Simulation wenn möglich auf dieselbe Logik stützen und gegen die Funktionstabelle testen;
   Screenshot DE und EN ansehen; `tools/schaltbild_check.py` ohne Befund (Kreuzungen ohne Punkt sind erlaubt,
   Übereinanderliegen nicht). Protokolleintrag mit Quelle und Ergebnis.
8. Bauen, testen, committen, pushen, Pages-Lauf prüfen.

Ideen für neue Chips: 4008 (Datenblatt Nexperia HEF4008B war nicht ladbar), 74HC4094, 74LS367, 74LS390, 74HC4020, 74HC14-Varianten, CD4026, CD4033,
CD4543, CD4541, ICM7555, LM317 (TO-220 → nur wenn Gehäuseart unterstützt), TL431, LM555,
MAX485, SN75176, ULN2004, TPIC6B595, 74HC165-Varianten, 23LC1024, AT28C64, 8255, 8253, Z80 PIO/CTC, 6551,
AY-3-8910, SID 6581, ATmega8, ATtiny2313, PIC12F675.

Hilfsmittel für einen Vorabgleich: KiCad-Symbolbibliothek (Spiegel `github.com/KiCad/kicad-symbols`, Format
KiCad 5 `.lib`, z. B. `74xx.lib`, `4xxx.lib`) – sparse klonen. Sie ersetzt das Datenblatt nicht.
