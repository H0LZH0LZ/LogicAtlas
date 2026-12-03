// ───────────── Seite aufbauen und bedienen ─────────────
const $=id=>document.getElementById(id),root=document.documentElement;
const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const two=(de,en,tag="span",cls="")=>`<${tag}${cls?` class="${cls}"`:""} data-l="de">${esc(de)}</${tag}><${tag}${cls?` class="${cls}"`:""} data-l="en">${esc(en)}</${tag}>`;
const ol=name=>esc(name).split(" ").map(t=>{const k=t.indexOf("~");return k<0?t:t.slice(0,k)+`<span class="ol">${t.slice(k+1).replace(/~/g,"")}</span>`}).join(" ");
const ttl=x=>x.replace(/^~/,"");
const cid=c=>c.id.replace(/[^A-Za-z0-9_-]+/g,"-");   // Sprungmarke (Boards haben Leerzeichen im Namen)
const isLive=c=>!!SIM[c.id]||(wired(c,pinNames(c).length)&&!c.g.some(x=>x[0]==="opamp"||x[0]==="cmp"));
// Warum ein Chip nicht simuliert wird (Hinweiskasten unter dem Schaltbild)
const noSimWhy=c=>c.c==="mono"?["Das Zeitverhalten hängt von der externen RC-Beschaltung ab und wird nicht nachgebildet.","The timing depends on the external RC network and is not modelled."]
 :c.c==="sw"||c.s==="analog"||/4046/.test(c.id)?["Analoges Verhalten wird nicht simuliert.","Analogue behaviour is not simulated."]
 :c.hd?["Boards und Module werden nicht simuliert – das Bild zeigt die Stiftleisten in der Draufsicht.","Boards and modules are not simulated – the drawing shows the pin headers in top view."]
 :c.s==="cpu"?["Prozessoren und Mikrocontroller werden nicht simuliert.","Processors and microcontrollers are not simulated."]
 :c.s==="mem"?["Speicher und Busbausteine (I²C, SPI, Datenbus) werden nicht simuliert.","Memory and bus devices (I²C, SPI, data bus) are not simulated."]
 :c.s==="iface"?["Treiber, Optokoppler und Schnittstellenbausteine werden nicht simuliert.","Drivers, optocouplers and interface devices are not simulated."]
 :["Für diesen Baustein gibt es noch keine Simulation.","There is no simulation for this device yet."];

// Inhalte: Abschnitte je Baureihe, Unterabschnitte je Funktionsgruppe
{let navH="",secH="";
 for(const s of SERIES){const list=CHIPS.filter(c=>c.s===s.id);if(!list.length)continue;
  const cats=Object.keys(CATS).filter(k=>list.some(c=>c.c===k)),sub=cats.length>1;
  navH+=`<a href="#kap${s.n}"${s.sep?' class="navsep"':''}><span data-l="de">${s.n} ${esc(s.de)}</span><span data-l="en">${s.n} ${esc(s.en)}</span></a>`;
  let body=`<p class="lead" data-l="de">${esc(s.ide)}</p><p class="lead" data-l="en">${esc(s.ien)}</p>`;
  cats.forEach((k,i)=>{const id=`kap${s.n}-${i+1}`,[de,en]=CATS[k];
   if(sub){navH+=`<a class="subnav" href="#${id}" data-l="de">${s.n}.${i+1} ${esc(de)}</a><a class="subnav" href="#${id}-en" data-l="en">${s.n}.${i+1} ${esc(en)}</a>`;
    body+=`<div class="sub"><h3 id="${id}" class="coll" role="button" tabindex="0" aria-expanded="true" data-l="de">${s.n}.${i+1} ${esc(de)}</h3><h3 id="${id}-en" class="coll" role="button" tabindex="0" aria-expanded="true" data-l="en">${s.n}.${i+1} ${esc(en)}</h3><div class="subb">`}
   for(const c of list.filter(c=>c.c===k))body+=chipHTML(c);
   if(sub)body+=`</div></div>`});
  secH+=`<div class="grp${s.sep?" sep":""}"><h2 id="kap${s.n}" class="coll" role="button" tabindex="0" aria-expanded="true"><span data-l="de">${s.n} ${esc(s.de)}</span><span data-l="en">${s.n} ${esc(s.en)}</span></h2><section class="doc">${body}</section></div>`}
 $("nav").querySelector('a[href="#rechner-h"]').insertAdjacentHTML("afterend",navH);
 $("rechner-h").parentNode.insertAdjacentHTML("afterend",secH)}

function chipHTML(c){const nm=pinNames(c),n=nm.length,fn=pinFunc(c),tagged=!!c.hd||c.c==="mcu";   // Boards/Mikrocontroller: Funktionskästchen
 // zwei Spalten wie am Gehäuse: links Pin 1 … n/2, rechts Pin n … n/2+1 (auf schmalen Bildschirmen untereinander)
 const half=n/2,side=(list,de,en)=>`<table class="pins"><caption>${two(de,en)}</caption><tr><th class="n">Pin</th><th>Name</th>${two("Funktion","Function","th")}</tr>`
  +list.map(i=>`<tr><td class="n">${i+1}</td><td class="pnm">${tagged?tokens(nm[i]).map(t=>`<span class="tg t-${tagOf(t)}">${ol(t)}</span>`).join(""):ol(nm[i])}</td>${two(fn[i][0],fn[i][1],"td","fn")}</tr>`).join("")+`</table>`;
 const L=R(0,half-1,i=>i),Rr=R(0,half-1,i=>n-1-i);
 // Boards: eine Tabelle je Stiftleiste (Reihenfolge wie im Bild), einreihige Gehäuse: eine Tabelle
 let k=0;const pins=c.hd?c.hd.map(([sd,cnt,lab])=>{const ix=R(0,cnt-1,i=>k+i),[de,en]=(lab||sd).split("§");k+=cnt;
   return side(ix,de,en||de).replace(/<td class="n">(\d+)<\/td>/g,(m,x)=>`<td class="n">${+x-ix[0]}</td>`)}).join("")
  :ROWPK.test(c.pk||"")?side(R(0,n-1,i=>i),`Pin 1–${n} von links (Vorderansicht)`,`Pins 1–${n} from the left (front view)`)
  :side(L,`Linke Seite, Pin 1–${half}`,`Left side, pins 1–${half}`)+side(Rr,`Rechte Seite, Pin ${n}–${half+1}`,`Right side, pins ${n}–${half+1}`);
 const live=isLive(c),clk=!!SIM[c.id]&&!SIM[c.id].gate&&clockPins(c,SIM[c.id]).length>0;
 const nosim=live?"":`<div class="nosim" role="note"><span class="ico" aria-hidden="true">!</span><div><b>${two("Keine Simulation","No simulation")}</b> ${two(...noSimWhy(c))}</div></div>`;
 return `<article class="chip" id="c-${esc(cid(c))}"><div class="chd"><span class="cid">${esc(c.id)}</span><span class="pk">${esc(c.pk||"DIP-"+n)}</span></div>
 ${two(c.t[0],c.t[1],"p","ct")}<div class="fig" data-chip="${esc(c.id)}">${live?(c.an?two("Eingangsspannungen an den Balken unten ziehen (Pin antippen springt zum Balken), digitale Eingänge antippen – die Leitungsfarbe zeigt die Spannung","Drag the input bars below to set voltages (tap a pin to jump to its bar), tap digital inputs – the wire colour shows the voltage","p","hint")
   :two("Eingänge antippen zum Umschalten"+(clk?" – Takt reagiert auf die Flanke":""),"Tap the inputs to toggle"+(clk?" – clocks react to edges":""),"p","hint")):""}</div>${nosim}
 ${two(c.d[0],c.d[1],"p")}<p class="use"><b>${two("Einsatz:","Typical use:")}</b> ${two(c.u[0],c.u[1])}</p>
 <details><summary>${two("Pinbelegung","Pinout")}</summary><div class="tw pinwrap">${pins}</div></details></article>`}

// Schaltbilder einsetzen
document.querySelectorAll(".fig[data-chip]").forEach(f=>{const c=CHIPS.find(x=>x.id===f.dataset.chip);
 const svg=drawChip(c);svg.setAttribute("aria-label",`${c.id}: ${c.t[0]} / ${c.t[1]}`);
 const vb=svg.viewBox.baseVal;svg.style.maxWidth=Math.round(vb.width*1.7)+"px";f.prepend(svg);if(svg._panel)f.append(svg._panel)});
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
   gateBox(g,t,20,4,30,26,o,true);if(k==="o")el("circle",{cx:52.5,cy:17,r:2.5,class:"bub"},g);el("line",{x1:k==="o"?55:50,y1:17,x2:62,y2:17,class:"w"},g)}
  s.querySelectorAll(`[data-l="${nn==="de"?"en":"de"}"]`).forEach(e=>e.remove());s.querySelectorAll("[data-l]").forEach(e=>e.removeAttribute("data-l"));
  td.append(s)})}

// Kennzahlen und Suchliste
$("stats").innerHTML=`<div><b>${CHIPS.length}</b>${two("Bausteine","devices")}</div><div><b>${CHIPS.filter(isLive).length}</b>${two("Simulationen","simulations")}</div>`;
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
function spy(){const lim=document.querySelector('h1').getBoundingClientRect().bottom+100;let k=-1,last=-1;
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
 return {c,id:norm(c.id),t:norm(c.t.join(" ")),x:norm([...c.d,...c.u,...CATS[c.c],s.de,s.en,...(c.g||[]).map(g=>GKEY[g[0]]||g[0]),c.g&&c.g.some(g=>g[3]&&g[3].oc)?"open collector":"",c.g&&c.g.some(g=>g[3]&&g[3].st)?"schmitt-trigger":""].join(" "))}});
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

// ───────────── Widerstandsrechner: Farbringe nach IEC 60062:2016 (3–6 Ringe). Ringe am Widerstand oder an ihrem Wertefeld wischen,
// in ein Wertefeld tippen und einen Wert eingeben, oder unten den Gesamtwert eingeben ─────────────
{const C=[["schwarz","black",0,1,null,250],["braun","brown",1,10,1,100],["rot","red",2,100,2,50],["orange","orange",3,1e3,0.05,15],
  ["gelb","yellow",4,1e4,0.02,25],["grün","green",5,1e5,0.5,20],["blau","blue",6,1e6,0.25,10],["violett","violet",7,1e7,0.1,5],
  ["grau","grey",8,1e8,0.01,1],["weiß","white",9,1e9,null,null],["gold","gold",null,0.1,5,null],["silber","silver",null,0.01,10,null]];
 const LIGHT=new Set([3,4,8,9,10,11]);   // helle Ringfarben: dunkle Schrift
 const OPT={dig:[0,1,2,3,4,5,6,7,8,9],dig1:[1,2,3,4,5,6,7,8,9],mul:[0,1,2,3,4,5,6,7,8,9,10,11],tol:[1,2,3,4,5,6,7,8,10,11],tcr:[0,1,2,3,4,5,6,7,8]};
 const NAME={dig1:["1. Ziffer","1st digit"],dig2:["2. Ziffer","2nd digit"],dig3:["3. Ziffer","3rd digit"],mul:["Multiplikator","Multiplier"],tol:["Toleranz","Tolerance"],tcr:["Temp.-Koeff.","Temp. coeff."]};
 const LAY={3:["dig1","dig2","mul"],4:["dig1","dig2","mul","tol"],5:["dig1","dig2","dig3","mul","tol"],6:["dig1","dig2","dig3","mul","tol","tcr"]};
 const POS={3:[96,142,174],4:[96,142,174,236],5:[96,142,172,202,252],6:[96,142,172,202,248,278]};   // Ringmitten: 1. Ring auf der linken Verdickung, dicht folgend; Toleranz/TK nach kleiner Lücke
 // Unterkante des Körpers an der Stelle x (Verdickungen 98, Mittelteil 86, Übergänge dazwischen)
 const bodyBot=x=>x<=112||x>=348?98:x>=134&&x<=326?86:x<134?98-12*(x-112)/22:86+12*(x-326)/22;
 const opts=k=>k==="dig1"?OPT.dig1:k.startsWith("dig")?OPT.dig:OPT[k];
 const fmtN=(v,l)=>(+v.toPrecision(4)).toString().replace(".",l==="de"?",":".");
 const UNITS=[[1e9,"GΩ"],[1e6,"MΩ"],[1e3,"kΩ"],[1,"Ω"]],unitOf=v=>UNITS.find(([d])=>v>=d)||UNITS[3];
 const fmtR=(v,l)=>{const [d,u]=unitOf(v);return fmtN(v/d,l)+" "+u};
 const chip=(k,c,l)=>{const e=C[c];if(k.startsWith("dig"))return String(e[2]);if(k==="mul")return "×"+fmtR(e[3],l).replace(" "," ");
   if(k==="tol")return "±"+fmtN(e[4],l)+" %";return e[5]+"\u202fppm"};
 let n=4,st={dig1:4,dig2:7,dig3:0,mul:2,tol:10,tcr:1};
 const R=$("rcalc");
 R.innerHTML=`<p data-l="de">Ringe am Widerstand oder an ihrem Wertefeld nach oben oder unten wischen (am Rechner: Mausrad oder Pfeiltasten), ins Wertefeld tippen und eine Zahl eingeben – oder unten den Gesamtwert. Farben, Ziffern, Multiplikatoren, Toleranzen und Temperaturkoeffizienten nach IEC 60062; bei drei Ringen gilt ±20 %.</p>
  <p data-l="en">Swipe a ring up or down on the resistor or on its value box (on a computer: mouse wheel or arrow keys), tap a value box and type a number – or enter the total value below. Colours, digits, multipliers, tolerances and temperature coefficients per IEC 60062; three rings mean ±20 %.</p>
  <div class="rc-tabs" role="tablist">${[3,4,5,6].map(k=>`<button type="button" role="tab" data-n="${k}">${k} ${two("Ringe","rings")}</button>`).join("")}</div>
  <div class="rc-wrap"><svg class="rc-svg" viewBox="0 0 460 150" role="img" aria-label="Widerstand / resistor"></svg><div class="rc-chips"></div></div>
  <label class="rc-lab"><span data-l="de">Widerstandswert</span><span data-l="en">Resistance</span></label>
  <div class="rc-in"><input class="rc-val" type="text" inputmode="decimal" autocomplete="off" aria-label="Wert / value"><select class="rc-unit" aria-label="Einheit / unit">${UNITS.slice().reverse().map(([d,u])=>`<option value="${d}">${u}</option>`).join("")}</select></div>
  <div class="rc-res"></div>`;
 const svg=R.querySelector("svg"),chips=R.querySelector(".rc-chips"),res=R.querySelector(".rc-res"),inp=R.querySelector(".rc-val"),uni=R.querySelector(".rc-unit");
 const value=()=>{const d=LAY[n].filter(k=>k.startsWith("dig")).map(k=>C[st[k]][2]).join("");return +d*C[st.mul][3]};
 const tol=()=>n===3?20:C[st.tol][4];
 const BODY="M62,34 C62,26 70,22 80,22 L112,22 C122,22 124,34 134,34 L326,34 C336,34 338,22 348,22 L380,22 C390,22 398,26 398,34 L398,86 C398,94 390,98 380,98 L348,98 C338,98 336,86 326,86 L134,86 C124,86 122,98 112,98 L80,98 C70,98 62,94 62,86 Z";
 function draw(){const L=LAY[n],xs=POS[n],cw=440/L.length,l=root.lang;
  // Widerstand mit Ringen; gerade Linie in Ringfarbe mit weichem Schein vom Ring zu seinem Wertefeld
  let h=`<defs><clipPath id="rcClip"><path d="${BODY}"/></clipPath><filter id="rcGlow" x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation="2.4"/></filter><linearGradient id="rcShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--rc9);stop-opacity:.35"/><stop offset=".45" style="stop-color:var(--rc9);stop-opacity:0"/><stop offset="1" style="stop-color:var(--rc0);stop-opacity:.18"/></linearGradient></defs>
   <line class="rc-lead" x1="6" y1="60" x2="62" y2="60"/><line class="rc-lead" x1="398" y1="60" x2="454" y2="60"/><path class="rc-body" d="${BODY}"/><g clip-path="url(#rcClip)">`;
  L.forEach((k,i)=>h+=`<rect x="${xs[i]-9}" y="18" width="18" height="84" style="fill:var(--rc${st[k]})"/>`);
  h+=`<path d="${BODY}" fill="url(#rcShade)"/></g><path class="rc-edge" d="${BODY}"/>`;
  L.forEach((k,i)=>{const x=xs[i],cx=10+(i+.5)*cw,y0=bodyBot(x)-1,d=`M${x},${y0} L${cx},149`,c=`stroke:var(--rc${st[k]})`;
   h+=`<path class="rc-glo" d="${d}" style="${st[k]===0||st[k]===9?"stroke:var(--mute)":c}"/><path class="rc-con" d="${d}" style="${c}"/>`});
  L.forEach((k,i)=>{const x=xs[i],cx=10+(i+.5)*cw;h+=`<rect class="rc-hit" data-k="${k}" x="${x-10}" y="10" width="20" height="96"/><rect class="rc-hit" data-k="${k}" x="${cx-cw/2+1}" y="108" width="${cw-2}" height="42"/>`});
  svg.innerHTML=h;
  // Wertefelder: eingebbar, wischbar, Ringname und Farbe darunter
  chips.style.setProperty("--n",L.length);chips.dataset.n=L.length;
  chips.innerHTML=L.map(k=>{const c=st[k];return `<div class="rc-cell" data-k="${k}"><input class="rc-chip ${LIGHT.has(c)?"dk":"lt"}" style="background:var(--rc${c})" value="${chip(k,c,l)}" inputmode="${k.startsWith("dig")?"numeric":"text"}" autocomplete="off" aria-label="${NAME[k][l==="en"?1:0]}">
    <span class="rn">${n===6&&k==="mul"?two("Multipl.","Multipl."):two(NAME[k][0],NAME[k][1])}</span><span class="rn">${two(C[c][0],C[c][1])}</span></div>`}).join("");
  const v=value(),t=tol(),tc=n===6?` · ${C[st.tcr][5]} ppm/K`:"";
  res.innerHTML=`<b>${two(fmtR(v,"de")+" ± "+fmtN(t,"de")+" %",fmtR(v,"en")+" ± "+fmtN(t,"en")+" %")}</b><span>${two(fmtR(v*(1-t/100),"de")+" … "+fmtR(v*(1+t/100),"de")+tc,fmtR(v*(1-t/100),"en")+" … "+fmtR(v*(1+t/100),"en")+tc)}</span>`;
  R.querySelectorAll(".rc-tabs button").forEach(b=>b.setAttribute("aria-selected",String(+b.dataset.n===n)));
  if(document.activeElement!==inp&&document.activeElement!==uni){const [d]=unitOf(v);uni.value=d;inp.value=fmtN(v/d,l)}}
 const step=(k,d)=>{const o=opts(k),i=o.indexOf(st[k]);st[k]=o[(i+d+o.length)%o.length];draw()};
 R.querySelector(".rc-tabs").onclick=e=>{const b=e.target.closest("button");if(!b)return;const v=value();n=+b.dataset.n;setVal(v);draw()};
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
