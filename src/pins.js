// ───────────── Pinfunktionen für die Tabelle „Pinbelegung“ ─────────────
// Reihenfolge: 1. c.f {Pinnummer: "de§en"} in data.js, 2. PF_CHIP[id][Pinname] (Sonderfälle),
// 3. Versorgung, 4. Gatter aus g, 5. Regeln je Funktionsgruppe, 6. Wörterbuch der Signalnamen.
// Ergebnis je Pin: [de, en]. Low-aktive Namen (~) bekommen den Zusatz „low-aktiv“.
const PF_LOW=[" (low-aktiv)"," (active low)"];
const T=s=>s.split("§");
const PF_SUP={VCC:"Versorgungsspannung +§Positive supply",VDD:"Versorgungsspannung +§Positive supply","+5V":"Versorgungsspannung +5 V§+5 V supply",
 "V+":"Versorgungsspannung +§Positive supply",VS:"Versorgungsspannung§Supply voltage","VS+":"Versorgungsspannung +§Positive supply",
 GND:"Masse§Ground",VSS:"Masse (0 V)§Ground (0 V)",DGND:"Digitale Masse§Digital ground",AGND:"Analoge Masse§Analogue ground",
 "V−":"Negative Versorgung§Negative supply",VEE:"Negative Versorgung des Analogteils§Negative supply of the analogue section",
 NC:"Nicht angeschlossen§Not connected",AVCC:"Versorgung des A/D-Wandlers§A/D converter supply",AREF:"Referenzspannung des A/D-Wandlers§A/D converter reference voltage",
 VREF:"Referenzspannung§Reference voltage",VBAT:"Pufferbatterie (3 V)§Backup battery (3 V)"};
const PF_GATE={and:"Gatter§gate",nand:"Gatter§gate",or:"Gatter§gate",nor:"Gatter§gate",xor:"Gatter§gate",xnor:"Gatter§gate",
 inv:"Inverter§inverter",buf:"Treiber§buffer",tri:"Treiber§buffer",darl:"Kanal§channel",opamp:"Verstärker§amplifier",cmp:"Komparator§comparator",bidir:"Kanal§channel"};
// Signalnamen ohne „~“ und ohne vorangestellte Einheitennummer; „#“ = Ziffern am Ende
const PF_DICT={
 CLK:"Takteingang§Clock input",CP:"Takteingang§Clock input",CLR:"Löschen§Clear",RST:"Rücksetzen§Reset",RESET:"Rücksetzen§Reset",RES:"Rücksetzen§Reset",
 PRE:"Setzen (Preset)§Preset",OE:"Ausgangsfreigabe (Tri-State)§Output enable (3-state)","OE#":"Ausgangsfreigabe (Tri-State)§Output enable (3-state)",
 G:"Freigabe§Enable",CE:"Bausteinfreigabe§Chip enable",WE:"Schreibfreigabe§Write enable",RD:"Lesen§Read",WR:"Schreiben§Write",
 LOAD:"Paralleles Laden§Parallel load",ENP:"Zählfreigabe P§Count enable P",ENT:"Zählfreigabe T (gibt auch RCO frei)§Count enable T (also enables RCO)",
 RCO:"Übertragsausgang (Ripple Carry)§Ripple carry output",J:"J-Eingang§J input",K:"K-Eingang§K input",D:"Dateneingang§Data input",
 SER:"Serieller Dateneingang§Serial data input",LE:"Latch-Freigabe (high = durchlässig, low = speichern)§Latch enable (high = transparent, low = latched)",
 SDA:"I²C-Daten§I²C data",SCL:"I²C-Takt§I²C clock",INT:"Interrupt-Anforderung (Eingang)§Interrupt request (input)",IRQ:"Interrupt-Anforderung§Interrupt request",
 NMI:"Nicht maskierbarer Interrupt§Non-maskable interrupt","XTAL#":"Quarzanschluss #§Crystal pin #","OSC#":"Oszillator/Quarz #§Oscillator/crystal #",
 RXD:"UART-Empfang (RXD)§UART receive (RXD)",TXD:"UART-Senden (TXD)§UART transmit (TXD)",MOSI:"SPI-Daten zum Slave (MOSI)§SPI master out (MOSI)",
 MISO:"SPI-Daten vom Slave (MISO)§SPI master in (MISO)",SCK:"SPI-Takt (SCK)§SPI clock (SCK)","ADC#":"Analogeingang #§Analogue input #",
 "INT#":"Externer Interrupt #§External interrupt #","OC#A":"PWM-Ausgang OC#A§PWM output OC#A","OC#B":"PWM-Ausgang OC#B§PWM output OC#B","AIN#":"Analogkomparator, Eingang #§Analogue comparator, input #","ICP#":"Input Capture Timer #§Timer # input capture",CLKO:"Taktausgang (CLKO)§Clock output (CLKO)",XCK:"USART-Takt (XCK)§USART clock (XCK)","TOSC#":"Uhrenquarz Timer 2 (TOSC#)§Timer 2 crystal (TOSC#)","AD#":"Adress-/Datenbus, Bit # (externer Speicher)§Address/data bus, bit # (external memory)","T#":"Zählereingang Timer #§Timer # counter input",T0CKI:"Takteingang Timer 0§Timer 0 clock input",
 MCLR:"Rücksetzen (Master Clear)§Master clear (reset)",ALE:"Adress-Latch-Freigabe§Address latch enable",PSEN:"Programmspeicher lesen§Program store enable",
 EA:"Nur externer Programmspeicher§External program memory only",
 "IN+":"Nichtinvertierender Eingang§Non-inverting input","IN−":"Invertierender Eingang§Inverting input",OUT:"Ausgang§Output",
 "OFFSET N#":"Offset-Abgleich§Offset null",HALT:"Halt-Zustand§Halt state",MREQ:"Speicherzugriff§Memory request",IORQ:"E/A-Zugriff§I/O request",
 BUSREQ:"Busanforderung§Bus request",BUSACK:"Busfreigabe bestätigt§Bus acknowledge",WAIT:"Warten§Wait",M1:"Maschinenzyklus 1 (Befehl holen)§Machine cycle 1 (opcode fetch)",
 RFSH:"Refresh-Zyklus§Refresh cycle","R/W":"Lesen (high) / Schreiben (low)§Read (high) / write (low)"};
const PF_W=["1","2","4","8"];   // Wertigkeit von Bit A, B, C, D
const pfBit=t=>"ABCD".indexOf(t);
// Sonderfälle: Pinname → "de§en"
const PF_CHIP={
 "7475":{EN12:"Latch-Freigabe für Speicher 1 und 2 (high = durchlässig)§Latch enable for latches 1 and 2 (high = transparent)",
  EN34:"Latch-Freigabe für Speicher 3 und 4 (high = durchlässig)§Latch enable for latches 3 and 4 (high = transparent)"},
 "74121":{"A1":"Triggereingang, fallende Flanke§Trigger input, falling edge","A2":"Triggereingang, fallende Flanke§Trigger input, falling edge",
  B:"Triggereingang, steigende Flanke (Schmitt-Trigger)§Trigger input, rising edge (Schmitt trigger)",RINT:"Interner Zeitwiderstand§Internal timing resistor",
  CEXT:"Zeitkondensator§Timing capacitor","REXT/CEXT":"Zeitwiderstand und -kondensator§Timing resistor and capacitor"},
 "74123":{A:"Triggereingang, fallende Flanke§Trigger input, falling edge",B:"Triggereingang, steigende Flanke§Trigger input, rising edge",
  CEXT:"Zeitkondensator§Timing capacitor","REXT/CEXT":"Zeitwiderstand und -kondensator§Timing resistor and capacitor"},
 "4538":{CX:"Zeitkondensator§Timing capacitor",RX1CX1:"Zeitwiderstand und -kondensator§Timing resistor and capacitor",RX2CX2:"Zeitwiderstand und -kondensator§Timing resistor and capacitor",CD:"Löschen§Clear","R#":"Rücksetzen, Monoflop #§Reset, monostable #",
  "+TR":"Triggereingang, steigende Flanke§Trigger input, rising edge","−TR":"Triggereingang, fallende Flanke§Trigger input, falling edge"},
 "4047":{C:"Zeitkondensator§Timing capacitor",R:"Zeitwiderstand§Timing resistor","RC COMMON":"Gemeinsamer Anschluss R und C§R/C common",
  "~ASTABLE":"Astabiler Betrieb§Astable mode",ASTABLE:"Astabiler Betrieb§Astable mode",
  "−TRIGGER":"Triggereingang, fallende Flanke§Trigger input, falling edge","+TRIGGER":"Triggereingang, steigende Flanke§Trigger input, rising edge",
  "EXT RESET":"Externes Rücksetzen§External reset",RETRIGGER:"Nachtriggern§Retrigger","OSC OUT":"Oszillatorausgang§Oscillator output"},
 "7490":{CKA:"Takteingang A (÷2-Stufe → QA)§Clock input A (÷2 stage → QA)",CKB:"Takteingang B (÷5-Stufe → QB–QD)§Clock input B (÷5 stage → QB–QD)",
  "R0(1)":"Rücksetzen auf 0 (mit R0(2), beide high)§Reset to 0 (with R0(2), both high)","R0(2)":"Rücksetzen auf 0 (mit R0(1), beide high)§Reset to 0 (with R0(1), both high)",
  "R9(1)":"Setzen auf 9 (mit R9(2), beide high)§Set to 9 (with R9(2), both high)","R9(2)":"Setzen auf 9 (mit R9(1), beide high)§Set to 9 (with R9(1), both high)"},
 "7493":{CKA:"Takteingang A (÷2-Stufe → QA)§Clock input A (÷2 stage → QA)",CKB:"Takteingang B (÷8-Stufe → QB–QD)§Clock input B (÷8 stage → QB–QD)",
  "R0(1)":"Rücksetzen auf 0 (mit R0(2), beide high)§Reset to 0 (with R0(2), both high)","R0(2)":"Rücksetzen auf 0 (mit R0(1), beide high)§Reset to 0 (with R0(1), both high)"},
 "74191":{"~CTEN":"Zählfreigabe§Count enable","D/~U":"Zählrichtung: high = abwärts, low = aufwärts§Direction: high = down, low = up",
  "MAX/MIN":"Ausgang: Endwert erreicht (Max. bzw. Min.)§Output: terminal count reached (max/min)","~RCO":"Ripple-Clock-Ausgang (Kaskadierung)§Ripple clock output (cascading)"},
 "74192":{UP:"Zähltakt aufwärts§Count-up clock",DOWN:"Zähltakt abwärts§Count-down clock","~CO":"Übertragsausgang (Kaskadierung)§Carry output (cascading)",
  "~BO":"Borgen-Ausgang (Kaskadierung)§Borrow output (cascading)"},
 "74193":{UP:"Zähltakt aufwärts§Count-up clock",DOWN:"Zähltakt abwärts§Count-down clock","~CO":"Übertragsausgang (Kaskadierung)§Carry output (cascading)",
  "~BO":"Borgen-Ausgang (Kaskadierung)§Borrow output (cascading)"},
 "4017":{CO:"Übertragsausgang (Takt ÷ 10)§Carry output (clock ÷ 10)","~EN":"Taktfreigabe§Clock enable"},
 "4518":{EN:"Freigabe (oder Takteingang für fallende Flanken)§Enable (or clock input for falling edges)"},
 "4029":{PE:"Paralleles Laden (Preset Enable)§Preset enable","~CI":"Übertragseingang (Carry In)§Carry in","~CO":"Übertragsausgang (Carry Out)§Carry out",
  "B/~D":"Zählart: high = binär, low = dezimal§Mode: high = binary, low = decade","U/~D":"Zählrichtung: high = aufwärts, low = abwärts§Direction: high = up, low = down"},
 "4060":{"φI":"Oszillatoreingang§Oscillator input","φO":"Oszillatorausgang§Oscillator output","~φO":"Oszillatorausgang, invertiert§Oscillator output, inverted"},
 "7447":{LT:"Lampentest (alle Segmente an)§Lamp test (all segments on)","BI/RBO":"Dunkeltastung (Eingang) / Nullunterdrückung (Ausgang)§Blanking input / ripple blanking output",
  RBI:"Nullunterdrückung, Eingang§Ripple blanking input"},
 "74148":{EI:"Freigabe, Eingang§Enable input",EO:"Freigabe, Ausgang (Kaskadierung)§Enable output (cascading)",GS:"Gruppensignal: ein Eingang aktiv§Group select: an input is active"},
 "74157":{S:"Auswahl: low = Eingänge A, high = Eingänge B§Select: low = A inputs, high = B inputs"},
 "74164":{A:"Serieller Dateneingang (UND mit B)§Serial data input (AND with B)",B:"Serieller Dateneingang (UND mit A)§Serial data input (AND with A)"},
 "74165":{"SH/~LD":"Schieben (high) / Laden (low)§Shift (high) / load (low)","CLK INH":"Takt sperren (high)§Clock inhibit (high)",
  QH:"Serieller Ausgang§Serial output","~QH":"Serieller Ausgang, invertiert§Serial output, inverted"},
 "74194":{"SR SER":"Serieller Eingang, Rechtsschieben§Shift-right serial input","SL SER":"Serieller Eingang, Linksschieben§Shift-left serial input",
  S0:"Betriebsart, Bit 0§Mode select, bit 0",S1:"Betriebsart, Bit 1§Mode select, bit 1"},
 "74259":{D:"Dateneingang§Data input"},
 "74595":{SRCLK:"Schiebetakt§Shift register clock",RCLK:"Übernahmetakt ins Ausgangsregister§Storage register clock",SRCLR:"Schieberegister löschen§Shift register clear",
  "QH'":"Serieller Ausgang (Kaskadierung)§Serial output (cascading)"},
 "4015":{DA:"Serieller Dateneingang, Register A§Serial data input, register A",DB:"Serieller Dateneingang, Register B§Serial data input, register B",
  CLKA:"Takteingang, Register A§Clock input, register A",CLKB:"Takteingang, Register B§Clock input, register B",RSTA:"Rücksetzen, Register A§Reset, register A",RSTB:"Rücksetzen, Register B§Reset, register B"},
 "4094":{STR:"Übernahme ins Ausgangsregister (Strobe)§Strobe (transfer to storage register)",D:"Serieller Dateneingang§Serial data input",
  OE:"Ausgangsfreigabe QP0–QP7 (Tri-State)§Output enable QP0–QP7 (3-state)",QS1:"Serieller Ausgang (steigende Flanke)§Serial output (rising edge)",
  QS2:"Serieller Ausgang (fallende Flanke)§Serial output (falling edge)"},
 "4511":{LT:"Lampentest (alle Segmente an)§Lamp test (all segments on)",BL:"Dunkeltastung§Blanking",LE:"Latch: low = durchlässig, high = speichern§Latch enable: low = transparent, high = latched"},
 "7483":{C0:"Übertragseingang§Carry input",C4:"Übertragsausgang§Carry output"},
 "74283":{C0:"Übertragseingang§Carry input",C4:"Übertragsausgang§Carry output"},
 "7485":{"A<Bin":"Kaskadeneingang A < B§Cascade input A < B","A=Bin":"Kaskadeneingang A = B§Cascade input A = B","A>Bin":"Kaskadeneingang A > B§Cascade input A > B",
  "A>Bout":"Ausgang A > B§Output A > B","A=Bout":"Ausgang A = B§Output A = B","A<Bout":"Ausgang A < B§Output A < B"},
 "74181":{S0:"Funktionsauswahl, Bit 0§Function select, bit 0",S1:"Funktionsauswahl, Bit 1§Function select, bit 1",S2:"Funktionsauswahl, Bit 2§Function select, bit 2",
  S3:"Funktionsauswahl, Bit 3§Function select, bit 3",M:"Betriebsart: high = Logik, low = Arithmetik§Mode: high = logic, low = arithmetic",
  Cn:"Übertragseingang§Carry input","Cn+4":"Übertragsausgang§Carry output","A=B":"Ausgang A = B (Open Collector)§Output A = B (open collector)",
  P:"Carry-Propagate-Ausgang (für 74182)§Carry propagate output (for 74182)",G:"Carry-Generate-Ausgang (für 74182)§Carry generate output (for 74182)"},
 "74688":{G:"Freigabe§Enable","P=Q":"Ausgang P = Q§Output P = Q","P#":"Vergleichswort P, Bit #§Word P, bit #","Q#":"Vergleichswort Q, Bit #§Word Q, bit #"},
 "74280":{"ΣEVEN":"Ausgang: gerade Anzahl Einsen§Output: even number of ones","ΣODD":"Ausgang: ungerade Anzahl Einsen§Output: odd number of ones"},
 "74245":{DIR:"Richtung: high = A → B, low = B → A§Direction: high = A → B, low = B → A",OE:"Freigabe (high = alle Anschlüsse hochohmig)§Enable (high = all ports high impedance)"},
 "4051":{COM:"Gemeinsamer Ein-/Ausgang§Common input/output",INH:"Sperren: high = alle Kanäle aus, low = Kanal nach Adresse durchgeschaltet§Inhibit: high = all channels off, low = addressed channel on"},
 "4052":{X:"Gemeinsamer Ein-/Ausgang X§Common input/output X",Y:"Gemeinsamer Ein-/Ausgang Y§Common input/output Y",INH:"Sperren: high = alle Kanäle aus, low = Kanal nach Adresse durchgeschaltet§Inhibit: high = all channels off, low = addressed channel on"},
 "4053":{a:"Gemeinsamer Ein-/Ausgang, Schalter a§Common input/output, switch a",b:"Gemeinsamer Ein-/Ausgang, Schalter b§Common input/output, switch b",
  c:"Gemeinsamer Ein-/Ausgang, Schalter c§Common input/output, switch c",A:"Auswahl Schalter a: low = ax, high = ay§Select switch a: low = ax, high = ay",
  B:"Auswahl Schalter b: low = bx, high = by§Select switch b: low = bx, high = by",C:"Auswahl Schalter c: low = cx, high = cy§Select switch c: low = cx, high = cy",
  INH:"Sperren: high = alle Kanäle aus, low = Kanal nach Adresse durchgeschaltet§Inhibit: high = all channels off, low = addressed channel on"},
 "4046":{"PCP OUT":"Ausgang Phasenimpulse (PC2)§Phase pulses output (PC2)","PC1 OUT":"Ausgang Phasenkomparator 1 (XOR)§Phase comparator 1 output (XOR)",
  "COMP IN":"Vergleichseingang der Phasenkomparatoren§Comparator input of the phase comparators","VCO OUT":"VCO-Ausgang§VCO output",INH:"VCO und Source-Folger sperren (high)§Inhibit VCO and source follower (high)",
  C1A:"VCO-Kondensator§VCO capacitor",C1B:"VCO-Kondensator§VCO capacitor","VCO IN":"Steuerspannung des VCO§VCO control voltage",
  "SF OUT":"Ausgang Source-Folger (Demodulator)§Source follower output (demodulator)",R1:"VCO-Widerstand R1 (Frequenzbereich)§VCO resistor R1 (frequency range)",
  R2:"VCO-Widerstand R2 (Frequenzversatz)§VCO resistor R2 (frequency offset)","PC2 OUT":"Ausgang Phasenkomparator 2 (flankengesteuert)§Phase comparator 2 output (edge-triggered)",
  "SIG IN":"Signaleingang§Signal input",ZENER:"Zenerdiode (Referenz)§Zener diode (reference)"},
 "555":{TRIG:"Trigger: Start bei < ⅓ VCC§Trigger: starts below ⅓ VCC",THR:"Schwelle: Ende bei > ⅔ VCC§Threshold: ends above ⅔ VCC",
  DIS:"Entladung (Open Collector)§Discharge (open collector)",CTRL:"Steuerspannung (⅔ VCC)§Control voltage (⅔ VCC)",OUT:"Ausgang§Output",RESET:"Rücksetzen§Reset"},
 "LM311":{BAL:"Offset-Abgleich (Balance)§Balance","BAL/STRB":"Offset-Abgleich / Strobe§Balance / strobe",OUT:"Ausgang (Open Collector)§Output (open collector)"},
 "LM386":{GAIN:"Verstärkungseinstellung§Gain setting",BYPASS:"Entkopplung (Bypass)§Bypass",VOUT:"Ausgang§Output",VS:"Versorgungsspannung§Supply voltage"},
 "NE567":{"OUT FILTER":"Ausgangsfilter-Kondensator§Output filter capacitor","LOOP FILTER":"Schleifenfilter-Kondensator§Loop filter capacitor",INPUT:"Signaleingang§Signal input",
  "TIMING R":"Zeitwiderstand (Mittenfrequenz)§Timing resistor (centre frequency)","TIMING C":"Zeitkondensator (Mittenfrequenz)§Timing capacitor (centre frequency)",
  OUTPUT:"Ausgang: low bei erkanntem Ton (Open Collector)§Output: low when tone detected (open collector)"},
 "LM3914":{RLO:"Unteres Ende des Spannungsteilers§Low end of the divider",RHI:"Oberes Ende des Spannungsteilers§High end of the divider",SIG:"Signaleingang§Signal input",
  "REF OUT":"Referenzausgang (1,25 V über REF ADJ)§Reference output (1.25 V above REF ADJ)","REF ADJ":"Referenzabgleich§Reference adjust",MODE:"Betriebsart: Balken (an V+) oder Punkt (offen)§Mode: bar (to V+) or dot (open)",
  "LED#":"LED-Ausgang # (Stromsenke)§LED output # (current sink)"},
 "ULN2003":{COM:"Gemeinsame Kathode der Freilaufdioden§Common cathode of the clamp diodes"},
 "ULN2803":{COM:"Gemeinsame Kathode der Freilaufdioden§Common cathode of the clamp diodes"},
 "L293D":{"EN1,2":"Freigabe Treiber 1 und 2§Enable drivers 1 and 2","EN3,4":"Freigabe Treiber 3 und 4§Enable drivers 3 and 4",
  VCC1:"Versorgung Logik (5 V)§Logic supply (5 V)",VCC2:"Versorgung Treiberausgänge (Motorspannung)§Driver output supply (motor voltage)",
  GND:"Masse und Kühlfläche§Ground and heat sink"},
 "MAX232":{"C1+":"Ladungspumpe C1 +§Charge pump C1 +","C1−":"Ladungspumpe C1 −§Charge pump C1 −","C2+":"Ladungspumpe C2 +§Charge pump C2 +",
  "C2−":"Ladungspumpe C2 −§Charge pump C2 −","VS+":"Erzeugte Spannung, ca. +2 × VCC§Generated voltage, about +2 × VCC","VS−":"Erzeugte Spannung, ca. −2 × VCC§Generated voltage, about −2 × VCC",
  "T#IN":"Sender # Eingang (TTL)§Transmitter # input (TTL)","T#OUT":"Sender # Ausgang (RS-232)§Transmitter # output (RS-232)",
  "R#IN":"Empfänger # Eingang (RS-232)§Receiver # input (RS-232)","R#OUT":"Empfänger # Ausgang (TTL)§Receiver # output (TTL)"},
 "PC817":{A:"Anode der LED§LED anode",K:"Kathode der LED§LED cathode",E:"Emitter des Fototransistors§Phototransistor emitter",C:"Kollektor des Fototransistors§Phototransistor collector"},
 "4N35":{A:"Anode der LED§LED anode",K:"Kathode der LED§LED cathode",E:"Emitter des Fototransistors§Phototransistor emitter",
  C:"Kollektor des Fototransistors§Phototransistor collector",B:"Basis des Fototransistors§Phototransistor base"},
 "6N137":{A:"Anode der LED§LED anode",K:"Kathode der LED§LED cathode",VO:"Ausgang (offener Kollektor bzw. Drain, Pull-up nötig)§Output (open collector/drain, needs pull-up)",VE:"Freigabe, high-aktiv (offen = frei)§Enable, active high (open = enabled)"},
 "MAX7219":{DIN:"Serieller Dateneingang§Serial data input",DOUT:"Serieller Datenausgang (Kaskadierung)§Serial data output (cascading)",
  LOAD:"Übernahme der Daten (steigende Flanke)§Load data (rising edge)",CLK:"Takteingang§Clock input","DIG#":"Stellentreiber # (gemeinsame Kathode)§Digit driver # (common cathode)",
  "SEG A":"Segmenttreiber A§Segment driver A","SEG B":"Segmenttreiber B§Segment driver B","SEG C":"Segmenttreiber C§Segment driver C","SEG D":"Segmenttreiber D§Segment driver D",
  "SEG E":"Segmenttreiber E§Segment driver E","SEG F":"Segmenttreiber F§Segment driver F","SEG G":"Segmenttreiber G§Segment driver G","SEG DP":"Segmenttreiber Dezimalpunkt§Decimal point driver",
  ISET:"Segmentstrom einstellen (Widerstand nach V+)§Segment current set (resistor to V+)"},
 "24C02":{"A#":"Adresswahl # (I²C-Adresse)§Address select # (I²C address)",WP:"Schreibschutz (high = geschützt)§Write protect (high = protected)"},
 "DS1307":{X1:"Uhrenquarz 32,768 kHz§32.768 kHz crystal",X2:"Uhrenquarz 32,768 kHz§32.768 kHz crystal","SQW/OUT":"Rechteckausgang (Open Drain)§Square-wave output (open drain)"},
 "PCF8574":{"A#":"Adresswahl # (I²C-Adresse)§Address select # (I²C address)","P#":"Quasi-bidirektionaler Port, Bit #§Quasi-bidirectional port, bit #",INT:"Interrupt-Ausgang (Open Drain)§Interrupt output (open drain)"},
 "MCP23017":{"A#":"Adresswahl # (I²C-Adresse)§Address select # (I²C address)",INTA:"Interrupt-Ausgang Port A§Interrupt output port A",INTB:"Interrupt-Ausgang Port B§Interrupt output port B"},
 "MCP3008":{"CH#":"Analogeingang #§Analogue input #","CS/SHDN":"Bausteinauswahl / Abschalten§Chip select / shutdown",DIN:"SPI-Dateneingang§SPI data input",
  DOUT:"SPI-Datenausgang§SPI data output",CLK:"SPI-Takt§SPI clock"},
 "28C256":{"I/O#":"Daten, Bit #§Data, bit #"},
 "6502":{RDY:"Bereit (low = warten)§Ready (low = wait)","φ0 IN":"Takteingang§Clock input","φ1 OUT":"Taktausgang Phase 1§Clock output phase 1",
  "φ2 OUT":"Taktausgang Phase 2§Clock output phase 2",SYNC:"Befehl holen (Opcode-Zyklus)§Opcode fetch cycle",SO:"Overflow-Flag setzen§Set overflow flag"},
 "6522":{CA1:"Steuerleitung CA1 (Eingang)§Control line CA1 (input)",CA2:"Steuerleitung CA2§Control line CA2",CB1:"Steuerleitung CB1§Control line CB1",
  CB2:"Steuerleitung CB2§Control line CB2",CS1:"Bausteinauswahl 1§Chip select 1",CS2:"Bausteinauswahl 2§Chip select 2","RS#":"Registerauswahl #§Register select #",
  "φ2":"Systemtakt Phase 2§System clock phase 2",IRQ:"Interrupt-Ausgang§Interrupt output"},
 "8051":{RST:"Rücksetzen (high-aktiv)§Reset (active high)"},
 "Z80":{CLK:"Takteingang§Clock input"}};
function pfLook(map,tok){if(!map)return null;if(map[tok])return T(map[tok]);if(/^\D{2,}\d$/.test(tok)&&map[tok.slice(0,-1)]&&!map[tok.slice(0,-1)+"#"])return T(map[tok.slice(0,-1)]);
  const m=/^(.*?)(\d+)(.*)$/.exec(tok);if(m&&map[m[1]+"#"+m[3]])return T(map[m[1]+"#"+m[3]]).map(s=>s.replace(/#/g,m[2]));return null}
// Regeln nach Funktionsgruppe; t = Name ohne ~ und ohne Einheitennummer, out = Ausgang laut Block
function pfRule(c,t,raw,out){
  if(/^(ff|mono)$/.test(c.c)&&/^[A-Z]+\d$/.test(t))t=t.slice(0,-1);   // 4000er: Einheitennummer hinten (Q1, CLK2)
  const g=c.c,id=c.id,bcd=["7442","7447","7448","4511","4028"].includes(id),b=pfBit(t);
  if(t==="Q")return T(raw.includes("~")?"Invertierter Ausgang Q̄§Inverted output Q̄":"Ausgang Q§Output Q");
  if(g==="ff"){if(t==="S")return T("Setzen§Set");if(t==="R")return T("Rücksetzen§Reset");if(t==="EN")return T("Ausgangsfreigabe (Tri-State)§Output enable (3-state)")}
  if(g==="cnt"||g==="reg"&&/^(74194|74165)$/.test(id)){
    if(/^Q[A-H]$/.test(t)&&g==="cnt"){const k=pfBit(t[1]);return [`Zählerausgang, Wertigkeit ${PF_W[k]}`,`Counter output, weight ${PF_W[k]}`]}
    if((b>=0||id==="74165"&&/^[E-H]$/.test(t))&&t.length===1&&!out)return g==="cnt"?[`Ladeeingang, Wertigkeit ${PF_W[b]}`,`Preset input, weight ${PF_W[b]}`]:[`Paralleler Dateneingang ${t}`,`Parallel data input ${t}`]}
  if(g==="cnt"){let m=/^Q(\d+)$/.exec(t);
    if(m&&/^(4020|4040|4060)$/.test(id))return [`Teilerausgang (Takt ÷ ${2**m[1]})`,`Divider output (clock ÷ ${2**m[1]})`];
    if(m&&id==="4017")return [`Dekodierter Ausgang ${m[1]}`,`Decoded output ${m[1]}`];
    if(m&&id==="4518")return [`Zählerausgang, Wertigkeit ${2**(m[1]-1)}`,`Counter output, weight ${2**(m[1]-1)}`];
    if(m&&id==="4029")return [`Zählerausgang, Wertigkeit ${2**(m[1]-1)}`,`Counter output, weight ${2**(m[1]-1)}`];
    m=/^P(\d)$/.exec(t);if(m)return [`Ladeeingang, Wertigkeit ${2**(m[1]-1)}`,`Preset input, weight ${2**(m[1]-1)}`]}
  if(g==="reg"){let m=/^Q([A-H])$/.exec(t);if(m)return [`Parallelausgang ${t}`,`Parallel output ${t}`];
    m=/^(QP|Q)(\d)([AB]?)$/.exec(t);if(m)return m[3]?[`Ausgang Stufe ${m[2]}, Register ${m[3]}`,`Output stage ${m[2]}, register ${m[3]}`]:[`Ausgang ${m[2]}`,`Output ${m[2]}`];
    m=/^D(\d)$/.exec(t);if(m)return [`Dateneingang ${m[1]}`,`Data input ${m[1]}`];
    m=/^S(\d)$/.exec(t);if(m&&id==="74259")return [`Adresseingang, Wertigkeit ${2**m[1]}`,`Address input, weight ${2**m[1]}`]}
  if(g==="dec"){
    if(b>=0&&t.length===1&&!out)return bcd?[`BCD-Eingang, Wertigkeit ${PF_W[b]}`,`BCD input, weight ${PF_W[b]}`]
      :id==="74157"?[`Dateneingang ${t}`,`Data input ${t}`]:[`Auswahleingang, Wertigkeit ${PF_W[b]}`,`Select input, weight ${PF_W[b]}`];
    if(/^[a-g]$/.test(t))return [`Segmentausgang ${t}`,`Segment output ${t}`];
    let m=/^(Y|Q)?(\d+)$/.exec(t);
    if(m&&id==="74148")return out?null:[`Eingang ${m[2]}`,`Input ${m[2]}`];
    if(m&&out)return [`Ausgang ${m[2]}`,`Output ${m[2]}`];
    m=/^[DC](\d)$/.exec(t);if(m)return [`Dateneingang ${m[1]}`,`Data input ${m[1]}`];
    m=/^A(\d)$/.exec(t);if(m&&id==="74148")return [`Codeausgang, Wertigkeit ${2**m[1]}`,`Code output, weight ${2**m[1]}`];
    if(t==="Y")return T("Ausgang§Output");if(t==="W")return T("Ausgang, invertiert§Output, inverted");
    m=/^G(\d)?$/.exec(t);if(m)return [`Freigabe${m[1]?" "+m[1]:""}`,`Enable${m[1]?" "+m[1]:""}`];
    m=/^G(\d)([AB])$/.exec(t);if(m)return [`Freigabe ${m[1]}${m[2]}`,`Enable ${m[1]}${m[2]}`]}
  if(g==="arith"){let m=/^([ABPQ])(\d)$/.exec(t);if(m)return [`Operand ${m[1]}, Bit ${m[2]}`,`Operand ${m[1]}, bit ${m[2]}`];
    m=/^Σ(\d)$/.exec(t);if(m)return [`Summe, Bit ${m[1]}`,`Sum, bit ${m[1]}`];m=/^F(\d)$/.exec(t);if(m)return [`Ergebnis, Bit ${m[1]}`,`Result, bit ${m[1]}`];
    if(id==="74280"&&/^[A-I]$/.test(t))return [`Dateneingang ${t}`,`Data input ${t}`]}
  if(g==="sw"){
    if(/^(4016|4066)$/.test(id)){if(/^[YZ]$/.test(t))return T("Schalteranschluss (Ein-/Ausgang)§Switch terminal (input/output)");
      if(t==="E")return T("Steuereingang: high = Schalter geschlossen§Control input: high = switch on")}
    if(/^\d$/.test(t)||/^[XY]\d$/.test(t)||/^[abc][xy]$/.test(t))return [`Kanal ${t} (Ein-/Ausgang)`,`Channel ${t} (input/output)`];
    if(b>=0&&t.length===1)return [`Kanalauswahl, Wertigkeit ${PF_W[b]}`,`Channel select, weight ${PF_W[b]}`]}
  if(c.s==="mem"||c.s==="cpu"){let m=/^A(\d+)$/.exec(t);if(m)return [`Adresse, Bit ${m[1]}`,`Address, bit ${m[1]}`];
    m=/^D(\d+)$/.exec(t);if(m)return [`Daten, Bit ${m[1]}`,`Data, bit ${m[1]}`]}
  for(const re of [/^P([0-3])\.(\d)$/,/^P([A-D])(\d)$/,/^R([AB])(\d)$/,/^GP([AB])(\d)$/,/^P([AB])(\d)$/]){const p=re.exec(t);
    if(p)return [`Port ${p[1]}, Bit ${p[2]} (Ein-/Ausgang)`,`Port ${p[1]}, bit ${p[2]} (I/O)`]}
  return null}
PF_CHIP["7448"]=PF_CHIP["7447"];
// 8-Bit-Register/Latches mit TI-Namen 1D–8D, 1Q–8Q
PF_CHIP["74273"]={"#D":"Dateneingang #§Data input #","#Q":"Ausgang #§Output #"};
PF_CHIP["74373"]=PF_CHIP["74374"]=PF_CHIP["74573"]=PF_CHIP["74574"]={"#D":"Dateneingang #§Data input #","#Q":"Ausgang # (Tri-State)§Output # (3-state)"};
// 4020/4040/4060/4029/4518 (TI CD40xxB): Taktflanke und Reset-Polarität laut Datenblatt
PF_CHIP["4020"]=PF_CHIP["4040"]={CLK:"Takteingang (fallende Flanke, Schmitt-Trigger)§Clock input (falling edge, Schmitt trigger)",RST:"Rücksetzen (high-aktiv, alle Stufen auf 0)§Reset (active high, clears all stages)"};
Object.assign(PF_CHIP["4060"],{"φI":"Oszillator-/Takteingang (Zähler schaltet bei fallender Flanke)§Oscillator/clock input (counter advances on falling edge)",RST:"Rücksetzen (high-aktiv, hält den Oszillator an)§Reset (active high, stops the oscillator)"});
Object.assign(PF_CHIP["4029"],{PE:"Paralleles Laden, asynchron (high-aktiv)§Asynchronous preset enable (active high)",CLK:"Takteingang (steigende Flanke)§Clock input (rising edge)"});
Object.assign(PF_CHIP["4518"],{CLK:"Takteingang (steigende Flanke)§Clock input (rising edge)",RST:"Rücksetzen (high-aktiv)§Reset (active high)"});
// 4013/4027 (TI CD4013B, CD4027B): Setzen/Rücksetzen high-aktiv, Takt steigende Flanke
PF_CHIP["4013"]={"D#":"Dateneingang D, Flipflop #§Data input D, flip-flop #","S#":"Setzen (high-aktiv), Flipflop #§Set (active high), flip-flop #",
 "R#":"Rücksetzen (high-aktiv), Flipflop #§Reset (active high), flip-flop #","CLK#":"Takteingang, steigende Flanke (Flipflop #)§Clock input, rising edge (flip-flop #)"};
PF_CHIP["4027"]={...PF_CHIP["4013"],"J#":"J-Eingang, Flipflop #§J input, flip-flop #","K#":"K-Eingang, Flipflop #§K input, flip-flop #"};
delete PF_CHIP["4027"]["D#"];
PF_CHIP["556"]=PF_CHIP["555"];
PF_CHIP["741"]={"OFFSET N1":"Offset-Abgleich§Offset null","OFFSET N2":"Offset-Abgleich§Offset null"};
PF_CHIP["LM339"]=PF_CHIP["LM393"]={"#OUT":"Ausgang, Komparator # (Open Collector)§Output, comparator # (open collector)"};
PF_CHIP["74673"]={"Y#":"Parallelausgang des Speicherregisters, Bit #§Storage register parallel output, bit #"};
PF_CHIP["PIC16F84A"]={INT:"Externer Interrupt§External interrupt"};
PF_CHIP["74240"]={"#G":"Ausgangsfreigabe Gruppe # (Tri-State)§Output enable, group # (3-state)","~#G":"Ausgangsfreigabe Gruppe # (Tri-State)§Output enable, group # (3-state)"};PF_CHIP["74244"]=PF_CHIP["74240"];
PF_CHIP["74541"]={"OE#":"Ausgangsfreigabe (beide low = aktiv)§Output enable (both low = active)"};
PF_CHIP["74534"]=PF_CHIP["74564"]={"#D":"Dateneingang #§Data input #","~#Q":"Ausgang # (invertiert, Tri-State)§Output # (inverted, 3-state)"};
PF_CHIP["74533"]=PF_CHIP["74563"]=PF_CHIP["74576"]=PF_CHIP["74580"]=PF_CHIP["74564"];
PF_CHIP["LM339"]["#IN−"]="Invertierender Eingang, Komparator #§Inverting input, comparator #";PF_CHIP["LM339"]["#IN+"]="Nichtinvertierender Eingang, Komparator #§Non-inverting input, comparator #";
PF_CHIP["74673"]={"Y#":"Parallelausgang des Speicherregisters, Bit #§Storage register parallel output, bit #"};
Object.assign(PF_CHIP["L293D"],{"#A":"Eingang, Treiber #§Input, driver #","#Y":"Ausgang, Treiber #§Output, driver #"});
function pinFunc(c){
  const nm=pinNames(c),F=nm.map(()=>null),uni=(i,k)=>{const u=/^~?(\d)(?=[A-Z~])/.exec(nm[i]);return u?u[1]:k};
  if(c.g)c.g.forEach(([t,ins,out,o={}],k)=>{let [gd,ge]=T(PF_GATE[t]||"Gatter§gate"),u=c.g.length>1?uni(out-1,k+1):"";
    const grp=/^(\d)Y\d$/.exec(nm[out-1]);if(grp){gd="Gruppe";ge="group";u=grp[1]}
    const inv=grp&&t==="inv"?[", invertierend",", inverting"]:["",""];
    const Ld=u?`, ${gd} ${u}`:"",Le=u?`, ${ge} ${u}`:"";
    ins.forEach(p=>{const s=nm[p-1];
      F[p-1]=t==="bidir"?[`Kanal ${k+1}, Seite A (bidirektional)`,`Channel ${k+1}, side A (bidirectional)`]
        :/\+/.test(s)?[`Nichtinvertierender Eingang${Ld}`,`Non-inverting input${Le}`]
        :/−/.test(s)?[`Invertierender Eingang${Ld}`,`Inverting input${Le}`]
        :[`Eingang${Ld}${o.st?" (Schmitt-Trigger)":""}`,`Input${Le}${o.st?" (Schmitt trigger)":""}`]});
    const x=t==="darl"||o.oc?[" (Open Collector)"," (open collector)"]:o.tri||t==="tri"?[" (Tri-State)"," (3-state)"]:["",""];
    F[out-1]=t==="bidir"?[`Kanal ${k+1}, Seite B (bidirektional)`,`Channel ${k+1}, side B (bidirectional)`]:[`Ausgang${Ld}${inv[0]}${x[0]}`,`Output${Le}${inv[1]}${x[1]}`];
    if(o.en)F[o.en-1]=[`Freigabe${Ld}`,`Enable${Le}`]});
  // Ausgänge laut Funktionsblöcken (für Regeln, die Ein- und Ausgänge unterscheiden)
  const isOut=nm.map(()=>false);
  if(c.e){const match=pinMatcher(nm);for(const [,,outs] of c.e)for(const r of outs)for(const p of match(r))isOut[p-1]=true}
  return nm.map((name,i)=>{
    if(c.f&&c.f[i+1])return T(c.f[i+1]);
    const low=name.includes("~")&&!/\/~/.test(name)&&!/^~\d?Q\d?$/.test(name)?PF_LOW:["",""],add=r=>r&&(/nvertiert/.test(r[0])?r:[r[0]+low[0],r[1]+low[1]]);
    const strip=s=>s.replace(/~/g,"").replace(/^\d(?=[A-Z+−])/,"");
    let r=pfLook(PF_CHIP[c.id],name)||pfLook(PF_CHIP[c.id],strip(name));if(r)return add(r);
    if(PF_SUP[name])return T(PF_SUP[name]);
    if(F[i])return add(F[i]);
    const toks=name.split(" ").map(strip);
    const one=t=>pfRule(c,t,name,isOut[i])||pfLook(PF_DICT,t);
    const parts=toks.map(one).filter(Boolean);
    if(parts.length)return add([parts.map(p=>p[0]).join("; "),parts.map(p=>p[1]).join("; ")]);
    return [isOut[i]?"Ausgang":"Eingang",isOut[i]?"Output":"Input"]})}
