# Prüfprotokoll

Jede Pinbelegung wird gegen ein Datenblatt des Herstellers geprüft (fünf Chips pro Nacht).
Geprüfte Chips tragen in `src/data.js` den Vermerk `v` (Quelle und Datum). Auf der Seite erscheint er nicht, nur die Zahl der geprüften Chips in der Übersicht.

| Datum | Chip | Quelle | Ergebnis |
|---|---|---|---|
| 2026-12-01 | alle (Vorabgleich) | KiCad-Symbolbibliothek (GitHub-Spiegel, KiCad 5) | 106 von 140 Chips stimmen in Pinnummern, Namen/Funktion und – bei Gattern – der Zuordnung Eingänge → Ausgang mit KiCad überein. Keine Abweichung gefunden. Nicht in KiCad (DIP) vorhanden: 7420, 7421, 7430, 74121, 7490, 7493, 4015, 4043, 4060, 4094, 4511, 555, 6116, 6502, 6522, 8051, LM3914 (KiCad nur PLCC). Ersetzt keine Datenblattprüfung. |
| 2026-12-01 | 7420 | Texas Instruments SN74HC20 (SCLS086G), Pin Functions | Alle 14 Pins stimmen überein. |
| 2026-12-01 | 7400 | Texas Instruments SN74HC00 (SCLS181H), Pin Functions | Alle 14 Pins und die Zuordnung 1A,1B→1Y … 4A,4B→4Y stimmen überein. Keine Änderung. |
| 2026-12-01 | 7402 | Texas Instruments SN74HC02 (SCLS076G), Pin Functions | Alle 14 Pins (Ausgang vorn: 1Y, 1A, 1B …) und die Zuordnung der vier NOR-Gatter stimmen überein. Keine Änderung. |
| 2026-12-01 | 7403 | Texas Instruments SN74HC03 (SCLS077F), Pin Functions; Produktseite SN74LS03 (Open Collector) | Alle 14 Pins und die Gatterzuordnung stimmen überein (wie 7400). HC03 hat Open-Drain-, LS03 Open-Collector-Ausgänge, gleiche Pinbelegung. Keine Änderung. |
| 2026-12-01 | 7404 | Texas Instruments SN74HC04 (SCLS078H), Pin Functions | Alle 14 Pins und die Zuordnung 1A→1Y … 6A→6Y stimmen überein. Keine Änderung. |
| 2026-12-01 | 7405 | Texas Instruments SN74HC05 (SCLS080F), Pin Functions; Produktseite SN74LS05 (Open Collector) | Alle 14 Pins und die Zuordnung 1A→1Y … 6A→6Y stimmen überein. Korrigiert: Einsatz „Wired-OR“ → „Wired-AND (für low-aktive Signale: Wired-OR)“, da parallel geschaltete offene Ausgänge in positiver Logik UND-verknüpft sind (passend zum 7403). |
| 2026-12-01 | 4051/4052/4053 (Hinweis) | – | Noch nicht geprüft. Verdacht: Pin 6 heißt bei CD4051B/52B/53B „INH“ und ist high-aktiv (high = alle Kanäle aus), in `src/data.js` steht „~INH“. Bei der Datenblattprüfung klären, dann Name, Simulation und Pinfunktion anpassen. |
| 2026-12-01 | 555 (Innenschaltung) | Texas Instruments NE555 (SLFS022K), Pin Functions und Funktionsbeschreibung | Pins 1–8 stimmen in Nummer und Funktion überein; TI kürzt anders ab (CONT, THRES, DISCH statt CTRL, THR, DIS). Innenschaltung neu gezeichnet: Spannungsteiler 3 × 5 kΩ, THR-Komparator → R, TRIG-Komparator (< 1/3 VCC) → S, RESET direkt ans Flipflop, Q̄ → invertierender Treiber → OUT und → Entladetransistor. Kein `v`: Namensabgleich und Prüfvermerk bleiben der nächtlichen Prüfung überlassen. |
