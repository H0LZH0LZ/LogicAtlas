const PRB=`<button type="button" class="prbtn" title="Drucken / Print" aria-label="Drucken / Print"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7z"/></svg></button>`;   // Druckersymbol (Bauteil-Steckbrief bzw. Rechner)
// ───────────── Seite aufbauen und bedienen ─────────────
const $=id=>document.getElementById(id),root=document.documentElement;
const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const two=(de,en,tag="span",cls="")=>`<${tag}${cls?` class="${cls}"`:""} data-l="de">${esc(de)}</${tag}><${tag}${cls?` class="${cls}"`:""} data-l="en">${esc(en)}</${tag}>`;
const ol=name=>esc(name).split(" ").map(t=>{const k=t.indexOf("~");return k<0?t:t.slice(0,k)+`<span class="ol">${t.slice(k+1).replace(/~/g,"")}</span>`}).join(" ");
const ttl=x=>x.replace(/^~/,"");
const cid=c=>c.id.replace(/[^A-Za-z0-9_-]+/g,"-");   // Sprungmarke (Boards haben Leerzeichen im Namen)
const isLive=c=>!!SIM[c.id]||(wired(c,pinNames(c).length)&&!c.g.some(x=>x[0]==="opamp"||x[0]==="cmp"));
// Warum ein Chip nicht simuliert wird (Hinweiskasten unter dem Schaltbild)
const noSimWhy=c=>c.nosim?c.nosim:c.c==="mono"?["Das Zeitverhalten hängt von der externen RC-Beschaltung ab und wird nicht nachgebildet.","The timing depends on the external RC network and is not modelled."]
 :c.c==="sw"||c.s==="analog"||/4046/.test(c.id)?["Analoges Verhalten wird nicht simuliert.","Analogue behaviour is not simulated."]
 :c.hd?["Boards werden nicht simuliert.","Boards are not simulated."]
 :c.s==="cpu"?["Prozessoren und Mikrocontroller werden nicht simuliert.","Processors and microcontrollers are not simulated."]
 :c.s==="mem"?["Speicher und Busbausteine (I²C, SPI, Datenbus) werden nicht simuliert.","Memory and bus devices (I²C, SPI, data bus) are not simulated."]
 :c.s==="iface"?["Treiber, Optokoppler und Schnittstellenbausteine werden nicht simuliert.","Drivers, optocouplers and interface devices are not simulated."]
 :c.s==="mod"?["Für dieses Bauteil gibt es noch keine Simulation.","There is no simulation for this component yet."]
 :["Für diesen Baustein gibt es noch keine Simulation.","There is no simulation for this device yet."];

// Inhalte: Abschnitte je Baureihe, Unterabschnitte je Funktionsgruppe
{let navH="",secH="";
 for(const s of SERIES){const list=CHIPS.filter(c=>c.s===s.id);if(!list.length&&s.id!=="calc")continue;
  // Abschnitt 7: Widerstandsrechner am Anfang, LEDs nach den Dioden (eigene Unterabschnitte ohne Chipdaten)
  // Abschnitt 7: „LEDs“ = Rechner plus Bauteile der Gruppe led (eine Unterüberschrift)
  const cm=s.id==="mod",cats=Object.keys(CATS).filter(k=>list.some(c=>c.c===k)&&!(cm&&(k==="led"||k==="seg"))).flatMap(k=>cm&&k==="diode"?[k,"@led"]:[k]);if(cm)cats.splice(0,cats.length,"@rcalc","pot","@ccalc","@lcalc",...cats.filter(k=>k!=="pot"));/* Rechner und LED-Kapitel in „Bauelemente“ */if(s.id==="calc")cats.push("@ohm","@rpar","@div","@ldiv","@rcg","@n555");const sub=cats.length>1;
  const XS={"@ccalc":[["Kondensatoren","Capacitors"],"ccalc"],"@lcalc":[["Spulen","Inductors"],"lcalc"],"@ohm":[["Ohmsches Gesetz und Leistung","Ohm’s law and power"],"bc-ohm"],"@rpar":[["Reihen- und Parallelschaltung","Series and parallel"],"bc-rpar"],"@div":[["Unbelasteter Spannungsteiler","Unloaded voltage divider"],"bc-div"],"@ldiv":[["Belasteter Spannungsteiler","Loaded voltage divider"],"bc-ldiv"],"@rcg":[["RC-Glied","RC network"],"bc-rc"],"@n555":[["NE555: astabil und monostabil","NE555: astable and monostable"],"bc-555"],"@rcalc":[["Widerstände","Resistors"],"rcalc"],"@led":[["Leuchtdioden","Light-emitting diodes"],"ledcalc"]};
  // Menü: Unterkapitel zugeklappt, das Kapitel der aktuellen Stelle klappt automatisch auf (spy), der Pfeil klappt von Hand
  const fold=sub,cls=[s.sep?"navsep":"",sub?"navg":""].filter(Boolean).join(" ");
  navH+=`<a href="#kap${s.n}"${cls?` class="${cls}"`:""}><span data-l="de">${s.n} ${esc(s.de.replace(/ \(.*\)$/,""))}</span><span data-l="en">${s.n} ${esc(s.en.replace(/ \(.*\)$/,""))}</span>${sub?`<span class="navc" role="button" tabindex="0" data-g="${s.n}" aria-expanded="${!fold}" aria-label="Unterkapitel"></span>`:""}</a>`;
  let body=`<p class="lead" data-l="de">${esc(s.ide)}</p><p class="lead" data-l="en">${esc(s.ien)}</p>`;
  cats.forEach((k,i)=>{const id=`kap${s.n}-${i+1}`,[de,en]=XS[k]?XS[k][0]:CATS[k];
   if(sub){const sc=`subnav g${s.n}${fold?" fold":""}`;navH+=`<a class="${sc}" href="#${id}" data-l="de">${s.n}.${i+1} ${esc(de)}</a><a class="${sc}" href="#${id}-en" data-l="en">${s.n}.${i+1} ${esc(en)}</a>`;
    body+=`<div class="sub"><h3 id="${id}" class="coll" role="button" tabindex="0" aria-expanded="true" data-l="de">${s.n}.${i+1} ${esc(de)}</h3><h3 id="${id}-en" class="coll" role="button" tabindex="0" aria-expanded="true" data-l="en">${s.n}.${i+1} ${esc(en)}</h3><div class="subb">`}
   if(XS[k]){body+=`<div class="xcalc" id="${XS[k][1]}"></div>`;const xk={"@led":["led","seg"]}[k];if(xk)for(const g of xk)for(const c of list.filter(c=>c.c===g))body+=chipHTML(c)}   /* Leuchtdioden: LED-Rechner, LEDs, 7-Segment-Anzeigen */else{body+=cmpHTML(k,list);for(const c of list.filter(c=>c.c===k))body+=chipHTML(c)}
   if(sub)body+=`</div></div>`});
  secH+=`<div class="grp${s.sep?" sep":""}"><h2 id="kap${s.n}" class="coll" role="button" tabindex="0" aria-expanded="true"><span data-l="de">${s.n} ${esc(s.de)}</span><span data-l="en">${s.n} ${esc(s.en)}</span></h2><section class="doc">${body}</section></div>`}
 $("nav").querySelector('a[href="#links-h"]').insertAdjacentHTML("afterend",navH);
 const navTog=e=>{const b=e.target.closest(".navc");if(!b)return;e.preventDefault();e.stopPropagation();navMan[b.dataset.g]=b.getAttribute("aria-expanded")!=="true";navFold()};
 $("nav").addEventListener("click",navTog,true);$("nav").addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.classList.contains("navc"))navTog(e)},true);
 $("links-h").parentNode.insertAdjacentHTML("afterend",secH)}

// Schaltzeichen für die Rechner im Maßstab und mit den Klassen der Bauteil-Schaltbilder (Strichstärke, Schrift, Norm-Unterschrift):
// deutsch nach DIN EN 60617, englisch nach IEEE 315 (ANSI); Anschlüsse links und rechts, Beschriftung darüber
function symSVG(k,la="",lb=""){const y=30,ln=(a,b)=>`<line class="w" x1="40" y1="${y}" x2="${a}" y2="${y}"/><line class="w" x1="${b}" y1="${y}" x2="160" y2="${y}"/>`;
 const both=(de,en)=>de===en?de:`<g data-l="de">${de}</g><g data-l="en">${en}</g>`;
 const zz=()=>{let d=`M74,${y}`;for(let i=0;i<6;i++)d+=` L${78.33+i*8.67},${y+(i%2?9:-9)}`;return d+` L126,${y}`};
 const plate=x=>`<line class="w" style="stroke-width:2.6" x1="${x}" y1="${y-14}" x2="${x}" y2="${y+14}"/>`,curv=x=>`<path class="w" style="stroke-width:2.6" d="M${x+5},${y-14} Q${x-3},${y} ${x+5},${y+14}"/>`;
 let b="";
 if(k==="res")b=ln(74,126)+both(`<rect class="gate" x="74" y="${y-11}" width="52" height="22"/>`,`<path class="w" d="${zz()}"/>`);
 else if(k==="cap")b=ln(96,104)+plate(96)+both(plate(104),curv(104));
 else if(k==="elko")b=both(ln(92,108)+`<rect class="gate" x="92" y="${y-14}" width="5" height="28"/><rect class="arr" x="103" y="${y-14}" width="5" height="28"/>`,ln(96,104)+plate(96)+curv(104))+`<text class="trn" x="86" y="${y-14}" text-anchor="middle">+</text>`;
 else if(k==="ind"){let d=`M76,${y}`;for(let i=0;i<4;i++)d+=` a6,6 0 0 1 12,0`;b=ln(76,124)+`<path class="w" d="${d}"/>`}
 else if(k==="led")b=ln(89,111)+`<path class="gate" d="M89,${y-11} L111,${y} L89,${y+11} Z"/><line class="w" style="stroke-width:1.8" x1="111" y1="${y-12}" x2="111" y2="${y+12}"/>`+
   [0,9].map(o=>`<line class="w" x1="${103+o}" y1="${y-14}" x2="${110+o}" y2="${y-21}"/><path class="arr" d="M${113+o},${y-24} l-6,2 l4,4 Z"/>`).join("");
 const t=(x,s,a)=>s?`<text class="trn" x="${x}" y="${y-8}" text-anchor="${a}">${s}</text>`:"";
 return `<div class="sym"><svg class="chipsvg" viewBox="34 -12 132 84" role="img" aria-label="Schaltzeichen / schematic symbol">${b}${t(40,la,"start")}${t(160,lb,"end")}`+
  `<text class="trk" x="100" y="${y+34}" text-anchor="middle"><tspan data-l="de">DIN EN 60617</tspan><tspan data-l="en">IEEE 315</tspan></text></svg></div>`}
function chipHTML(c){const nm=pinNames(c),n=nm.length,fn=pinFunc(c),tagged=!!c.hd||c.c==="mcu";   // Boards/Mikrocontroller: Funktionskästchen
 // zwei Spalten wie am Gehäuse: links Pin 1 … n/2, rechts Pin n … n/2+1 (auf schmalen Bildschirmen untereinander)
 const half=n/2,side=(list,de,en)=>`<table class="pins"><caption>${two(de,en)}</caption><tr><th class="n">Pin</th><th>Name</th>${two("Funktion","Function","th")}</tr>`
  +list.map(i=>`<tr><td class="n">${i+1}</td><td class="pnm${tagged?" tgd":""}">${tagged?tokens(nm[i]).map(t=>`<span class="tg t-${tagOf(t)}">${ol(t)}</span>`).join(" "):ol(nm[i])}</td>${two(fn[i][0],fn[i][1],"td","fn")}</tr>`).join("")+`</table>`;
 const L=R(0,half-1,i=>i),Rr=R(0,half-1,i=>n-1-i);
 // Boards: eine Tabelle je Stiftleiste (Reihenfolge wie im Bild), einreihige Gehäuse: eine Tabelle
 // Nummer je Leiste ab 1, oder nach hd[3] = [erste, letzte] Nummer (Zählung des Boards, z. B. Pico 21–40, Steckerleiste U2 9–1)
 let k=0;const pins=c.hd?c.hd.map(([sd,cnt,lab,nr])=>{const ix=R(0,cnt-1,i=>k+i),[de,en]=(lab||sd).split("§");k+=cnt;
   return side(ix,de,en||de).replace(/<td class="n">(\d+)<\/td>/g,(m,x)=>{const j=+x-1-ix[0];return `<td class="n">${nr?nr[0]+(nr[1]>=nr[0]?j:-j):j+1}</td>`})}).join("")
  :ROWPK.test(c.pk||"")||n%2?side(R(0,n-1,i=>i),`Pin 1–${n} von links (Vorderansicht)`,`Pins 1–${n} from the left (front view)`)
  :side(L,`Linke Seite, Pin 1–${half}`,`Left side, pins 1–${half}`)+side(Rr,`Rechte Seite, Pin ${n}–${half+1}`,`Right side, pins ${n}–${half+1}`);
 const live=isLive(c),clk=!!SIM[c.id]&&!SIM[c.id].gate&&clockPins(c,SIM[c.id]).length>0;
 const nosim=live?"":`<div class="nosim" role="note"><span class="ico" aria-hidden="true">!</span><div><b>${two("Keine Simulation","No simulation")}</b> ${two(...noSimWhy(c))}</div></div>`;
 return `<article class="chip" id="c-${esc(cid(c))}"><div class="chh"><div><div class="chd"><span class="cid">${esc(c.id)}</span><span class="pk">${esc(c.pk||"DIP-"+n)}</span></div>
 ${two(c.t[0],c.t[1],"p","ct")}</div>${PRB}</div><div class="fig" data-chip="${esc(c.id)}">${live?(c.an?two("Eingangsspannungen an den Balken unten ziehen (Pin antippen springt zum Balken), digitale Eingänge antippen – die Leitungsfarbe zeigt die Spannung","Drag the input bars below to set voltages (tap a pin to jump to its bar), tap digital inputs – the wire colour shows the voltage","p","hint")
   :two("Eingänge antippen zum Umschalten"+(clk?" – Takt reagiert auf die Flanke":""),"Tap the inputs to toggle"+(clk?" – clocks react to edges":""),"p","hint")):""}</div>${nosim}
 ${two(c.d[0],c.d[1],"p")}<p class="use"><b>${two("Einsatz:","Typical use:")}</b> ${two(c.u[0],c.u[1])}</p>
 ${pairHTML(c)}${seeHTML(c)}${famHTML(c)}<details><summary>${two("Pinbelegung","Pinout")}</summary><div class="tw pinwrap">${pins}</div></details></article>`}
// Gegenstück (NPN↔PNP, N↔P-Kanal): Link, wenn das Bauteil im Atlas steht
function chipLink(id){return CHIPS.some(x=>x.id===id)?`<a href="#c-${cid({id})}" class="clink" data-id="${esc(id)}">${esc(id)}</a>`:esc(id)}
function pairHTML(c){const P=typeof PAIR!=="undefined"&&PAIR[c.id];if(!P)return "";const o=CHIPS.find(x=>x.id===P[0]),pol=c.sym,
  kind={npn:["PNP","PNP"],pnp:["NPN","NPN"],nmos:["P-Kanal","P-channel"],pmos:["N-Kanal","N-channel"]}[pol]||["",""];
 const lab=P[1]?two("Gegenstück (gängige Paarung):","Counterpart (common pairing):"):two("Komplementärtyp laut Datenblatt:","Complementary type per datasheet:");
 return `<p class="use"><b>${lab}</b> ${chipLink(P[0])} (${two(kind[0],kind[1])})</p>`}
// Siehe auch: verwandte Bauteile (gleiche Funktion in anderem Gehäuse, Gegenstück der Spannung, Nachfolger), data.js SEE
function seeHTML(c){const L=typeof SEE!=="undefined"&&SEE[c.id];if(!L)return "";return `<p class="use"><b>${two("Siehe auch:","See also:")}</b> ${L.map(chipLink).join(", ")}</p>`}
// Logic-Level-MOSFET: R_DS(on) im Datenblatt bei |U_GS| ≤ 4,5 V angegeben
function isLL(c){return !!(c.tr&&c.tr.rds!=null&&Math.abs(c.tr.vgs)<=4.5)}
// Vergleichstabelle je Kapitel (Transistoren, MOSFETs) aus den Datenblatt-Kennwerten tr; Spaltenköpfe sortieren
function cmpHTML(k,list){const L=list.filter(c=>c.c===k&&c.tr);if(L.length<3||!/^(bjt|fet)$/.test(k))return "";
 const num=(v,u,l)=>(+(+v).toPrecision(3)).toString().replace(".",l==="de"?",":".")+" "+u,both=(v,u)=>two(num(v,u,"de"),num(v,u,"en"));
 const H=k==="bjt"?[["Typ","Type"],["Art","Kind"],["Gehäuse","Package"],["U_CEO","V_CEO"],["I_C","I_C"],["h_FE","h_FE"],["P_tot","P_tot"]]:[["Typ","Type"],["Art","Kind"],["Gehäuse","Package"],["U_DS","V_DS"],["I_D","I_D"],["U_GS(th)","V_GS(th)"],["R_DS(on)","R_DS(on)"],["Logic-Level","Logic level"]];
 const sub=t=>esc(t).replace(/_([A-Za-z]+(?:\(\w+\))?)/,"<sub>$1</sub>");
 const row=c=>{const t=c.tr,a=x=>Math.abs(x);return k==="bjt"?[[chipLink(c.id),c.id],[c.sym.toUpperCase(),c.sym],[esc(c.pk),c.pk],[both(a(t.vce),"V"),a(t.vce)],[both(a(t.ic),"A"),a(t.ic)],[esc(String(t.hfe)),t.hfe],[both(t.pd||0,"W"),t.pd||0]]
   :[[chipLink(c.id),c.id],[c.sym==="nmos"?two("N-Kanal","N-ch"):two("P-Kanal","P-ch"),c.sym],[esc(c.pk),c.pk],[both(a(t.vds),"V"),a(t.vds)],[both(a(t.id),"A"),a(t.id)],[both(a(t.vth),"V"),a(t.vth)],[two(num(t.rds,"Ω","de")+" @ "+num(a(t.vgs),"V","de"),num(t.rds,"Ω","en")+" @ "+num(a(t.vgs),"V","en")),t.rds],[isLL(c)?two("ja","yes"):two("nein","no"),isLL(c)?1:0]]};
 return `<details class="cmp"><summary>${two("Vergleichstabelle","Comparison table")}</summary><div class="tw"><table class="pins cmp-t"><tr>${H.map((h,i)=>`<th data-i="${i}" tabindex="0"><span data-l="de">${sub(h[0])}</span><span data-l="en">${sub(h[1])}</span></th>`).join("")}</tr>`+
  L.map(c=>`<tr>${row(c).map(([h,v])=>`<td data-v="${esc(String(v))}">${h}</td>`).join("")}</tr>`).join("")+`</table></div><p class="small">${two("Werte aus den Datenblättern (Beträge bei PNP/P-Kanal), Spaltenkopf antippen sortiert.","Values from the data sheets (magnitudes for PNP/P-channel); tap a column header to sort.")}</p></details>`}
// Baureihe: Tabelle der Geschwister (Spannungsstufen, Gegenstücke), Zeile des Bauteils hervorgehoben
function famHTML(c){const F=typeof FAM!=="undefined"&&FAM[c.id];if(!F)return "";const cell=(x,t="td")=>Array.isArray(x)?two(x[0],x[1],t):`<${t}>${esc(x)}</${t}>`;
 const sub=x=>esc(x).replace(/_([A-Za-z]+)/,"<sub>$1</sub>"),th=h=>`<th data-l="de">${sub(h[0])}</th><th data-l="en">${sub(h[1])}</th>`;
 return `<details class="fam"><summary>${two("Baureihe","Series")}</summary><div class="tw"><table class="pins fam-t"><tr>${F.h.map(th).join("")}</tr>`+
  F.r.map(r=>`<tr${r.includes(c.id)?' class="cur"':""}>${r.map(x=>typeof x==="string"&&x!==c.id&&CHIPS.some(y=>y.id===x)?`<td>${chipLink(x)}</td>`:cell(x)).join("")}</tr>`).join("")+`</table>${F.n?two(F.n[0],F.n[1],"p","small"):""}</div></details>`}

// Schaltbilder einsetzen
document.querySelectorAll(".fig[data-chip]").forEach(f=>{const c=CHIPS.find(x=>x.id===f.dataset.chip);
 const svg=drawChip(c);svg.setAttribute("aria-label",`${c.id}: ${c.t[0]} / ${c.t[1]}`);
 const vb=svg.viewBox.baseVal;svg.style.maxWidth=Math.round(vb.width*(svg.classList.contains("fz")?1:1.7))+"px";   // Boards alle im gleichen Maßstab
f.prepend(svg);
 // Legende der Pinfunktionen als HTML unter dem Bild, einheitlich in drei Spalten
 if(svg._legend&&svg._legend.length){const d=document.createElement("div");d.className="lgd";d.innerHTML=svg._legend.map(([v,[de,en]])=>`<span><i style="background:var(${v})"></i>${two(de,en)}</span>`).join("");svg.after(d)}
 if(svg._panel)f.append(svg._panel)});
{const svg=drawChip(CHIPS.find(c=>c.id==="7400"));svg.setAttribute("aria-label","7400 – interaktiv / interactive");$("hero").append(svg)}

// Legende der Symbole
{const rows=[["&",["UND (AND)","AND"],["Ausgang 1, wenn alle Eingänge 1 sind","Output 1 when all inputs are 1"]],
  ["≥1",["ODER (OR)","OR"],["Ausgang 1, wenn mindestens ein Eingang 1 ist","Output 1 when at least one input is 1"]],
  ["=1",["Exklusiv-ODER (XOR)","Exclusive OR (XOR)"],["Ausgang 1, wenn genau ein Eingang 1 ist","Output 1 when exactly one input is 1"]],
  ["1",["Puffer / Treiber","Buffer / driver"],["gibt den Eingang verstärkt weiter","passes the input on, amplified"]],
  ["o",["Negation (Kreis)","Negation (circle)"],["kehrt das Signal um: NAND, NOR, Inverter","inverts the signal: NAND, NOR, inverter"]],
  ["st",["Schmitt-Trigger","Schmitt trigger"],["Eingang mit Hysterese","input with hysteresis"]],
  ["oc",["Open Collector","Open collector"],["Ausgang zieht nur nach Masse, Pull-up nötig","output only pulls low, needs a pull-up"]],
  ["tri",["Tri-State","3-state"],["Ausgang kann hochohmig werden","output can go high-impedance"]],
  ["clk",["Takteingang","Clock input"],["reagiert auf die Flanke, mit Kreis auf die fallende","edge-triggered; with a circle on the falling edge"]],
  ["ovl",["Überstrich","Overline"],["Signal ist low-aktiv, z. B. CLR","signal is active low, e.g. CLR"]]];
 // beide Normen nebeneinander: Spalte DIN EN 60617 (Rechteck) und ANSI/IEEE Std 91 (Kennform), unabhängig von der Sprache
 let h=`<tr><th>DIN EN 60617</th><th>ANSI/IEEE 91</th><th>${two("Bedeutung","Meaning")}</th></tr>`;
 rows.forEach(([k,a,b])=>h+=`<tr><td data-s="${k}" data-n="de"></td><td data-s="${k}" data-n="en"></td><td><b>${two(a[0],a[1])}</b><br><span class="small">${two(b[0],b[1])}</span></td></tr>`);
 $("legend").innerHTML=h;
 $("legend").querySelectorAll("td[data-s]").forEach(td=>{const k=td.dataset.s,nn=td.dataset.n;
  const s=el("svg",{viewBox:"0 0 64 34",class:"chipsvg"}),g=el("g",{},s);
  if(k==="ovl"){label(g,"~CLR",14,22,"start",11)}
  else if(k==="clk"){el("rect",{x:20,y:4,width:30,height:26,class:"gate"},g);el("path",{d:"M20,10 l6,4 l-6,4",class:"clk"},g);el("line",{x1:6,y1:14,x2:20,y2:14,class:"w"},g);
   el("circle",{cx:17.5,cy:25,r:2.5,class:"bub"},g);el("path",{d:"M20,21 l6,4 l-6,4",class:"clk"},g);el("line",{x1:6,y1:25,x2:15,y2:25,class:"w"},g)}
  else{const t=k==="o"?"nand":k==="st"?"buf":k==="oc"?"buf":k==="tri"?"tri":k==="1"?"buf":k==="&"?"and":k==="≥1"?"or":"xor";
   const o={st:k==="st",oc:k==="oc"};el("line",{x1:4,y1:12,x2:20,y2:12,class:"w"},g);if(!["1","st","oc","tri"].includes(k))el("line",{x1:4,y1:24,x2:20,y2:24,class:"w"},g);
   gateBox(g,t,20,4,30,26,o,true);
   // Tri-State: Freigabe EN – IEC als beschrifteter Eingang im Rechteck, ANSI von oben an die Schräge des Dreiecks
   if(k==="tri"){if(nn==="de"){el("line",{x1:4,y1:24,x2:20,y2:24,class:"w"},g);el("text",{x:22,y:26.5,class:"ep","font-size":6},g).textContent="EN"}
     else{const t2=Math.max(0,(26-30*1.1)/2),yy=4+t2+(17-4-t2)/2;el("line",{x1:35,y1:0,x2:35,y2:yy,class:"w"},g)}}
   if(k==="o")el("circle",{cx:52.5,cy:17,r:2.5,class:"bub"},g);el("line",{x1:k==="o"?55:50,y1:17,x2:62,y2:17,class:"w"},g)}
  s.querySelectorAll(`[data-l="${nn==="de"?"en":"de"}"]`).forEach(e=>e.remove());s.querySelectorAll("[data-l]").forEach(e=>e.removeAttribute("data-l"));
  td.append(s)})}

// Kennzahlen und Suchliste
// Bausteine = Kapitel 1–6 (ICs), Bauelemente = Kapitel 7 und 8 (Bauteile und Boards)
{const bauel=c=>c.s==="mod"||c.s==="brd",nb=CHIPS.filter(c=>!bauel(c)).length,ne=CHIPS.length-nb;
 $("stats").innerHTML=`<div><b>${nb}</b>${two("Bausteine (Kap. 1–6)","devices (ch. 1–6)")}</div><div><b>${ne}</b>${two("Bauelemente (Kap. 7–8)","components (ch. 7–8)")}</div><div><b>${CHIPS.filter(isLive).length}</b>${two("Simulationen","simulations")}</div>`}
$("chiplist").innerHTML=CHIPS.map(c=>`<option value="${esc(c.id)}" label="${esc(c.t[0])}">`).join("");

// Seitenmenü: auf dem Handy eine Schublade (.open), auf breiten Bildschirmen fest links –
// dort klappt ☰ es ein und aus (html.navoff, gemerkt in localStorage)
const wideNav=matchMedia('(min-width:1100px)');
function syncNav(){const w=wideNav.matches,on=w?!root.classList.contains('navoff'):$('nav').classList.contains('open');
 $('menuBtn').setAttribute('aria-expanded',on);$('nav').setAttribute('aria-hidden',!on);$('menuBtn').textContent=!w&&on?'✕':'☰'}
function menu(o){$('nav').classList.toggle('open',o);$('shade').classList.toggle('open',o);syncNav()}
wideNav.addEventListener('change',syncNav);syncNav();
$('menuBtn').onclick=()=>{if(wideNav.matches){const off=root.classList.toggle('navoff');try{localStorage.setItem(KEY+'navoff',off?'1':'0')}catch(x){}syncNav()}
 else menu(!$('nav').classList.contains('open'))};
$('shade').onclick=()=>menu(false);$('navClose').onclick=()=>{menu(false);$('menuBtn').focus()};
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});

// Abschnitte auf-/zuklappen (Überschrift antippen); Sprünge klappen das Ziel auf
const grps=()=>[...document.querySelectorAll('.grp')].filter(g=>g.firstElementChild.classList.contains('coll'));
function openSec(g,o){g.classList.toggle('closed',!o);g.firstElementChild.setAttribute('aria-expanded',String(o));allLabel()}
function allLabel(){const b=$('allBtn'),open=grps().every(g=>!g.classList.contains('closed'));b.dataset.open=open?'1':'';
 b.innerHTML=(open?'<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 12.5 8 8l4.5 4.5M3.5 7.5 8 3l4.5 4.5"/></svg><span class="tx"><span data-l="de">Alle einklappen</span><span data-l="en">Collapse all</span></span>'
  :'<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5 8 8l4.5-4.5M3.5 8.5 8 13l4.5-4.5"/></svg><span class="tx"><span data-l="de">Alle aufklappen</span><span data-l="en">Expand all</span></span>');
 b.title=root.lang==='en'?(open?'Collapse all':'Expand all'):(open?'Alle einklappen':'Alle aufklappen')}
$('allBtn').onclick=e=>{e.stopPropagation();const o=!$('allBtn').dataset.open;grps().forEach(g=>openSec(g,o));if(o)document.querySelectorAll('.sub.closed').forEach(u=>openSub(u,true));spy()};
document.querySelectorAll('h2.coll').forEach(h=>{h.onclick=()=>{openSec(h.parentNode,h.parentNode.classList.contains('closed'));spy()};
 h.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();h.onclick()}}});
// Unterabschnitte (Funktionsgruppen) ebenso, beide Sprachüberschriften schalten denselben Bereich
function openSub(u,o){u.classList.toggle('closed',!o);u.querySelectorAll(':scope>h3.coll').forEach(h=>h.setAttribute('aria-expanded',String(o)))}
document.querySelectorAll('.sub>h3.coll').forEach(h=>{h.onclick=()=>{openSub(h.parentNode,h.parentNode.classList.contains('closed'));spy()};
 h.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();h.onclick()}}});
const openFor=t=>{const g=t&&t.closest('.grp');if(g&&g.classList.contains('closed'))openSec(g,true);
 const u=t&&t.closest('.sub');if(u&&u.classList.contains('closed'))openSub(u,true)};
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>openFor(document.querySelector(a.getAttribute('href')))));
{const t=location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)));if(t){openFor(t);requestAnimationFrame(()=>t.scrollIntoView())}}
allLabel();

// Menü: aktuellen Abschnitt markieren, Fortschrittsbalken oben
const navA=[...document.querySelectorAll('#nav a[href^="#"]')],navT=navA.map(a=>document.querySelector(a.getAttribute('href')));
let jumped=-1,jumpAt=0;
navA.forEach((a,i)=>a.addEventListener('click',()=>{menu(false);jumped=i;jumpAt=Date.now();setTimeout(spy,50)}));
const scroller=()=>document.body.scrollHeight>document.body.clientHeight&&getComputedStyle(document.body).overflowY!=='visible'?document.body:document.scrollingElement;
// Menü-Gruppen: offen = von Hand geöffnet, sonst das Kapitel, in dem man gerade liest
const navMan={};let navCur=null;
function navFold(){document.querySelectorAll('#nav .navc').forEach(b=>{const g=b.dataset.g,o=g in navMan?navMan[g]:g===navCur;
  if(b.getAttribute('aria-expanded')!==String(o)){b.setAttribute('aria-expanded',o);document.querySelectorAll('#nav .subnav.g'+g).forEach(a=>a.classList.toggle('fold',!o))}})}
function spy(){const lim=document.querySelector('h1').getBoundingClientRect().bottom+100;let k=-1,last=-1,cg=null;
 navT.forEach((t,i)=>{if(!t||!t.offsetParent||t.getBoundingClientRect().top>lim)return;const a=navA[i],m=/(?:^| )g(\d+)/.exec(a.className)||/^#kap(\d+)$/.exec(a.getAttribute('href'));cg=m?m[1]:null});
 if(cg!==navCur){navCur=cg;navFold()}
 navT.forEach((t,i)=>{if(!t||!t.offsetParent||!navA[i].offsetParent)return;last=i;if(t.getBoundingClientRect().top<=lim)k=i});
 const se=scroller();if(se.scrollTop+se.clientHeight>=se.scrollHeight-2)k=last;
 if(k<0)k=0;if(jumped>=0&&Date.now()-jumpAt<800)k=jumped;
 navA.forEach((a,i)=>a.classList.toggle('cur',i===k));
 const max=se.scrollHeight-se.clientHeight;$('prog').style.transform='scaleX('+(max>0?Math.min(1,se.scrollTop/max):0)+')'}
addEventListener('scroll',e=>{if(e.target&&e.target.id==='nav')return;spy()},{capture:true,passive:true});
addEventListener('resize',spy);spy();
document.addEventListener('click',()=>setTimeout(spy,350));

// Sprache und Darstellung (im Browser gemerkt)
const THEME={de:['Automatisch','Hell','Dunkel'],en:['Automatic','Light','Dark']};
// Globaler Takt: schaltet alle Takteingänge der bedienbaren Schaltbilder im gewählten Rhythmus um
{let timer=null,lvl=0;const btn=$('clkBtn'),hz=$('clkHz'),led=$('clkLed');
 try{const v=localStorage.getItem(KEY+'clkHz');if(v&&[...hz.options].some(o=>o.value===v))hz.value=v}catch(x){}
 const tick=()=>{lvl^=1;led.classList.toggle('on',!!lvl);
   document.querySelectorAll('svg.live').forEach(s=>{if(s._clk)s._clk.forEach(p=>s._set(p,lvl))})};
 const start=()=>{clearInterval(timer);timer=setInterval(tick,500/+hz.value)};
 window.clkLabel=()=>{const on=!!timer,en=root.lang==='en';btn.textContent=on?(en?'■ Stop':'■ Stopp'):'▶ Start';btn.setAttribute('aria-pressed',String(on));
   btn.setAttribute('aria-label',en?(on?'Stop clock':'Start clock'):(on?'Takt anhalten':'Takt starten'));hz.setAttribute('aria-label',en?'Clock frequency':'Taktfrequenz');
   [...hz.options].forEach(o=>o.textContent=(en?o.value:o.value.replace('.',','))+' Hz')};
 btn.onclick=()=>{if(timer){clearInterval(timer);timer=null}else{start();tick()}clkLabel()};
 hz.onchange=()=>{try{localStorage.setItem(KEY+'clkHz',hz.value)}catch(x){}if(timer)start()};
 clkLabel()}
function langTexts(){const en=root.lang==='en';window.clkLabel&&clkLabel();[...$('sTheme').options].forEach((o,i)=>o.textContent=THEME[en?'en':'de'][i]);
 $('q').placeholder=en?'Number or function, e.g. 74595 or NAND':'Nummer oder Funktion, z. B. 74595 oder NAND';$('q').setAttribute('aria-label',en?'Find a chip':'Chip suchen');
 $('menuBtn').setAttribute('aria-label',en?'Menu':'Menü');$('navClose').setAttribute('aria-label',en?'Close menu':'Menü schließen');allLabel()}
$('sLang').value=root.lang;langTexts();
// Sprachwechsel ohne Springen: ein in beiden Sprachen sichtbares Element oben im Bild bleibt an seiner Stelle
function keepView(fn){const hb=$('h1')?.getBoundingClientRect().bottom||64,m=document.querySelector('main').getBoundingClientRect();
  let anc=null;for(const dy of [12,40,80,140,220])for(const dx of [.3,.5,.7]){
    for(const e of document.elementsFromPoint(m.left+m.width*dx,hb+dy)){if(e.closest('#nav,#shade,h1,#menuBtn'))continue;
      let a=e;while(a&&a.closest('[data-l]'))a=a.parentElement;if(a&&a!==document.body&&a.tagName!=='MAIN'&&a.tagName!=='HTML'){anc=a;break}}
    if(anc)break}
  const t0=anc?anc.getBoundingClientRect().top:0;fn();
  if(anc)window.scrollBy({top:anc.getBoundingClientRect().top-t0,behavior:'instant'})}
$('sLang').onchange=e=>{keepView(()=>{root.lang=e.target.value;langTexts()});spy();try{localStorage.setItem(KEY+'lang',root.lang)}catch(x){}};
$('sTheme').value=root.dataset.theme||'auto';
$('sTheme').onchange=e=>{const m=e.target.value;if(m==='auto'){delete root.dataset.theme;root.style.colorScheme=''}else{root.dataset.theme=m;root.style.colorScheme=m}
 try{localStorage.setItem(KEY+'theme',m)}catch(x){}};   // Schaltbilder nutzen CSS-Variablen und färben sich selbst um

// Suche: springt zum Chip und klappt seinen Abschnitt auf
// Suche: Nummer (auch mit Präfix 74HC…, SN…, CD…) oder Funktion („NAND“, „Zähler“, „shift register“)
const norm=x=>x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const GKEY={and:"and und",nand:"nand",or:"or oder",nor:"nor",xor:"xor exor exklusiv-oder exclusive-or",xnor:"xnor",inv:"inverter not nicht",buf:"buffer puffer treiber",
 tri:"tri-state 3-state treiber buffer",darl:"darlington treiber driver",opamp:"opamp op-amp operationsverstarker operational amplifier",cmp:"komparator comparator",bidir:"transceiver bidirektional bidirectional"};
const SIDX=CHIPS.map(c=>{const s=SERIES.find(x=>x.id===c.s);
 return {c,id:norm(c.id),t:norm(c.t.join(" ")),x:norm([...c.d,...c.u,...CATS[c.c],s.de,s.en,...(c.g||[]).map(g=>GKEY[g[0]]||g[0]),c.g&&c.g.some(g=>g[3]&&g[3].oc)?"open collector":"",c.g&&c.g.some(g=>g[3]&&g[3].st)?"schmitt-trigger":"",c.pk||"",pinNames(c).join(" "),c.sym||"",{npn:"npn bipolar",pnp:"pnp bipolar",nmos:"n-kanal n-channel mosfet",pmos:"p-kanal p-channel mosfet"}[c.sym]||"",isLL(c)?"logic-level logic level":"",(typeof PAIR!=="undefined"&&PAIR[c.id]?PAIR[c.id][0]:""),...((typeof SEE!=="undefined"&&SEE[c.id])||[])].join(" "))}});
function findChips(q){q=norm(q.trim());if(!q)return [];
 const n=q.replace(/^(sn|cd|hef|mc1)(?=\d)/,"").replace(/^74(ls|hct|hc|als|act|ac|lvc|f)/,"74").replace(/b$/,"");
 const ex=SIDX.find(e=>e.id===n||e.id.replace(/^(lm|ne|tl)/,"")===n);if(ex)return [ex.c];
 const words=q.split(/\s+/),score=e=>{let sc=0;for(const w of words){const wn=w.replace(/^74(ls|hct|hc|als|act|ac|lvc|f)/,"74");
   if(wn.length>1&&e.id.startsWith(wn))sc+=3;else if(e.t.includes(w))sc+=2;else if(e.x.includes(w))sc+=1;else return 0}return sc};
 return SIDX.map(e=>[e,score(e)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).map(x=>x[0].c)}
function goChip(c){const a=$('c-'+cid(c));openFor(a);$('q').blur();
 requestAnimationFrame(()=>{a.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
  a.classList.remove('flash');void a.offsetWidth;a.classList.add('flash');history.replaceState(null,'','#c-'+cid(c));setTimeout(spy,600)})}
$('find').onsubmit=e=>{e.preventDefault();const q=$('q').value,list=findChips(q),m=$('findmsg'),r=$('findres');r.innerHTML="";
 if(!list.length){m.textContent=root.lang==='en'?`No device found for “${q}”.`:`Kein Baustein zu „${q}“ gefunden.`;return}
 if(list.length===1){m.textContent="";goChip(list[0]);return}
 m.textContent=root.lang==='en'?`${list.length} devices found:`:`${list.length} Bausteine gefunden:`;
 r.innerHTML=list.map(c=>`<a href="#c-${esc(cid(c))}" data-id="${esc(c.id)}"><b>${esc(c.id)}</b>${two(c.t[0],c.t[1])}</a>`).join("")};
$('findres').onclick=e=>{const a=e.target.closest('a[data-id]');if(!a)return;e.preventDefault();goChip(CHIPS.find(c=>c.id===a.dataset.id))};
$('q').oninput=()=>{$('findmsg').textContent="";$('findres').innerHTML=""};

// Normreihen nach IEC 60063 (Mantissen); snap() liefert den nächstgelegenen Wert (logarithmisch), k Schritte weiter
const ES={E6:[10,15,22,33,47,68],E12:[10,12,15,18,22,27,33,39,47,56,68,82],E24:[10,11,12,13,15,16,18,20,22,24,27,30,33,36,39,43,47,51,56,62,68,75,82,91],
 E48:[100,105,110,115,121,127,133,140,147,154,162,169,178,187,196,205,215,226,237,249,261,274,287,301,316,332,348,365,383,402,422,442,464,487,511,536,562,590,619,649,681,715,750,787,825,866,909,953],
 E96:[100,102,105,107,110,113,115,118,121,124,127,130,133,137,140,143,147,150,154,158,162,165,169,174,178,182,187,191,196,200,205,210,215,221,226,232,237,243,249,255,261,267,274,280,287,294,301,309,316,324,332,340,348,357,365,374,383,392,402,412,422,432,442,453,464,475,487,499,511,523,536,549,562,576,590,604,619,634,649,665,681,698,715,732,750,768,787,806,825,845,866,887,909,931,953,976]};
// nächster Wert der Reihe (logarithmisch), k = Schritte vor/zurück
const snap=(v,list,k=0)=>{if(!(v>0))return v;const d=list[0]>=100?100:10;let e=Math.floor(Math.log10(v)+1e-9);const m=v/10**e*d;
  let i=0,b=1e9;[...list,list[0]*10].forEach((x,j)=>{const q=Math.abs(Math.log(x/m));if(q<b){b=q;i=j}});i+=k;
  while(i>=list.length){i-=list.length;e++}while(i<0){i+=list.length;e--}return list[i]*10**e/d};

// ───────────── Widerstandsrechner: Farbringe nach IEC 60062:2016 (3–6 Ringe). Ringe am Widerstand oder an ihrem Wertefeld wischen,
// in ein Wertefeld tippen und einen Wert eingeben, oder unten den Gesamtwert eingeben ─────────────
{const C=[["schwarz","black",0,1,null,250],["braun","brown",1,10,1,100],["rot","red",2,100,2,50],["orange","orange",3,1e3,0.05,15],
  ["gelb","yellow",4,1e4,0.02,25],["grün","green",5,1e5,0.5,20],["blau","blue",6,1e6,0.25,10],["violett","violet",7,1e7,0.1,5],
  ["grau","grey",8,1e8,0.01,1],["weiß","white",9,1e9,null,null],["gold","gold",null,0.1,5,null],["silber","silver",null,0.01,10,null]];
 const LIGHT=new Set([3,4,8,9,10,11]);   // helle Ringfarben: dunkle Schrift
 const OPT={dig:[0,1,2,3,4,5,6,7,8,9],dig1:[1,2,3,4,5,6,7,8,9],mul:[0,1,2,3,4,5,6,7,8,9,10,11],tol:[1,2,3,4,5,6,7,8,10,11],tcr:[0,1,2,3,4,5,6,7,8]};
 const NAME={dig1:["1. Ziffer","1st digit"],dig2:["2. Ziffer","2nd digit"],dig3:["3. Ziffer","3rd digit"],mul:["Multiplikator","Multiplier"],tol:["Toleranz","Tolerance"],tcr:["Temp.-Koeff.","Temp. coeff."]};
 const LAY={3:["dig1","dig2","mul"],4:["dig1","dig2","mul","tol"],5:["dig1","dig2","dig3","mul","tol"],6:["dig1","dig2","dig3","mul","tol","tcr"]};
 const POS=Object.fromEntries([3,4,5,6].map(n=>[n,ringF(n).map(f=>120+f*220)]));   // Ringmitten wie bei echten Widerständen: 1. Ring auf der linken Kappe, Wertringe dicht folgend; Toleranz (und TK) an der rechten Kappe
 const opts=k=>k==="dig1"?OPT.dig1:k.startsWith("dig")?OPT.dig:OPT[k];
 const fmtN=(v,l)=>(+v.toPrecision(4)).toString().replace(".",l==="de"?",":".");
 const UNITS=[[1e9,"GΩ"],[1e6,"MΩ"],[1e3,"kΩ"],[1,"Ω"]],unitOf=v=>UNITS.find(([d])=>v>=d)||UNITS[3];
 const fmtR=(v,l)=>{const [d,u]=unitOf(v);return fmtN(v/d,l)+" "+u};
 const chip=(k,c,l)=>{const e=C[c];if(k.startsWith("dig"))return String(e[2]);if(k==="mul")return "×"+fmtR(e[3],l).replace(" "," ");
   if(k==="tol")return "±"+fmtN(e[4],l)+" %";return e[5]+"\u202fppm"};
 let n=4,st={dig1:4,dig2:7,dig3:0,mul:2,tol:10,tcr:1},ser="";

 const R=$("rcalc");
 R.innerHTML=`<p data-l="de">Ringe am Widerstand oder an ihrem Wertefeld nach oben oder unten wischen (am Rechner: Mausrad oder Pfeiltasten), ins Wertefeld tippen und eine Zahl eingeben – oder unten den Gesamtwert. Farben, Ziffern, Multiplikatoren, Toleranzen und Temperaturkoeffizienten nach IEC 60062; bei drei Ringen gilt ±20 %.</p>
  <p data-l="en">Swipe a ring up or down on the resistor or on its value box (on a computer: mouse wheel or arrow keys), tap a value box and type a number – or enter the total value below. Colours, digits, multipliers, tolerances and temperature coefficients per IEC 60062; three rings mean ±20 %.</p>
  <div class="rc-tabs" role="tablist">${[3,4,5,6].map(k=>`<button type="button" role="tab" data-n="${k}">${k} ${two("Ringe","rings")}</button>`).join("")}</div>
  <div class="rc-ser"><label for="rcSer">${two("Normreihe","E series")}</label><select id="rcSer"><option value="" data-de="keine E-Reihe" data-en="no E series"></option>${Object.keys(ES).map(k=>`<option value="${k}" data-de="${k} (±${{E6:20,E12:10,E24:5,E48:2,E96:1}[k]} %)" data-en="${k} (±${{E6:20,E12:10,E24:5,E48:2,E96:1}[k]} %)"></option>`).join("")}</select></div>
  <div class="rc-wrap"><div class="pic-row"><svg class="rc-svg" viewBox="0 4 460 112" role="img" aria-label="Widerstand / resistor"></svg>${symSVG("res")}</div><div class="rc-chips"></div></div>
  <label class="rc-lab"><span data-l="de">Widerstandswert</span><span data-l="en">Resistance</span></label>
  <div class="rc-in"><input class="rc-val" type="text" inputmode="decimal" autocomplete="off" aria-label="Wert / value"><select class="rc-unit" aria-label="Einheit / unit">${UNITS.slice().reverse().map(([d,u])=>`<option value="${d}">${u}</option>`).join("")}</select></div>
  <div class="rc-res"></div>`;
 const sel=R.querySelector("#rcSer"),svg=R.querySelector("svg"),chips=R.querySelector(".rc-chips"),res=R.querySelector(".rc-res"),inp=R.querySelector(".rc-val"),uni=R.querySelector(".rc-unit");
 const value=()=>{const d=LAY[n].filter(k=>k.startsWith("dig")).map(k=>C[st[k]][2]).join("");return +d*C[st.mul][3]};
 const tol=()=>n===3?20:C[st.tol][4];
 const BODY=resBody(120,60,220);   // Körper in realen Proportionen (render.js), Ringe nach ringF
 function draw(){const L=LAY[n],xs=POS[n],cw=440/L.length,l=root.lang;
  // Widerstand mit Ringen; die Wertefelder darunter stehen in derselben Reihenfolge
  let h=`<defs><clipPath id="rcClip"><path d="${BODY}"/></clipPath><linearGradient id="rcShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--rc9);stop-opacity:.35"/><stop offset=".45" style="stop-color:var(--rc9);stop-opacity:0"/><stop offset="1" style="stop-color:var(--rc0);stop-opacity:.18"/></linearGradient></defs>
   <line class="rc-lead" x1="6" y1="60" x2="120" y2="60"/><line class="rc-lead" x1="340" y1="60" x2="454" y2="60"/><path class="rc-body" d="${BODY}"/><g clip-path="url(#rcClip)">`;
  L.forEach((k,i)=>h+=`<rect x="${xs[i]-RING_W*110}" y="18" width="${RING_W*220}" height="84" style="fill:var(--rc${st[k]})"/>`);
  h+=`<path d="${BODY}" fill="url(#rcShade)"/></g><path class="rc-edge" d="${BODY}"/>`;
  L.forEach((k,i)=>{const x=xs[i],cx=10+(i+.5)*cw;h+=`<rect class="rc-hit" data-k="${k}" x="${x-10}" y="10" width="20" height="96"/>`});
  svg.innerHTML=h;
  // Wertefelder: eingebbar, wischbar, Ringname und Farbe darunter
  chips.style.setProperty("--n",L.length);chips.dataset.n=L.length;
  chips.innerHTML=L.map(k=>{const c=st[k];return `<div class="rc-cell" data-k="${k}"><input class="rc-chip ${LIGHT.has(c)?"dk":"lt"}" style="background:var(--rc${c})" value="${chip(k,c,l)}" inputmode="${k.startsWith("dig")?"numeric":"text"}" autocomplete="off" aria-label="${NAME[k][l==="en"?1:0]}">
    <span class="rn">${n===6&&k==="mul"?two("Multipl.","Multipl."):two(NAME[k][0],NAME[k][1])}</span><span class="rn">${two(C[c][0],C[c][1])}</span></div>`}).join("");
  const v=value(),t=tol(),tc=n===6?` · ${C[st.tcr][5]} ppm/K`:"";
  sel.querySelectorAll("option").forEach(o=>{o.textContent=o.dataset[l==="en"?"en":"de"]});sel.value=ser;
  res.innerHTML=`<b>${two(fmtR(v,"de")+" ± "+fmtN(t,"de")+" %",fmtR(v,"en")+" ± "+fmtN(t,"en")+" %")}</b><span>${(()=>{const pr=Math.min(8,Math.max(4,Math.ceil(2-Math.log10(t/100)))),R=(x,l)=>{const [d,u]=unitOf(x);return (+(x/d).toPrecision(pr)).toString().replace(".",l==="de"?",":".")+" "+u};return two(R(v*(1-t/100),"de")+" bis "+R(v*(1+t/100),"de")+tc,R(v*(1-t/100),"en")+" to "+R(v*(1+t/100),"en")+tc)})()}</span>${ser?`<span class="rc-es">${(()=>{const e=snap(v,ES[ser]),d=(e/v-1)*100,ds=(l)=>(d>0?"+":"−")+fmtN(Math.round(Math.abs(d)*10)/10,l)+" %";return Math.abs(d)<1e-7?two(`ist ein ${ser}-Wert`,`is an ${ser} value`):two(`nächster ${ser}-Wert: `,`nearest ${ser} value: `)+`<b class="rc-e">${two(fmtR(e,"de"),fmtR(e,"en"))}</b>`+two(` (${ds("de")})`,` (${ds("en")})`)})()}</span>`:""}`;
  R.querySelectorAll(".rc-tabs button").forEach(b=>b.setAttribute("aria-selected",String(+b.dataset.n===n)));
  if(document.activeElement!==inp&&document.activeElement!==uni){const [d]=unitOf(v);uni.value=d;inp.value=fmtN(v/d,l)}}
 const step=(k,d)=>{const o=opts(k),i=o.indexOf(st[k]);st[k]=o[(i+d+o.length)%o.length];draw()};
 R.querySelector(".rc-tabs").onclick=e=>{const b=e.target.closest("button");if(!b)return;const v=value();n=+b.dataset.n;setVal(v);draw()};
 sel.onchange=()=>{ser=sel.value;draw()};
 // Wischen: senkrecht ziehen, je 18 px ein Schritt (nach oben = nächste Farbe); ein Tippen ohne Wischen auf ein Wertefeld öffnet die Eingabe
 let drag=null;
 R.addEventListener("pointerdown",e=>{const t=e.target.closest(".rc-hit,.rc-cell");if(!t||document.activeElement===e.target)return;
   drag={k:t.dataset.k,y:e.clientY,moved:false,cell:t.classList.contains("rc-cell")};e.preventDefault();try{t.setPointerCapture(e.pointerId)}catch(x){}});
 R.addEventListener("pointermove",e=>{if(!drag)return;const d=e.clientY-drag.y;if(Math.abs(d)>=18){step(drag.k,d<0?1:-1);drag.y=e.clientY;drag.moved=true}});
 R.addEventListener("pointerup",e=>{if(drag&&drag.cell&&!drag.moved){const c=chips.querySelector(`.rc-cell[data-k="${drag.k}"] input`);if(c){c.focus();c.select()}}drag=null});
 R.addEventListener("pointercancel",()=>drag=null);
 R.addEventListener("wheel",e=>{const t=e.target.closest(".rc-hit,.rc-cell");if(!t)return;e.preventDefault();step(t.dataset.k,e.deltaY<0?1:-1)},{passive:false});
 chips.addEventListener("keydown",e=>{const c=e.target.closest(".rc-cell");if(!c)return;
   if(/^Arrow(Up|Down)$/.test(e.key)){e.preventDefault();const k=c.dataset.k;step(k,e.key==="ArrowUp"?1:-1);chips.querySelector(`.rc-cell[data-k="${k}"] input`).focus()}
   else if(e.key==="Enter")e.target.blur()});
 // Eingabe in ein Wertefeld: Ziffer, Multiplikator (z. B. 1k, 100, 0,1), Toleranz in % oder Temperaturkoeffizient in ppm/K
 const num=t=>{t=t.replace(/[×x±%Ω\s]|ppm.*$/gi,"").replace(",",".");const m=/^(\d*\.?\d*)([kKmMgG]?)$/.exec(t);if(!m||!m[1])return NaN;return parseFloat(m[1])*({"":1,k:1e3,K:1e3,m:1e6,M:1e6,g:1e9,G:1e9}[m[2]])};
 chips.addEventListener("change",e=>{const c=e.target.closest(".rc-cell");if(!c)return;const k=c.dataset.k,v=num(e.target.value),near=(a,b)=>a!=null&&Math.abs(a-b)<=1e-9*Math.max(1,b);
   const hit=opts(k).find(i=>k.startsWith("dig")?C[i][2]===v:k==="mul"?near(C[i][3],v):k==="tol"?near(C[i][4],v):C[i][5]===v);
   if(hit!=null)st[k]=hit;draw()});
 // Gesamtwert mit Einheit; Kurzformen wie 4k7, 1M5, 470R
 function parse(t){t=t.trim().replace(/Ω|ohm/gi,"").replace(/\s/g,"").replace(",",".");const m=/^(\d*\.?\d*)([RrkKmMgG]?)(\d*)$/.exec(t);if(!m||!(m[1]||m[3]))return null;
  const mul={"":+uni.value,r:1,R:1,k:1e3,K:1e3,m:1e6,M:1e6,g:1e9,G:1e9}[m[2]];const nn=m[3]?parseFloat((m[1]||"0")+"."+m[3]):parseFloat(m[1]);return nn*mul}
 function setVal(v){if(!(v>0))return;const nd=n>=5?3:2;let e=Math.floor(Math.log10(v))-(nd-1);if(Math.round(v/10**e)>=10**nd)e++;
  e=Math.max(-2,Math.min(9,e));const mant=Math.max(10**(nd-1),Math.min(10**nd-1,Math.round(v/10**e)));
  const ds=String(mant).split("").map(Number);st.dig1=ds[0];st.dig2=ds[1];if(nd===3)st.dig3=ds[2];st.mul=e>=0?e:e===-1?10:11}
 const fromInput=()=>{const v=parse(inp.value);if(v){setVal(v);draw()}};
 inp.addEventListener("input",fromInput);uni.addEventListener("change",fromInput);
 inp.addEventListener("change",()=>{const v=value(),[d]=unitOf(v);uni.value=d;inp.value=fmtN(v/d,root.lang)});
 new MutationObserver(draw).observe(root,{attributes:true,attributeFilter:["lang"]});   // Komma/Punkt in den Feldern nach Sprache
 draw()}

// ───────────── LEDs: Farben mit typischen Kennwerten, Anschlussbild und Simulation „Spannungsquelle – Vorwiderstand – LED“.
// Vereinfachtes Diodenmodell: U_F(I) = n·U_T·ln(I/I_S + 1) + I·R_B, I_S so gewählt, dass U_F(20 mA) dem typischen Wert entspricht ─────────────
{const LED=[// [de, en, Wellenlänge de, en, U_F typ. bei 20 mA, Bereich de, Material de, en, n·U_T, Bahnwiderstand]
  ["Infrarot","Infrared","850–940 nm","850–940 nm",1.3,"1,2–1,5","GaAs, AlGaAs","GaAs, AlGaAs",.045,4],
  ["Rot","Red","620–630 nm","620–630 nm",2.0,"1,8–2,2","AlGaInP, GaAsP","AlGaInP, GaAsP",.05,8],
  ["Orange","Orange","600–610 nm","600–610 nm",2.0,"1,9–2,2","AlGaInP","AlGaInP",.05,8],
  ["Gelb","Yellow","585–595 nm","585–595 nm",2.1,"1,9–2,2","AlGaInP, GaAsP","AlGaInP, GaAsP",.05,8],
  ["Gelbgrün","Yellow-green","565–570 nm","565–570 nm",2.2,"2,0–2,5","GaP","GaP",.055,10],
  ["Grün","Green","520–530 nm","520–530 nm",3.2,"2,8–3,6","InGaN","InGaN",.09,12],
  ["Blau","Blue","465–475 nm","465–475 nm",3.2,"2,8–3,6","InGaN","InGaN",.09,12],
  ["Weiß","White","≈ 430–700 nm","≈ 430–700 nm",3.2,"2,8–3,6","InGaN + Leuchtstoff","InGaN + phosphor",.09,12],
  ["UV","UV","395–405 nm","395–405 nm",3.4,"3,0–3,8","InGaN","InGaN",.1,14]];
 let ser="E12";const list=()=>{const L=ES[ser||"E96"],d=L[0]>=100?100:10;return [...[1,10,100,1000].flatMap(m=>L.map(v=>Math.round(v*m*10/d*100)/100)),10000]};let RS=list();
 const IS=c=>.02/(Math.exp((c[4]-.02*c[9])/c[8])-1),vd=(c,i)=>c[8]*Math.log(i/IS(c)+1)+i*c[9];
 const solve=(c,u,r)=>{if(u<=0)return 0;let a=0,b=u/r;for(let k=0;k<60;k++){const m=(a+b)/2;(u-m*r-vd(c,m)>0)?a=m:b=m}return (a+b)/2};
 const f=(v,d,l)=>v.toFixed(d).replace(".",l==="de"?",":".");
 const fr=(v,l)=>v>=1000?(+(v/1000).toPrecision(3)).toString().replace(".",l==="de"?",":".")+" kΩ":(+v.toPrecision(3)).toString().replace(".",l==="de"?",":".")+" Ω";
 let col=1,U=5,ri=RS.indexOf(150),It=10;
 const B=$("ledcalc");
 B.innerHTML=`<p data-l="de">Eine Leuchtdiode leitet nur in Durchlassrichtung (Anode an +) und braucht immer eine Strombegrenzung, meist einen Vorwiderstand: Oberhalb der Durchlassspannung U<sub>F</sub> steigt der Strom sehr steil an. U<sub>F</sub> hängt vom Halbleitermaterial und damit von der Farbe ab. Die Sperrspannung ist klein (typisch 5 V). Übliche 3- und 5-mm-LEDs sind für 20 mA Dauerstrom ausgelegt, für Anzeigen reichen oft 2–10 mA.</p>
  <p data-l="en">A light-emitting diode conducts only in the forward direction (anode to +) and always needs current limiting, usually a series resistor: above the forward voltage V<sub>F</sub> the current rises very steeply. V<sub>F</sub> depends on the semiconductor material and therefore on the colour. The reverse voltage rating is low (typically 5 V). Common 3 and 5 mm LEDs are rated for 20 mA continuous; 2–10 mA is often enough for indicators.</p>
  <div class="ldd ldsim">
  <div class="ld-grid"><div class="ld-pane"><div class="pic-row"><svg class="ld-svg ld-pic" viewBox="0 -30 240 230" role="img" aria-label="LED" tabindex="0"></svg>${symSVG("led","A (+)","K (−)")}</div>
   <div class="ld-sw"><button type="button" class="ld-prev" aria-label="Vorige Farbe / previous colour">‹</button><span class="ld-cn"></span><button type="button" class="ld-next" aria-label="Nächste Farbe / next colour">›</button></div>
   <p class="ld-hint">${two("Über die LED wischen oder die Pfeile antippen, um die Farbe zu wechseln.","Swipe across the LED or tap the arrows to change the colour.")}</p><svg class="ld-svg ld-sch" viewBox="0 0 300 92" role="img" aria-label="Schaltung / circuit"></svg></div>
</div>
  <div class="ld-ctl"><label><span>${two("Versorgungsspannung","Supply voltage")}</span><b class="ld-uv"></b><input type="range" class="ld-u" min="0" max="12" step="0.1"></label>
   <label><span>${two("Vorwiderstand","Series resistor")}</span><b class="ld-rv"></b><input type="range" class="ld-r" min="0" max="${RS.length-1}" step="1"></label></div>
  <div class="ld-msg"></div>
  <details class="ldd ldk" open><summary>${two("Kennlinienfeld","Characteristic curves")}</summary><div class="ld-pane"><svg class="ld-svg ld-iv" viewBox="0 0 300 230" role="img" aria-label="Kennlinie / I-V curve"></svg></div></details>
  </div>
  <details class="ldd"><summary>${two("Vorwiderstand berechnen","Calculate the series resistor")}</summary>
  <div class="ld-rec"><label class="ld-sl"><span>${two("Normreihe","E series")}</span><select class="ld-ser"><option value="" data-de="keine E-Reihe" data-en="no E series"></option>${Object.keys(ES).map(k=>`<option value="${k}"${k==="E12"?" selected":""}>${k}</option>`).join("")}</select></label><label><span>${two("Gewünschter Strom","Desired current")}</span><b class="ld-iv2"></b><input type="range" class="ld-i" min="1" max="30" step="1"></label><div class="ld-rr"></div></div></details>
  <details class="ldd"><summary>${two("Farben und Kennwerte","Colours and characteristics")}</summary>
  <table class="ld-tab"><thead><tr><th>${two("Farbe","Colour")}</th><th>${two("Wellenlänge","Wavelength")}</th><th>${two("U<sub>F</sub> typ.","V<sub>F</sub> typ.").replace(/&lt;(\/?)sub&gt;/g,"<$1sub>")}</th><th>${two("Material","Material")}</th></tr></thead>
   <tbody>${LED.map((c,i)=>`<tr data-i="${i}"><td><i style="background:var(--ld${i})"></i>${two(c[0],c[1])}</td><td>${two(c[2],c[3])}</td><td>${two(c[5]+" V",c[5].replace(/,/g,".")+" V")}</td><td>${two(c[6],c[7])}</td></tr>`).join("")}</tbody></table>
  <p class="small" data-l="de">U<sub>F</sub> bei 20 mA, typische Werte aus Datenblättern üblicher 5-mm-LEDs; das genaue Datenblatt hat Vorrang. Die Simulation nutzt ein vereinfachtes Diodenmodell (Exponentialkennlinie mit Bahnwiderstand) und rechnet ohne Erwärmung.</p>
  <p class="small" data-l="en">V<sub>F</sub> at 20 mA, typical values from datasheets of common 5 mm LEDs; the actual datasheet takes precedence. The simulation uses a simplified diode model (exponential curve with series resistance) and ignores heating.</p></details>`;
 const pic=B.querySelector(".ld-pic"),sch=B.querySelector(".ld-sch"),iv=B.querySelector(".ld-iv"),msg=B.querySelector(".ld-msg"),rr=B.querySelector(".ld-rr");
 const uI=B.querySelector(".ld-u"),rI=B.querySelector(".ld-r"),iI=B.querySelector(".ld-i");uI.value=U;rI.value=ri;iI.value=It;
 const T=(de,en)=>`<tspan data-l="de">${de}</tspan><tspan data-l="en">${en}</tspan>`;
 function draw(){const c=LED[col],l=root.lang,R=RS[ri],I=solve(c,U,R),Uf=I>0?vd(c,I):U,mA=I*1000,br=Math.min(1,Math.sqrt(mA/20)),lit=mA>=.05;
  B.querySelectorAll(".ld-ser option[data-de]").forEach(o=>o.textContent=o.dataset[l==="en"?"en":"de"]);
  B.querySelector(".ld-cn").innerHTML=`<i style="background:var(--ld${col})"></i><b>${two(c[0],c[1])}</b><span>${two(c[2],c[3])} · U<sub>F</sub> ${two(c[5],c[5].replace(/,/g,"."))} V</span>`;
  B.querySelectorAll(".ld-tab tr[data-i]").forEach(t=>t.classList.toggle("on",+t.dataset.i===col));
  // LED in Seitenansicht: Linse, Kragen mit Abflachung auf der Kathodenseite, langes Anodenbein, Amboss (Kathode) und Pfosten (Anode)
  pic.innerHTML=`<defs><radialGradient id="ldGlow"><stop offset="0" style="stop-color:var(--ld${col});stop-opacity:${(.9*br).toFixed(2)}"/><stop offset=".5" style="stop-color:var(--ld${col});stop-opacity:${(.35*br).toFixed(2)}"/><stop offset="1" style="stop-color:var(--ld${col});stop-opacity:0"/></radialGradient></defs>
   ${lit&&col/* Infrarot (col 0) leuchtet unsichtbar: Farbe im Gehäuse und Schaltzeichen, aber kein Leuchtschein */?`<circle cx="120" cy="62" r="${(34+56*br).toFixed(0)}" fill="url(#ldGlow)"/>`:""}
   <line class="ld-leg" x1="106" y1="128" x2="106" y2="196"/><line class="ld-leg" x1="134" y1="128" x2="134" y2="176"/>
   <path class="ld-lens" d="M96,128 V62 A24,24 0 0 1 144,62 V128 Z" style="fill:var(--ld${col});fill-opacity:${(lit?.22+.7*br:.2).toFixed(2)}"/>
   <path class="ld-in" d="M106,128 V92 h6 v-6 M134,128 V100 h-10 l-4,-10 h14 z"/>
   <path class="ld-rim" d="M91,122 h55 v6 h-55 z"/><line class="ld-flat" x1="146" y1="120" x2="146" y2="130"/>
   ${lit?`<path class="ld-shine" d="M103,58 a18,18 0 0 1 12,-16"/>`:""}
   <text class="ld-t" x="98" y="160" text-anchor="end">${T("Anode (+)","Anode (+)")}</text><text class="ld-ts" x="98" y="172" text-anchor="end">${T("langes Bein","long leg")}</text>
   <text class="ld-t" x="142" y="150">${T("Kathode (−)","Cathode (−)")}</text><text class="ld-ts" x="142" y="162">${T("kurzes Bein,","short leg,")}</text><text class="ld-ts" x="142" y="174">${T("abgeflachter Rand","flat on the rim")}</text>`;
  // Schaltung: +U – Vorwiderstand – LED – Masse; der Vorwiderstand mit seinen Farbringen (4 Ringe ±5 %, bei drei Ziffern 5 Ringe ±1 %)
  const bands=v=>{const e=Math.floor(Math.log10(v)+1e-9),m3=Math.round(v/10**(e-2)),five=m3%10!==0,ds=five?String(m3).split("").map(Number):String(Math.round(m3/10)).split("").map(Number),
    mul=e-(five?2:1),mc=mul>=0?mul:mul===-1?10:11,cs=[...ds,mc,five?1:10],xs=ringF(five?5:4).map(f=>70+(f-RING_W/2)*60);return cs.map((c,i)=>[xs[i],c])};
  sch.innerHTML=tightU(`<line class="ld-w" x1="22" y1="40" x2="70" y2="40"/><line class="ld-w" x1="130" y1="40" x2="170" y2="40"/><line class="ld-w" x1="196" y1="40" x2="270" y2="40"/>
   <circle class="ld-term" cx="18" cy="40" r="4"/><text class="ld-t" x="18" y="24" text-anchor="middle">+${f(U,1,l)} V</text>
   <defs><clipPath id="ldRc"><path d="${resBody(70,40,60)}"/></clipPath></defs><path class="ld-rb" d="${resBody(70,40,60)}"/><g clip-path="url(#ldRc)">${bands(R).map(([x,c])=>`<rect x="${x.toFixed(1)}" y="28" width="${RING_W*60}" height="24" style="fill:var(--rc${c})"/>`).join("")}</g><path class="ld-re" d="${resBody(70,40,60)}"/>
   <text class="ld-t" x="100" y="22" text-anchor="middle">${fr(R,l)}</text><text class="ld-ts" x="100" y="64" text-anchor="middle">${T("U<tspan baseline-shift='sub' font-size='7'>R</tspan>","V<tspan baseline-shift='sub' font-size='7'>R</tspan>")} = ${f(U-Uf>0?U-Uf:0,2,l)} V</text>
   <text class="ld-ts" x="100" y="77" text-anchor="middle">P = ${f(I*I*R*1000,I*I*R*1000<10?1:0,l)} mW</text>
   <path class="ld-sym" d="M170,28 L194,40 L170,52 Z" style="${lit?`fill:var(--ld${col})`:""}"/><line class="ld-w" x1="195" y1="27" x2="195" y2="53"/>
   <path class="ld-w" d="M180,22 l8,-10 M187,24 l8,-10"/><path class="ld-ah" d="M188,12 l-4,1 l2,3 z M195,14 l-4,1 l2,3 z"/>
   <text class="ld-ts" x="183" y="70" text-anchor="middle">${T("U<tspan baseline-shift='sub' font-size='7'>F</tspan>","V<tspan baseline-shift='sub' font-size='7'>F</tspan>")} = ${f(Uf,2,l)} V</text>
   <line class="ld-w" x1="270" y1="40" x2="270" y2="70"/><path class="ld-w" d="M258,70 h24 M262,75 h16 M266,80 h8"/>
   <path class="ld-cur" d="M28,48 h20"/><path class="ld-ah2" d="M48,44 l7,4 l-7,4 z"/><text class="ld-ts" x="36" y="64" text-anchor="middle">${f(mA,1,l)} mA</text>`);
  // Kennlinie I(U) aller Farben (blass), gewählte Farbe kräftig, Arbeitsgerade des Vorwiderstands und Arbeitspunkt
  const X=u=>40+u/4.2*250,Y=i=>200-i/40*180;let h=`<defs><clipPath id="ldClip"><rect x="40" y="20" width="250" height="180"/></clipPath></defs>`;
  for(let u=0;u<=4;u++)h+=`<line class="ld-grid" x1="${X(u)}" y1="20" x2="${X(u)}" y2="200"/><text class="ld-ax" x="${X(u)}" y="214" text-anchor="middle">${u}</text>`;
  for(let i=0;i<=40;i+=10)h+=`<line class="ld-grid" x1="40" y1="${Y(i)}" x2="290" y2="${Y(i)}"/><text class="ld-ax" x="34" y="${Y(i)+3}" text-anchor="end">${i}</text>`;
  h+=`<text class="ld-ax" x="290" y="227" text-anchor="end">${T("U<tspan baseline-shift='sub' font-size='6'>F</tspan> in V","V<tspan baseline-shift='sub' font-size='6'>F</tspan> in V")}</text><text class="ld-ax" x="40" y="12" text-anchor="middle">I in mA</text><g clip-path="url(#ldClip)">`;
  LED.forEach((cc,k)=>{let d="";for(let j=0;j<=60;j++){const i=j/60*.04;d+=(j?"L":"M")+X(vd(cc,i+1e-7)).toFixed(1)+","+Y(i*1000).toFixed(1)}
   h+=`<path class="ld-crv${k===col?" on":""}" d="${d}" style="stroke:var(--ld${k})"/>`});
  h+=`<path class="ld-load" d="M${X(U)},${Y(0)} L${X(0)},${Y(U/R*1000)}"/></g>`;
  if(lit)h+=`<line class="ld-op" x1="${X(Uf)}" y1="${Y(mA)}" x2="${X(Uf)}" y2="200"/><line class="ld-op" x1="40" y1="${Y(mA)}" x2="${X(Uf)}" y2="${Y(mA)}"/><circle class="ld-pt" cx="${X(Uf)}" cy="${Math.max(20,Y(mA))}" r="4.5"/>`;
  iv.innerHTML=tightU(h);
  B.querySelector(".ld-uv").textContent=f(U,1,l)+" V";B.querySelector(".ld-rv").textContent=fr(R,l);
  // Hinweis immer im Kasten: grün = passt, gelb = wenig Strom oder knapp über 20 mA, rot = LED dunkel oder überlastet
  const wbox=(cls,de0,en0,de,en)=>`<div class="nosim ${cls}" role="note"><span class="ico" aria-hidden="true">${cls==="ok"?"✓":"!"}</span><div><b>${two(de0,en0)}</b> ${two(de,en)}</div></div>`;
  msg.innerHTML=mA<.05?wbox("err","LED bleibt dunkel","LED stays dark","Die Spannung reicht nicht über die Durchlassspannung.","The voltage does not exceed the forward voltage."):
   mA>30?wbox("err","Zu viel Strom","Too much current","Die LED wird überlastet und altert schnell oder fällt aus. Größeren Widerstand wählen.","The LED is overloaded and will age quickly or fail. Choose a larger resistor."):
   mA>20?wbox("cau","Etwas zu viel Strom","Slightly too much current","Mehr als der übliche Dauerstrom von 20 mA – Datenblatt prüfen oder größeren Widerstand wählen.","More than the usual 20 mA continuous current – check the datasheet or choose a larger resistor."):
   mA<1?wbox("cau","Wenig Strom","Low current","Die LED glimmt nur schwach. Kleineren Widerstand wählen, wenn sie heller sein soll.","The LED only glows faintly. Choose a smaller resistor for more brightness."):
   wbox("ok","Passt","Fine","Strom im üblichen Bereich bis 20 mA.","Current within the usual range up to 20 mA.");
  // Empfehlung: Widerstand für den Wunschstrom, nächster größerer E12-Wert
  const it=It/1000,uf=vd(c,it),rq=(U-uf)/it;B.querySelector(".ld-iv2").textContent=It+" mA";
  if(rq<=0){rr.innerHTML=two(`Bei ${f(U,1,"de")} V lassen sich ${It} mA nicht erreichen (U<sub>F</sub> ≈ ${f(uf,2,"de")} V).`,`${It} mA cannot be reached at ${f(U,1,"en")} V (V<sub>F</sub> ≈ ${f(uf,2,"en")} V).`).replace(/&lt;(\/?)sub&gt;/g,"<$1sub>");return}
  // errechneter Wert, darunter der nächstgelegene Wert der gewählten Normreihe mit dem Strom, der sich damit einstellt
  const re=ser?snap(rq,ES[ser]):null,ie=re?solve(c,U,re)*1000:0,take=v=>{const j=RS.findIndex(x=>Math.abs(x-v)<=1e-6*v);return j<0?"":`<button type="button" class="ld-take" data-r="${j}">${two("Übernehmen","Apply")}</button>`};
  rr.innerHTML=`<div>${two(`errechnet: R = (${f(U,1,"de")} V − ${f(uf,2,"de")} V) / ${It} mA = `,`calculated: R = (${f(U,1,"en")} V − ${f(uf,2,"en")} V) / ${It} mA = `)}<b>${two(f(rq,0,"de")+" Ω",f(rq,0,"en")+" Ω")}</b></div>`+
   (re?`<div>${two(`nächster ${ser}-Wert: `,`nearest ${ser} value: `)}<b>${fr(re,l)}</b>${two(` → ${f(ie,1,"de")} mA`,` → ${f(ie,1,"en")} mA`)}</div>${take(re)}`:"")}
 // Farbe wechseln: waagrecht über die LED wischen (je 30 px eine Farbe), Pfeile antippen oder Pfeiltasten
 // beim Farbwechsel den Vorwiderstand für den Wunschstrom übernehmen (nächster Wert der Reglerskala bzw. Normreihe)
 const autoR=()=>{const c=LED[col],it=It/1000,rq=(U-vd(c,it))/it;if(!(rq>0))return;
   ri=RS.reduce((b,v,j)=>Math.abs(Math.log(v/rq))<Math.abs(Math.log(RS[b]/rq))?j:b,0);rI.value=ri};
 const stepCol=d=>{col=(col+d+LED.length)%LED.length;autoR();draw()};
 B.querySelector(".ld-prev").onclick=()=>stepCol(-1);B.querySelector(".ld-next").onclick=()=>stepCol(1);
 let sw=null;pic.addEventListener("pointerdown",e=>{sw={x:e.clientX,id:e.pointerId}});
 pic.addEventListener("pointermove",e=>{if(!sw)return;const d=e.clientX-sw.x;if(Math.abs(d)>=30){stepCol(d<0?1:-1);sw.x=e.clientX}});
 ["pointerup","pointercancel","pointerleave"].forEach(t=>pic.addEventListener(t,()=>sw=null));
 pic.addEventListener("keydown",e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();stepCol(e.key==="ArrowRight"?1:-1)}});
 B.querySelector(".ld-tab").onclick=e=>{const t=e.target.closest("tr[data-i]");if(t){col=+t.dataset.i;autoR();draw()}};
 uI.oninput=()=>{U=+uI.value;draw()};rI.oninput=()=>{ri=+rI.value;draw()};iI.oninput=()=>{It=+iI.value;draw()};
 rr.onclick=e=>{const b=e.target.closest(".ld-take");if(b){ri=+b.dataset.r;rI.value=ri;draw()}};
 B.querySelector(".ld-ser").onchange=e=>{const R0=RS[ri];ser=e.target.value;RS=list();rI.max=RS.length-1;ri=RS.reduce((b,v,j)=>Math.abs(Math.log(v/R0))<Math.abs(Math.log(RS[b]/R0))?j:b,0);rI.value=ri;draw()};
 new MutationObserver(draw).observe(root,{attributes:true,attributeFilter:["lang"]});
 draw()}

// ───────────── Kondensatoren: Aufdruck (EIA-Zahlencode, z. B. 104 = 10·10⁴ pF = 100 nF, oder Kurzform 4n7) ↔ Wert, Toleranzbuchstabe nach IEC 60062 ─────────────
{const B=$("ccalc");if(B){
 const TOL={B:["±0,1 pF","±0.1 pF"],C:["±0,25 pF","±0.25 pF"],D:["±0,5 pF","±0.5 pF"],F:["±1 %","±1 %"],G:["±2 %","±2 %"],J:["±5 %","±5 %"],K:["±10 %","±10 %"],M:["±20 %","±20 %"],Z:["−20 … +80 %","−20 … +80 %"]};
 const f=(v,l)=>(+v.toPrecision(3)).toString().replace(".",l==="de"?",":".");
 const show=(pf,l)=>pf>=1e6?f(pf/1e6,l)+" µF":pf>=1e3?f(pf/1e3,l)+" nF":f(pf,l)+" pF";
 // Aufdruck lesen: drei Ziffern (dritte = Zehnerpotenz, 8 = ×0,01, 9 = ×0,1), zwei Ziffern = pF, Kurzform 4p7/4n7/4u7/R47, dahinter Toleranzbuchstabe
 const parse=t=>{t=t.trim().replace(/µ/g,"u").toUpperCase().replace(/\s/g,"").replace(",",".").replace(/([PNU])F/,"$1");let tol=null,m=/^(.*?)([BCDFGJKMZ])$/.exec(t);if(m&&!/[PNU]$/.test(m[1]+"")){t=m[1];tol=m[2]}
   if((m=/^(\d)(\d)(\d)$/.exec(t))){const e=+m[3];return {pf:(+m[1]*10+ +m[2])*(e===8?0.01:e===9?0.1:10**e),tol}}
   if((m=/^(\d{1,2})$/.exec(t)))return {pf:+m[1],tol};
   if((m=/^(\d*)([PNUR])(\d*)$/.exec(t))&&(m[1]||m[3])){const v=parseFloat((m[1]||"0")+"."+(m[3]||"0"));return {pf:v*({P:1,R:1,N:1e3,U:1e6})[m[2]],tol}}
   if((m=/^(\d+\.\d+)$/.exec(t)))return {pf:+m[1],tol};return null};
 // Wert → Aufdruck: unter 10 pF als Kurzform (4R7), sonst zwei Ziffern und Zehnerpotenz
 const code=pf=>{if(!(pf>0))return "";if(pf<10)return (+pf.toPrecision(2)).toString().replace(".","R")+(Number.isInteger(+pf.toPrecision(2))?"R":"").replace(/R(?=R)/,"");
   let e=Math.floor(Math.log10(pf))-1,m=Math.round(pf/10**e);if(m>=100){m=Math.round(m/10);e++}return e>6?"":String(m)+e};
 B.innerHTML=`<p data-l="de">Keramik- und Folienkondensatoren tragen meist einen dreistelligen Zahlencode: zwei Ziffern und die Anzahl der Nullen, Ergebnis in Pikofarad (104 = 10 · 10⁴ pF = 100 nF). Kleine Werte stehen als Kurzform mit dem Einheitenbuchstaben an der Kommastelle (4p7 = 4,7 pF, 4n7 = 4,7 nF); ein Buchstabe dahinter gibt die Toleranz an. Elektrolytkondensatoren (Elkos) tragen Wert und Spannung im Klartext (100 µF 25 V); der helle Streifen mit „−“ markiert den Minuspol, das längere Bein ist Plus. Tantalkondensatoren nutzen wieder den Zahlencode in pF (106 = 10 µF), hier markiert der Streifen bzw. „+“ den Pluspol.</p>
  <p data-l="en">Ceramic and film capacitors usually carry a three-digit code: two digits and the number of zeros, result in picofarads (104 = 10 · 10⁴ pF = 100 nF). Small values use the short form with the unit letter at the decimal point (4p7 = 4.7 pF, 4n7 = 4.7 nF); a trailing letter gives the tolerance. Electrolytic capacitors carry value and voltage in plain text (100 µF 25 V); the light stripe with “−” marks the negative terminal, the longer leg is positive. Tantalum capacitors use the pF code again (106 = 10 µF), but here the stripe or “+” marks the positive terminal.</p>
  <div class="cc-wrap"><div class="cc-pic pic-row"><svg class="cc-svg" viewBox="0 0 200 150" role="img" aria-label="Kondensator / capacitor"></svg><div class="cc-sym"></div></div>
   <div class="cc-f"><label><span>${two("Bauform","Type")}</span><select class="cc-type rc-unit"><option value="ker" data-de="Keramik" data-en="Ceramic"></option><option value="fol" data-de="Folie" data-en="Film"></option><option value="elko" data-de="Elko (Aluminium)" data-en="Electrolytic (aluminium)"></option><option value="tan" data-de="Tantal" data-en="Tantalum"></option></select></label>
    <label><span>${two("Aufdruck","Marking")}</span><input class="cc-code rc-val" type="text" autocomplete="off" value="104J" aria-label="Aufdruck / marking"></label>
    <label><span>${two("Kapazität","Capacitance")}</span><div class="rc-in"><input class="cc-val rc-val" type="text" inputmode="decimal" autocomplete="off" aria-label="Wert / value"><select class="cc-unit rc-unit" aria-label="Einheit / unit"><option value="1">pF</option><option value="1000" selected>nF</option><option value="1000000">µF</option></select></div></label>
    <label><span>${two("Toleranz","Tolerance")}</span><select class="cc-tol rc-unit">${Object.keys(TOL).map(k=>`<option value="${k}">${k}</option>`).join("")}</select></label>
    <label class="cc-vl"><span>${two("Spannung","Voltage")}</span><select class="cc-v rc-unit">${[6.3,10,16,25,35,50,63,100,250,400].map(v=>`<option value="${v}">${v} V</option>`).join("")}</select></label></div></div>
  <div class="cc-res rc-res"></div>`;
 const svg=B.querySelector("svg"),ci=B.querySelector(".cc-code"),vi=B.querySelector(".cc-val"),ui=B.querySelector(".cc-unit"),ti=B.querySelector(".cc-tol"),res=B.querySelector(".cc-res"),ty=B.querySelector(".cc-type"),vs=B.querySelector(".cc-v");
 // Bauform: Startwert, Toleranz und Spannung beim Umschalten (typische Werte)
 const DEF={ker:[1e5,"J",50],fol:[1e5,"J",100],elko:[1e8,"M",25],tan:[1e7,"K",16]};
 let pf=1e5,tol="J",typ="ker",volt=50;
 const vt=v=>String(v).replace(".",root.lang==="de"?",":".")+"V";
 function draw(src){const l=root.lang,c=code(pf)+(tol||"");
  const sv=show(pf,l).replace(" ",""),mk=typ==="elko"?`${sv} ${vt(volt)}`:typ==="ker"?c:`${c} ${vt(volt)}`;
  B.querySelector(".cc-vl").hidden=typ==="ker";B.querySelector(".cc-sym").innerHTML=/elko|tan/.test(typ)?symSVG("elko"):symSVG("cap");ty.querySelectorAll("option").forEach(o=>o.textContent=o.dataset[l==="en"?"en":"de"]);
  // Maße nach typischen Datenblättern (Seitenverhältnis und Rastermaß maßstäblich):
  // Keramikscheibe Ø 5 mm, RM 2,5 mm (16 px/mm) · Folie (Box) 7,2 × 6,5 mm, RM 5 mm (14 px/mm) · Elko Ø 6,3 × 11 mm, RM 2,5 mm (10,5 px/mm) · Tantal (getaucht) 5,0 × 7,5 mm, RM 2,5 mm (13 px/mm)
  svg.innerHTML=typ==="ker"?`<path class="cc-leg" d="M80,84 V146"/><path class="cc-leg" d="M120,84 V146"/><path class="cc-body" d="M100,10 C124,10 140,28 140,50 C140,74 124,92 100,92 C76,92 60,74 60,50 C60,28 76,10 100,10 Z"/><ellipse class="cc-hl" cx="86" cy="30" rx="14" ry="7"/><text class="cc-txt" x="100" y="59" text-anchor="middle">${c||"?"}</text>`
   :typ==="fol"?`<line class="cc-leg" x1="65" y1="96" x2="65" y2="146"/><line class="cc-leg" x1="135" y1="96" x2="135" y2="146"/><rect class="cc-film" x="49" y="6" width="102" height="92" rx="4"/><text class="cc-lt" x="100" y="46" text-anchor="middle">${c||"?"}</text><text class="cc-sm" x="100" y="68" text-anchor="middle">${vt(volt)}</text>`
   // Elko: Becher mit hellem Minusstreifen und Sicke am Boden, Aufdruck längs, Minusbein kürzer
   :typ==="elko"?`<line class="cc-leg" x1="87" y1="118" x2="87" y2="136"/><line class="cc-leg" x1="113" y1="118" x2="113" y2="146"/><rect class="cc-elko" x="67" y="4" width="66" height="116" rx="6"/><rect class="cc-elstr" x="69" y="6" width="17" height="112" rx="5"/><line class="cc-bead" x1="68" y1="106" x2="132" y2="106"/>`+
     [26,52,78].map(y=>`<text class="cc-min" x="77.5" y="${y}" text-anchor="middle">−</text>`).join("")+`<g transform="translate(110,60) rotate(-90)"><text class="cc-lt" x="0" y="-2" text-anchor="middle">${sv}</text><text class="cc-sm" x="0" y="14" text-anchor="middle">${vt(volt)}</text></g>`
   // Tantal (getaucht): Tropfenform, „+“ und längeres Bein links
   :`<line class="cc-leg" x1="84" y1="96" x2="84" y2="146"/><line class="cc-leg" x1="116" y1="96" x2="116" y2="134"/><path class="cc-tan" d="M100,6 C122,6 132,26 132,52 C132,84 120,104 100,104 C80,104 68,84 68,52 C68,26 78,6 100,6 Z"/><text class="cc-dk" x="83" y="36" text-anchor="middle">+</text><text class="cc-dk" x="100" y="62" text-anchor="middle">${c||"?"}</text><text class="cc-dks" x="100" y="82" text-anchor="middle">${vt(volt)}</text>`;
  ti.querySelectorAll("option").forEach(o=>o.textContent=o.value+" ("+TOL[o.value][l==="en"?1:0]+")");ti.value=tol||"J";
  if(src!=="code")ci.value=typ==="elko"?sv:c;
  if(src!=="val"){const u=pf>=1e6?1e6:pf>=1e3?1e3:1;ui.value=String(u);vi.value=f(pf/u,l)}
  const pol=typ==="elko"?two(" · Streifen = Minuspol"," · stripe = negative"):typ==="tan"?two(" · Streifen/„+“ = Pluspol"," · stripe/“+” = positive"):"";
  res.innerHTML=pf>0?`<b>${two(show(pf,"de"),show(pf,"en"))}${tol?" "+two(TOL[tol][0],TOL[tol][1]):""}${typ!=="ker"?" · "+vt(volt).replace("V"," V"):""}</b><span>${two(`= ${f(pf,"de")} pF = ${f(pf/1e3,"de")} nF = ${f(pf/1e6,"de")} µF`,`= ${f(pf,"en")} pF = ${f(pf/1e3,"en")} nF = ${f(pf/1e6,"en")} µF`)}</span><span>${two("Aufdruck: ","Marking: ")}<b class="rc-e">${mk}</b>${pol}</span>`:`<span>${two("Aufdruck nicht erkannt","Marking not recognised")}</span>`}
 ci.addEventListener("input",()=>{const r=parse(ci.value);if(r){pf=r.pf;if(r.tol)tol=r.tol}else pf=0;draw("code")});
 const fromVal=()=>{const v=parseFloat(vi.value.replace(",","."));if(v>0){pf=v*+ui.value;draw("val")}};
 vi.addEventListener("input",fromVal);ui.addEventListener("change",fromVal);ti.addEventListener("change",()=>{tol=ti.value;draw("tol")});
 ty.addEventListener("change",()=>{typ=ty.value;[pf,tol,volt]=DEF[typ];vs.value=String(volt);draw()});vs.addEventListener("change",()=>{volt=+vs.value;draw("v")});
 new MutationObserver(()=>draw()).observe(root,{attributes:true,attributeFilter:["lang"]});
 draw()}}

// ───────────── Spulen: Aufdruck (SMD-Zahlencode in µH, 101 = 10·10¹ µH = 100 µH, 4R7 = 4,7 µH) und Farbcode axialer Festinduktivitäten
//    (wie bei Widerständen, Wert in µH: zwei Ziffern, Multiplikator – Gold ×0,1, Silber ×0,01 –, Toleranzring) ↔ Wert; Blindwiderstand X_L = 2πfL
{const B=$("lcalc");if(B){
 const TOL={J:["±5 %","±5 %",10],K:["±10 %","±10 %",11],M:["±20 %","±20 %",0]};   // Toleranzring: Gold, Silber, Schwarz
 const f=(v,l)=>(+v.toPrecision(3)).toString().replace(".",l==="de"?",":".");
 const show=(uh,l)=>uh>=1e3?f(uh/1e3,l)+" mH":uh<1?f(uh*1e3,l)+" nH":f(uh,l)+" µH";
 const parse=t=>{t=t.trim().replace(/µ/g,"u").toUpperCase().replace(/\s/g,"").replace(",",".").replace(/([PNU])F/,"$1");let tol=null,m=/^(.*?)([JKM])$/.exec(t);if(m){t=m[1];tol=m[2]}
   if((m=/^(\d)(\d)(\d)$/.exec(t)))return {uh:(+m[1]*10+ +m[2])*10**+m[3],tol};
   if((m=/^(\d*)R(\d*)$/.exec(t))&&(m[1]||m[2]))return {uh:parseFloat((m[1]||"0")+"."+(m[2]||"0")),tol};
   if((m=/^(\d+(?:\.\d+)?)$/.exec(t)))return {uh:+m[1],tol};return null};
 // zwei gültige Ziffern und Zehnerpotenz (−2 … 6)
 const dig=uh=>{let e=Math.floor(Math.log10(uh))-1,m=Math.round(uh/10**e);if(m>=100){m=Math.round(m/10);e++}return [m,e]};
 const code=uh=>{if(!(uh>0))return "";const [m,e]=dig(uh);if(e<0)return e===-1?`${Math.floor(m/10)}R${m%10}`:`R${m}`;return e>6?"":`${m}${e}`};
 B.innerHTML=`<p data-l="de">Festinduktivitäten tragen ihren Wert in Mikrohenry. SMD-Speicherdrosseln nutzen den dreistelligen Zahlencode wie Kondensatoren (101 = 10 · 10¹ µH = 100 µH), kleine Werte mit R an der Kommastelle (4R7 = 4,7 µH, R47 = 0,47 µH). Axiale Bauformen tragen Farbringe wie Widerstände: zwei Ziffern, Multiplikator (Gold ×0,1, Silber ×0,01) und Toleranz.</p>
  <p data-l="en">Fixed inductors carry their value in microhenries. SMD power inductors use the three-digit code like capacitors (101 = 10 · 10¹ µH = 100 µH), small values with R at the decimal point (4R7 = 4.7 µH, R47 = 0.47 µH). Axial types carry colour bands like resistors: two digits, multiplier (gold ×0.1, silver ×0.01) and tolerance.</p>
  <div class="cc-wrap"><div class="cc-pic pic-row"><svg class="cc-svg lc-svg" viewBox="0 0 200 150" role="img" aria-label="Spule / inductor"></svg>${symSVG("ind")}</div>
   <div class="cc-f"><label><span>${two("Aufdruck","Marking")}</span><input class="lc-code rc-val" type="text" autocomplete="off" value="101K" aria-label="Aufdruck / marking"></label>
    <label><span>${two("Induktivität","Inductance")}</span><div class="rc-in"><input class="lc-val rc-val" type="text" inputmode="decimal" autocomplete="off" aria-label="Wert / value"><select class="lc-unit rc-unit" aria-label="Einheit / unit"><option value="0.001">nH</option><option value="1" selected>µH</option><option value="1000">mH</option></select></div></label>
    <label><span>${two("Toleranz","Tolerance")}</span><select class="lc-tol rc-unit">${Object.keys(TOL).map(k=>`<option value="${k}">${k}</option>`).join("")}</select></label>
    <label><span>${two("Frequenz für X<sub>L</sub>","Frequency for X<sub>L</sub>")}</span><div class="rc-in"><input class="lc-f rc-val" type="text" inputmode="decimal" autocomplete="off" value="100" aria-label="Frequenz / frequency"><select class="lc-fu rc-unit" aria-label="Einheit / unit"><option value="1">Hz</option><option value="1000" selected>kHz</option><option value="1000000">MHz</option></select></div></label></div></div>
  <div class="cc-res rc-res lc-res"></div>`.replace(/&lt;(\/?)sub&gt;/g,"<$1sub>");
 const svg=B.querySelector("svg"),ci=B.querySelector(".lc-code"),vi=B.querySelector(".lc-val"),ui=B.querySelector(".lc-unit"),ti=B.querySelector(".lc-tol"),fi=B.querySelector(".lc-f"),fu=B.querySelector(".lc-fu"),res=B.querySelector(".lc-res");
 let uh=100,tol="K";
 const ohm=(v,l)=>v>=1e6?f(v/1e6,l)+" MΩ":v>=1e3?f(v/1e3,l)+" kΩ":v>=1?f(v,l)+" Ω":f(v*1e3,l)+" mΩ";
 function draw(src){const l=root.lang,c=code(uh)+(tol||"");
  // axiale Spule mit Farbringen (Ziffer, Ziffer, Multiplikator, Toleranz) und daneben die SMD-Drossel mit Aufdruck
  let rings="";if(uh>0&&c){const [m,e]=dig(uh),cols=[Math.floor(m/10),m%10,e===-1?10:e===-2?11:e,TOL[tol||"K"][2]];
   rings=cols.map((k,i)=>`<rect x="${[24,38,52,76][i]}" y="18" width="8" height="34" style="fill:var(--rc${k})"/>`).join("")}
  svg.innerHTML=`<line class="cc-leg" x1="2" y1="35" x2="16" y2="35"/><line class="cc-leg" x1="98" y1="35" x2="112" y2="35"/><rect class="lc-body" x="16" y="18" width="82" height="34" rx="12"/>${rings}`+
   `<rect class="lc-smd" x="118" y="62" width="70" height="70" rx="8"/><circle class="lc-hl" cx="153" cy="97" r="26"/><text class="lc-txt" x="153" y="105" text-anchor="middle">${code(uh)||"?"}</text>`+
   `<rect class="lc-pad" x="114" y="80" width="6" height="34"/><rect class="lc-pad" x="186" y="80" width="6" height="34"/>`+
   `<text class="lc-cap" x="57" y="70" text-anchor="middle">${l==="en"?"axial":"axial"}</text><text class="lc-cap" x="153" y="146" text-anchor="middle">SMD</text>`;
  ti.querySelectorAll("option").forEach(o=>o.textContent=o.value+" ("+TOL[o.value][l==="en"?1:0]+")");ti.value=tol||"K";
  if(src!=="code")ci.value=c;
  if(src!=="val"){const u=uh>=1e3?1e3:uh<1?0.001:1;ui.value=String(u);vi.value=f(uh/u,l)}
  const fr=parseFloat(fi.value.replace(",","."))*+fu.value,xl=2*Math.PI*fr*uh*1e-6;
  res.innerHTML=uh>0?`<b>${two(show(uh,"de"),show(uh,"en"))}${tol?" "+two(TOL[tol][0],TOL[tol][1]):""}</b><span>${two("Aufdruck: ","Marking: ")}<b class="rc-e">${c}</b></span>`+
   (fr>0?`<span>X<sub>L</sub> = 2π · f · L = <b class="rc-e">${two(ohm(xl,"de"),ohm(xl,"en"))}</b></span>`:""):`<span>${two("Aufdruck nicht erkannt","Marking not recognised")}</span>`}
 ci.addEventListener("input",()=>{const r=parse(ci.value);if(r){uh=r.uh;if(r.tol)tol=r.tol}else uh=0;draw("code")});
 const fromVal=()=>{const v=parseFloat(vi.value.replace(",","."));if(v>0){uh=v*+ui.value;draw("val")}};
 vi.addEventListener("input",fromVal);ui.addEventListener("change",fromVal);ti.addEventListener("change",()=>{tol=ti.value;draw("tol")});
 fi.addEventListener("input",()=>draw("f"));fu.addEventListener("change",()=>draw("f"));
 new MutationObserver(()=>draw()).observe(root,{attributes:true,attributeFilter:["lang"]});
 draw()}}

// ───────────── Neue Version automatisch laden: build.py schreibt den Inhalts-Hash in BUILD und in version.json. Die Seite fragt
// regelmäßig (und beim Zurückkehren in den Tab) nach; ist eine neue Version online, merkt sie sich die Leseposition (oberstes sichtbares
// Element mit id und dessen Abstand), lädt neu und springt nach dem Laden wieder an dieselbe Stelle.
{const BUILD="__BUILD__",RKEY=KEY+"restore",hdr=()=>document.querySelector("header")?.getBoundingClientRect().bottom||0;
 const anchor=()=>{const lim=hdr()+4;let best=null;
   for(const e of document.querySelectorAll("article.chip[id],h2[id],h3[id],.xcalc[id],.grp[id]")){if(!e.offsetParent)continue;const r=e.getBoundingClientRect();
     if(r.bottom>lim){best={id:e.id,off:r.top};break}}return best};
 const save=()=>{try{sessionStorage.setItem(RKEY,JSON.stringify({a:anchor(),y:scroller().scrollTop}))}catch(e){}};
 const check=async()=>{if(BUILD.startsWith("__")||document.hidden)return;
   try{const r=await fetch("version.json?t="+Date.now(),{cache:"no-store"});if(!r.ok)return;const v=(await r.json()).v;
     // neu laden mit ?v=…, damit der Browser nicht die zwischengespeicherte alte Seite nimmt; je Version höchstens einmal versuchen
     if(v&&v!==BUILD&&sessionStorage.getItem(RKEY+"v")!==v){sessionStorage.setItem(RKEY+"v",v);save();location.replace(location.pathname+"?v="+v+location.hash)}}catch(e){}};
 // Position nach dem Neuladen wiederherstellen (Abschnitte dorthin aufklappen)
 try{const st=JSON.parse(sessionStorage.getItem(RKEY)||"null");sessionStorage.removeItem(RKEY);
   if(st){const go=()=>{const t=st.a&&document.getElementById(st.a.id);if(t){openFor(t);const se=scroller();se.scrollTop+=t.getBoundingClientRect().top-st.a.off}else scroller().scrollTop=st.y};
     go();requestAnimationFrame(go);setTimeout(go,300)}}catch(e){}
 setInterval(check,60000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)check()});addEventListener("focus",check)}
// Querverweise (Gegenstück, Baureihe) springen wie die Suche zum Bauteil
document.addEventListener('click',e=>{const a=e.target.closest('a.clink');if(!a)return;e.preventDefault();goChip(CHIPS.find(c=>c.id===a.dataset.id))});
// Vergleichstabellen sortieren (Zahlen numerisch, sonst alphabetisch; zweiter Klick kehrt um)
document.addEventListener("click",e=>{const th=e.target.closest(".cmp-t th");if(!th)return;const t=th.closest("table"),i=+th.dataset.i,rows=[...t.rows].slice(1),dir=th.dataset.dir==="1"?-1:1;
 t.querySelectorAll("th").forEach(x=>delete x.dataset.dir);th.dataset.dir=dir===1?"1":"-1";
 const v=r=>r.cells[i].dataset.v,nu=rows.every(r=>!isNaN(parseFloat(v(r))));
 rows.sort((a,b)=>dir*(nu?parseFloat(v(a))-parseFloat(v(b)):v(a).localeCompare(v(b),undefined,{numeric:true}))).forEach(r=>t.appendChild(r))});
// Druckansicht je Bauteil: nur dieser Artikel mit Bild, Beschreibung und Pinbelegung (aufgeklappt)
document.addEventListener("click",e=>{const b=e.target.closest(".prbtn");if(!b)return;const a=b.closest("article.chip,.xcalc");
 const op=[...a.querySelectorAll("details")].map(d=>[d,d.open]);a.querySelectorAll("details:not(.anpanel)").forEach(d=>d.open=true);
 a.classList.add("printme");document.body.classList.add("printone");
 const done=()=>{a.classList.remove("printme");document.body.classList.remove("printone");op.forEach(([d,o])=>d.open=o);removeEventListener("afterprint",done)};
 addEventListener("afterprint",done);window.print()});
// Barrierefreiheit: Schaltbilder mit Beschreibung für Screenreader
document.querySelectorAll(".fig[data-chip] svg").forEach(sv=>{const c=CHIPS.find(x=>x.id===sv.closest(".fig").dataset.chip);if(!c)return;
 sv.setAttribute("aria-label",(root.lang==="en"?`${c.id}: ${c.t[1]} – package with pin numbers and schematic`:`${c.id}: ${c.t[0]} – Gehäuse mit Pinnummern und Schaltbild`))});

// ── Kapitel 9 Grundschaltungen und Berechnungen: je Unterkapitel ein Rechner und eine Musterrechnung (Zahlen nachgerechnet)
{const P={p:1e-12,n:1e-9,u:1e-6,"µ":1e-6,m:1e-3,k:1e3,K:1e3,M:1e6,G:1e9};
 // Eingabe wie auf Bauteilen: 4k7, 4,7k, 100n, 2.2µ, 1M5
 const pv=t=>{t=String(t).trim().replace(",",".").replace(/\s*(Ω|ohm|V|A|F|s|Hz)$/i,"");const m=/^(\d*\.?\d*)\s*([pnuµmkKMG])?(\d*)$/.exec(t);if(!m||(!m[1]&&!m[3]))return NaN;
   const x=m[3]&&!m[1].includes(".")?parseFloat((m[1]||"0")+"."+m[3]):parseFloat(m[1]);return x*(m[2]?P[m[2]]:1)};
 const SIP=[[1e9,"G"],[1e6,"M"],[1e3,"k"],[1,""],[1e-3,"m"],[1e-6,"µ"],[1e-9,"n"],[1e-12,"p"]];
 const fs=(v,u,l)=>{if(!isFinite(v))return "–";if(v===0)return "0 "+u;const [d,pfx]=SIP.find(([d])=>Math.abs(v)>=d*0.9995)||SIP[7];return (+(v/d).toPrecision(3)).toString().replace(".",l==="de"?",":".")+" "+pfx+u};
 const tH=(de,en)=>`<span data-l="de">${de}</span><span data-l="en">${en}</span>`,line=(de,en)=>`<span>${tH(de,en)}</span>`;
 const both=(f)=>tH(f("de"),f("en"));   // gleiche Formel, Zahlen je Sprache
 const inp=(id,de,en,val,unit)=>`<label><span>${two(de,en)}</span><div class="rc-in"><input class="rc-val" data-k="${id}" type="text" inputmode="decimal" autocomplete="off" value="${val}"><span class="bc-u">${unit}</span></div></label>`;
 // Musterrechnung: Gegeben, Gesucht, Rechenschritte, Ergebnis (je [de, en])
 const MR=(g,q,steps,res)=>`<div class="mr"><h4>${two("Musterrechnung","Worked example")}</h4><p><b>${two("Gegeben:","Given:")}</b> ${tH(...g)}</p><p><b>${two("Gesucht:","Wanted:")}</b> ${tH(...q)}</p><ol>${steps.map(x=>`<li>${tH(...x)}</li>`).join("")}</ol><p class="mr-r"><b>${two("Ergebnis:","Result:")}</b> ${tH(...res)}</p></div>`;
 const setup=(id,intro,fields,calc,mr)=>{const B=$(id);if(!B)return;
  B.innerHTML=`<p>${tH(...intro)}</p><div class="bc-grid"><div class="bc-card">${fields}<div class="rc-res bc-res"></div></div>${mr}</div>`;
  const out=B.querySelector(".bc-res"),g=k=>pv(B.querySelector(`[data-k="${k}"]`).value),run=()=>{out.innerHTML=calc(g,B)};B.addEventListener("input",run);run()};
 const need=line("Werte eingeben","Enter values");

 setup("bc-ohm",["Strom und Leistung an einem Widerstand: I = U / R, P = U · I = I² · R = U² / R. Für die Bauform rechnet man mit doppelter Reserve.","Current and power in a resistor: I = V / R, P = V · I = I² · R = V² / R. Choose the rating with twice the power as a margin."],
  inp("u","Spannung U","Voltage V","12","V")+inp("r","Widerstand R","Resistance R","470","Ω"),
  g=>{const U=g("u"),R=g("r");if(!(R>0)||!isFinite(U))return need;const I=U/R,Pw=U*I,std=[0.125,0.25,0.5,0.6,1,2,3,5,10].find(x=>x>=2*Pw);
   return `<b>${both(l=>"I = "+fs(I,"A",l))}</b>${line("P = U · I = "+fs(Pw,"W","de"),"P = V · I = "+fs(Pw,"W","en"))}${std?line("Bauform mindestens "+fs(std,"W","de"),"Rating at least "+fs(std,"W","en")):line("mehr als 10 W: Leistungswiderstand","over 10 W: power resistor")}`},
  MR(["U = 12 V, R = 470 Ω","V = 12 V, R = 470 Ω"],["Strom I, Leistung P, Bauform","current I, power P, rating"],
   [["I = U / R = 12 V / 470 Ω = 25,5 mA","I = V / R = 12 V / 470 Ω = 25.5 mA"],["P = U · I = 12 V · 25,5 mA = 0,31 W","P = V · I = 12 V · 25.5 mA = 0.31 W"],["doppelte Reserve: 2 · 0,31 W = 0,61 W","twice the power: 2 · 0.31 W = 0.61 W"]],
   ["25,5 mA, 0,31 W – ein 1-W-Widerstand (0,6 W wäre knapp zu klein)","25.5 mA, 0.31 W – a 1 W resistor (0.6 W would be just too small)"]));

 setup("bc-rpar",["Reihenschaltung: Widerstände addieren sich (R = R1 + R2 + …). Parallelschaltung: die Kehrwerte addieren sich (1/R = 1/R1 + 1/R2 + …), für zwei Widerstände R = R1 · R2 / (R1 + R2). Bei Kondensatoren ist es umgekehrt: parallel addieren, in Reihe die Kehrwerte.","Series: resistances add up (R = R1 + R2 + …). Parallel: the reciprocals add up (1/R = 1/R1 + 1/R2 + …), for two resistors R = R1 · R2 / (R1 + R2). For capacitors it is the other way round: parallel values add, in series the reciprocals."],
  `<label><span>${two("Werte, durch Leerzeichen oder Semikolon getrennt","Values separated by spaces or semicolons")}</span><div class="rc-in"><input class="rc-val" data-k="list" type="text" autocomplete="off" value="1k 2k2 4k7"></div></label>`,
  (g,B)=>{const v=B.querySelector('[data-k="list"]').value.split(/[\s;]+/).filter(Boolean).map(pv);if(!v.length||v.some(x=>!(x>0)))return need;
   const se=v.reduce((a,b)=>a+b,0),pa=1/v.reduce((a,b)=>a+1/b,0);
   return `<b>${both(l=>(l==="de"?"Reihe: ":"Series: ")+fs(se,"Ω",l)+" · "+(l==="de"?"parallel: ":"parallel: ")+fs(pa,"Ω",l))}</b>`},
  MR(["R1 = 1 kΩ, R2 = 2,2 kΩ, R3 = 4,7 kΩ","R1 = 1 kΩ, R2 = 2.2 kΩ, R3 = 4.7 kΩ"],["Ersatzwiderstand in Reihe und parallel","equivalent resistance in series and in parallel"],
   [["Reihe: 1 kΩ + 2,2 kΩ + 4,7 kΩ = 7,9 kΩ","series: 1 kΩ + 2.2 kΩ + 4.7 kΩ = 7.9 kΩ"],["parallel: 1/R = 1/1 kΩ + 1/2,2 kΩ + 1/4,7 kΩ = 1,667 mS","parallel: 1/R = 1/1 kΩ + 1/2.2 kΩ + 1/4.7 kΩ = 1.667 mS"],["R = 1 / 1,667 mS = 600 Ω","R = 1 / 1.667 mS = 600 Ω"]],
   ["7,9 kΩ in Reihe, 600 Ω parallel – parallel ist immer kleiner als der kleinste Einzelwert","7.9 kΩ in series, 600 Ω in parallel – the parallel value is always below the smallest single value"]));

 setup("bc-div",["Ohne Last teilt sich die Spannung im Verhältnis der Widerstände: U2 = U · R2 / (R1 + R2). Durch beide fließt derselbe Querstrom I = U / (R1 + R2).","Without a load the voltage divides in the ratio of the resistors: V2 = V · R2 / (R1 + R2). The same current I = V / (R1 + R2) flows through both."],
  inp("u","Eingangsspannung U","Input voltage V","12","V")+inp("r1","R1 (oben)","R1 (top)","10k","Ω")+inp("r2","R2 (unten)","R2 (bottom)","4k7","Ω"),
  g=>{const U=g("u"),R1=g("r1"),R2=g("r2");if(!(R1>0&&R2>0)||!isFinite(U))return need;const U2=U*R2/(R1+R2),I=U/(R1+R2);
   return `<b>${both(l=>(l==="de"?"U2 = ":"V2 = ")+fs(U2,"V",l))}</b>${line("Querstrom I = "+fs(I,"A","de")+", Verlust P = "+fs(U*I,"W","de"),"Divider current I = "+fs(I,"A","en")+", power P = "+fs(U*I,"W","en"))}`},
  MR(["U = 12 V, R1 = 10 kΩ, R2 = 4,7 kΩ","V = 12 V, R1 = 10 kΩ, R2 = 4.7 kΩ"],["Ausgangsspannung U2, Querstrom I","output voltage V2, divider current I"],
   [["U2 = 12 V · 4,7 kΩ / (10 kΩ + 4,7 kΩ) = 12 V · 0,320 = 3,84 V","V2 = 12 V · 4.7 kΩ / (10 kΩ + 4.7 kΩ) = 12 V · 0.320 = 3.84 V"],["I = 12 V / 14,7 kΩ = 0,816 mA","I = 12 V / 14.7 kΩ = 0.816 mA"]],
   ["3,84 V bei 0,82 mA Querstrom","3.84 V with 0.82 mA divider current"]));

 setup("bc-ldiv",["Eine Last RL liegt parallel zu R2 und senkt die Ausgangsspannung: R2' = R2 · RL / (R2 + RL), U2 = U · R2' / (R1 + R2'). Faustregel: Der Querstrom durch R2 sollte mindestens zehnmal so groß sein wie der Laststrom, dann bleibt die Abweichung unter etwa 10 %.","A load RL sits in parallel with R2 and lowers the output: R2' = R2 · RL / (R2 + RL), V2 = V · R2' / (R1 + R2'). Rule of thumb: the current through R2 should be at least ten times the load current; the error then stays below about 10 %."],
  inp("u","Eingangsspannung U","Input voltage V","12","V")+inp("r1","R1 (oben)","R1 (top)","10k","Ω")+inp("r2","R2 (unten)","R2 (bottom)","10k","Ω")+inp("rl","Last RL","Load RL","10k","Ω"),
  g=>{const U=g("u"),R1=g("r1"),R2=g("r2"),RL=g("rl");if(!(R1>0&&R2>0&&RL>0)||!isFinite(U))return need;const Rp=R2*RL/(R2+RL),U2=U*Rp/(R1+Rp),U0=U*R2/(R1+R2),dev=(U2/U0-1)*100,q=(U2/R2)/(U2/RL);
   return `<b>${both(l=>(l==="de"?"U2 = ":"V2 = ")+fs(U2,"V",l))}</b>${line("ohne Last "+fs(U0,"V","de")+", Abweichung "+dev.toFixed(1).replace(".",",")+" %","unloaded "+fs(U0,"V","en")+", error "+dev.toFixed(1)+" %")}${line("R2 ∥ RL = "+fs(Rp,"Ω","de")+"; Querstrom / Laststrom = "+q.toFixed(1).replace(".",","),"R2 ∥ RL = "+fs(Rp,"Ω","en")+"; divider / load current = "+q.toFixed(1))}`},
  MR(["U = 12 V, R1 = R2 = 10 kΩ, Last RL = 10 kΩ bzw. 100 kΩ","V = 12 V, R1 = R2 = 10 kΩ, load RL = 10 kΩ or 100 kΩ"],["Ausgangsspannung mit Last","output voltage under load"],
   [["ohne Last: U2 = 12 V · 10 kΩ / 20 kΩ = 6,00 V","unloaded: V2 = 12 V · 10 kΩ / 20 kΩ = 6.00 V"],["RL = 10 kΩ: R2' = 10 kΩ ∥ 10 kΩ = 5 kΩ, U2 = 12 V · 5 kΩ / 15 kΩ = 4,00 V (−33 %)","RL = 10 kΩ: R2' = 10 kΩ ∥ 10 kΩ = 5 kΩ, V2 = 12 V · 5 kΩ / 15 kΩ = 4.00 V (−33 %)"],["RL = 100 kΩ: R2' = 9,09 kΩ, U2 = 12 V · 9,09 kΩ / 19,09 kΩ = 5,71 V (−4,8 %)","RL = 100 kΩ: R2' = 9.09 kΩ, V2 = 12 V · 9.09 kΩ / 19.09 kΩ = 5.71 V (−4.8 %)"]],
   ["Bei RL = 10 · R2 ist der Querstrom zehnmal so groß wie der Laststrom, die Spannung sinkt nur um knapp 5 %.","With RL = 10 · R2 the divider current is ten times the load current, and the voltage drops by just under 5 %."]));

 setup("bc-rc",["Ein Kondensator lädt sich über einen Widerstand mit der Zeitkonstante τ = R · C auf: U_C(t) = U · (1 − e^(−t/τ)). Nach τ sind 63 % erreicht, nach 5 τ mehr als 99 %. Als Tiefpass hat das RC-Glied die Grenzfrequenz f_g = 1 / (2π · R · C).","A capacitor charges through a resistor with the time constant τ = R · C: V_C(t) = V · (1 − e^(−t/τ)). After τ it reaches 63 %, after 5 τ more than 99 %. As a low-pass filter the RC network has the cut-off frequency f_c = 1 / (2π · R · C)."].map(x=>x.replace(/_([A-Za-z]+)/g,"<sub>$1</sub>")),
  inp("r","Widerstand R","Resistance R","1k","Ω")+inp("c","Kondensator C","Capacitor C","100n","F")+inp("u","Spannung U","Voltage V","5","V")+inp("t","Zeit t","Time t","100µ","s"),
  g=>{const R=g("r"),C=g("c"),U=g("u"),t=g("t");if(!(R>0&&C>0))return need;const tau=R*C,fg=1/(2*Math.PI*tau),uc=U*(1-Math.exp(-t/tau));
   return `<b>${both(l=>"τ = "+fs(tau,"s",l))}</b>${line("Grenzfrequenz f<sub>g</sub> = "+fs(fg,"Hz","de"),"Cut-off frequency f<sub>c</sub> = "+fs(fg,"Hz","en"))}${isFinite(uc)&&t>=0?line("U<sub>C</sub> nach t: "+fs(uc,"V","de")+" ("+(uc/U*100).toFixed(1).replace(".",",")+" %)","V<sub>C</sub> after t: "+fs(uc,"V","en")+" ("+(uc/U*100).toFixed(1)+" %)"):""}`},
  MR(["R = 1 kΩ, C = 100 nF, U = 5 V","R = 1 kΩ, C = 100 nF, V = 5 V"],["Zeitkonstante, Spannung nach τ und 5 τ, Grenzfrequenz","time constant, voltage after τ and 5 τ, cut-off frequency"],
   [["τ = 1 kΩ · 100 nF = 100 µs","τ = 1 kΩ · 100 nF = 100 µs"],["nach 100 µs: 5 V · (1 − e<sup>−1</sup>) = 3,16 V (63 %)","after 100 µs: 5 V · (1 − e<sup>−1</sup>) = 3.16 V (63 %)"],["nach 500 µs: 5 V · (1 − e<sup>−5</sup>) = 4,97 V (99,3 %)","after 500 µs: 5 V · (1 − e<sup>−5</sup>) = 4.97 V (99.3 %)"],["f<sub>g</sub> = 1 / (2π · 100 µs) = 1,59 kHz","f<sub>c</sub> = 1 / (2π · 100 µs) = 1.59 kHz"]],
   ["τ = 100 µs, nach 0,5 ms praktisch voll geladen, f<sub>g</sub> = 1,59 kHz","τ = 100 µs, practically fully charged after 0.5 ms, f<sub>c</sub> = 1.59 kHz"]));

 setup("bc-555",["Astabil (Blinker, Taktgeber): Der Kondensator lädt über RA + RB und entlädt über RB. f = 1,44 / ((RA + 2 RB) · C), High-Zeit t<sub>H</sub> = 0,693 · (RA + RB) · C, Low-Zeit t<sub>L</sub> = 0,693 · RB · C. Monostabil (Zeitschalter): ein Impuls der Dauer t = 1,1 · R · C.","Astable (flasher, clock): the capacitor charges through RA + RB and discharges through RB. f = 1.44 / ((RA + 2 RB) · C), high time t<sub>H</sub> = 0.693 · (RA + RB) · C, low time t<sub>L</sub> = 0.693 · RB · C. Monostable (timer): one pulse of length t = 1.1 · R · C."],
  inp("ra","RA (monostabil: R)","RA (monostable: R)","1k","Ω")+inp("rb","RB","RB","10k","Ω")+inp("c","C","C","100n","F"),
  g=>{const RA=g("ra"),RB=g("rb"),C=g("c");if(!(RA>0&&C>0))return need;const f=1.44/((RA+2*RB)*C),th=0.693*(RA+RB)*C,tl=0.693*RB*C,D=(RA+RB)/(RA+2*RB)*100;
   return `<b>${both(l=>(l==="de"?"astabil: f = ":"astable: f = ")+fs(f,"Hz",l))}</b>${RB>0?line("t<sub>H</sub> = "+fs(th,"s","de")+", t<sub>L</sub> = "+fs(tl,"s","de")+", Tastgrad "+D.toFixed(0)+" %","t<sub>H</sub> = "+fs(th,"s","en")+", t<sub>L</sub> = "+fs(tl,"s","en")+", duty cycle "+D.toFixed(0)+" %"):""}${line("monostabil mit R = RA: t = "+fs(1.1*RA*C,"s","de"),"monostable with R = RA: t = "+fs(1.1*RA*C,"s","en"))}`},
  MR(["astabil: RA = 1 kΩ, RB = 10 kΩ, C = 100 nF","astable: RA = 1 kΩ, RB = 10 kΩ, C = 100 nF"],["Frequenz, High- und Low-Zeit, Tastgrad","frequency, high and low time, duty cycle"],
   [["f = 1,44 / ((1 kΩ + 2 · 10 kΩ) · 100 nF) = 1,44 / 2,1 ms = 686 Hz","f = 1.44 / ((1 kΩ + 2 · 10 kΩ) · 100 nF) = 1.44 / 2.1 ms = 686 Hz"],["t<sub>H</sub> = 0,693 · 11 kΩ · 100 nF = 0,762 ms, t<sub>L</sub> = 0,693 · 10 kΩ · 100 nF = 0,693 ms","t<sub>H</sub> = 0.693 · 11 kΩ · 100 nF = 0.762 ms, t<sub>L</sub> = 0.693 · 10 kΩ · 100 nF = 0.693 ms"],["Tastgrad = 11 kΩ / 21 kΩ = 52 %","duty cycle = 11 kΩ / 21 kΩ = 52 %"]],
   ["686 Hz mit 52 % Tastgrad; mit RB ≫ RA nähert sich der Tastgrad 50 %","686 Hz at 52 % duty cycle; with RB ≫ RA the duty cycle approaches 50 %"]));
}
// Offline-Nutzung: Service Worker (sw.js) speichert die Seite und die Schrift; nur über http(s), nicht als Datei
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol))addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
// Druckersymbol auch in den Rechnern (oben rechts im Rechnerbereich)
document.querySelectorAll(".xcalc").forEach(x=>x.insertAdjacentHTML("afterbegin",PRB));
