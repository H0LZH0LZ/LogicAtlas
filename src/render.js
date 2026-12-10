// ── Lichtpfeile der LED, überall gleich (Lage wie im Normzeichen): zwei parallele Pfeile unter 45° über dem Dreieck, vom Dreieck weg
//    in Durchlassrichtung. Diode mit Mitte (cx,cy), Länge L (Anode bis Kathodenstrich), halbe Höhe h; rot=90: Diode zeigt nach unten
//    (Pfeile dann rechts, schräg nach rechts unten). Rückgabe als SVG-Text
function ledArr(cx,cy,L,h,rot=0,cw="w",ca="arr"){const R=rot?([x,y])=>[-y,x]:p=>p,P=([x,y])=>{const [a,b]=R([x,y]);return `${(cx+a).toFixed(1)},${(cy+b).toFixed(1)}`};
  const d=[.707,-.707],n=[.707,.707],sh=.72*L,hd=.24*L,w=.11*L;
  return [[-.22*L,-h-.12*L],[.06*L,-h+.03*L]].map(([x,y])=>{const b=[x+d[0]*sh,y+d[1]*sh],t=[b[0]+d[0]*hd,b[1]+d[1]*hd];
    return `<line class="${cw}" x1="${P([x,y]).split(",")[0]}" y1="${P([x,y]).split(",")[1]}" x2="${P(b).split(",")[0]}" y2="${P(b).split(",")[1]}"/>`+
      `<path class="${ca}" d="M${P(t)} L${P([b[0]+n[0]*w,b[1]+n[1]*w])} L${P([b[0]-n[0]*w,b[1]-n[1]*w])} Z"/>`}).join("")}
// ───────────── Zeichnen: Anschlussbild mit Innenleben (SVG) ─────────────
// Gattersymbole nach DIN EN 60617 (Rechteck mit Funktionszeichen), Farben aus CSS-Variablen
const NS="http://www.w3.org/2000/svg";
const PIN_LEN=14, MONO=0.6;            // Pinlänge, Zeichenbreite Monospace (em)
let P=24;                              // Rasterabstand der Pins, je Chip angepasst
// Trägerlinie für den Stromfluss (Punkte, siehe FLOW in sim.js): pts in Flussrichtung bei positivem Wert von key
function fcar(g,pts,key,sign=1){return el("polyline",{points:pts.map(p=>p.map(v=>+v.toFixed(2)).join(",")).join(" "),class:"fdot","data-f":key,...(sign<0?{"data-fs":-1}:{}),style:"display:none"},g)}
function el(tag,a={},parent){const e=document.createElementNS(NS,tag);for(const k in a)e.setAttribute(k,a[k]);if(parent)parent.appendChild(e);return e}
const pinNames=c=>c.p.split("|");
// Versorgungspins: in bedienbaren Schaltbildern VCC grün (liegt an), Masse schwarz
const supCls=nm=>/^(VCC|VDD|V\+|VCCA|VCCB)$/.test(nm)?" pwr":/^(GND|VSS)$/.test(nm)?" gnd":"";
// Präfixe nur am Anfang: ">" = Takt, "!" = Negation; ">" im Namen (A>Bin) bleibt Text
const pre=s=>(/^[!>]*/.exec(s)||[""])[0],plain=s=>s.slice(pre(s).length).replace(/~/g,"");
// Text mit Überstrich für low-aktive Signale ("~CLR", "SH/~LD"), Monospace für exakte Breite
function label(g,name,x,y,anchor,fs,cls="pn",extra={}){
  name=name.slice(pre(name).length);const txt=plain(name),cw=fs*MONO,w=txt.length*cw;
  const x0=anchor==="end"?x-w:anchor==="middle"?x-w/2:x;
  el("text",{x:x0,y,class:cls,"font-size":fs,...extra},g).textContent=txt;
  let i=0,o=0;
  while(i<name.length){
    if(name[i]==="~"){let j=i+1;while(j<name.length&&name[j]!==" ")j++;const len=j-i-1;
      el("line",{x1:x0+o*cw,x2:x0+(o+len)*cw,y1:y-fs*.8,y2:y-fs*.8,class:"ovl",...extra},g);o+=len;i=j}
    else{o++;i++}}
  return w}
// Grafiken: Zahl und Einheit ohne Leerzeichen (5V, 1,5A, 150kHz, 100nF, 25°C, ±5%)
const tightU=t=>t.replace(/(\d) (?=(?:[pnµmkM]?(?:V|A|Ω|Hz|W|F|s)|°C|%|ppm|nm|mm)(?![A-Za-z]))/g,"$1");
// zweisprachiger Text ("de§en")
// Widerstandskörper wie ein echter Kohleschichtwiderstand (Länge : Durchmesser ≈ 2,7 : 1, verdickte Kappen an beiden Enden, schmale Mitte);
// waagrecht von x bis x+L, Mitte y. ringF(n) = Ringmitten als Anteil der Länge: erster Ring auf der linken Kappe, die Wertringe dicht
// dahinter am Anfang der Mitte, Toleranz (und Temperaturkoeffizient) auf der rechten Kappe. RING_W = Ringbreite als Anteil der Länge.
function resBody(x,y,L){const h=L/2.7,t=y-h/2,b=y+h/2,i=h*0.15,c1=x+0.28*L,c2=x+0.72*L,r=h*0.3,f=v=>+v.toFixed(2);
  return `M${f(x)},${f(t+r)} C${f(x)},${f(t+0.06*h)} ${f(x+0.05*L)},${f(t)} ${f(x+0.1*L)},${f(t)} L${f(c1-0.05*L)},${f(t)} C${f(c1)},${f(t)} ${f(c1+0.01*L)},${f(t+i)} ${f(c1+0.06*L)},${f(t+i)} `+
    `L${f(c2-0.06*L)},${f(t+i)} C${f(c2-0.01*L)},${f(t+i)} ${f(c2)},${f(t)} ${f(c2+0.05*L)},${f(t)} L${f(x+0.9*L)},${f(t)} C${f(x+0.95*L)},${f(t)} ${f(x+L)},${f(t+0.06*h)} ${f(x+L)},${f(t+r)} `+
    `L${f(x+L)},${f(b-r)} C${f(x+L)},${f(b-0.06*h)} ${f(x+0.95*L)},${f(b)} ${f(x+0.9*L)},${f(b)} L${f(c2+0.05*L)},${f(b)} C${f(c2)},${f(b)} ${f(c2-0.01*L)},${f(b-i)} ${f(c2-0.06*L)},${f(b-i)} `+
    `L${f(c1+0.06*L)},${f(b-i)} C${f(c1+0.01*L)},${f(b-i)} ${f(c1)},${f(b)} ${f(c1-0.05*L)},${f(b)} L${f(x+0.1*L)},${f(b)} C${f(x+0.05*L)},${f(b)} ${f(x)},${f(b-0.06*h)} ${f(x)},${f(b-r)} Z`}
// Ringlagen nach Fotos echter Widerstände: 1. Ring am inneren Rand der linken Kappe, weitere Ringe in gleichen, deutlichen Abständen
// über die linke Hälfte, Toleranz (und TK) auf der rechten Kappe
const RING_W=0.08,ringF=n=>({3:[0.19,0.38,0.55],4:[0.19,0.38,0.55,0.86],5:[0.16,0.33,0.45,0.57,0.86],6:[0.15,0.32,0.43,0.54,0.78,0.89]})[n];
function bi(g,t,attrs){let [de,en]=t.includes("§")?t.split("§"):[t,EN_SYM[t]||t];de=tightU(de);en=tightU(en);
  if(de===en){el("text",attrs,g).textContent=de;return Math.max(de.length,0)}
  el("text",{...attrs,"data-l":"de"},g).textContent=de;el("text",{...attrs,"data-l":"en"},g).textContent=en;
  return Math.max(de.length,en.length)}
const titleLen=t=>Math.max(...(t.includes("§")?t.split("§"):[t,EN_SYM[t]||t]).map(s=>s.length));

const SYM={and:"&",nand:"&",or:"≥1",nor:"≥1",xor:"=1",xnor:"=1",inv:"1",buf:"1",tri:"1",darl:"1",opamp:"▷∞",cmp:"▷",bidir:"⇄"};
const NEG={nand:1,nor:1,inv:1,darl:1,xnor:1};
function pinPos(pin,n){const rows=n/2;return pin<=rows?{side:"L",row:pin-1}:{side:"R",row:n-pin}}
// Gatter lassen sich verdrahtet zeichnen, wenn jedes Gatter seine Eingänge auf einer Seite hat
function wired(chip,n){if(!chip.g)return false;
  return chip.g.every(([,ins,,o={}])=>{const s=new Set(ins.map(p=>pinPos(p,n).side));if(o.en)s.add(pinPos(o.en,n).side);return s.size===1})}
// Gatter ohne Verdrahtung werden zu Funktionsblöcken
function gatesAsBlocks(chip){const nm=pinNames(chip);
  // Open Collector (◇) und Tri-State (▽) als IEC-Zeichen im Titel
  // Kennzeichen gate: Anschlüsse ohne Namen, nur das Gattersymbol wie bei den verdrahteten Gattern
  return chip.g.map(([t,ins,out,o={}])=>{const sy=SYM[t]+(o.oc?" ◇":"")+(o.tri?" ▽":"");return [sy+"§"+sy,ins.map(p=>nm[p-1]),[(NEG[t]?"!":"")+nm[out-1]],[],{gate:1}]})}

// ── Funktionsblöcke: Anschlüsse liegen auf der Seite ihres Pins und werden verdrahtet
const EF=7.5, ECW=EF*MONO, EPITCH=11, ETITLE=14, EGAP=10;
// Anschlussname im Block: Einheitennummer vorn weglassen (1CLK → CLK, ~1PRE → PRE)
const portText=s=>s.replace(/^([~!>]*)\d(?=[A-Za-zΣ~])/,"$1");
// Pins zu einem Anschluss finden: exakt, als Namensteil ("RXD" in "P3.0 RXD"), als Bereich ("D0–D7") oder Gruppe ("P0" → P0.0 … P0.7)
function pinMatcher(names){
  const nm=names.map(plain),tok=nm.map(s=>s.split(" "));
  const all=f=>nm.map((s,i)=>f(s,tok[i])?i+1:0).filter(Boolean);
  return x=>{const raw=x.slice(pre(x).length),ex=names.map((s,i)=>s===raw?i+1:0).filter(Boolean);if(ex.length)return ex;   // mehrfach herausgeführter Anschluss (TB6612FNG: AO1 an Pin 1 und 2) = eine Leitung
    x=plain(x);if(!x)return [];
    let m=all(s=>s===x);if(m.length)return m.length===1?m:[];  // gleichnamig (Q und ~Q): oben schon exakt aufgelöst
    m=all((s,t)=>t.includes(x));if(m.length===1)return m;
    const r=/^([A-Z/]+)(\d+)–([A-Z/]+)(\d+)$/.exec(x);
    if(r&&r[1]===r[3]){const set=new Set();for(let k=+r[2];k<=+r[4];k++)set.add(r[1]+k);return all((s,t)=>t.some(u=>set.has(u)))}
    if(/^[A-Z]{1,2}\d?$/.test(x)&&x.length>1){const re=new RegExp("^"+x.replace(".","\\.")+"\\.?\\d+$");m=all((s,t)=>t.some(u=>re.test(u)));if(m.length>1)return m}
    return []}}
function prepBlocks(es,names,n){
  const match=pinMatcher(names);
  const B=es.map(([t,ins,outs,lines=[],opt={}],ord)=>{
    const ports=[];
    [...ins.map(r=>({r,def:"L"})),...outs.map(r=>({r,def:"R"}))].forEach(p=>{
      const m=match(p.r),base={...p,txt:opt.gate?"":portText(p.r),clk:pre(p.r).includes(">"),neg:pre(p.r).includes("!")};
      if(m.length===1)ports.push({...base,pin:m[0],side:pinPos(m[0],n).side,row:pinPos(m[0],n).row});
      else if(m.length>1){// Bus: je Gehäuseseite ein Anschluss
        for(const sd of ["L","R"]){const ps=m.filter(q=>pinPos(q,n).side===sd);if(!ps.length)continue;
          const rs=ps.map(q=>pinPos(q,n).row);ports.push({...base,bus:ps,pin:ps[0],side:sd,row:rs.reduce((a,b)=>a+b,0)/rs.length})}}
      else ports.push({...base,pin:null,side:p.def,row:null})});
    const rows=ports.filter(p=>p.pin).map(p=>p.row);
    return {t,lines,ord,ports,gate:!!opt.gate,key:rows.length?rows.reduce((a,b)=>a+b,0)/rows.length:null}});
  // Blöcke nach der Lage ihrer Pins sortieren; Blöcke ohne Pins behalten ihren Platz
  let last=-1;B.forEach(b=>{if(b.key==null)b.key=last+.01;last=b.key});
  B.sort((a,b)=>a.key-b.key||a.ord-b.ord);
  for(const b of B){
    const side=s=>b.ports.filter(p=>p.side===s).sort((p,q)=>(p.row??99)-(q.row??99));
    b.L=side("L");b.R=side("R");
    const ml=Math.max(0,...b.L.map(p=>plain(p.txt).length)),mr=Math.max(0,...b.R.map(p=>plain(p.txt).length));
    const ll=Math.max(0,...b.lines.map(titleLen));
    b.w=b.gate?Math.max(titleLen(b.t)*8*.62+14,30):Math.max(titleLen(b.t)*8*.62+14,(ml+mr)*ECW+(ml&&mr?16:10)+(b.ports.some(p=>p.clk)?7:0),ll*ECW+14,44);
    // Textzeilen stehen mittig auf denselben Zeilen wie die Anschlussnamen: Block so breit, dass beide nebeneinander passen
    if(!b.gate)b.lines.forEach((t,k)=>{const pl=p=>p?plain(p.txt).length+(p.clk?1:0):0,m=Math.max(pl(b.L[k]),pl(b.R[k]));if(m)b.w=Math.max(b.w,titleLen(t)*ECW+2*m*ECW+20)});
    b.n=Math.max(b.L.length,b.R.length,b.lines.length);
    b.h=ETITLE+b.n*EPITCH+(b.n?4:3)}
  return B}

function drawBlocks(g,B,x0,x1,lw,rw,yRow,y0,bh,cL,cR,s,n){
  B.n=n;
  const EW=Math.max(...B.map(b=>b.w))*s;
  const ex=x0+lw+10+cL;                      // linke Blockkante
  // senkrecht: jeden Block möglichst auf Höhe seiner Pins, ohne Überlappung
  const top=y0+14,bot=y0+bh-8;   // oben Abstand zu Kerbe und Pin-1-Punkt
  B.forEach(b=>{const ys=b.ports.filter(p=>p.pin).map(p=>yRow(p.row));
    b.want=ys.length?(Math.min(...ys)+Math.max(...ys))/2-b.h*s/2:null});
  let y=top;B.forEach(b=>{b.y=Math.max(y,b.want??y);y=b.y+b.h*s+EGAP});
  let lim=bot;for(let i=B.length-1;i>=0;i--){const b=B[i];if(b.y+b.h*s>lim)b.y=lim-b.h*s;lim=b.y-EGAP}
  if(B[0].y<top){let y=top;B.forEach(b=>{b.y=y;y+=b.h*s+EGAP})}
  // Alle Anschlüsse eines Blocks genau auf Pinhöhe legen (gerade Leitungen), wenn alle an einzelnen Pins hängen
  // und der Block dafür zwischen seinen Nachbarn Platz hat
  B.forEach((b,i)=>{if(!b.ports.length||b.ports.some(p=>!p.pin||p.bus))return;
    const MIN=EF+1.5,ys=b.ports.map(p=>yRow(p.row)),y0b=Math.min(...ys)-(ETITLE+8-2.6)*s;
    for(const sd of ["L","R"]){const r=b[sd].map(p=>yRow(p.row));for(let k=1;k<r.length;k++)if((r[k]-r[k-1])/s<MIN)return}
    const h=(Math.max(...ys)-y0b)/s+2.6+5,lo=i?B[i-1].y+B[i-1].h*s+EGAP:top,hi=i<B.length-1?B[i+1].y-EGAP:bot;
    if(y0b<lo-.5||y0b+h*s>hi+.5||h<b.h)return;
    b.y=y0b;b.h=h;b.fix=true;for(const sd of ["L","R"])b[sd].forEach(p=>p.yy=(yRow(p.row)-b.y)/s+2.6)});
  const wires={L:[],R:[]};
  // Anschlusshöhen im Block; liegt ein Pin nur knapp daneben, wird der Anschluss auf die Pinhöhe geschoben
  // (keine Mini-Knicke in den Leitungen), sofern der Abstand zu den Nachbarn reicht
  // Block ein Stück verschieben, wenn dadurch mehr Anschlüsse genau auf Pinhöhe liegen und keine neuen Knicke entstehen
  const JOG=8;
  B.forEach((b,i)=>{if(b.fix)return;const ds=[];for(const sd of ["L","R"])b[sd].forEach((p,k)=>{if(p.pin&&!p.bus)ds.push(yRow(p.row)-(b.y+(ETITLE+k*EPITCH+8-2.6)*s))});
    const sc=dl=>ds.reduce((t,d)=>{const r=Math.abs(d-dl);return t+(r<.05?1:r<JOG?-2:0)},0);
    const lo=i?B[i-1].y+B[i-1].h*s+EGAP/2:top,hi=(i<B.length-1?B[i+1].y-EGAP/2:bot)-b.h*s;
    let best=0,bs=sc(0);for(const d of ds)if(Math.abs(d)<=JOG*1.5&&b.y+d>=lo&&b.y+d<=hi){const v=sc(d);if(v>bs){bs=v;best=d}}
    b.y+=best});
  B.forEach((b,i)=>{if(b.fix)return;const lim=((i<B.length-1?B[i+1].y-EGAP/2:bot+6)-b.y)/s,MIN=EF+1.5;
    const dOf=p=>(yRow(p.row)-(b.y+(p.yy-2.6)*s))/s,ok=d=>Math.abs(d)<.05||Math.abs(d)*s>=JOG;
    for(const sd of ["L","R"]){const ps=b[sd];ps.forEach((p,k)=>p.yy=ETITLE+k*EPITCH+8);
      ps.forEach((p,k)=>{if(!p.pin||p.bus)return;const d=dOf(p);if(ok(d))return;
        // Anschluss auf Pinhöhe setzen, Nachbarn bei Bedarf mitschieben (ohne neue Mini-Knicke)
        const pos=ps.map(q=>q.yy);pos[k]+=d;
        for(let j=k-1;j>=0;j--)if(pos[j+1]-pos[j]<MIN)pos[j]=pos[j+1]-MIN;
        for(let j=k+1;j<ps.length;j++)if(pos[j]-pos[j-1]<MIN)pos[j]=pos[j-1]+MIN;
        let up=Math.max(0,ETITLE+6-pos[0]);   // oben kein Platz: Block nach oben verlängern
        if(up&&b.y-up*s<(i?B[i-1].y+B[i-1].h*s+EGAP/2:top-4))return;
        if(pos[pos.length-1]+3>lim)return;
        for(let j=0;j<ps.length;j++){if(j===k||pos[j]===ps[j].yy)continue;const q=ps[j];if(!q.pin||q.bus)continue;
          const od=dOf(q),nd=od-(pos[j]-q.yy);if(Math.abs(od)<.05||!ok(nd))return}
        if(up){b.y-=up*s;b.h+=up;for(const sd2 of ["L","R"])b[sd2].forEach(q=>q.yy+=up);pos.forEach((v,j)=>pos[j]=v+up)}
        ps.forEach((q,j)=>q.yy=pos[j]);b.h=Math.max(b.h,pos[pos.length-1]+3)})}});
  // Kein Anschluss auf der Höhe eines fremden Pins derselben Seite (sonst lägen zwei Leitungen übereinander):
  // Anschluss in kleinen Schritten verschieben, bis er frei liegt
  const rowsOf=sd=>B.flatMap(b=>b.ports.filter(p=>p.side===sd&&p.pin).flatMap(p=>p.bus?p.bus.map(q=>({pin:q,y:yRow(pinPos(q,B.n).row),bus:1})):[{pin:p.pin,y:yRow(p.row)}]));
  const RW={L:rowsOf("L"),R:rowsOf("R")};
  B.forEach((b,i)=>{const lim=((i<B.length-1?B[i+1].y-EGAP/2:bot+6)-b.y)/s;
    for(const sd of ["L","R"]){const ps=b[sd];
      ps.forEach((p,k)=>{if(!p.pin)return;const own=p.bus?p.bus:[p.pin];
        const foreign=r=>!own.includes(r.pin)||p.bus&&!r.bus;
        const bad=yy=>{const Y=b.y+(yy-2.6)*s;return RW[sd].some(r=>{const d=Math.abs(r.y-Y);return foreign(r)?d<5:p.bus&&d>.3&&d<5})};
        if(!bad(p.yy))return;
        const MIN=EF+1.5,jogOk=(q,yy)=>{if(!q.pin||q.bus)return true;const d=yRow(q.row)-(b.y+(yy-2.6)*s);return Math.abs(d)<.05||Math.abs(d)>=JOG};
        // Bus: zuerst genau auf die nächste eigene Pinhöhe setzen
        const steps=[];if(p.bus){const Y=b.y+(p.yy-2.6)*s;RW[sd].filter(r=>r.bus&&own.includes(r.pin)).forEach(r=>steps.push((r.y-Y)/s))}
        for(let st=1;st<=16;st++)steps.push(st,-st);
        for(const dv of steps){const pos=ps.map(q=>q.yy);pos[k]+=dv;
          for(let j=k-1;j>=0;j--)if(pos[j+1]-pos[j]<MIN)pos[j]=pos[j+1]-MIN;
          for(let j=k+1;j<ps.length;j++)if(pos[j]-pos[j-1]<MIN)pos[j]=pos[j-1]+MIN;
          const up=Math.max(0,ETITLE+6-pos[0]);   // oben zu eng: Block nach oben verlängern, wenn Platz ist
          if(up&&b.y-up*s<(i?B[i-1].y+B[i-1].h*s+EGAP/2:top-4))continue;
          if(pos[pos.length-1]+3>lim)continue;
          let ok=true;for(let j=0;j<ps.length&&ok;j++){const q=ps[j];if(pos[j]===q.yy)continue;
            if(!jogOk(q,pos[j]))ok=false;else if(q.pin){const own2=q.bus?q.bus:[q.pin],Y=b.y+(pos[j]-2.6)*s;
              if(RW[sd].some(r=>(!own2.includes(r.pin)||q.bus&&!r.bus)&&Math.abs(r.y-Y)<5))ok=false}}
          if(!ok)continue;
          if(up){b.y-=up*s;b.h+=up;for(const sd2 of ["L","R"])b[sd2].forEach(q=>q.yy+=up);pos.forEach((v,j)=>pos[j]=v+up)}
          ps.forEach((q,j)=>q.yy=pos[j]);b.h=Math.max(b.h,pos[pos.length-1]+3);return}})}});
  B.forEach(b=>{const gg=el("g",{transform:`translate(${ex},${b.y}) scale(${s})`},g),w=EW/s;
    el("rect",{x:0,y:0,width:w,height:b.h,class:"eb"},gg);
    bi(gg,b.t,b.gate?{x:w/2,y:13,"text-anchor":"middle",class:"gsym","font-size":11}:{x:w/2,y:10.5,"text-anchor":"middle",class:"et"});
    for(const sd of ["L","R"])b[sd].forEach(p=>{const yy=p.yy,L=sd==="L";
      let x=L?4:w-4;
      if(p.neg)el("circle",{cx:L?-2.2:w+2.2,cy:yy-2.6,r:2.2,class:"bub"},gg);
      if(p.clk){el("path",{d:L?`M0,${yy-6} l5,3.4 l-5,3.4`:`M${w},${yy-6} l-5,3.4 l5,3.4`,class:"clk"},gg);x+=L?6:-6}
      label(gg,p.txt,x,yy,L?"start":"end",EF,"ep");
      if(p.pin)wires[sd].push({a:yRow(p.row),b:b.y+(yy-2.6)*s,pin:p.pin,end:L?ex-(p.neg?4.4*s:0):ex+EW+(p.neg?4.4*s:0),
        bus:p.bus&&p.bus.map(q=>({pin:q,y:yRow(pinPos(q,B.n).row)}))})});
    b.lines.forEach((t,k)=>bi(gg,t,{x:w/2,y:ETITLE+k*EPITCH+8,"text-anchor":"middle",class:"ep","font-size":EF}))});
  route(g,wires.L,x0,ex,cL,lw,1);route(g,wires.R,x1,ex+EW,cR,rw,-1);
  return EW}

// Leitungen im Kanal zwischen Pinreihe und Blöcken, kreuzungsarm:
// abwärts laufende Leitungen links (später = näher am Rand), aufwärts laufende rechts davon
function route(g,ws,edge,end,ch,lab,sgn){
  ws.forEach(w=>{if(w.bus)w.a=w.bus.reduce((t,q)=>t+q.y,0)/w.bus.length});
  // Pins, die mehrere Blöcke versorgen: eine gemeinsame senkrechte Leitung mit Abzweigen (Netz)
  const byPin={};ws.filter(w=>!w.bus).forEach(w=>(byPin[w.pin]=byPin[w.pin]||[]).push(w));
  ws=[...ws.filter(w=>w.bus),...Object.values(byPin).map(l=>l.length<2?l[0]:{pin:l[0].pin,a:l[0].a,net:l.map(w=>({b:w.b,end:w.end})),b:l.reduce((t,w)=>t+w.b,0)/l.length})];
  ws.sort((p,q)=>p.a-q.a||p.b-q.b);
  const bus=ws.filter(w=>w.bus),nb=ws.filter(w=>!w.bus);
  const dn=nb.filter(w=>!w.net&&w.b-w.a>.5||w.net&&w.b>=w.a),upw=nb.filter(w=>!w.net&&w.a-w.b>.5||w.net&&w.b<w.a);
  // Reihenfolge von außen nach innen wie bisher (kreuzungsarm), Vergabe von innen nach außen
  const order=[...bus,...dn.slice().reverse(),...upw].reverse();
  // Spuren: Spur 0 liegt in festem Abstand vor dem Block, weitere nach außen im gleichen Abstand.
  // Jede Leitung nimmt die blocknächste Spur, auf der sie keine andere Leitung überlappt und möglichst nichts kreuzt
  order.forEach(w=>{w.bys=w.net?w.net.map(n=>n.b):[w.b];w.pys=w.bus?w.bus.map(q=>q.y):[w.a];
    const ys=[...w.pys,...w.bys];w.lo=Math.min(...ys);w.hi=Math.max(...ys)});
  const ins=(y,u)=>y>u.lo+.5&&y<u.hi-.5,placed=[];
  order.forEach(w=>{let best=0,bc=Infinity;
    for(let ln=0;ln<order.length;ln++){let c=0;
      for(const u of placed){if(u.ln===ln){if(w.lo<u.hi+3&&u.lo<w.hi+3||w.pys.some(y=>u.bys.some(z=>Math.abs(y-z)<2))||u.pys.some(y=>w.bys.some(z=>Math.abs(y-z)<2)))c+=1000;continue}
        const [far,near]=ln>u.ln?[w,u]:[u,w];   // far = weiter außen
        c+=far.bys.filter(y=>ins(y,near)).length+near.pys.filter(y=>ins(y,far)).length;
        // gleiche Höhe: Pinleitung der inneren Spur und Blockleitung der äußeren lägen übereinander
        if(near.pys.some(y=>far.bys.some(z=>Math.abs(y-z)<2)))c+=1000;
        if(far.pys.some(y=>near.bys.some(z=>Math.abs(y-z)<2)))c+=50}
      if(c<bc){bc=c;best=ln}if(c===0)break}
    w.ln=best;placed.push(w)});
  const nl=Math.max(0,...order.map(w=>w.ln)),c0=edge+sgn*(lab+8),c1=end-sgn*12,G=nl?Math.min(11,Math.abs(c1-c0)/nl):0;
  order.forEach(w=>w.x=c1-sgn*G*w.ln);
  const dot=(x,y)=>el("circle",{cx:x,cy:y,r:1.8,class:"dot"},g);
  ws.forEach(w=>{const x=w.x;
    if(w.bus){const ys=[...w.bus.map(q=>q.y),w.b],xb=x??(edge+end)/2;
      w.bus.forEach(q=>el("line",{x1:edge,y1:q.y,x2:xb,y2:q.y,class:"w","data-n":q.pin},g));
      const mp=w.bus.map(q=>q.pin).join(",");
      el("line",{x1:xb,y1:Math.min(...ys),x2:xb,y2:Math.max(...ys),class:"w bus","data-pins":mp},g);
      el("line",{x1:xb,y1:w.b,x2:w.end,y2:w.b,class:"w bus","data-pins":mp},g);return}
    if(w.net){const A={class:"w","data-n":w.pin};
      el("line",{x1:edge,y1:w.a,x2:x,y2:w.a,...A},g);el("line",{x1:x,y1:w.lo,x2:x,y2:w.hi,...A},g);
      w.net.forEach(n=>el("line",{x1:x,y1:n.b,x2:n.end,y2:n.b,...A},g));
      // Abzweigpunkt überall, wo mindestens drei Leitungsstücke zusammentreffen (auch Pinleitung, die geradeaus in einen Block weiterläuft)
      [...new Set([w.a,...w.net.map(n=>n.b)])].forEach(y=>{const k=(Math.abs(y-w.a)<.5?1:0)+w.net.filter(n=>Math.abs(n.b-y)<.5).length+(y>w.lo+.5?1:0)+(y<w.hi-.5?1:0);if(k>=3)dot(x,y)});return}
    el("polyline",{points:x==null?`${edge},${w.a} ${w.end},${w.a}`:`${edge},${w.a} ${x},${w.a} ${x},${w.b} ${w.end},${w.b}`,class:"w","data-n":w.pin},g)})}

// ── Eigene Innenschaltungen (statt Funktionsblöcken), wenn die Blockdarstellung die Schaltung nicht trifft
// Aufruf mit Gehäusekanten x0/x1, Pinhöhen yRow(r), Unterkante yb; Leitungen von Pins tragen data-n
const DRAW={};
// Bauteile
const sch={
  w:(g,pts,n)=>el("polyline",{points:pts.map(p=>p.join(",")).join(" "),class:"w",...(n?{"data-n":n}:{})},g),
  dot:(g,x,y)=>el("circle",{cx:x,cy:y,r:1.9,class:"dot"},g),
  res:(g,x,y1,y2,t,na,nb)=>{const h=Math.min(22,y2-y1-8),yc=(y1+y2)/2;sch.w(g,[[x,y1],[x,yc-h/2]],na);sch.w(g,[[x,yc+h/2],[x,y2]],nb);
    el("rect",{x:x-4,y:yc-h/2,width:8,height:h,class:"gate","data-l":"de"},g);
    {let d=`M${x},${yc-h/2}`;for(let k=0;k<6;k++)d+=` L${x+(k%2?-4:4)},${yc-h/2+h*(k+.5)/6}`;d+=` L${x},${yc+h/2}`;el("path",{d,class:"w","data-l":"en"},g)}
    if(t)el("text",{x:x+7,y:yc+3,class:"ep","font-size":7},g).textContent=t},
  gnd:(g,x,y)=>{sch.w(g,[[x,y],[x,y+6]],"gnd");el("line",{x1:x-7,y1:y+6,x2:x+7,y2:y+6,class:"w","data-n":"gnd"},g);
    el("line",{x1:x-4.5,y1:y+9,x2:x+4.5,y2:y+9,class:"w","data-n":"gnd"},g);el("line",{x1:x-2,y1:y+12,x2:x+2,y2:y+12,class:"w","data-n":"gnd"},g)},
  // Komparator / Verstärker: Spitze bei xt, Grundseite bei xb (links oder rechts), Eingänge auf Höhe yA (oben) und yB
  amp:(g,xb,xt,y1,y2,sA,sB,yA,yB,sym="▷")=>{const de=el("g",{"data-l":"de"},g),en=el("g",{"data-l":"en"},g),xl=Math.min(xb,xt);
    el("path",{d:`M${xb},${y1} L${xt},${(y1+y2)/2} L${xb},${y2} Z`,class:"gate"},en);
    el("rect",{x:xl,y:y1,width:Math.abs(xt-xb),height:y2-y1,class:"gate"},de);
    el("text",{x:xl+Math.abs(xt-xb)/2,y:y1+11,"text-anchor":"middle",class:"gsign"},de).textContent=sym;
    const dx=xt>xb?4:-4,an=xt>xb?"start":"end";
    if(sA)el("text",{x:xb+dx,y:yA+3,"text-anchor":an,class:"gsign"},g).textContent=sA;
    if(sB)el("text",{x:xb+dx,y:yB+3,"text-anchor":an,class:"gsign"},g).textContent=sB},
  txt:(g,x,y,t,an="start",fs=7.5)=>label(g,t,x,y,an,fs,"ep"),
  tri:(g,xb,xt,y1,y2,inv=[])=>{el("path",{d:`M${xb},${y1} L${xt},${(y1+y2)/2} L${xb},${y2} Z`,class:"gate"},g);
    const dx=xt>xb?-2.5:2.5;inv.forEach(y=>el("circle",{cx:xb+dx,cy:y,r:2.5,class:"bub"},g))},
  // Gatter auf Gatterebene (Symbol wie gateBox, DE Rechteck / EN Kennform): x = Eingangskante, Eingänge auf Höhe ys,
  // dir = 1 Signalfluss nach rechts, −1 nach links; inv = Eingänge mit Negationskreis. Gibt den Ausgangspunkt zurück
  gate:(g,type,x,ys,{w=26,o={},dir=1,inv=[]}={})=>{const lo=Math.min(...ys),hi=Math.max(...ys),yc=(lo+hi)/2;
    const h=ys.length>1?hi-lo+10:12,bx=dir>0?x:x-w;gateBox(g,type,bx,yc-h/2,w,h,o,dir>0);
    inv.forEach(y=>el("circle",{cx:x-dir*2.5,cy:y,r:2.5,class:"bub"},g));
    const xe=x+dir*w;if(NEG[type])el("circle",{cx:xe+dir*2.5,cy:yc,r:2.5,class:"bub"},g);
    return {x:xe+dir*(NEG[type]?5:0),y:yc}},
  // senkrechte Sammelleitung durch alle Anschlusshöhen, Punkt an inneren Abzweigen
  bus:(g,x,ys,n)=>{const lo=Math.min(...ys),hi=Math.max(...ys);sch.w(g,[[x,lo],[x,hi]],n);
    [...new Set(ys)].forEach(y=>{if(y>lo+.5&&y<hi-.5)sch.dot(g,x,y)})}};
// Freie Höhe für eine waagrechte Leitung suchen: keine fremde Leitung auf (fast) gleicher Höhe im selben x-Bereich
function hLines(){const H=[];return {H,
  add:(y,a,b,n)=>H.push({y,a:Math.min(a,b),b:Math.max(a,b),n}),
  free:(y,a,b,n)=>!H.some(s=>s.n!==n&&Math.abs(s.y-y)<3&&Math.min(Math.max(a,b),s.b)-Math.max(Math.min(a,b),s.a)>-1)}}

// T555(vs, mos): vs = Name der Versorgung in den Teiler-Beschriftungen; mos = Entladetransistor als n-Kanal-MOSFET (CMOS-Timer ICM7555)
const T555=(vs,mos)=>(g,x0,x1,yRow,yb)=>{
  // Wie „Simplified Schematic“ im TI-Datenblatt NE555 (SLFS022), gespiegelt, weil VCC/THRES/CONT im DIP-Gehäuse rechts liegen:
  // Spannungsteiler aus drei gleichen Widerständen (Werte nicht im TI-Bild, daher ohne Beschriftung), Komparatoren, Latch R1/R/S, Ausgang über invertierenden Treiber, Entladetransistor
  const [y1,y2,y3,y4]=[0,1,2,3].map(yRow),W=x1-x0,X=r=>x0+r,w=sch.w;
  const xd=X(W-62),xb=X(W-110),xa=X(W-158),B=5;          // Teiler, Komparator-Eingänge, -Ausgänge, Platz für Kreis
  const n1=y4,n2=y4+37;                                   // Abgriffe ⅔ VCC (= CONT) und ⅓ VCC
  w(g,[[x1,y1],[xd,y1]],8);sch.res(g,xd,y1,y4,"",8,5);sch.res(g,xd,n1,n2,"",5,"n2");sch.res(g,xd,n2,yb-16,"","n2","gnd");sch.gnd(g,xd,yb-16);
  sch.dot(g,xd,n1);sch.dot(g,xd,n2);sch.txt(g,xd-9,n1-5,"2/3 "+vs,"end",6.5);sch.txt(g,xd-9,n2-5,"1/3 "+vs,"end",6.5);
  w(g,[[x1,y4],[xd,y4]],5);
  // Zwei gleich große Komparatoren (Operationsverstärker-Dreieck mit + und −), Eingänge 20 px auseinander
  const opa=(yp,ym)=>{const yc=(yp+ym)/2;sch.tri(g,xb,xa,yc-24,yc+24);
    el("text",{x:xb-4,y:yp+4,"text-anchor":"end",class:"gsign",style:"font-size:13px"},g).textContent="+";
    el("text",{x:xb-4,y:ym+4,"text-anchor":"end",class:"gsign",style:"font-size:13px"},g).textContent="−";return yc};
  // Komparator 1: + THRES, − ⅔ VCC (= CONT) → R
  const xl=xb+14,k1=opa(n1-20,n1);w(g,[[x1,y3],[xl,y3],[xl,n1-20],[xb,n1-20]],6);w(g,[[xd,n1],[xb,n1]],5);
  // Komparator 2: + ⅓ VCC, − TRIG → S
  const t2=n2+20,k2=opa(n2,t2);w(g,[[xd,n2],[xb,n2]],"n2");
  w(g,[[x0,y2],[X(42),y2],[X(42),t2+26],[xl,t2+26],[xl,t2],[xb,t2]],2);
  // Latch: R1 (RESET, low-aktiv), R, S; Ausgang invertiert
  const f1=X(W-258),f2=X(W-202),ft=y3-24,fb=t2+8;
  el("rect",{x:f1,y:ft,width:f2-f1,height:fb-ft,class:"gate"},g);
  w(g,[[xa,k1],[f2,k1]]);sch.txt(g,f2-3,k1+3,"R","end");w(g,[[xa,k2],[f2,k2]]);sch.txt(g,f2-3,k2+3,"S","end");
  w(g,[[x0,y4],[f1-5,y4]],4);el("circle",{cx:f1-2.5,cy:y4,r:2.5,class:"bub"},g);sch.txt(g,f1+3,y4+3,"R1");
  el("circle",{cx:f1-2.5,cy:y3,r:2.5,class:"bub"},g);sch.txt(g,f1+3,y3+3,"Q");
  // Ausgangstreiber mit invertierendem Eingang → OUT
  const xq=X(112);w(g,[[f1-5,y3],[X(84)+B,y3]],"qn");sch.dot(g,xq,y3);
  sch.tri(g,X(84),X(52),y3-12,y3+12,[y3]);w(g,[[X(52),y3],[x0,y3]],3);
  // Entladetransistor: NPN (NE555) bzw. n-Kanal-MOSFET (ICM7555), Steuerung an Q̄, Kollektor/Drain an DISCH, Emitter/Source an Masse
  const by=y1+30,bx=X(126);w(g,[[xq,y3],[xq,by],[bx,by]],"qn");
  if(mos){const t=trSym(g,"nmos",bx+16,by,{},{G:"qn",D:7,S:"gnd"});sch.gnd(g,t.S[0],t.S[1]);
    w(g,[t.D,[X(W-120),t.D[1]],[X(W-120),y2],[x1,y2]],7)}
  else{const kx=bx+13;el("line",{x1:bx,y1:by-9,x2:bx,y2:by+9,class:"w","stroke-width":2,"data-n":"qn"},g);
    w(g,[[bx,by-4],[kx,by-12]],7);w(g,[[bx,by+4],[kx,by+12]],"gnd");
    el("path",{d:`M${kx},${by+12} l-5.5,-0.6 l2.6,-3.6 Z`,class:"dot"},g);sch.gnd(g,kx,by+12);
    w(g,[[kx,by-12],[X(W-120),by-12],[X(W-120),y2],[x1,y2]],7)}
  w(g,[[x0,y1],[X(52),y1]],1);sch.gnd(g,X(52),y1)};
DRAW["555"]=T555("VCC");
DRAW["ICM7555"]=T555("VDD",true);   // Renesas FN2867 Figure 1: gleiche Struktur, Entladung über n-Kanal-MOSFET

// 74121 wie „logic diagram (positive logic)“ im TI-Datenblatt SN74121 (SDLS042A):
// A1, A2 negiert auf ODER, mit B auf UND mit Schmitt-Trigger, Monoflop; Rint (2 kΩ) zwischen Pin 9 und dem Knoten Rext/Cext
DRAW["74121"]=Object.assign((g,x0,x1,yRow)=>{
  const X=d=>x0+d,Y=yRow,w=sch.w;
  const or=sch.gate(g,"or",X(42),[Y(2),Y(3)],{w:30,inv:[Y(2),Y(3)]});
  w(g,[[x0,Y(2)],[X(37),Y(2)]],3);w(g,[[x0,Y(3)],[X(37),Y(3)]],4);
  const and=sch.gate(g,"and",X(92),[or.y,Y(4)],{w:30,o:{st:1}});
  w(g,[[or.x,or.y],[X(92),or.y]],"@t");w(g,[[x0,Y(4)],[X(92),Y(4)]],5);
  // Monoflop: Q̄ und Q links zu Pin 1 und 6, RX/CX und CX rechts zu Pin 11 und 10
  const mx=X(142),mw=84,mt=Y(0)-12,mb=Y(5)+12;
  el("rect",{x:mx,y:mt,width:mw,height:mb-mt,class:"gate"},g);
  el("text",{x:mx+mw/2-6,y:mt+15,"text-anchor":"middle",class:"gsym","font-size":11},g).textContent="1";
  el("path",{d:`M${mx+mw/2},${mt+14} h4 v-8 h6 v8 h4`,class:"w"},g);
  w(g,[[and.x,and.y],[mx,and.y]],"@m");
  el("circle",{cx:mx-2.5,cy:Y(0),r:2.5,class:"bub"},g);w(g,[[x0,Y(0)],[mx-5,Y(0)]],1);sch.txt(g,mx+4,Y(0)+3,"~Q");
  w(g,[[x0,Y(5)],[mx,Y(5)]],6);sch.txt(g,mx+4,Y(5)+3,"Q");
  w(g,[[mx+mw,Y(3)],[x1,Y(3)]],11);sch.txt(g,mx+mw-4,Y(3)+3,"RX/CX","end");
  w(g,[[mx+mw,Y(4)],[x1,Y(4)]],10);sch.txt(g,mx+mw-4,Y(4)+3,"CX","end");
  const xr=x1-72;sch.dot(g,xr,Y(3));sch.res(g,xr,Y(3),Y(4)-4,"2k",11,9);w(g,[[xr,Y(4)-4],[xr,Y(5)],[x1,Y(5)]],9)},
  {P:40,extra:0,bw:330});

// Monoflop-Kasten (IEC): Titel „1⎍“ (nicht nachtriggerbar) bzw. „⎍“ (nachtriggerbar), Anschlüsse links/rechts mit Beschriftung,
// trig = Höhe und Seite des Triggereingangs (dynamischer Eingang ▷), neg = Negationskreis am Rand
sch.mono=(g,x,y1,w,y2,{one=true,trig,ports=[]})=>{el("rect",{x,y:y1,width:w,height:y2-y1,class:"gate"},g);
  const cx=x+w/2;if(one)el("text",{x:cx-6,y:y1+15,"text-anchor":"middle",class:"gsym","font-size":11},g).textContent="1";
  el("path",{d:`M${one?cx:cx-7},${y1+14} h4 v-8 h6 v8 h4`,class:"w"},g);
  if(trig){const L=trig.side==="L",xe=L?x:x+w;el("path",{d:`M${xe},${trig.y-4} l${L?6:-6},4 l${L?-6:6},4`,class:"w"},g)}
  ports.forEach(p=>{const L=p.side==="L",xe=L?x:x+w;if(p.neg)el("circle",{cx:xe+(L?-2.5:2.5),cy:p.y,r:2.5,class:"bub"},g);
    if(p.txt)sch.txt(g,L?x+4:x+w-4,p.y+3,p.txt,L?"start":"end")})};

// 74423 wie „logic diagrams (positive logic) 'LS423“ im TI-Datenblatt SN74LS423 (SDLS175): je Hälfte
// A über Treiber mit negiertem Eingang, UND mit B → dynamischer Triggereingang des nachtriggerbaren Monoflops,
// CLR̄ negiert an R, Ausgänge Q und Q̄ (negiert), Anschlüsse RX/CX und CX
// 74123 wie „logic diagram (positive logic) (each multivibrator) '123, '130, 'LS123“ im TI-Datenblatt SN74LS123 (SDLS043):
// wie 74423, CLR̄ zusätzlich (Abzweigpunkt) als dritter Eingang an das UND – steigende CLR̄-Flanke löst bei A̅ = L, B = H aus
const MONO_AB=(clrTrig)=>(g,x0,x1,yRow)=>{
  const Y=yRow,w=sch.w,G=sch.gate;
  // u = Hälfte, s = 1 (Eingänge links, Zeilen 0–3) bzw. −1 (Eingänge rechts, Zeilen 7–4)
  for(const [u,s] of [[1,1],[2,-1]]){const E=s>0?x0:x1,X=d=>E+s*d,r=k=>Y(s>0?k:7-k);
    const pA=s>0?1:9,pB=s>0?2:10,pR=s>0?3:11,pQn=s>0?4:12,pQ=s>0?13:5,pC=s>0?14:6,pRC=s>0?15:7;
    const bf=G(g,"buf",X(32),[r(0)],{w:20,dir:s,inv:[r(0)]});w(g,[[E,r(0)],[X(27),r(0)]],pA);
    const y3=r(1)+Math.sign(r(2)-r(1))*16,an=G(g,"and",X(66),clrTrig?[r(0),r(1),y3]:[r(0),r(1)],{dir:s});
    w(g,[[bf.x,r(0)],[X(66),r(0)]],"@a"+u);w(g,[[E,r(1)],[X(66),r(1)]],pB);
    if(clrTrig){w(g,[[X(48),r(2)],[X(48),y3],[X(66),y3]],pR);sch.dot(g,X(48),r(2))}
    // beide Monoflops genau übereinander, mittig im Gehäuse
    const bw=80,m=(x1-x0-bw)/2,bx=x0+m,ne=s>0?bx:bx+bw,fe=s>0?bx+bw:bx,top=Math.min(r(0),r(3))-10,bot=Math.max(r(0),r(3))+10,near=s>0?"L":"R",far=s>0?"R":"L";
    w(g,[[an.x,an.y],[ne,an.y]],"@t"+u);
    sch.mono(g,bx,top,bw,bot,{one:false,trig:{y:an.y,side:near},ports:[{y:r(2),side:near,txt:"R",neg:1},{y:r(3),side:near,txt:"~Q",neg:1},
      {y:r(1),side:far,txt:"RX/CX"},{y:r(2),side:far,txt:"CX"},{y:r(3),side:far,txt:"Q"}]});
    w(g,[[E,r(2)],[ne-s*5,r(2)]],pR);w(g,[[E,r(3)],[ne-s*5,r(3)]],pQn);
    const F=s>0?x1:x0;for(const [k,p] of [[1,pRC],[2,pC],[3,pQ]])w(g,[[fe,r(k)],[F,r(k)]],p)}};
DRAW["74423"]=Object.assign(MONO_AB(false),{P:44,extra:0,bw:310});
DRAW["74123"]=Object.assign(MONO_AB(true),{P:44,extra:0,bw:310});

// ── Optokoppler wie das Anschlussbild im Datenblatt (Sharp PC817 „Internal Connection Diagram“, Vishay 4N35, Vishay 6N137)
// LED senkrecht: Anode oben, Kathode unten (Dreieck nach unten, Strich); n = Netze oben/unten
sch.diode=(g,x,y1,y2,na,nb)=>{const yc=(y1+y2)/2;sch.w(g,[[x,y1],[x,yc-6]],na);sch.w(g,[[x,yc+6],[x,y2]],nb);
  el("path",{d:`M${x-7},${yc-6} H${x+7} L${x},${yc+6} Z`,class:"gate"},g);el("line",{x1:x-7,y1:yc+6,x2:x+7,y2:yc+6,class:"w","data-n":nb},g);return yc};
// Lichtpfeile von (x1,y1) nach (x2,y2), zwei parallel im Abstand d
sch.light=(g,x1,y1,x2,y2,d=7)=>{const L=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/L,uy=(y2-y1)/L,nx=-uy*d/2,ny=ux*d/2;
  for(const s of [-1,1]){const a=[x1+s*nx,y1+s*ny],b=[x2+s*nx,y2+s*ny];el("line",{x1:a[0],y1:a[1],x2:b[0],y2:b[1],class:"w"},g);
    el("path",{d:`M${b[0]},${b[1]} l${-ux*5+uy*2.5},${-uy*5-ux*2.5} l${-uy*5},${ux*5} Z`,class:"dot"},g)}};
// NPN-Fototransistor: Basisbalken bei xb, Mitte yc; gibt Kollektor- und Emitterende zurück
sch.npn=(g,xb,yc,nc,ne,nb)=>{el("line",{x1:xb,y1:yc-12,x2:xb,y2:yc+12,class:"w","stroke-width":2,...(nb?{"data-n":nb}:{})},g);
  sch.w(g,[[xb,yc-5],[xb+14,yc-14]],nc);sch.w(g,[[xb,yc+5],[xb+14,yc+14]],ne);
  el("path",{d:`M${xb+14},${yc+14} l-5.6,-0.8 l2.8,-3.9 Z`,class:"dot"},g);return {c:[xb+14,yc-14],e:[xb+14,yc+14]}};
// Transistor nah an der LED (kurze Lichtpfeile), Kollektor/Emitter waagrecht zu den Pins
const OPTO=(base)=>(g,x0,x1,yRow)=>{const Y=yRow,w=sch.w,X=d=>x0+d;
  // LED zwischen A (Zeile 0) und K (Zeile 1)
  const xd=X(46),yc=sch.diode(g,xd,Y(0),Y(1),1,2);w(g,[[x0,Y(0)],[xd,Y(0)]],1);w(g,[[x0,Y(1)],[xd,Y(1)]],2);
  const xb=Math.min(x1-66,xd+96),yt=base?(Y(1)+Y(2))/2:yc;sch.light(g,xd+14,yc-2,xb-8,yt+(base?-2:0));
  const t=sch.npn(g,xb,yt,base?5:4,base?4:3,base?6:null);
  const yC=base?Y(1):Y(0),yE=base?Y(2):Y(1);
  w(g,[t.c,[t.c[0],yC],[x1,yC]],base?5:4);w(g,[t.e,[t.e[0],yE],[x1,yE]],base?4:3);
  // Stromfluss: LED-Strom IF (Eingang A in mA) Anode → Kathode, Kollektorstrom (Ausgang C) Kollektor → Emitter
  fcar(g,[[x0,Y(0)],[xd,Y(0)],[xd,yc-6]],"A");fcar(g,[[xd,yc+6],[xd,Y(1)],[x0,Y(1)]],"A");
  fcar(g,[[x1,yC],[t.c[0],yC],t.c,[xb,yt-5]],"C");fcar(g,[[xb,yt+5],t.e,[t.e[0],yE],[x1,yE]],"C");
  if(base)w(g,[[xb,yt-12],[xb,Y(0)],[x1,Y(0)]],6)};
DRAW["PC817"]=Object.assign(OPTO(false),{P:56,extra:0,bw:210});
DRAW["4N35"]=Object.assign(OPTO(true),{P:56,extra:0,bw:210});
// 6N137: LED, Trennlinie, Licht auf NAND-Gatter; zweiter Eingang VE (Pin 7), negierter Ausgang VO (Pin 6)
DRAW["6N137"]=Object.assign((g,x0,x1,yRow)=>{const Y=yRow,w=sch.w,X=d=>x0+d;
  const xd=X(52),yc=sch.diode(g,xd,Y(1),Y(2),2,3);w(g,[[x0,Y(1)],[xd,Y(1)]],2);w(g,[[x0,Y(2)],[xd,Y(2)]],3);
  fcar(g,[[x0,Y(1)],[xd,Y(1)],[xd,yc-6]],"A");fcar(g,[[xd,yc+6],[xd,Y(2)],[x0,Y(2)]],"A");
  const xm=(x0+x1)/2-6;el("line",{x1:xm,y1:Y(0)-6,x2:xm,y2:Y(3)+6,class:"w","stroke-dasharray":"5 4"},g);
  const xg=x1-96,o=sch.gate(g,"nand",xg,[Y(2)-6,Y(2)+6]);
  sch.light(g,xd+14,yc-4,xg-14,Y(2)+6);w(g,[[xg-12,Y(2)+6],[xg,Y(2)+6]],"@L");
  w(g,[[x1,Y(1)],[xg-22,Y(1)],[xg-22,Y(2)-6],[xg,Y(2)-6]],7);w(g,[[o.x,Y(2)],[x1,Y(2)]],6)},
  {P:44,extra:0,bw:260});

// 7451 wie „logic diagram“ im TI-Datenblatt SN74LS51 (SDLS113): zwei UND-ODER-Invertierer,
// 1Y = ¬(1A·1B·1C + 1D·1E·1F), 2Y = ¬(2A·2B + 2C·2D); Gatter 1 (Eingänge rechts, 1A von links) zeichnet nach links
DRAW["7451"]=Object.assign((g,x0,x1,yRow)=>{
  const Y=yRow,w=sch.w,G=sch.gate,X=d=>x0+d,R=d=>x1-d;
  // Gatter 2: 2A, 2B (Zeilen 1, 2) und 2C, 2D (3, 4) → NOR → 2Y (Pin 6, Zeile 5 links)
  const a1=G(g,"and",X(34),[Y(1),Y(2)]),a2=G(g,"and",X(34),[Y(3),Y(4)]);
  [[2,1],[3,2],[4,3],[5,4]].forEach(([p,k])=>w(g,[[x0,Y(k)],[X(34),Y(k)]],p));
  const n2=G(g,"nor",X(80),[a1.y,a2.y]);w(g,[[a1.x,a1.y],[X(80),a1.y]],"@t21");w(g,[[a2.x,a2.y],[X(80),a2.y]],"@t22");
  w(g,[[n2.x,n2.y],[X(124),n2.y],[X(124),Y(5)],[x0,Y(5)]],6);
  // Gatter 1: 1A (Pin 1, oben links, über alles nach rechts), 1C, 1B (Zeilen 1, 2 rechts); 1F, 1E, 1D (Zeilen 3–5 rechts)
  const yA=Y(0)+16;
  const b1=G(g,"and",R(40),[yA,Y(1),Y(2)],{dir:-1}),b2=G(g,"and",R(40),[Y(3),Y(4),Y(5)],{dir:-1});
  w(g,[[x0,Y(0)],[R(28),Y(0)],[R(28),yA],[R(40),yA]],1);
  [[13,1],[12,2],[11,3],[10,4],[9,5]].forEach(([p,k])=>w(g,[[x1,Y(k)],[R(40),Y(k)]],p));
  const n1=G(g,"nor",R(84),[b1.y,b2.y],{dir:-1});w(g,[[b1.x,b1.y],[R(84),b1.y]],"@t11");w(g,[[b2.x,b2.y],[R(84),b2.y]],"@t12");
  w(g,[[n1.x,n1.y],[R(128),n1.y],[R(128),Y(6)],[x1,Y(6)]],8)},
  {P:40,extra:0,bw:300});



// ── Diskrete Halbleiter: Schaltzeichen Transistor (npn/pnp/nmos/pmos) und Diode
// Transistor in lokalen Koordinaten: Steueranschluss (B/G) bei (−16,0), oberer Anschluss (12,−22), unterer (12,22);
// npn oben C, unten E · pnp oben E, unten C · nmos oben D, unten S · pmos oben S, unten D
const TR_ROLE={npn:{ctl:"B",top:"C",bot:"E"},pnp:{ctl:"B",top:"E",bot:"C"},nmos:{ctl:"G",top:"D",bot:"S"},pmos:{ctl:"G",top:"S",bot:"D"}};
const role=s=>plain(s).replace(/\d+$/,"");
function arrow(g,x1,y1,x2,y2){const L=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/L,uy=(y2-y1)/L,b=6,w=3;
  el("path",{d:`M${x2},${y2} L${x2-ux*b-uy*w},${y2-uy*b+ux*w} L${x2-ux*b+uy*w},${y2-uy*b-ux*w} Z`,class:"dot"},g)}
// zeichnet das Symbol mit Transformation; nets = Netze je Rolle (data-n); gibt Weltkoordinaten der Anschlüsse je Rolle zurück
function trSym(g,kind,cx,cy,{mx=1,my=1,rot=0}={},nets={}){
  const R=TR_ROLE[kind],t=el("g",{transform:`translate(${cx} ${cy}) rotate(${rot}) scale(${mx} ${my})`},g);
  const W=(pts,r)=>el("polyline",{points:pts.map(p=>p.join(",")).join(" "),class:"w",...(nets[r]!=null?{"data-n":nets[r]}:{})},t);
  if(kind==="npn"||kind==="pnp"){W([[-16,0],[0,0]],R.ctl);el("line",{x1:0,y1:-11,x2:0,y2:11,class:"w wb"},t);
    W([[0,-5],[12,-13],[12,-22]],R.top);W([[0,5],[12,13],[12,22]],R.bot);
    if(kind==="npn")arrow(t,0,5,10,11.7);else arrow(t,12,-13,2,-6.3)}
  else{W([[-16,0],[-6,0]],R.ctl);el("line",{x1:-6,y1:-10,x2:-6,y2:10,class:"w"},t);
    [[-12,-6],[-2.5,2.5],[6,12]].forEach(([a,b])=>el("line",{x1:0,y1:a,x2:0,y2:b,class:"w wb"},t));
    W([[0,-9],[12,-9],[12,-22]],R.top);W([[0,9],[12,9],[12,22]],R.bot);
    const sy=kind==="nmos"?9:-9;el("polyline",{points:`0,0 12,0 12,${sy}`,class:"w",...(nets[kind==="nmos"?R.bot:R.top]!=null?{"data-n":nets[kind==="nmos"?R.bot:R.top]}:{})},t);
    if(kind==="nmos")arrow(t,10,0,1.5,0);else arrow(t,2,0,10.5,0)}
  const tf=([x,y])=>{x*=mx;y*=my;if(rot===-90)[x,y]=[y,-x];else if(rot===90)[x,y]=[-y,x];return [cx+x,cy+y]};
  return {[R.ctl]:tf([-16,0]),[R.top]:tf([12,-22]),[R.bot]:tf([12,22])}}
// Diode zwischen (x1,y1) und (x2,y2) (waagrecht oder senkrecht), Anode bei 1; Art: diode, zener, schottky
// Normangabe direkt am Schaltzeichen: deutsch DIN EN 60617, englisch IEEE 315
const normTag=(g,x,y,a="middle")=>bi(g,"DIN EN 60617§IEEE 315",{x,y,"text-anchor":a,class:"trk norm"});
function diodeSym(g,x1,y1,x2,y2,kind,na,nk){const hz=y1===y2,mx=(x1+x2)/2,my=(y1+y2)/2,s=hz?Math.sign(x2-x1):Math.sign(y2-y1),h=7,L=12;
  const P=(a,b)=>hz?[mx+s*a,my+b]:[mx+b,my+s*a],pl=(pts,n,c="w")=>el("polyline",{points:pts.map(p=>p.join(",")).join(" "),class:c,...(n!=null?{"data-n":n}:{})},g);
  pl([[x1,y1],P(-L/2,0)],na);pl([P(L/2,0),[x2,y2]],nk);
  el("path",{d:`M${P(-L/2,-h).join(",")} L${P(L/2,0).join(",")} L${P(-L/2,h).join(",")} Z`,class:"gate"},g);
  const bar=[P(L/2,-h),P(L/2,h)];
  // Kathodenstrich als Pfad (Haken bei Z- und Schottky-Diode)
  const pts=kind==="zener"?[P(L/2-3,-h-2),bar[0],bar[1],P(L/2+3,h+2)]:kind==="schottky"?[P(L/2-4,-h+3),P(L/2-4,-h),bar[0],bar[1],P(L/2+4,h),P(L/2+4,h-3)]:bar;
  el("path",{d:"M"+pts.map(p=>p.join(",")).join(" L"),class:"w"},g)}

// Einreihige Gehäuse mit Transistor (sym): Schaltzeichen statt Block, Leitungen senkrecht zu den Beinchen
function rowTransistor(g,chip,names,xs,top,yb){
  const k=chip.sym,R=TR_ROLE[k],rl=names.map(role),ci=rl.indexOf(R.ctl),nets=Object.fromEntries(rl.map((r,i)=>[r,i+1]));
  const W=(pts,n)=>el("polyline",{points:pts.map(p=>p.join(",")).join(" "),class:"w","data-n":n},g);
  if(rl.length!==3||ci<0)return false;
  if(ci===1){const my=rl[0]===R.top?1:-1,cx=xs(1),cy=yb-44,T=trSym(g,k,cx,cy,{rot:-90,my},nets);
    W([T[rl[1]],[xs(1),yb]],2);W([T[rl[0]],[xs(0),T[rl[0]][1]],[xs(0),yb]],1);W([T[rl[2]],[xs(2),T[rl[2]][1]],[xs(2),yb]],3)}
  else{const mx=ci===0?1:-1,o=2-ci,my=rl[1]===R.bot?1:-1,cx=xs(1)-mx*12,cy=yb-48,T=trSym(g,k,cx,cy,{mx,my},nets);
    W([T[rl[1]],[xs(1),yb]],2);W([T[rl[ci]],[xs(ci),T[rl[ci]][1]],[xs(ci),yb]],ci+1);
    const t=T[rl[o]],yt=t[1]-10;W([t,[t[0],yt],[xs(o),yt],[xs(o),yb]],o+1)}
  names.forEach((s,i)=>label(g,s,xs(i)+4,yb-5,"start",7.5,"ep"));return true}

// SOT-23 (3 Pins) und SOT-23-5/6: Draufsicht, Pin 1 unten links, unten nach rechts, dann oben von rechts nach links
function drawSot(chip,opt={}){
  const names=pinNames(chip),n=names.length,nb=Math.ceil(n/2),nt=n-nb,pitch=n===3?80:46,M=30,bw=Math.max(170,(nb-1)*pitch+70),bh=n===3?120:110,plen=18,top=M;
  const W=bw+2*M,Hh=bh+2*M+8,x0=M,xc=x0+bw/2,yb=top+bh,svg=el("svg",{viewBox:`0 0 ${W} ${Hh}`,class:"chipsvg",role:"img"}),g=el("g",{},svg);
  const io=simInputs(chip),bx=i=>xc+(i-(nb-1)/2)*pitch,tx=j=>nt===1?xc:xc+((nt-1)/2-j)*pitch;   // j: 0 = rechts oben
  const pos=i=>i<nb?{x:bx(i),y:yb,up:false}:{x:tx(i-nb),y:top,up:true};
  el("rect",{x:x0,y:top,width:bw,height:bh,rx:4,class:"body"},g);
  el("circle",{cx:x0+10,cy:yb-10,r:2.6,class:"dot"},g);
  for(let i=0;i<n;i++){const p=pos(i);el("rect",{x:p.x-4,y:p.up?top-plen:yb,width:8,height:plen,class:"pin"+supCls(names[i]),"data-n":i+1},g);
    el("text",{x:p.x,y:p.up?top-plen-5:yb+plen+12,"text-anchor":"middle",class:"pnum"},g).textContent=i+1}
  const Wl=(pts,nn)=>el("polyline",{points:pts.map(q=>q.join(",")).join(" "),class:"w","data-n":nn},g);
  const rl=names.map(role);
  if(chip.sym&&TR_ROLE[chip.sym]&&n===3){const k=chip.sym,R=TR_ROLE[k],my=rl[2]===R.top?1:-1,cx=xc-12,cy=top+bh/2,nets=Object.fromEntries(rl.map((r,i)=>[r,i+1]));
    const T=trSym(g,k,cx,cy,{my},nets),a=T[rl[0]],b=T[rl[1]],c=T[rl[2]];
    Wl([c,[c[0],top]],3);Wl([a,[bx(0),a[1]],[bx(0),yb]],1);Wl([b,[b[0],b[1]+10],[bx(1),b[1]+10],[bx(1),yb]],2);
    names.forEach((s,i)=>{const p=pos(i);label(g,s,p.x+5,p.up?top+11:yb-5,"start",7.5,"ep")})}
  else if(chip.sym==="diode"||chip.sym==="schottky"||chip.sym==="zener"){const nd=top+28,kd=chip.sym;
    // Pin 3 oben ist der Knoten; links Diode Pin 1 → Pin 3 (Anode unten), rechts ggf. Pin 3 → Pin 2
    Wl([[xc,top],[xc,nd]],3);
    if(/^A/.test(rl[0])){Wl([[bx(0),yb],[bx(0),yb-24]],1);diodeSym(g,bx(0),yb-24,bx(0),nd+6,kd,1,3);Wl([[bx(0),nd+6],[bx(0),nd],[xc,nd]],3)}
    if(/^K/.test(rl[1])&&/A/.test(names[2])){Wl([[xc,nd],[bx(1),nd],[bx(1),nd+6]],3);diodeSym(g,bx(1),nd+6,bx(1),yb-24,kd,3,2);Wl([[bx(1),yb-24],[bx(1),yb]],2)}
    sch.dot(g,xc,nd);names.forEach((s,i)=>{const p=pos(i);label(g,s,p.x+5,p.up?top+11:yb-5,"start",7.5,"ep")})}
  else{// Block mit Anschlussnamen an den Pins
    const by=top+26,bb=yb-26,e=(chip.e||[])[0]||[chip.id];el("rect",{x:x0+14,y:by,width:bw-28,height:bb-by,class:"eb"},g);
    bi(g,e[0],{x:xc,y:(by+bb)/2+3,class:"et","text-anchor":"middle"});
    for(let i=0;i<n;i++){const p=pos(i);Wl([[p.x,p.up?top:yb],[p.x,p.up?by:bb]],i+1);label(g,names[i],p.x,p.up?by+10:bb-4,"middle",7.5,"ep")}}
  if(opt.interactive!==false&&SIM[chip.id])makeSim(svg,chip,n,SIM[chip.id]);
  return svg}

// ── RGB-LED (5 mm, gemeinsame Kathode): links Gehäuse mit vier Beinen (Kathode am längsten), rechts drei LED-Zeichen in den Farben
function drawRgb(chip,opt={}){
  const names=pinNames(chip),W=460,Hh=236,svg=el("svg",{viewBox:`0 0 ${W} ${Hh}`,class:"chipsvg",role:"img"});let g=el("g",{},svg);
  const col={R:1,G:5,B:6},xs=[89,103,117,131],kk=names.findIndex(n=>/^K/.test(n));
  // Beinchen mit Nummer und ausgeschriebenem Namen (senkrecht, von oben nach unten lesbar)
  // Gehäuse 1,2-fach um die Unterkante (y 118) vergrößert; Beinchen darunter mit Nummer und farbigem Kurzbuchstaben (waagrecht)
  const SC=.7,sx=x=>110+(x-110)*SC,gb=el("g",{transform:`translate(110 124) scale(${SC}) translate(-110 -118)`},g),LC={R:"--ld1",G:"--ld5",B:"--ld6"};
  // Drähte 0,5 mm (≈ 7 px), deutlich länger als der Körper; die gemeinsame Kathode ist das längste Bein
  xs.forEach((x,i)=>{const X=sx(x),y2=i===kk?186:176;el("line",{x1:X,y1:124,x2:X,y2,class:"leg","data-n":i+1,style:"stroke-width:3.5;stroke-linecap:butt",...(names[i] in (chip.an||{})?{"data-p":i+1}:{})},g);
    el("text",{x:X,y:202,"text-anchor":"middle",class:"pnum"},g).textContent=i+1;
    const t=el("text",{x:X,y:215,"text-anchor":"middle",class:"trl"},g);t.textContent=names[i][0];if(LC[names[i][0]])t.setAttribute("style",`fill:var(${LC[names[i][0]]})`)});
  // 5-mm-Gehäuse in den Proportionen des Originals (Ø 5 mm, Höhe ≈ 8,6 mm, Kragen 5,8 mm), darin das Innenleben:
  // Kathode als Träger mit Reflektorwanne und den drei Chips, Anoden als Pfosten, Bonddrähte von den Chips zu den Pfosten; der Körper zeigt die Mischfarbe (SIM.paint)
  {const g0=g;g=gb;
  // Leuchtschein hinter der Linse wie beim LED-Rechner: Farbe und Stärke setzt die Simulation (SIM.paint)
  {const gid="rgbg"+chip.id.replace(/\W/g,"");g.insertAdjacentHTML("beforeend",`<defs><radialGradient id="${gid}"><stop class="rgbgs0" offset="0" style="stop-opacity:0"/><stop class="rgbgs1" offset=".5" style="stop-opacity:0"/><stop offset="1" style="stop-opacity:0"/></radialGradient></defs><circle class="rgbglow" cx="110" cy="62" r="60" fill="url(#${gid})"/>`)}
  el("path",{d:"M82,118 V50 A28,28 0 0 1 138,50 V118 Z",class:"rgbl"},g);el("rect",{x:77,y:112,width:66,height:7,class:"rgbr"},g);
  const xa=i=>xs[i],kx=xa(kk);
  // wie im Foto (klares 5-mm-Gehäuse): der Kathodenpfosten geht ohne Absatz in einen breiten, silbernen Amboss über (oben fast so breit wie
  // die halbe Linse, rechte Kante fast senkrecht), darauf die drei Chips; die Anodenpfosten sind schmale Drähte, Bonddrähte zu ihren Enden
  const top=72,ph={R:76,G:104,B:84};
  xs.forEach((x,i)=>{if(i!==kk)el("line",{x1:x,y1:118,x2:x,y2:ph[names[i][0]]||90,class:"rgbi"},g)});   // Anodenpfosten
  el("path",{d:`M${kx-3},118 L96,${top} H130 L127,86 L${kx+4},118 Z`,class:"rgbc"},g);   // Kathode mit Amboss
  el("line",{x1:96,y1:top,x2:130,y2:top,class:"rgbe"},g);   // Kante des Ambosses
  ["R","G","B"].forEach((c,j)=>{const x=103+j*8,i=names.indexOf(c),px=xa(i),py=ph[c];el("rect",{x:x-2.5,y:top-4,width:5,height:4,style:`fill:var(--ld${col[c]});stroke:var(--mute);stroke-width:.4`},g);
    el("path",{d:`M${x},${top-4} Q${(x+px)/2},${Math.min(top,py)-16} ${px},${py}`,class:"rgbw"},g)});
  g.appendChild(g.querySelector(".rgbr"));   // Kragen vor Pfosten und Amboss (die Drähte verschwinden darin)
  g=g0}
  bi(g,"längstes Bein§longest leg",{x:150,y:178,class:"tabt","text-anchor":"start"});bi(g,"= Kathode§= cathode",{x:150,y:189,class:"tabt","text-anchor":"start"});
  el("g",{class:"split"},g);   // ab hier rechte Hälfte (Schaltzeichen), siehe balance2 in app.js
  const xk=420,yk=[56,104,152];el("line",{x1:xk,y1:yk[0],x2:xk,y2:200,class:"w","data-n":kk+1},g);
  ["R","G","B"].forEach((c,j)=>{const i=names.indexOf(c),y=yk[j],gs=el("g",{transform:`translate(330 ${y}) scale(1.8)`,style:"--sc:1.8"},g);
    el("line",{x1:236,y1:y,x2:330-6*1.8,y2:y,class:"w","data-n":i+1},g);el("line",{x1:330+6*1.8,y1:y,x2:xk,y2:y,class:"w","data-n":kk+1},g);
    diodeSym(gs,-6,0,6,0,"diode",i+1,kk+1);gs.querySelectorAll("polyline.w").forEach(e=>e.remove());g.appendChild(gs);   // Diode über den Leitungen, damit das grüne Leitungsende nicht vor dem Dreieck liegt
    {const t=gs.querySelector(".gate");if(t){t.setAttribute("style",`fill:var(--ld${col[c]})`);t.classList.add("rgbd");t.dataset.c=c}}
    g.insertAdjacentHTML("beforeend",ledArr(330,y,12*1.8,7*1.8));sch.dot(g,xk,y);
    fcar(g,[[236,y],[330-6*1.8,y]],"I"+c);fcar(g,[[330+6*1.8,y],[xk,y]],"I"+c);
    bi(g,`${i+1} ${({R:"Rot",G:"Grün",B:"Blau"})[c]}§${i+1} ${({R:"Red",G:"Green",B:"Blue"})[c]}`,{x:236,y:y-7,"text-anchor":"start",class:"trn"})});
  fcar(g,[[xk,yk[0]],[xk,yk[1]]],"IR");fcar(g,[[xk,yk[1]],[xk,yk[2]]],"IRG");fcar(g,[[xk,yk[2]],[xk,200]],"IK");
  // Kathode an Masse wie im LED-Rechner (die Simulation rechnet so): Massezeichen am Ende der Sammelleitung, Beschriftung links daneben
  el("path",{d:`M${xk-12},200 h24 M${xk-8},205 h16 M${xk-4},210 h8`,class:"w"},g);
  bi(g,`${kk+1} Kathode§${kk+1} Cathode`,{x:xk-18,y:209,"text-anchor":"end",class:"trn"});
  if(opt.interactive!==false&&SIM[chip.id])makeSim(svg,chip,names.length,SIM[chip.id]);
  return svg}

// ── Potentiometer und Trimmer wie die Transistoren: links das Gehäuse in Vorderansicht (Achse, Schlitz bzw. Spindel) mit Beinchen 1–3,
//    rechts das Schaltzeichen (DE Rechteck, EN Zickzack) mit Ende 3 oben, Anfang 1 unten und Schleifer 2 von links; der Schleifer folgt der Simulation
function drawPot(chip,opt={}){
  const names=pinNames(chip),n=names.length,W=460,Hh=236,svg=el("svg",{viewBox:`0 0 ${W} ${Hh}`,class:"chipsvg",role:"img"}),g=el("g",{},svg);
  const io=simInputs(chip),an=chip.an||{},inp=i=>io.has(i+1)||names[i] in an,kn=chip.knob;
  [85,110,135].forEach((x,i)=>{el("line",{x1:x,y1:130,x2:x,y2:188,class:"leg","data-n":i+1,...(inp(i)?{"data-p":i+1}:{})},g);
    el("text",{x,y:204,"text-anchor":"middle",class:"pnum"},g).textContent=i+1;label(g,names[i],x,217,"middle",10,"trl")});
  // Drehknopf (Achse von vorn mit Strich, Schlitz bzw. Spindelschraube) als Gruppe .potk mit Mittelpunkt; .potind dreht die Simulation mit,
  // Ziehen im Kreis um den Mittelpunkt verstellt die Stellung (SIM.paint)
  let kx,ky,kr;
  if(kn==="shaft"){el("rect",{x:60,y:40,width:100,height:92,rx:3,class:"pkb"},g);[kx,ky,kr]=[110,84,32];el("circle",{cx:kx,cy:ky,r:kr+5,class:"potsh"},g)}
  else if(kn==="slot"){el("rect",{x:68,y:58,width:84,height:74,rx:4,class:"potb"},g);[kx,ky,kr]=[110,95,26]}
  else{el("rect",{x:60,y:48,width:100,height:84,rx:3,class:"potb"},g);[kx,ky,kr]=[78,68,14]}
  const gk=el("g",{class:"potk","data-cx":kx,"data-cy":ky,"data-range":kn==="shaft"?280:kn==="slot"?260:9000},g);
  el("circle",{cx:kx,cy:ky,r:kr,class:kn==="multi"?"potsc":kn==="slot"?"potr":"potkn"},gk);
  if(kn==="shaft")for(let a=0;a<360;a+=20)el("line",{x1:kx+Math.cos(a*Math.PI/180)*(kr-4),y1:ky+Math.sin(a*Math.PI/180)*(kr-4),x2:kx+Math.cos(a*Math.PI/180)*kr,y2:ky+Math.sin(a*Math.PI/180)*kr,class:"pke"},gk);
  const ind=el("g",{class:"potind"},gk);
  if(kn==="shaft")el("line",{x1:kx,y1:ky-6,x2:kx,y2:ky-kr+6,class:"potpt"},ind);else{el("line",{x1:kx,y1:ky-kr+(kn==="slot"?11:4),x2:kx,y2:ky+kr-4,class:"potsl"},ind);   // Schlitz mit Pfeilspitze: zeigt die Stellung
    if(kn==="slot")el("path",{d:`M${kx},${ky-kr+3} l-5,9 h10 z`,class:"potar"},ind)}
  el("g",{class:"split"},g);   // ab hier rechte Hälfte (Schaltzeichen), siehe balance2 in app.js
  const cx=340,cy=110,pin=k=>names.indexOf(k)+1,W2=(pts,nn,c="w")=>el("polyline",{points:pts.map(q=>q.join(",")).join(" "),class:c,"data-n":nn,...(inp(nn-1)?{"data-p":nn}:{})},g);
  const txt=(k,de,en,x,y,a,gg=g)=>bi(gg,`${pin(k)} ${de}§${pin(k)} ${en}`,{x,y,"text-anchor":a,class:"trn"});
  // DIN-Widerstand 26 × 72 (etwa 1 : 2,8), Schleiferpfeil senkrecht auf die Bahn, verschiebbar über ±28
  el("rect",{x:cx-13,y:cy-36,width:26,height:72,class:"gate","data-l":"de"},g);
  {let d=`M${cx},${cy-36}`;for(let k=0;k<8;k++)d+=` L${cx+(k%2?-11:11)},${cy-36+72*(k+.5)/8}`;d+=` L${cx},${cy+36}`;el("path",{d,class:"w","data-l":"en"},g)}
  W2([[cx,cy-36],[cx,cy-96]],pin("CW"));W2([[cx,cy+36],[cx,cy+96]],pin("CCW"));
  fcar(g,[[cx,cy-96],[cx,cy-36]],"Ii");fcar(g,[[cx,cy+36],[cx,cy+96]],"Ic");   // Stromfluss: von CW (U) in die Bahn, über CCW nach Masse
  txt("CW","Ende (CW)","End (CW)",cx+8,cy-86,"start");txt("CCW","Anfang (CCW)","Start (CCW)",cx+8,cy+94,"start");
  normTag(g,cx+22,cy+4,"start");
  const gw=el("g",{class:"potw","data-span":56},g);
  el("polyline",{points:`${cx-120},${cy} ${cx-20},${cy}`,class:"w","data-n":pin("W"),...(inp(pin("W")-1)?{"data-p":pin("W")}:{})},gw);
  el("path",{d:`M${cx-13},${cy} l-10,-5 v10 z`,class:"arr"},gw);fcar(gw,[[cx-24,cy],[cx-120,cy]],"Iw");txt("W","Schleifer","Wiper",cx-120,cy-7,"start",gw);   // Schleiferstrom zur Last
  if(opt.interactive!==false&&SIM[chip.id])makeSim(svg,chip,n,SIM[chip.id]);
  return svg}

// ── NTC, PTC (KTY81) und LDR wie die Transistoren: links das Bauteil mit zwei Beinchen, rechts das Schaltzeichen nach DIN EN 60617
//    (Widerstand mit Kennlinien-Schrägstrich und −ϑ/+ϑ bzw. mit zwei Lichtpfeilen; EN Zickzack)
function drawVar(chip,opt={}){
  const names=pinNames(chip),n=names.length,W=460,Hh=236,svg=el("svg",{viewBox:`0 0 ${W} ${Hh}`,class:"chipsvg",role:"img"}),g=el("g",{},svg),k=chip.sym;
  const io=simInputs(chip),an=chip.an||{},inp=i=>io.has(i+1)||names[i] in an;
  // Maßstab wie im Datenblatt, 9,45 px/mm (Rastermaß 2,54 mm = 24 px): NTC Ø 3,3 mm, SOD70 5,0 × 5,2 mm, LDR Ø 5,1 mm mit 3,4 mm Abstand;
  // der Platin-Chip (2,3 × 2,1 mm) ist dreifach vergrößert
  const lx=k==="ldr"?[94,126]:k==="rtd"?[102,118]:[98,122],ly=k==="ntc"?88:k==="ptc"?112:k==="ldr"?86:118;
  if(k==="rtd")lx.forEach(x=>el("line",{x1:x,y1:ly,x2:x,y2:188,class:"leg thin"},g));
  lx.forEach((x,i)=>{el("line",{x1:x,y1:ly,x2:x,y2:188,class:"leg","data-n":i+1,...(inp(i)?{"data-p":i+1}:{}),...(k==="rtd"?{style:"stroke-width:2"}:{})},g);
    el("text",{x,y:204,"text-anchor":"middle",class:"pnum"},g).textContent=i+1;label(g,names[i],x,217,"middle",10,"trl")});
  if(k==="ntc"){el("ellipse",{cx:110,cy:80,rx:16,ry:19,class:"pkb"},g)}
  else if(k==="ptc"){el("path",{d:"M86,112 V70 Q86,63 93,63 H127 Q134,63 134,70 V112 Z",class:"pkb"},g);el("line",{x1:86,y1:69,x2:134,y2:69,class:"pke"},g)}
  else if(k==="rtd"){el("rect",{x:80,y:56,width:60,height:62,rx:2,class:"rtdb"},g);el("rect",{x:88,y:64,width:44,height:40,class:"rtdm"},g);
    let d="M92,68";for(let j=0;j<6;j++)d+=` H128 v${j%2?-0:0}`;d="";for(let j=0;j<7;j++){const y=68+j*5.5;d+=(j?" L":"M")+`${j%2?128:92},${y} L${j%2?92:128},${y}`}el("path",{d,class:"rtdt"},g);
    bi(g,"3× vergrößert§enlarged 3×",{x:110,y:44,class:"tabt","text-anchor":"middle"})}
  else{el("circle",{cx:110,cy:76,r:24,class:"ldrb"},g);let d="M84,52";for(let j=0;j<7;j++)d+=` H136 v${j%2?-0:0}`;
    d="";for(let j=0;j<7;j++){const y=61+j*5;d+=(j?` L`:`M`)+`${j%2?124:96},${y} L${j%2?96:124},${y}`}el("path",{d,class:"ldrt"},g)}
  el("g",{class:"split"},g);   // ab hier rechte Hälfte (Schaltzeichen), siehe balance2 in app.js
  // Spannungsteiler: Sensor oben (A an U), Knoten B, Festwiderstand RV mit Farbringen nach Masse (Werte aus der Simulation, siehe SIM.paint)
  const cx=330,cy=64,h2=26,yb=118,nx=cx+(k==="ldr"?17:39),W2=(pts,nn)=>el("polyline",{points:pts.map(q=>q.join(",")).join(" "),class:"w","data-n":nn,...(inp(nn-1)?{"data-p":nn}:{})},g);
  el("rect",{x:cx-11,y:cy-h2,width:22,height:2*h2,class:"gate","data-l":"de"},g);   // DIN-Widerstand etwa 1 : 2,4
  {let d=`M${cx},${cy-h2}`;for(let j=0;j<6;j++)d+=` L${cx+(j%2?-9:9)},${cy-h2+2*h2*(j+.5)/6}`;d+=` L${cx},${cy+h2}`;el("path",{d,class:"w","data-l":"en"},g)}
  W2([[cx,cy-h2],[cx,16]],1);W2([[cx,cy+h2],[cx,yb]],2);el("circle",{cx,cy:12,r:4,class:"term"},g);   // Anschlussklemme der Versorgung U
  el("text",{x:cx-10,y:16,"text-anchor":"end",class:"trn vU",style:"font-weight:400"},g);
  el("text",{x:cx+10,y:20,"text-anchor":"start",class:"trn"},g).textContent="1 A";el("text",{x:cx+12,y:yb-6,"text-anchor":"start",class:"trn"},g).textContent="2 B";
  sch.dot(g,cx,yb);el("text",{x:cx+12,y:yb+12,class:"ep vub",style:"font-size:9px"},g);
  // LDR (IEC 60617 S00684 / IEEE 315): zwei parallele Lichtpfeile unter 45°, die Spitzen zeigen auf den Widerstand und enden kurz davor
  if(k==="ldr"){[-8,8].forEach(dy=>{const tx=cx-15,ty=cy+dy;el("line",{x1:tx-28,y1:ty-28,x2:tx-5,y2:ty-5,class:"w"},g);el("path",{d:`M${tx},${ty} l-10,-3.5 l6.5,-6.5 z`,class:"arr"},g)})}
  else{// Schrägstrich über den Körper hinaus; nichtlinear (NTC, PTC) mit waagrechtem Fuß, linear (Pt100) ohne.
    // DE: ϑ und Pfeile (gleichsinnig ↑↑ = PTC, gegensinnig ↓↑ = NTC) wie DIN EN 60617; EN: +t° / −t° wie IEEE 315
    const lin=k==="rtd";el("path",{d:`M${cx-(lin?22:32)},${cy+20} ${lin?"":`H${cx-22}`} L${cx+22},${cy-20}`,class:"w"},g);
    bi(g,"ϑ§"+(k==="ntc"?"−t°":"+t°"),{x:cx-18,y:cy-12,"text-anchor":"end",class:"trn"});
    const ar=(x,up)=>{const y1=cy-4,y2=cy+18;el("line",{x1:x,y1:up?y2:y1,x2:x,y2:up?y1+5:y2-5,class:"w","data-l":"de"},g);
      el("path",{d:up?`M${x},${y1} l-3,7 h6 z`:`M${x},${y2} l-3,-7 h6 z`,class:"arr","data-l":"de"},g)};
    ar(cx+22,k!=="ntc");ar(cx+30,true)}

  // Festwiderstand RV: rechts als Schaltzeichen (DE Rechteck 22 × 52, EN Zickzack), darunter Masse und die Norm;
  // links daneben als Bauteil mit Farbringen (0,25 W, 6,3 mm lang, gleicher Maßstab wie der Sensor), Werte aus der Simulation (SIM.paint)
  const top=140,rb=top+52;
  el("line",{x1:cx,y1:yb,x2:cx,y2:top,class:"w","data-n":2},g);el("line",{x1:cx,y1:rb,x2:cx,y2:214,class:"w"},g);
  fcar(g,[[cx,16],[cx,cy-h2]],"I");fcar(g,[[cx,cy+h2],[cx,top]],"I");fcar(g,[[cx,rb],[cx,214]],"I");   // Stromfluss U → Sensor → RV → Masse
  el("rect",{x:cx-11,y:top,width:22,height:52,class:"gate","data-l":"de"},g);
  {let d=`M${cx},${top}`;for(let j=0;j<6;j++)d+=` L${cx+(j%2?-9:9)},${top+52*(j+.5)/6}`;d+=` L${cx},${rb}`;el("path",{d,class:"w","data-l":"en"},g)}
  el("line",{x1:cx-11,y1:214,x2:cx+11,y2:214,class:"w"},g);el("line",{x1:cx-7,y1:218,x2:cx+7,y2:218,class:"w"},g);el("line",{x1:cx-3,y1:222,x2:cx+3,y2:222,class:"w"},g);
  bi(g,"RV§RV",{x:cx-18,y:164,"text-anchor":"end",class:"trn"});el("text",{x:cx-18,y:177,"text-anchor":"end",class:"ep rvv",style:"font-size:9px"},g);normTag(g,cx+17,top+30,"start");   // gleicher Abstand (6 px) zur Kante des Festwiderstands
  normTag(g,nx,cy+4,"start");   // Norm direkt am Sensor-Schaltzeichen (rechts neben ggf. den Pfeilen)
  const nRV=g.childNodes.length;
  {// oberes Drahtende auf Höhe der Oberkante des Sensors, Beine oben und unten gleich lang
   const yt={ntc:61,ptc:63,ldr:52,rtd:56}[k]||56,L=60,rx=190,ry=(yt+188)/2-L/2,RB=resBody(0,0,L),rid="rv"+chip.id.replace(/\W/g,""),h=L/2.7;
    el("line",{x1:rx,y1:yt,x2:rx,y2:188,class:"leg rvl"},g);
    const rg=el("g",{transform:`translate(${rx} ${ry}) rotate(90)`},g);
    rg.innerHTML=`<defs><clipPath id="${rid}"><path d="${RB}"/></clipPath><linearGradient id="${rid}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--rc9);stop-opacity:.35"/><stop offset=".45" style="stop-color:var(--rc9);stop-opacity:0"/><stop offset="1" style="stop-color:var(--rc0);stop-opacity:.18"/></linearGradient></defs>`+
      `<path class="rvb" d="${RB}"/><g clip-path="url(#${rid})">`+ringF(5).map((f,j)=>`<rect class="rvr" data-r="${j}" x="${(f-RING_W/2)*L}" y="${-h}" width="${RING_W*L}" height="${2*h}"/>`).join("")+
      `<path d="${RB}" fill="url(#${rid}s)"/></g><path class="rve" d="${RB}"/>`;
    bi(g,"RV§RV",{x:rx,y:204,"text-anchor":"middle",class:"pnum"});el("text",{x:rx,y:217,"text-anchor":"middle",class:"trl rvv"},g)}
  {const mk=g.querySelector(":scope>.split");[...g.childNodes].slice(nRV).forEach(e=>g.insertBefore(e,mk))}   // Festwiderstand gehört zur linken Hälfte
  if(opt.interactive!==false&&SIM[chip.id])makeSim(svg,chip,n,SIM[chip.id]);
  return svg}

// ── WS2812B (5050, Draufsicht nach Worldsemi-Datenblatt): weißes Gehäuse mit runder Linse, Pin 1 VDD oben links, 2 DOUT unten links,
//    3 VSS unten rechts (abgeschrägte Ecke), 4 DIN oben rechts; rechts der Baustein mit DIN links, DOUT rechts, VDD oben, VSS unten
function drawWs(chip,opt={}){
  const names=pinNames(chip),n=names.length,W=500,Hh=236,svg=el("svg",{viewBox:`0 0 ${W} ${Hh}`,class:"chipsvg",role:"img"}),g=el("g",{},svg);
  const io=simInputs(chip),an=chip.an||{},inp=i=>io.has(i+1)||names[i] in an,x0=60,y0=58,s=120;
  // Gehäuse um die Mitte auf 75 % verkleinert (Gruppe gp); Beschriftungen bleiben in normaler Größe an den umgerechneten Stellen
  const S=.75,qx=x0+s/2,qy=y0+s/2,TX=x=>qx+(x-qx)*S,TY=y=>qy+(y-qy)*S,gp=el("g",{transform:`translate(${qx} ${qy}) scale(${S}) translate(${-qx} ${-qy})`},g);
  [[0,0],[0,1],[1,1],[1,0]].forEach(([c,r],i)=>{const x=c?x0+s:x0-12,y=y0+(r?s-34:10);
    el("rect",{x,y,width:12,height:24,class:"pin","data-n":i+1,...(inp(i)?{"data-p":i+1}:{})},gp);
    el("text",{x:c?TX(x+12)+6:TX(x)-6,y:TY(y+12)+4,"text-anchor":c?"start":"end",class:"pnum"},g).textContent=i+1;
    label(g,names[i],c?TX(x+12)+18:TX(x)-18,TY(y+12)+4,c?"start":"end",10,"trl")});
  // Gehäuse 5 × 5 mm (24 px/mm), weiß mit abgeschrägter Ecke, runde Reflektorwanne mit Verguss; darin drei LED-Chips und der Treiber-IC mit Bonddrähten
  el("path",{d:`M${x0},${y0} H${x0+s} V${y0+s-12} L${x0+s-12},${y0+s} H${x0} Z`,class:"wsb"},gp);
  // Innenleben nach der Herstellerzeichnung (Worldsemi, dort um 180° gedreht): dunkelgrauer Leiterrahmen mit Feldgrenzen, links der Treiber-IC,
  // rechts drei LED-Chips (oben, Mitte rund, unten), weiße Bonddrähte mit Bondpunkten
  const mx=x0+s/2,my=y0+s/2,cid="wsc"+chip.id.replace(/\W/g,"");el("circle",{cx:mx,cy:my,r:50,class:"wsr"},gp);el("circle",{cx:mx,cy:my,r:44,class:"wsin"},gp);
  gp.insertAdjacentHTML("beforeend",`<defs><clipPath id="${cid}"><circle cx="0" cy="0" r="44"/></clipPath></defs>`);
  const gi=el("g",{transform:`translate(${mx} ${my}) rotate(180)`},gp),gc=el("g",{"clip-path":`url(#${cid})`},gi);
  el("path",{d:"M-12,-46 V-14 H-46 M4,-46 V-22 H22 V-46 M-12,46 V14 H-46 M4,46 V22 H22 V46 M30,-46 V-10 H46 M30,46 V10 H46 M14,-10 H30 M14,10 H30 M14,-10 V10",class:"wslf"},gc);
  el("rect",{x:-24,y:-9,width:20,height:18,class:"wsic"},gi);
  el("rect",{x:13,y:-28,width:8,height:6,class:"wsic"},gi);el("rect",{x:13,y:21,width:8,height:6,class:"wsic"},gi);
  el("circle",{cx:22,cy:0,r:5,class:"wsring"},gi);el("circle",{cx:22,cy:0,r:2.6,class:"wsic"},gi);
  [[-20,-6,-30,-30],[-8,-7,8,-34],[-5,-4,15,-25],[-5,-1,20,0],[-5,2,15,24],[-22,4,-34,6],[-14,8,-20,30],[-9,8,-6,32],[19,-25,32,-4],[19,24,34,4]]
    .forEach(([a,b,c,d])=>{el("line",{x1:a,y1:b,x2:c,y2:d,class:"wsbd"},gi);el("circle",{cx:c,cy:d,r:1.4,class:"wsbp"},gi);el("circle",{cx:a,cy:b,r:1,class:"wsbp"},gi)});
  bi(g,"Draufsicht§Top view",{x:qx,y:TY(y0+s)+26,class:"tabt","text-anchor":"middle"});
  bi(g,"Kette: DOUT → DIN der nächsten LED§Chain: DOUT → DIN of the next LED",{x:qx,y:TY(y0+s)+40,class:"tabt","text-anchor":"middle"});
  el("g",{class:"split"},g);   // ab hier rechte Hälfte (Schaltzeichen), siehe balance2 in app.js
  // Schaltzeichen wie in den üblichen Bibliotheken (z. B. Worldsemi/SnapMagic): Kasten mit drei LEDs, Anoden gemeinsam an VDD,
  // Kathoden verbunden (zum Treiber im Inneren); DIN links, DOUT rechts, VSS unten
  const cx=360,cy=118,bw=104,bh=128,bx0=cx-bw/2,by=cy-64,yb=by+22,yk=by+72,yd=by+100,pin=k=>names.indexOf(k)+1,
    W2=(pts,nn)=>el("polyline",{points:pts.map(q=>q.join(",")).join(" "),class:"w","data-n":nn,...(inp(nn-1)?{"data-p":nn}:{})},g);
  const txt=(k,de,en,x,y,a)=>bi(g,`${pin(k)} ${de}§${pin(k)} ${en}`,{x,y,"text-anchor":a,class:"trn"}),inl=(t,x,y,a)=>label(g,t,x,y,a,9,"ep");
  el("rect",{x:bx0,y:by,width:bw,height:bh,class:"eb"},g);bi(g,chip.id,{x:bx0+6,y:by+13,"text-anchor":"start",class:"et"});
  const dx=[-28,0,28],vd=pin("VDD");W2([[cx,by],[cx,yb]],vd);W2([[cx+dx[0],yb],[cx+dx[2],yb]],vd);sch.dot(g,cx,yb);
  [["--ld1","R"],["--ld5","G"],["--ld6","B"]].forEach(([v],j)=>{const x=cx+dx[j];diodeSym(g,x,yb,x,yk,"diode",vd,"@k");
    const t=[...g.querySelectorAll(".gate")].pop();t.setAttribute("style",`fill:var(${v})`);g.insertAdjacentHTML("beforeend",ledArr(x,(yb+yk)/2,12,7,90))});
  W2([[cx+dx[0],yk],[cx+dx[2],yk]],"@k");sch.dot(g,cx,yk);
  W2([[bx0,yd],[bx0-74,yd]],pin("DIN"));inl("DIN",bx0+4,yd+3,"start");txt("DIN","Daten ein","Data in",bx0-4,yd-7,"end");
  W2([[bx0+bw,yd],[bx0+bw+74,yd]],pin("DOUT"));inl("DOUT",bx0+bw-4,yd+3,"end");txt("DOUT","Daten aus","Data out",bx0+bw+74,yd-7,"end");
  W2([[cx,by],[cx,cy-96]],vd);inl("VDD",cx+4,by+11,"start");txt("VDD","Versorgung","Supply",cx+8,cy-86,"start");
  W2([[cx,by+bh],[cx,cy+100]],pin("VSS"));inl("VSS",cx,by+bh-6,"middle");txt("VSS","Masse","Ground",cx+8,cy+98,"start");
  if(opt.interactive!==false&&SIM[chip.id])makeSim(svg,chip,n,SIM[chip.id]);
  return svg}

// ── 7-Segment-Anzeige (SA56-11): links die Front wie das Original (dunkle Fläche, um 8° geneigte Segmente, Dezimalpunkt) mit den
//    zwei Pinreihen oben (10–6) und unten (1–5), je Nummer und Segment; rechts das Schaltbild: acht LEDs mit gemeinsamer Anode.
//    Segmente tragen data-seg (Simulation: leuchten/aus, Antippen schaltet um), Anschlüsse data-n.
function drawSeg(chip,opt={}){
  const names=pinNames(chip),n=names.length,W=500,Hh=236,svg=el("svg",{viewBox:`0 0 ${W} ${Hh}`,class:"chipsvg",role:"img"}),g=el("g",{},svg);
  const io=simInputs(chip),an=chip.an||{},inp=i=>io.has(i+1)||names[i] in an,lab=k=>k==="CA"?"CA":k==="DP"?"dp":k.toLowerCase();
  // Gehäuse 12,7 × 19 mm, Pinreihen im Abstand 15,24 mm, Teilung 2,54 mm (7,5 px/mm)
  const S=7.5,bw=12.7*S,bh=19*S,x0=110-bw/2,y0=118-bh/2,px=j=>110+(j-2)*2.54*S;
  for(let j=0;j<5;j++){const ib=j,it=9-j;   // unten Pin 1–5 von links, oben Pin 10–6 von links
    [[ib,y0+bh,1],[it,y0-8,0]].forEach(([i,y,dn])=>{el("rect",{x:px(j)-2.5,y,width:5,height:8,class:"pin dlead segpin","data-n":i+1,...(inp(i)?{"data-p":i+1}:{})},g);
      const ty=dn?y+20:y-16;el("text",{x:px(j),y:dn?ty:ty+12,"text-anchor":"middle",class:"pnum"},g).textContent=i+1;
      el("text",{x:px(j),y:dn?ty+13:ty-1,"text-anchor":"middle",class:"trl"},g).textContent=lab(names[i])})}
  el("rect",{x:x0,y:y0,width:bw,height:bh,rx:2,class:"segf"},g);
  // Ziffer 14,2 mm hoch, Segmentbreite ≈ 1,4 mm, Neigung 8°
  const h=14.2*S,w=7.6*S,t=1.4*S,t2=t/2,dx=110-w/2+4,dy=118-h/2,gd=el("g",{transform:`translate(${dx} ${dy}) skewX(-8) translate(0 0)`},g);
  const hz=(y,k)=>`<polygon data-seg="${k}" class="sgs" points="${[[t2+1.5,y],[t+1.5,y-t2],[w-t-1.5,y-t2],[w-t2-1.5,y],[w-t-1.5,y+t2],[t+1.5,y+t2]].map(p=>p.join(",")).join(" ")}"/>`;
  const vt=(x,y1,y2,k)=>`<polygon data-seg="${k}" class="sgs" points="${[[x,y1+1.5],[x+t2,y1+t2+1.5],[x+t2,y2-t2-1.5],[x,y2-1.5],[x-t2,y2-t2-1.5],[x-t2,y1+t2+1.5]].map(p=>p.join(",")).join(" ")}"/>`;
  const L=(k,x,y)=>`<text class="segl2" x="${x}" y="${y+2.5}" text-anchor="middle">${k.toLowerCase()}</text>`;
  gd.innerHTML=hz(0,"A")+vt(w-t2,0,h/2,"B")+vt(w-t2,h/2,h,"C")+hz(h,"D")+vt(t2,h/2,h,"E")+vt(t2,0,h/2,"F")+hz(h/2,"G")+
    `<circle data-seg="DP" class="sgs" cx="${w+t}" cy="${h-t2}" r="${t2+1}"/>`+
    L("a",w/2,0)+L("b",w-t2,h/4)+L("c",w-t2,3*h/4)+L("d",w/2,h)+L("e",t2,3*h/4)+L("f",t2,h/4)+L("g",w/2,h/2);
  el("g",{class:"split"},g);   // ab hier rechte Hälfte (Schaltzeichen), siehe balance2 in app.js
  // Schaltbild: gemeinsame Anode oben (Pin 3 und 8), je Segment eine LED nach unten zur Kathode
  // Schaltzeichen wie bei der RGB-LED: Diode vergrößert (×1,3), rot gefüllt solange das Segment leuchtet, zwei parallele Lichtpfeile
  // schräg nach außen rechts neben dem Dreieck, Spitzen wie dort
  const order=["A","B","C","D","E","F","G","DP"],xs=k=>200+k*33,ya=50,yl=127,xe=xs(7)+12,yc=204,ca=[names.indexOf("CA")+1,names.lastIndexOf("CA")+1],ds=1,hl=6*ds;
  // Anodenleitung waagrecht in einem Zug, Beschriftung rechts neben dem Ende
  el("polyline",{points:`${xs(0)},${ya} ${xe},${ya}`,class:"w","data-n":ca[0],fill:"none","stroke-linejoin":"miter","stroke-linecap":"square"},g);
  // Beschriftung wie an den Kathoden: Pinnummern an der Leitung, darüber der Name
  {const t=el("text",{x:xe+6,y:ya+4,"text-anchor":"start",class:"pnum bbx"},g);t.textContent=ca.join(", ")+" ";const n2=el("tspan",{class:"trl"},t);n2.textContent="CA"}   // rechts neben dem Leitungsende
  order.forEach((k,j)=>{const x=xs(j),i=names.indexOf(k),gs=el("g",{transform:`translate(${x} ${yl}) scale(${ds})`},g);
    el("line",{x1:x,y1:ya,x2:x,y2:yl-hl,class:"w","data-n":ca[0]},g);el("line",{x1:x,y1:yl+hl,x2:x,y2:yc,class:"w","data-n":i+1},g);
    diodeSym(gs,0,-6,0,6,"diode",ca[0],i+1);gs.querySelectorAll("polyline.w").forEach(e=>e.remove());g.appendChild(gs);
    const tri=gs.querySelector(".gate");if(tri){tri.setAttribute("data-seg",k);tri.classList.add("segled")}
    el("rect",{x:x-14,y:yl-14,width:34,height:28,class:"seghit","data-seg":k},g);   // größere Klickfläche um Dreieck und Pfeile
    g.insertAdjacentHTML("beforeend",ledArr(x,yl,12*ds,7*ds,90));
    el("text",{x,y:yc+14,"text-anchor":"middle",class:"pnum"},g).textContent=i+1;
    el("text",{x,y:yc+27,"text-anchor":"middle",class:"trl"},g).textContent=lab(k)});
  // Stromfluss: vom Anodenpin über die Sammelleitung (Abschnitt k trägt die Ströme der Segmente 0…k), je Segment zur Kathode
  order.forEach((k,j)=>{fcar(g,[[j===7?xe:xs(j+1),ya],[xs(j),ya]],"b"+j);
    fcar(g,[[xs(j),ya],[xs(j),yl-hl]],"s"+k);fcar(g,[[xs(j),yl+hl],[xs(j),yc]],"s"+k)});
  order.forEach((k,j)=>{if(j)sch.dot(g,xs(j),ya)});   // Abzweigpunkte zuletzt (über den Leitungen); links ist eine Ecke
  // keine Normangabe: bei acht gleichen LEDs ist sie überflüssig (Norm steht bei den Einzelschaltzeichen)
  if(opt.interactive!==false&&SIM[chip.id])makeSim(svg,chip,n,SIM[chip.id]);
  return svg}

// ── 16-Segment-Anzeige (Kingbright PSA05-11EWA): links die Front wie im Datenblatt (Gehäuse 16 × 25 mm, Ziffer 12,7 mm hoch, um 10°
//    geneigt, Segmente A/B oben, C/D rechts, E/F unten, G/H links, K/M/N oben innen, U/P Mitte, T/S/R unten innen, Dezimalpunkt),
//    Pins 1–9 links von oben, 18–10 rechts von oben (Draufsicht); rechts das Schaltbild: 17 LEDs an der gemeinsamen Anode,
//    A–K oberhalb, M–DP unterhalb der Anodenleitung (Kathoden nach außen). data-seg wie bei der 7-Segment-Anzeige.
const SEG16=["A","B","C","D","E","F","G","H","K","M","N","P","R","S","T","U","DP"];
function drawSeg16(chip,opt={}){
  const names=pinNames(chip),n=names.length,W=560,Hh=250,svg=el("svg",{viewBox:`0 0 ${W} ${Hh}`,class:"chipsvg",role:"img"}),g=el("g",{},svg);
  const io=simInputs(chip),an=chip.an||{},inp=i=>io.has(i+1)||names[i] in an,lab=k=>k==="CA"?"CA":k==="DP"?"dp":k;
  const S=7.5,bw=16*S,bh=25*S,cx=110,cy=125,x0=cx-bw/2,y0=cy-bh/2,py=j=>cy+(j-4)*2.54*S;
  for(let j=0;j<9;j++)[[j,x0-8,-1],[17-j,x0+bw,1]].forEach(([i,x,d])=>{
    el("rect",{x,y:py(j)-2.5,width:8,height:5,class:"pin dlead segpin","data-n":i+1,...(inp(i)?{"data-p":i+1}:{})},g);
    const xn=d<0?x-4:x+12;el("text",{x:xn,y:py(j)+3.5,"text-anchor":d<0?"end":"start",class:"pnum"},g).textContent=i+1;
    el("text",{x:xn+d*20,y:py(j)+3.5,"text-anchor":d<0?"end":"start",class:"trl"},g).textContent=lab(names[i])});
  el("rect",{x:x0,y:y0,width:bw,height:bh,rx:2,class:"segf"},g);
  const h=12.7*S,w=7.6*S,t=1.1*S,t2=t/2,q=1.4,gd=el("g",{transform:`translate(${cx-w/2+8} ${cy-h/2-4}) skewX(-10)`},g),P=a=>a.map(p=>p.map(v=>v.toFixed(1)).join(",")).join(" ");
  const hz=(x1,x2,y,k)=>`<polygon data-seg="${k}" class="sgs" points="${P([[x1+q,y],[x1+t2+q,y-t2],[x2-t2-q,y-t2],[x2-q,y],[x2-t2-q,y+t2],[x1+t2+q,y+t2]])}"/>`;
  const vt=(x,y1,y2,k)=>`<polygon data-seg="${k}" class="sgs" points="${P([[x,y1+q],[x+t2,y1+t2+q],[x+t2,y2-t2-q],[x,y2-q],[x-t2,y2-t2-q],[x-t2,y1+t2+q]])}"/>`;
  const dg=(a,b,k)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],nn=[-u[1]*t*.27,u[0]*t*.27];
    return `<polygon data-seg="${k}" class="sgs" points="${P([[a[0]+nn[0],a[1]+nn[1]],[b[0]+nn[0],b[1]+nn[1]],[b[0]-nn[0],b[1]-nn[1]],[a[0]-nn[0],a[1]-nn[1]]])}"/>`};
  const m=w/2,hm=h/2,ix=t*1.25,iy=t*1.15,cx2=t2*1.7,cy2=t2*1.6;
  const L=(k,x,y)=>`<text class="segl2" x="${x.toFixed(1)}" y="${(y+2.5).toFixed(1)}" text-anchor="middle">${k}</text>`;
  gd.innerHTML=hz(t2,m,0,"A")+hz(m,w-t2,0,"B")+vt(w-t2,0,hm,"C")+vt(w-t2,hm,h,"D")+hz(m,w-t2,h,"E")+hz(t2,m,h,"F")+vt(t2,hm,h,"G")+vt(t2,0,hm,"H")+
    dg([ix,iy],[m-cx2,hm-cy2],"K")+vt(m,0,hm,"M")+dg([w-ix,iy],[m+cx2,hm-cy2],"N")+hz(m,w-t2,hm,"P")+dg([w-ix,h-iy],[m+cx2,hm+cy2],"R")+
    vt(m,hm,h,"S")+dg([ix,h-iy],[m-cx2,hm+cy2],"T")+hz(t2,m,hm,"U")+`<circle data-seg="DP" class="sgs" cx="${(w+t*1.1).toFixed(1)}" cy="${(h+t*.2).toFixed(1)}" r="${(t2+1).toFixed(1)}"/>`+
    L("A",m/2+t2/2,0)+L("B",m+m/2-t2/2,0)+L("C",w-t2,hm/2)+L("D",w-t2,hm*1.5)+L("E",m+m/2-t2/2,h)+L("F",m/2+t2/2,h)+L("G",t2,hm*1.5)+L("H",t2,hm/2)+
    L("M",m,hm/2)+L("S",m,hm*1.5)+L("K",(ix+m-cx2)/2,(iy+hm-cy2)/2)+L("N",(w-ix+m+cx2)/2,(iy+hm-cy2)/2)+L("T",(ix+m-cx2)/2,(h-iy+hm+cy2)/2)+L("R",(w-ix+m+cx2)/2,(h-iy+hm+cy2)/2)+L("U",m/2+t2/2,hm)+L("P",m+m/2-t2/2,hm);
  el("g",{class:"split"},g);
  // Schaltbild: Anodenleitung waagrecht, A–K nach oben (Kathode oben), M–DP nach unten (Kathode unten)
  const up=SEG16.slice(0,9),dn=SEG16.slice(9),xs=j=>270+j*33,ya=125,ca=names.indexOf("CA")+1,xe=xs(8)+12;
  el("polyline",{points:`${xs(0)},${ya} ${xe},${ya}`,class:"w","data-n":ca,fill:"none","stroke-linejoin":"miter","stroke-linecap":"square"},g);
  {const tt=el("text",{x:xe+6,y:ya+4,"text-anchor":"start",class:"pnum bbx"},g);tt.textContent=ca+" ";const n2=el("tspan",{class:"trl"},tt);n2.textContent="CA"}
  const led=(k,x,dir)=>{const i=names.indexOf(k),yl=ya+dir*46,yc=ya+dir*82,hl=6,gs=el("g",{transform:`translate(${x} ${yl})${dir<0?" rotate(180)":""}`},g);
    el("line",{x1:x,y1:ya,x2:x,y2:yl-dir*hl,class:"w","data-n":ca},g);el("line",{x1:x,y1:yl+dir*hl,x2:x,y2:yc,class:"w","data-n":i+1},g);
    diodeSym(gs,0,-6,0,6,"diode",ca,i+1);gs.querySelectorAll("polyline.w").forEach(e=>e.remove());g.appendChild(gs);
    const tri=gs.querySelector(".gate");if(tri){tri.setAttribute("data-seg",k);tri.classList.add("segled")}
    el("rect",{x:x-14,y:yl-14,width:34,height:28,class:"seghit","data-seg":k},g);
    g.insertAdjacentHTML("beforeend",ledArr(x,yl,12,7,90));
    const yn=dir>0?yc+14:yc-17;el("text",{x,y:yn,"text-anchor":"middle",class:"pnum"},g).textContent=i+1;
    el("text",{x,y:dir>0?yn+13:yn-13,"text-anchor":"middle",class:"trl"},g).textContent=lab(k);
    fcar(g,[[x,ya],[x,yl-dir*hl]],"s"+k);fcar(g,[[x,yl+dir*hl],[x,yc]],"s"+k)};
  up.forEach((k,j)=>led(k,xs(j),-1));dn.forEach((k,j)=>led(k,xs(j),1));
  for(let j=0;j<9;j++)fcar(g,[[j===8?xe:xs(j+1),ya],[xs(j),ya]],"b"+j);
  for(let j=1;j<9;j++)sch.dot(g,xs(j),ya);
  if(opt.interactive!==false&&SIM[chip.id])makeSim(svg,chip,n,SIM[chip.id]);
  return svg}

// ── Dioden wie die Transistoren: links das Gehäuse (axial mit Kathodenring, SMA bzw. SOT-23) mit Beinchen, Nummer und Kurzname,
//    rechts das Schaltzeichen mit Leitungen und Beschriftung „Pin Name“ (BAV99: zwei Dioden in Reihe mit Mittelanschluss)
const DIODE_ROLE=n=>/^A/.test(n)?["Anode","Anode"]:/^K\d?A/.test(n)?["Mitte (K1/A2)","Centre (K1/A2)"]:/^K/.test(n)?["Kathode","Cathode"]:["nicht belegt","not connected"];
// ── Kleingehäuse in echten Proportionen (Maße nach JEDEC), gemeinsam für Transistoren, Dioden und Regler.
//    pa(i) = zusätzliche Attribute des Anschlusses i (z. B. data-p); Rückgabe: x der Anschlüsse für die Beschriftung
// SOT-23 (Draufsicht, 30 px/mm): Körper 2,9 × 1,3 mm, Anschlüsse 0,4 mm breit, 0,55 mm sichtbar, Teilung 0,95 mm
function pkSOT23(g,id,pa=()=>({})){
  el("rect",{x:66.5,y:80.5,width:87,height:39,rx:2,class:"pkb"},g);
  const P=[[81.5,119.5],[138.5,119.5],[110,64]];
  P.forEach(([x,y],i)=>el("rect",{x:x-6,y,width:12,height:16.5,rx:1,class:"pin dlead","data-n":i+1,...pa(i)},g));
  el("text",{x:110,y:103.5,"text-anchor":"middle",class:"pkt","font-size":id.length>6?9:10},g).textContent=id;
  return P.map(q=>q[0])}
// SOT-223 (Draufsicht, 16 px/mm): Körper 6,5 × 3,5 mm, Anschlüsse 0,7 mm breit, Teilung 2,3 mm, Fahne 3,0 mm breit
function pkSOT223(g,id,pa=()=>({})){
  el("rect",{x:86,y:46,width:48,height:28,rx:1,class:"tab"},g);
  el("rect",{x:58,y:72,width:104,height:56,rx:2,class:"pkb"},g);
  const X=[73.2,110,146.8];X.forEach((x,i)=>el("rect",{x:x-5.5,y:128,width:11,height:28,rx:1,class:"pin dlead","data-n":i+1,...pa(i)},g));
  el("text",{x:110,y:104,"text-anchor":"middle",class:"pkt","font-size":11},g).textContent=id;
  return X}
// TO-92 (Vorderansicht auf die flache Seite, 13,3 px/mm): 4,8 × 4,8 mm, Drähte 0,45 mm, Teilung 1,27 mm, auf 2,54 mm gebogen
function pkTO92(g,id,pa=()=>({})){
  el("path",{d:"M78,112 V52 Q78,44 86,44 H134 Q142,44 142,52 V112 Z",class:"pkb"},g);el("line",{x1:80,y1:52,x2:140,y2:52,class:"pke"},g);
  const m=id.match(/^([A-Z]+)(\d.*)$/),parts=m&&id.length>4?[m[1],m[2]]:[id];
  parts.forEach((t,j)=>el("text",{x:110,y:82+(j-(parts.length-1)/2)*13,"text-anchor":"middle",class:"pkt","font-size":10},g).textContent=t);
  const A=[93,110,127],B=[76,110,144];
  A.forEach((a,i)=>el("polyline",{points:`${a},112 ${a},128 ${B[i]},146 ${B[i]},188`,class:"leg","data-n":i+1,style:"stroke-width:6;stroke-linecap:butt",...pa(i)},g));
  return B}

function drawDiode(chip,opt={}){
  const names=pinNames(chip),n=names.length,pk=chip.pk,k=chip.sym,W=460,Hh=236,svg=el("svg",{viewBox:`0 0 ${W} ${Hh}`,class:"chipsvg",role:"img"}),g=el("g",{},svg);
  const lab=(x,y,i,an="middle")=>{el("text",{x,y,"text-anchor":an,class:"pnum"},g).textContent=i+1;label(g,names[i],x,y+13,an,10,"trl")};
  const name=(x,y,sz=11,cls="pkt")=>el("text",{x,y,"text-anchor":"middle",class:cls,"font-size":sz},g).textContent=chip.id;
  if(pk==="SOT-23"){pkSOT23(g,chip.id).forEach((x,i)=>lab(x,i<2?156:31,i))}
  else{// axial bzw. SMA: Anschlüsse waagrecht, Kathodenring rechts. Maßstäblich nach Datenblatt (16 px/mm):
    // DO-35 Glas 4,0 × Ø 1,85 mm, Draht 0,5 mm · DO-41 4,8 × Ø 2,6 mm, Draht 0,8 mm · DO-201AD 8,5 × Ø 5,1 mm, Draht 1,25 mm · SMA 4,3 × 2,6 mm
    const S=16,D={"DO-35":[4,1.85,.5],"DO-41":[4.8,2.6,.8],"DO-201AD":[8.5,5.1,1.25],"SMA":[4.3,2.6,0]}[pk]||[4.8,2.6,.8];
    const smd=pk==="SMA",glass=pk==="DO-35",L=D[0]*S,H=D[1]*S,cx=110,cy=100,x0=cx-L/2,y0=cy-H/2;
    if(smd){[[x0-7,1],[cx+L/2-1,2]].forEach(([x,i])=>el("rect",{x,y:cy-9,width:8,height:18,rx:1,class:"pin dlead","data-n":i},g))}
    else{const sw=`stroke-width:${(D[2]*S).toFixed(1)}`;el("line",{x1:22,y1:cy,x2:cx,y2:cy,class:"leg","data-n":1,style:sw},g);el("line",{x1:cx,y1:cy,x2:198,y2:cy,class:"leg","data-n":2,style:sw},g)}
    if(glass){// Glaskörper durchsichtig, darin der rotbraune Kern mit Chip in der Mitte, schwarzer Kathodenring außen
      el("rect",{x:x0,y:y0,width:L,height:H,rx:H*.42,class:"dglass"},g);
      el("rect",{x:x0+L*.1,y:y0+H*.14,width:L*.36,height:H*.72,rx:2,class:"dcore"},g);el("rect",{x:x0+L*.52,y:y0+H*.14,width:L*.38,height:H*.72,rx:2,class:"dcore"},g);
      el("rect",{x:x0+L*.7,y:y0+.6,width:L*.2,height:H-1.2,class:"dring"},g);
      el("line",{x1:x0+L*.14,y1:y0+H*.24,x2:x0+L*.86,y2:y0+H*.24,class:"dhl"},g)}
    else{// Kunststoff schwarz, grauer Kathodenring, Typ aufgedruckt
      el("rect",{x:x0,y:y0,width:L,height:H,rx:smd?2:H*.16,class:"depo"},g);
      el("rect",{x:x0+L*(smd?.8:.78),y:y0,width:L*(smd?.08:.12),height:H,class:"dband"},g);
      el("line",{x1:x0+L*.06,y1:y0+H*.18,x2:x0+L*.74,y2:y0+H*.18,class:"dhl dim"},g);
      el("text",{x:x0+L*.4,y:cy+(L>90?5:3.8),"text-anchor":"middle",class:"dprn","font-size":L>90?15:smd?10:11},g).textContent=chip.id}
    const xa=smd?x0-3:26,xk=smd?cx+L/2+3:194;lab(xa,cy+30,0);lab(xk,cy+30,1);
    bi(g,"Ring = Kathode§Band = cathode",{x:cx,y:cy+Math.max(H/2,18)+(smd?48:44),class:"tabt","text-anchor":"middle"})}
  g.querySelectorAll(".leg").forEach(e=>g.insertBefore(e,g.firstChild));
  el("g",{class:"split"},g);   // ab hier rechte Hälfte (Schaltzeichen), siehe balance2 in app.js
  // Schaltzeichen, 1,8-fach wie bei den Transistoren; Leitungen außen in normaler Stärke
  const y=104,x0=248,x1=W-10,sc=1.8,txt=(i,x,yy,an)=>{const [de,en]=DIODE_ROLE(names[i]);bi(g,`${i+1} ${de}§${i+1} ${en}`,{x,y:yy,"text-anchor":an,class:"trn"})};
  const big=(cx,na,nk)=>{const gs=el("g",{transform:`translate(${cx} ${y}) scale(${sc})`,style:`--sc:${sc}`},g);diodeSym(gs,-6,0,6,0,k,na,nk);gs.querySelectorAll("polyline.w").forEach(e=>e.remove())};
  const wl=(xa,xb,nn)=>el("line",{x1:xa,y1:y,x2:xb,y2:y,class:"w","data-n":nn},g);
  if(names.length===3&&/^K\d?A/.test(names[2])){const xm=(x0+x1)/2,c1=(x0+xm)/2,c2=(xm+x1)/2;   // BAV99: 1 → D1 → 3 (Mitte) → D2 → 2
    wl(x0,c1-6*sc,1);big(c1,1,3);wl(c1+6*sc,xm,3);wl(xm,c2-6*sc,3);big(c2,3,2);wl(c2+6*sc,x1,2);
    el("line",{x1:xm,y1:y,x2:xm,y2:y-60,class:"w","data-n":3},g);sch.dot(g,xm,y);
    txt(0,x0,y+22,"start");txt(1,x1,y+22,"end");txt(2,xm+7,y-50,"start")}
  else{const ia=names.findIndex(s=>/^A/.test(s)),ik=names.findIndex(s=>/^K/.test(s)),c=(x0+x1)/2;wl(x0,c-6*sc,ia+1);big(c,ia+1,ik+1);wl(c+6*sc,x1,ik+1);
    fcar(g,[[x0,y],[c-6*sc,y]],"I");fcar(g,[[c+6*sc,y],[x1,y]],"I");   // Stromfluss: positiv = Durchlass (Anode → Kathode)
    txt(ia,x0,y-8,"start");txt(ik,x1,y-8,"end")}   // nicht belegter Pin (NC) nur in Pinbelegung und Text, nicht im Schaltbild
  el("text",{x:(x0+x1)/2,y:y+46,"text-anchor":"middle",class:"trk"},g).textContent={diode:"DIODE",schottky:"SCHOTTKY",zener:"Z-DIODE"}[k]||"";
  normTag(g,(x0+x1)/2,y+60);
  if(opt.interactive!==false&&SIM[chip.id])makeSim(svg,chip,n,SIM[chip.id]);
  return svg}

// Axiale Dioden (DO-35, DO-41, DO-201AD) und SMA: Gehäuse mit Kathodenring rechts, Schaltzeichen darüber
function drawAxial(chip,opt={}){
  const names=pinNames(chip),n=2,pk=chip.pk,smd=pk==="SMA",L=smd?70:pk==="DO-35"?60:pk==="DO-201AD"?96:80,H=smd?40:pk==="DO-35"?20:pk==="DO-201AD"?36:28;
  const W=330,M=20,cx=W/2,yb=96,ys=40,Hh=yb+H/2+40,svg=el("svg",{viewBox:`0 0 ${W} ${Hh}`,class:"chipsvg",role:"img"}),g=el("g",{},svg);
  const xa=M+22,xk=W-M-22;
  el("rect",{x:xa-14,y:yb-3.5,width:14,height:7,class:"pin","data-n":1},g);el("rect",{x:xk,y:yb-3.5,width:14,height:7,class:"pin","data-n":2},g);
  el("line",{x1:xa,y1:yb,x2:cx-L/2,y2:yb,class:"w","data-n":1},g);el("line",{x1:cx+L/2,y1:yb,x2:xk,y2:yb,class:"w","data-n":2},g);
  el("rect",{x:cx-L/2,y:yb-H/2,width:L,height:H,rx:smd?3:H/2.6,class:pk==="DO-35"?"body glass":"body"},g);
  el("rect",{x:cx+L/2-(smd?12:14),y:yb-H/2,width:smd?7:8,height:H,class:"band"},g);
  // Schaltzeichen über dem Gehäuse, mit den Anschlüssen verbunden
  el("polyline",{points:`${xa+8},${yb} ${xa+8},${ys} ${cx-30},${ys}`,class:"w","data-n":1},g);
  el("polyline",{points:`${cx+30},${ys} ${xk-8},${ys} ${xk-8},${yb}`,class:"w","data-n":2},g);
  sch.dot(g,xa+8,yb);sch.dot(g,xk-8,yb);diodeSym(g,cx-30,ys,cx+30,ys,chip.sym,1,2);
  label(g,names[0],xa-7,yb-8,"middle",8,"pn");label(g,names[1],xk+7,yb-8,"middle",8,"pn");
  el("text",{x:xa-7,y:yb+16,"text-anchor":"middle",class:"pnum"},g).textContent=1;el("text",{x:xk+7,y:yb+16,"text-anchor":"middle",class:"pnum"},g).textContent=2;
  bi(g,"Ring = Kathode§Band = cathode",{x:cx+L/2-8,y:yb+H/2+14,class:"tabt","text-anchor":"middle"});
  if(opt.interactive!==false&&SIM[chip.id])makeSim(svg,chip,n,SIM[chip.id]);
  return svg}

// TO-3 (Ansicht von unten): Flansch mit zwei Befestigungslöchern, Basis und Emitter als Stifte, Gehäuse = Kollektor
function drawTO3(chip,opt={}){
  const names=pinNames(chip),W=360,Hh=240,cx=W/2,cy=100,svg=el("svg",{viewBox:`0 0 ${W} ${Hh}`,class:"chipsvg",role:"img"}),g=el("g",{},svg);
  el("path",{d:`M${cx-150},${cy} C${cx-150},${cy-40} ${cx-90},${cy-62} ${cx},${cy-80} C${cx+90},${cy-62} ${cx+150},${cy-40} ${cx+150},${cy} C${cx+150},${cy+40} ${cx+90},${cy+62} ${cx},${cy+80} C${cx-90},${cy+62} ${cx-150},${cy+40} ${cx-150},${cy} Z`,class:"tab","data-n":"case"},g);
  el("circle",{cx:cx-118,cy,r:9,class:"hole"},g);el("circle",{cx:cx+118,cy,r:9,class:"hole"},g);
  el("circle",{cx,cy,r:62,class:"body"},g);
  const pB=[cx-22,cy+34],pE=[cx+22,cy+34],k=chip.sym,R=TR_ROLE[k],nets={[R.ctl]:1,E:2,C:"case"};
  const T=trSym(g,k,cx-6,cy-8,{my:R.top==="C"?1:-1},nets);
  const W2=(pts,nn)=>el("polyline",{points:pts.map(q=>q.join(",")).join(" "),class:"w","data-n":nn},g);
  W2([T.B,[pB[0],T.B[1]],pB],1);W2([T.E,[pE[0],T.E[1]],pE],2);W2([T.C,[T.C[0],cy-62]],"case");sch.dot(g,T.C[0],cy-62);
  [pB,pE].forEach((p,i)=>{el("circle",{cx:p[0],cy:p[1],r:5,class:"pin","data-n":i+1},g);
    el("text",{x:p[0],y:p[1]+19,"text-anchor":"middle",class:"pnum"},g).textContent=i+1;label(g,names[i],p[0]+(i?9:-9),p[1]+4,i?"start":"end",8,"pn")});
  bi(g,"Gehäuse = Kollektor (C)§Case = collector (C)",{x:cx,y:Hh-22,class:"tabt","text-anchor":"middle"});
  bi(g,"Ansicht von unten§Bottom view",{x:cx,y:Hh-6,class:"tabt","text-anchor":"middle"});
  if(opt.interactive!==false&&SIM[chip.id])makeSim(svg,chip,2,SIM[chip.id]);
  return svg}

// SOIC-8-MOSFET (S S S G | D D D D): Source-Sammelleitung links, Drain-Sammelleitung rechts, Gate unten links
const mosSO8=chip=>Object.assign((g,x0,x1,yRow)=>{const k=chip.sym,R=TR_ROLE[k],nm=pinNames(chip),rl=nm.map(role);
  const cx=(x0+x1)/2,cy=(yRow(1)+yRow(2))/2,my=R.top==="S"?1:-1,T=trSym(g,k,cx,cy,{my},{S:1,G:4,D:5});
  const W=(pts,nn)=>el("polyline",{points:pts.map(q=>q.join(",")).join(" "),class:"w","data-n":nn},g);
  const S=[0,1,2,3].filter(i=>rl[i]==="S"),G=rl.indexOf("G"),xs=x0+44,xd=x1-44,D=[4,5,6,7].filter(i=>rl[i]==="D");
  S.forEach(i=>W([[x0,yRow(i)],[xs,yRow(i)]],i+1));sch.bus(g,xs,S.map(yRow),1);
  W([[xs,yRow(S[0])],[T.S[0],yRow(S[0])],T.S],1);
  W([[x0,yRow(G)],[T.G[0]-14,yRow(G)],[T.G[0]-14,T.G[1]],T.G],G+1);
  D.forEach(i=>W([[x1,yRow(8-1-i)],[xd,yRow(8-1-i)]],i+1));sch.bus(g,xd,D.map(i=>yRow(7-i)),5);
  W([T.D,[T.D[0],yRow(3)],[xd,yRow(3)]],5)},{P:56,extra:0,bw:330});

// ── Transistoren: links das Gehäuse (Beinchen mit Nummer und Kurzname), rechts das Schaltzeichen im Kreis mit
//    Pinnummer und Anschlussname – wie in den Herstellerdatenblättern (Basis links, Kollektor/Drain oben, Emitter/Source unten)
const ROLE_NAME={B:["Basis","Base"],C:["Kollektor","Collector"],E:["Emitter","Emitter"],G:["Gate","Gate"],D:["Drain","Drain"],S:["Source","Source"]};
function drawTransistor(chip,opt={}){
  const names=pinNames(chip),n=names.length,rl=names.map(role),pk=chip.pk,k=chip.sym,R=TR_ROLE[k];
  const W=460,Hh=236,svg=el("svg",{viewBox:`0 0 ${W} ${Hh}`,class:"chipsvg",role:"img"}),g=el("g",{},svg);
  const pinsOf=r=>rl.map((x,i)=>x===r?i+1:0).filter(Boolean);
  const leg=(x1,y1,x2,y2,i)=>el("line",{x1,y1,x2,y2,class:"leg","data-n":i+1},g);
  const lab=(x,y,i,an="middle")=>{el("text",{x,y,"text-anchor":an,class:"pnum"},g).textContent=i+1;el("text",{x,y:y+13,"text-anchor":an,class:"trl"},g).textContent=rl[i]};
  const name=(x,y,sz=11)=>{const t=chip.id,parts=t.length>7?[t.slice(0,t.length>9?4:3),t.slice(t.length>9?4:3)]:[t];
    parts.forEach((s,j)=>el("text",{x,y:y+(j-(parts.length-1)/2)*(sz+2),"text-anchor":"middle",class:"pkt","font-size":sz},g).textContent=s)};
  // Gehäuse (Vorderansicht, Beinchen unten, Pin 1 links)
  // Maße wie im Original: TO-92 etwa so breit wie hoch (4,6 × 4,6 mm, Teilung 1,27 mm), TO-220 10 mm breit mit 2,54 mm Teilung
  if(pk==="TO-92"){pkTO92(g,chip.id).forEach((x,i)=>lab(x,204,i))}
  else if(pk==="TO-126"){// TO-126: Kunststoffkörper mit Befestigungsloch, Beinchen 2,28 mm Teilung
    el("rect",{x:80,y:30,width:60,height:90,rx:3,class:"pkb"},g);el("circle",{cx:110,cy:48,r:7,class:"hole"},g);name(110,92,10);
    if(chip.tab)bi(g,`Rückseite = ${chip.tab}§Back = ${chip.tab}`,{x:110,y:24,class:"tabt","text-anchor":"middle"});
    [92.5,110,127.5].forEach((a,i)=>{el("line",{x1:a,y1:120,x2:a,y2:188,class:"leg","data-n":i+1,style:"stroke-width:6;stroke-linecap:butt"},g);lab(a,204,i)})}
  else if(pk==="SOT-223"){pkSOT223(g,chip.id).forEach((x,i)=>lab(x,174,i));if(chip.tab)bi(g,`Fahne = ${chip.tab}§Tab = ${chip.tab}`,{x:110,y:38,class:"tabt","text-anchor":"middle"})}
  else if(pk==="TO-220"){const bx0=73,bx1=147,bt=60,bb=124;
    el("rect",{x:bx0,y:14,width:bx1-bx0,height:bt-14+4,class:"tab"},g);el("circle",{cx:110,cy:32,r:9,class:"hole"},g);
    el("rect",{x:bx0,y:bt,width:bx1-bx0,height:bb-bt,rx:2,class:"pkb"},g);name(110,(bt+bb)/2+4);
    if(chip.tab)bi(g,`Fahne = ${chip.tab}§Tab = ${chip.tab}`,{x:110,y:56,class:"tabt ont","text-anchor":"middle"});
    [[92,52],[110,110],[128,168]].forEach(([a,b],i)=>{el("polyline",{points:`${a},${bb} ${a},${bb+16} ${b},${bb+36} ${b},188`,class:"leg","data-n":i+1,style:"stroke-width:6"},g);lab(b,204,i)})}
  else if(pk==="SOT-23"){pkSOT23(g,chip.id).forEach((x,i)=>lab(x,i<2?156:31,i))}
  else if(pk==="TO-3"){const cx=110,cy=104;el("path",{d:`M${cx-100},${cy} C${cx-100},${cy-28} ${cx-60},${cy-44} ${cx},${cy-56} C${cx+60},${cy-44} ${cx+100},${cy-28} ${cx+100},${cy} C${cx+100},${cy+28} ${cx+60},${cy+44} ${cx},${cy+56} C${cx-60},${cy+44} ${cx-100},${cy+28} ${cx-100},${cy} Z`,class:"tab"},g);
    el("circle",{cx:cx-78,cy,r:7,class:"hole"},g);el("circle",{cx:cx+78,cy,r:7,class:"hole"},g);el("circle",{cx,cy,r:42,class:"pkb"},g);
    [[cx-16,cy+14],[cx+16,cy+14]].forEach(([x,y],i)=>{el("circle",{cx:x,cy:y,r:5,class:"pin","data-n":i+1},g);
      el("text",{x,y:y-10,"text-anchor":"middle",class:"pkt","font-size":10},g).textContent=(i+1)+" "+rl[i]});
    bi(g,"Gehäuse = C (Kollektor)§Case = C (collector)",{x:cx,y:186,class:"tabt","text-anchor":"middle"});
    bi(g,"Ansicht von unten§Bottom view",{x:cx,y:202,class:"tabt","text-anchor":"middle"})}
  else{// SOIC-8 (Draufsicht): Pin 1–4 links von oben, 5–8 rechts von unten
    el("rect",{x:74,y:40,width:72,height:132,rx:3,class:"pkb"},g);el("circle",{cx:86,cy:52,r:3,class:"pkd"},g);name(110,108,10);
    for(let i=0;i<n;i++){const L=i<n/2,r=L?i:n-1-i,y=58+r*32,x=L?74:146;el("rect",{x:L?x-14:x,y:y-4,width:14,height:8,class:"pin","data-n":i+1},g);
      el("text",{x:L?x-18:x+18,y:y+4,"text-anchor":L?"end":"start",class:"pnum"},g).textContent=i+1;
      el("text",{x:L?x-34:x+34,y:y+4,"text-anchor":L?"end":"start",class:"trl"},g).textContent=rl[i]}}
  el("g",{class:"split"},g);   // ab hier rechte Hälfte (Schaltzeichen), siehe balance2 in app.js
  // Schaltzeichen im Kreis mit verlängerten Anschlüssen und Beschriftung „Pin Name“
  const cx=322,cy=112,s=1.6,G2=el("g",{transform:`translate(${cx} ${cy}) scale(${s})`,style:`--sc:${s}`},g);
  const my=1,nets={[R.ctl]:pinsOf(R.ctl)[0],[R.top]:pinsOf(R.top)[0],[R.bot]:pinsOf(R.bot)[0]};
  const T=trSym(G2,k,0,0,{my},nets),wp=([x,y])=>[cx+s*x,cy+s*y];
  el("circle",{cx:cx+s*3,cy,r:s*24,class:"trc"},g);
  const tc=wp(T[R.ctl]),tt=wp(T[R.top]),tb=wp(T[R.bot]),W2=(pts,nn)=>el("polyline",{points:pts.map(q=>q.join(",")).join(" "),class:"w","data-n":nn},g);
  W2([tc,[cx-92,tc[1]]],nets[R.ctl]);W2([tt,[tt[0],cy-82]],nets[R.top]);W2([tb,[tb[0],cy+82]],nets[R.bot]);
  // Stromfluss: je Anschluss von außen bis an das Schaltzeichen innen (positiv = in das Bauteil hinein)
  {const bj=k==="npn"||k==="pnp",ci=bj?[0,0]:[-6,0],ti=bj?[[12,-13],[0,-5]]:[[12,-9],[0,-9]],bi2=bj?[[12,13],[0,5]]:[[12,9],[0,9]];
   fcar(g,[[cx-92,tc[1]],tc,wp(ci)],R.ctl);fcar(g,[[tt[0],cy-82],tt,...ti.map(wp)],R.top);fcar(g,[[tb[0],cy+82],tb,...bi2.map(wp)],R.bot)}
  const txt=(r,x,y,an)=>{const ps=pinsOf(r).join(", "),[de,en]=ROLE_NAME[r];bi(g,ps?`${ps} ${de}§${ps} ${en}`:`Gehäuse = ${de}§Case = ${en}`,{x,y,"text-anchor":an,class:"trn"})};
  txt(R.ctl,cx-92,tc[1]-7,"start");txt(R.top,tt[0]+7,cy-70,"start");txt(R.bot,tb[0]+7,cy+80,"start");
  el("text",{x:cx-56,y:cy-58,"text-anchor":"middle",class:"trk"},g).textContent=k.toUpperCase();normTag(g,cx-56,cy-46);
  g.querySelectorAll(".leg").forEach(e=>g.insertBefore(e,g.firstChild));   // Beinchen hinter das Gehäuse
  if(opt.interactive!==false&&SIM[chip.id])makeSim(svg,chip,n,SIM[chip.id]);
  return svg}

// ── Spannungsregler und Referenzen (Gruppen vreg, vref) wie die Transistoren: links das Gehäuse in Vorderansicht mit Beinchen (Nummer und
//    Kurzname), rechts das Schaltzeichen – Regler als Kasten mit Eingang links, Ausgang rechts, Masse/Einstellung unten; Shunt-Referenzen
//    (TL431, LM4040) als Z-Dioden-artiges Zeichen mit Kathode oben, Anode unten und Referenzeingang von links
const REG_ROLE={INPUT:["IN","Eingang","Input"],VIN:["IN","Eingang","Input"],OUTPUT:["OUT","Ausgang","Output"],VOUT:["OUT","Ausgang","Output"],
  GND:["GND","Masse","Ground"],ADJUST:["ADJ","Einstellung","Adjust"],FEEDBACK:["FB","Rückführung","Feedback"],"~ON/OFF":["~ON/OFF","Ein/Aus","On/off"],
  CATHODE:["K","Kathode","Cathode"],ADJ:["ADJ","Abgleich","Adjust"],FB:["FB","Rückführung","Feedback"],ANODE:["A","Anode","Anode"],REF:["REF","Referenz","Reference"],NC:["NC","nicht belegt","not connected"],
  TEMP:["TEMP","Temperatur","Temperature"],TRIM:["TRIM","Abgleich","Trim"],
  VCC:["VCC","Versorgung","Supply"],IPK:["IPK","Strommessung","Current sense"],DRC:["DRC","Treiber","Driver"],CT:["CT","Zeitglied","Timing"],
  CII:["CII","Rückführung","Feedback"],SWC:["SWC","Schalter C","Switch C"],SWE:["SWE","Schalter E","Switch E"],
  BAT:["BAT","Akku","Battery"],PROG:["PROG","Ladestrom","Charge current"],CE:["CE","Freigabe","Enable"],"~CHRG":["~CHRG","Lädt","Charging"],"~STDBY":["~STDBY","Voll","Full"]};
function drawReg(chip,opt={}){
  // ohne IN/OUT bzw. CATHODE (z. B. MC34063A): allgemeiner Kasten nach dem Block e[0], dafür breiter
  const names=pinNames(chip),n=names.length,pk=chip.pk==="SOP-8"?"SOIC-8":chip.pk,gen=!names.some(k=>/^(INPUT|VIN|CATHODE)$/.test(k)),W=gen?520:460,Hh=236,svg=el("svg",{viewBox:`0 0 ${W} ${Hh}`,class:"chipsvg",role:"img"}),g=el("g",{},svg);
  const io=simInputs(chip),an=chip.an||{},inp=i=>io.has(i+1)||names[i] in an,role=i=>REG_ROLE[names[i]]||[names[i],names[i],names[i]];
  const name=(x,y,sz=11)=>{const t=chip.id;el("text",{x,y,"text-anchor":"middle",class:"pkt","font-size":sz},g).textContent=t};
  // Gehäuse
  const x0=110,pitch=pk==="TO-220-5"?14:pk==="TO-92"?18:pk==="SOT-223"?24:18,xs=i=>x0+(i-(n-1)/2)*pitch,fx=i=>x0+(i-(n-1)/2)*(pk==="TO-220-5"?30:58);
  let bb;
  const rlab=(x,y,i)=>{el("text",{x,y,"text-anchor":"middle",class:"pnum"},g).textContent=i+1;label(g,role(i)[0],x,y+13,"middle",10,"trl")};
  if(pk==="TO-92"){bb=null;pkTO92(g,chip.id,i=>inp(i)?{"data-p":i+1}:{}).forEach((x,i)=>rlab(x,204,i))}
  else if(pk==="SOT-23"){bb=null;pkSOT23(g,chip.id,i=>inp(i)?{"data-p":i+1}:{}).forEach((x,i)=>rlab(x,i<2?156:31,i))}
  else if(/^(DIP|SOIC)-8$/.test(pk)){bb=null;// Draufsicht wie DIP: Pin 1–4 links von oben, 5–8 rechts von unten, Nummer und Kurzname außen
    const so=pk[0]==="S",bx0=so?72:66,bx1=so?120:126;
    el("path",{d:`M${bx0},40 H${(bx0+bx1)/2-8} A8,8 0 0 0 ${(bx0+bx1)/2+8},40 H${bx1} V172 H${bx0} Z`,class:"pkb"},g);el("circle",{cx:bx0+9,cy:52,r:3,class:"pkd"},g);
    {const t=el("text",{x:(bx0+bx1)/2,y:110,"text-anchor":"middle",class:"pkt"},g);t.textContent=chip.id;t.style.fontSize=(chip.id.length>6?8.5:10)+"px"}
    for(let i=0;i<n;i++){const L=i<n/2,r=L?i:n-1-i,y=58+r*32,x=L?bx0:bx1;
      el("rect",{x:L?x-14:x,y:y-4,width:14,height:8,class:"pin","data-n":i+1,...(inp(i)?{"data-p":i+1}:{})},g);
      el("text",{x:L?x-18:x+18,y:y+4,"text-anchor":L?"end":"start",class:"pnum"},g).textContent=i+1;
      label(g,role(i)[0],L?x-34:x+34,y+4,L?"end":"start",10,"trl")}}
  else if(pk==="SOT-223"){bb=null;pkSOT223(g,chip.id,i=>inp(i)?{"data-p":i+1}:{}).forEach((x,i)=>rlab(x,174,i));
    if(chip.tab)bi(g,`Fahne = ${role(names.indexOf(chip.tab))[0]}§Tab = ${role(names.indexOf(chip.tab))[0]}`,{x:110,y:38,class:"tabt","text-anchor":"middle"})}
  else{el("rect",{x:73,y:14,width:74,height:50,class:"tab"},g);el("circle",{cx:110,cy:32,r:9,class:"hole"},g);el("rect",{x:73,y:60,width:74,height:64,rx:2,class:"pkb"},g);
    name(110,96,pk==="TO-220-5"?10:11);bb=124;
    if(chip.tab){const r=role(names.indexOf(chip.tab));bi(g,`Fahne = ${r[0]}§Tab = ${r[0]}`,{x:110,y:56,class:"tabt ont","text-anchor":"middle"})}}
  if(bb!=null)for(let i=0;i<n;i++){const a=xs(i),b=fx(i),y1=bb+16,y2=pk==="TO-220-5"?y1+30:y1+20;
    el("polyline",{points:`${a},${bb} ${a},${y1} ${b},${y2} ${b},188`,class:"leg","data-n":i+1,style:`stroke-width:${pk==="TO-220-5"?5:6}`,...(inp(i)?{"data-p":i+1}:{})},g);
    el("text",{x:b,y:204,"text-anchor":"middle",class:"pnum"},g).textContent=i+1;label(g,role(i)[0],b,217,"middle",10,"trl")}
  el("g",{class:"split"},g);   // ab hier rechte Hälfte (Schaltzeichen), siehe balance2 in app.js
  // Schaltzeichen mit Leitungen und Beschriftung „Pin Name“
  const cx=330,cy=104,pin=k=>names.indexOf(k)+1,W2=(pts,nn)=>el("polyline",{points:pts.map(q=>q.join(",")).join(" "),class:"w","data-n":nn,...(inp(nn-1)?{"data-p":nn}:{})},g);
  const txt=(k,x,y,an)=>{const i=names.indexOf(k);if(i<0)return;const r=role(i);bi(g,`${i+1} ${r[1]}§${i+1} ${r[2]}`,{x,y,"text-anchor":an,class:"trn"})};
  if(names.includes("CATHODE")&&!names.includes("INPUT")&&!names.includes("VIN")){// Shunt-Referenz
    // Dreieck im selben Maßstab wie die Diodenzeichen (Länge 21,6, Breite 25,2)
    el("path",{d:`M${cx-12.6},${cy+10.8} L${cx+12.6},${cy+10.8} L${cx},${cy-10.8} Z`,class:"gate"},g);
    el("path",{d:`M${cx-17},${cy-15.2} L${cx-12.6},${cy-10.8} H${cx+12.6} L${cx+17},${cy-6.4}`,class:"gbar"},g);
    W2([[cx,cy-10.8],[cx,cy-82]],pin("CATHODE"));W2([[cx,cy+10.8],[cx,cy+82]],pin("ANODE"));
    fcar(g,[[cx,cy-82],[cx,cy-16]],"IR");fcar(g,[[cx,cy+10.8],[cx,cy+82]],"IR");   // Querstrom Kathode → Anode
    txt("CATHODE",cx+8,cy-70,"start");txt("ANODE",cx+8,cy+80,"start");
    const rf=["REF","FB","ADJ"].find(k=>names.includes(k))||null;
    if(rf){W2([[cx-7.5,cy+2],[cx-110,cy+2]],pin(rf));txt(rf,cx-110,cy-5,"start")}
}
  else if(gen){// Kasten: Titel und Kennwerte oben, Anschlüsse darunter – links Eingänge, rechts Ausgänge und Rückführung, unten Masse und Zeitglied
    const [ti,ins=[],outs=[],sp=[]]=chip.e[0],B=["CT","GND"].filter(k=>names.includes(k)),Rr=[...outs,...ins.filter(k=>/^(CII|FB|FEEDBACK)$/.test(k))],Ll=ins.filter(k=>!B.includes(k)&&!Rr.includes(k));
    const cx2=360,bw=110,bh=140,by=cy-66,xl=184,xr=W-4,four=Math.max(Ll.length,Rr.length)>3,ys=j=>by+(four?58:62)+j*(four?20:22),   /* vier Zeilen: enger, damit unten Platz für Masse/Zeitglied bleibt */inl=(t,x,y,a)=>label(g,t,x,y,a,9,"ep");
    el("rect",{x:cx2-bw/2,y:by,width:bw,height:bh,class:"eb"},g);bi(g,chip.id,{x:cx2,y:by+14,"text-anchor":"middle",class:"et"});
    sp.forEach((t,j)=>bi(g,t,{x:cx2,y:by+27+j*10,"text-anchor":"middle",class:"ep","font-size":7.5}));
    Ll.forEach((k,j)=>{W2([[cx2-bw/2,ys(j)],[xl,ys(j)]],pin(k));inl(k,cx2-bw/2+5,ys(j)+3,"start");txt(k,xl,ys(j)-7,"start")});
    Rr.forEach((k,j)=>{W2([[cx2+bw/2,ys(j)],[xr,ys(j)]],pin(k));inl(k,cx2+bw/2-5,ys(j)+3,"end");txt(k,xr,ys(j)-7,"end")});
    B.forEach((k,j)=>{const x=cx2+(j?24:-24);W2([[x,by+bh],[x,cy+104]],pin(k));inl(k,x,by+bh-6,"middle");txt(k,j?x+8:x-8,cy+102,j?"start":"end")})}
  else{// Regler: Kasten mit Typ und Kennwert oben, Eingang links, Ausgang rechts, Masse/Einstellung unten
    const IN=names.find(k=>/^(INPUT|VIN)$/.test(k)),OUT=names.find(k=>/^(OUTPUT|VOUT)$/.test(k)),bot=names.find(k=>/^(GND|ADJUST)$/.test(k)),big=n>3,bw=big?84:100,bh=big?96:66,by=cy-bh/2;
    const y1=big?cy+2:cy+8,y2=cy+22,xl=cx-136,xr=W-4;
    el("rect",{x:cx-bw/2,y:by,width:bw,height:bh,class:"eb"},g);
    bi(g,chip.id,{x:cx,y:by+14,"text-anchor":"middle",class:"et"});const sp=(chip.e?.[0]?.[3]||[]).map(t=>t.replace(/(\d) (?=(V|A|mA|kHz|MHz|Hz)\b)/g,"$1"));sp.forEach((t,j)=>bi(g,t,{x:cx,y:by+26+j*10,"text-anchor":"middle",class:"ep","font-size":7.5}));
    const inl=(t,x,y,a)=>label(g,t,x,y,a,9,"ep");
    W2([[cx-bw/2,y1],[xl,y1]],pin(IN));inl("IN",cx-bw/2+5,y1+3,"start");txt(IN,xl,y1-7,"start");
    W2([[cx+bw/2,y1],[xr,y1]],pin(OUT));inl("OUT",cx+bw/2-5,y1+3,"end");txt(OUT,xr,y1-7,"end");
    if(bot){W2([[cx,by+bh],[cx,cy+86]],pin(bot));inl(role(names.indexOf(bot))[0],cx,by+bh-6,"middle");txt(bot,cx+8,cy+84,"start")}
    // zweiter Anschluss rechts (FEEDBACK, TRIM) bzw. links (~ON/OFF, TEMP) unter Ein- und Ausgang
    const R2=names.find(k=>/^(FEEDBACK|TRIM)$/.test(k)),L2=names.find(k=>/^(~ON\/OFF|TEMP)$/.test(k));
    if(R2){W2([[cx+bw/2,y2],[xr,y2]],pin(R2));inl(role(names.indexOf(R2))[0],cx+bw/2-5,y2+3,"end");txt(R2,xr,y2+14,"end")}
    if(L2){W2([[cx-bw/2,y2],[xl,y2]],pin(L2));inl(role(names.indexOf(L2))[0],cx-bw/2+5,y2+3,"start");txt(L2,xl,y2+14,"start")}}
  g.querySelectorAll(".leg").forEach(e=>g.insertBefore(e,g.firstChild));   // Beinchen hinter das Gehäuse (runde Enden verdeckt)
  if(opt.interactive!==false&&SIM[chip.id])makeSim(svg,chip,n,SIM[chip.id]);
  return svg}

// ── Einreihige Gehäuse (TO-220, TO-220-5, TO-92, SOT-223): Vorderansicht, Beinchen unten, Pin 1 links;
//    Kühlfahne/Tab oben mit ihrem Anschluss (chip.tab), Innenschaltung als Block mit je einer Leitung zum Pin
const ROWPK=/^(TO-220|TO-92|SOT-223|Multiwatt15|Pentawatt)/;
function drawRow(chip,opt={}){
  const names=pinNames(chip),n=names.length,pk=chip.pk==="Pentawatt"?"TO-220-5":chip.pk,fs=8;   // Pentawatt: wie TO-220-5 (5 Beinchen, Fahne oben)
  // Proportionen wie im Original: TO-220 10 mm breit (Teilung 2,54 mm, TO-220-5 1,7 mm), TO-92 etwa quadratisch
  const mw=pk==="Multiwatt15",pitch=mw?28:pk==="TO-220-5"?46:pk==="TO-220"?40:pk==="TO-92"?40:n>3?46:56,tw=(n-1)*pitch,bodyW=pk==="SOT-223"?Math.max(tw+64,180):pk==="TO-220-5"||mw?tw+(mw?84:64):Math.max(tw+34,pk==="TO-92"?148:144),M=26,x0=M;
  const top=pk.startsWith("TO-220")||mw?54:pk==="SOT-223"?34:14,bh=116,plen=30;
  const W=bodyW+2*M,Hh=top+bh+plen+22,xs=i=>x0+(bodyW-tw)/2+i*pitch,yb=top+bh;
  const svg=el("svg",{viewBox:`0 0 ${W} ${Hh}`,class:"chipsvg",role:"img"}),g=el("g",{},svg);
  const ana=!!chip.an,io=simInputs(chip);
  // Kühlfahne (TO-220) bzw. Tab (SOT-223)
  if(chip.tab||pk.startsWith("TO-220")||pk==="SOT-223"){const tl=chip.tab?`Kühlfahne: ${chip.tab}§Tab: ${chip.tab}`:"";
    if(pk.startsWith("TO-220")||mw){el("rect",{x:x0+2,y:6,width:bodyW-4,height:top,class:"tab"},g);el("circle",{cx:x0+bodyW/2,cy:22,r:9,class:"hole"},g);
      if(tl)bi(g,tl,{x:x0+bodyW/2,y:top-3,class:"tabt","text-anchor":"middle"})}
    else{const w=Math.min(bodyW-40,tw+40);el("rect",{x:x0+(bodyW-w)/2,y:6,width:w,height:top,class:"tab"},g);if(tl)bi(g,tl,{x:x0+bodyW/2,y:6+(top-6)/2+3,class:"tabt ont","text-anchor":"middle"})}}
  // Gehäuse
  if(pk==="TO-92")el("path",{d:`M${x0},${yb} V${top+34} A${bodyW/2},${30} 0 0 1 ${x0+bodyW},${top+34} V${yb} Z`,class:"body"},g);
  else el("rect",{x:x0,y:top,width:bodyW,height:bh,class:"body"},g);
  // Transistor: Schaltzeichen statt Block
  if(chip.sym&&rowTransistor(g,chip,names,xs,top,yb)){for(let i=0;i<n;i++){const x=xs(i);
      el("rect",{x:x-3.5,y:yb,width:7,height:plen,class:"pin","data-n":i+1},g);
      el("text",{x,y:yb+plen+13,"text-anchor":"middle",class:"pnum"},g).textContent=i+1}
    if(opt.interactive!==false&&SIM[chip.id])makeSim(svg,chip,n,SIM[chip.id]);return svg}
  // Block mit Titel und Anschlussnamen unten
  const bx=x0+16,bw=bodyW-32,by=top+(pk==="TO-92"?40:16),bb=yb-26;
  el("rect",{x:bx,y:by,width:bw,height:bb-by,class:"eb"},g);
  const e=(chip.e||[])[0]||[chip.id];bi(g,e[0],{x:bx+bw/2,y:by+14,class:"et","text-anchor":"middle"});
  (e[3]||[]).forEach((t,i)=>bi(g,t,{x:bx+bw/2,y:by+28+i*11,class:"ep","font-size":7.5,"text-anchor":"middle"}));
  for(let i=0;i<n;i++){const x=xs(i),inp=io.has(i+1);
    label(g,names[i],x,bb-5-(mw&&i%2?12:0),"middle",7.5,"ep");   // Multiwatt: enge Teilung, Namen versetzt in zwei Reihen
    el("line",{x1:x,y1:bb,x2:x,y2:yb,class:"w","data-n":i+1},g);
    el("rect",{x:x-3.5,y:yb,width:7,height:plen,class:"pin"+(inp?" inp":"")+supCls(names[i]),"data-n":i+1,...(inp?{"data-p":i+1}:{})},g);
    el("text",{x,y:yb+plen+13,"text-anchor":"middle",class:"pnum"+(inp?" inp":""),...(inp?{"data-p":i+1}:{})},g).textContent=i+1;
    if(inp)el("rect",{x:x-pitch/2+2,y:bb-14,width:pitch-4,height:Hh-bb+14,class:"hit","data-p":i+1},g)}
  if(opt.interactive!==false&&SIM[chip.id])makeSim(svg,chip,n,SIM[chip.id]);
  return svg}

// ── Boards und Module: Draufsicht mit Stiftleisten (chip.hd = [[Kante, Anzahl, Name], …], Kanten L/R von oben, T/B von links,
//    L2/R2/T2/B2 = innere Reihe einer Doppelleiste). Beschriftung außen, innere Reihe innen; Hauptchip (mcu), USB-Buchse (usb), Antenne (ant)
// Pinfunktion auf Boards (Farbe von Beschriftung und Lötpunkt): Versorgung, Masse, Steuerung (Reset/Enable/Boot), Schnittstelle, Analog, digital
const PF_CLS=[["pfg",/^GND$/,["Masse","Ground"]],["pfp",/^(5V|3V3|3\.3V|VIN|VCC|AVCC|VBUS|RAW|IOREF|AREF|VDD)\b/,["Versorgung","Power"]],
  ["pfr",/(^|\s)~?(RST|RESET|EN|BOOT|FLASH|DTR|WAKE)\b/,["Reset/Steuerung","Reset/control"]],
  ["pfa",/^(A\d+|ADC\d*|AIN\d*|VP|VN)\b/,["Analog","Analogue"]],
  ["pfc",/(^|\s)(TXD?\d?|RXD?\d?|RXI|TXO|SDA|SCL|MOSI|MISO|SCK|SS|CS|CLK|CMD|SD\d|USB_D[+-]|D[+-])\b/,["Schnittstelle","Interface"]],
  ["pfa",/(^|\s)(A\d+|ADC\d*|DAC\d*)\b/,["Analog","Analogue"]],
  ["pfd",/./,["Digital (GPIO)","Digital (GPIO)"]]];
const pfOf=nm=>{const t=plain(nm);return PF_CLS.find(([,re])=>re.test(t))};
// Legende der Pinfunktionen (nur vorkommende Arten), in Zeilen umgebrochen; gibt die Höhe zurück
function pfLegend(g,names,W,y0){const used=[...new Set(names.map(nm=>pfOf(nm)))].filter((c,i,a)=>a.findIndex(x=>x[0]===c[0])===i).sort((a,b)=>PF_CLS.indexOf(a)-PF_CLS.indexOf(b));
  const lgW=c=>Math.max(...c[2].map(t=>t.length))*5.2+24;let x=0,r=0;
  used.forEach(c=>{const w=lgW(c);if(x&&x+w>W-8){x=0;r++}if(g){const y=y0+6+r*16;el("rect",{x:x+6,y,width:8,height:8,class:"pad "+c[0]},g);bi(g,c[2].join("§"),{x:x+18,y:y+7.5,class:"lgt "+c[0]})}x+=w});
  return used.length?(r+1)*16+10:0}
// ── Pinout-Kästchen wie in gängigen Board-Pinouts: jede Funktion eines Pins als farbiges Kästchen
const TAGS=[["gnd",/^(A?GND|CK)$/,["Masse","GND"]],["pwr",/^(5V|3V3|3\.3V|VIN|VCC|VDD|VBUS|VSYS|VBAT|RAW|IOREF|AREF|ADC_VREF|AVCC|CA)$/,["Versorgung","Power"]],["seg",/^([A-G]|DP)$/,["Segment","Segment"]],
  ["ctl",/^(RST|RESET|RUN|EN|3V3_EN|CE|BOOT|FLASH|DTR|WAKE)$/,["Steuerung","Control"]],["uart",/^(TXD?\d?|RXD?\d?|RXI|TXO)$/,["UART","UART"]],
  ["i2c",/^(SDA|SCL)\d?$/,["I²C","I²C"]],["spi",/^((MOSI|MISO|SCK|SS|CS)\d?|CSN|CE\d|CLK|CMD|SD\d|SCLK|FSPI\w+)$/,["SPI","SPI"]],
  ["adc",/^(A\d+|ADC\d*|ADC\d_CH\d+|AIN\d*|DAC\d*|VP|VN)$/,["Analog","Analogue"]],["int",/^(INT\d+|IRQ)$/,["Interrupt","Interrupt"]],
  ["gpio",/^(D\d+|GPIO\d+|GP\d+|P[A-H]\d+|IO\d+|P\d\.\d+)$/,["GPIO","GPIO"]],["nc",/^(NC|RSV)$/,["nicht belegt","not connected"]],["oth",/./,["Sonstige","Other"]]];
const TAG_DARK=new Set(["ctl","int","nc","adc"]);   // helle Kästchen: dunkle Schrift
const tagOf=t=>TAGS.find(([,re])=>re.test(plain(t)))[0];
const tokens=nm=>nm.split(" ").filter(Boolean);
const tagW=t=>plain(t).length*4.9+9;
// Kästchenreihe im lokalen Rahmen (Pin bei 0,0), Richtung d = ±1 entlang x, Start im Abstand s; Hinführung als feine Linie,
// bei der inneren Reihe einer Doppelleiste mit Versatz jy zwischen den äußeren Stiften hindurch (keine Linie über die Platine)
function tagRow(g,toks,d,s,net,jy=0){el(jy?"path":"line",jy?{d:`M0,0V${jy}H${d*(s-3)}`,class:"ldr","data-n":net}:{x1:0,y1:0,x2:d*(s-3),y2:0,class:"ldr","data-n":net},g);let x=d*s;
  toks.forEach(t=>{const w=tagW(t),c=tagOf(t),x0=d>0?x:x-w,tw=el("g",{class:"tgw "+(TAG_DARK.has(c)?"dk":"lt")},g);
    el("rect",{x:x0,y:jy-6.5,width:w,height:13,rx:3,class:"tg tg-"+c},tw);label(tw,t,x0+w/2,jy+3,"middle",8,"tgt");x+=d*(w+3)})}
const rowLen=toks=>toks.reduce((a,t)=>a+tagW(t)+3,0);
// Legende: feste Reihenfolge (Versorgung, Masse, Steuerung, GPIO, Analog, Schnittstellen …) im Raster gleich breiter Spalten
const TAG_ORD=["pwr","gnd","seg","ctl","gpio","adc","int","uart","i2c","spi","nc","oth"];
const tagLegendItems=names=>TAGS.filter(([c])=>names.some(nm=>tokens(nm).some(t=>tagOf(t)===c))).sort((a,b)=>TAG_ORD.indexOf(a[0])-TAG_ORD.indexOf(b[0])).map(([c,,lab])=>[`--tg-${c}`,lab]);
const PF_VAR={pfp:"--pf-pwr",pfg:"--fg",pfa:"--pf-ana",pfc:"--pf-com",pfr:"--pf-ctl",pfd:"--mute"};
function tagLegend(g,names,W,y0){const used=TAGS.filter(([c])=>names.some(nm=>tokens(nm).some(t=>tagOf(t)===c))).sort((a,b)=>TAG_ORD.indexOf(a[0])-TAG_ORD.indexOf(b[0]));
  if(!used.length)return 0;const cw=Math.max(...used.flatMap(([,,lab])=>lab.map(s=>s.length)))*5.3+28,nc=Math.max(1,Math.min(used.length,Math.floor((W-12)/cw))),
    rows=Math.ceil(used.length/nc),x0=(W-nc*cw)/2;
  if(g)used.forEach(([c,,lab],i)=>{const x=x0+(i%nc)*cw,y=y0+6+Math.floor(i/nc)*17;
    el("rect",{x:x+6,y,width:14,height:10,rx:2,class:"tg tg-"+c},g);bi(g,lab.join("§"),{x:x+24,y:y+8.5,class:"lgt"})});
  return rows*17+10}

// ── USB-Buchsen/-Stecker und Hohlbuchse in Draufsicht wie in gängigen Board-Pinouts. Lokaler Rahmen: Steckseite nach oben (−y),
//    Mitte der Vorderkante im Ursprung; w Breite, d Tiefe, o Überstand über die Platinenkante
const USBT={micro:{w:26,d:20,o:4},mini:{w:28,d:30,o:4},C:{w:30,d:26,o:4},B:{w:44,d:58,o:16},A:{w:40,d:46,o:32},DC:{w:34,d:52,o:8}};
function usbTop(g,t,tr){const {w,d}=USBT[t],hw=w/2,gg=el("g",{transform:tr},g),r=(x,y,ww,hh,c,rx=0)=>el("rect",{x,y,width:ww,height:hh,rx,class:c},gg),
    ln=(x1,y1,x2,y2)=>el("line",{x1,y1,x2,y2,class:"usbl"},gg);
  if(t==="DC"){r(-hw,0,w,d,"dcb",2);r(-hw+4,3,w-8,d*.42,"dcf",1.5);for(const q of [.6,.7,.8])ln(-hw+5,d*q,hw-5,d*q);return}
  if(t==="B"){r(-hw-3,d*.4,3,12,"usbs");r(hw,d*.4,3,12,"usbs");r(-hw,0,w,d,"usbs",1.5);for(let y=5;y<d-3;y+=3.6)ln(-hw+3,y,hw-3,y);return}   // Blech mit Rippen
  if(t==="A"){r(-hw,0,w,d,"usbs",1);ln(-hw+2,3,hw-2,3);[-1,1].forEach(q=>r(q*w*.22-4,7,8,6,"usbo",.5));r(-hw+1,d-12,w-2,12,"usbk",1);return}
  // Micro-, Mini-USB und USB-C: Blech mit aufgebogener Lasche an der Steckseite, Lötfahnen seitlich, Naht in der Mitte
  [-1,1].forEach(q=>r(q>0?hw-.5:-hw-3.5,d*.45,4,6,"usbs"));
  r(-hw,0,w,d,"usbs",t==="C"?5:1.5);r(-hw-1.5,0,w+3,3.5,"usbs",t==="C"?1.6:.8);ln(-hw+3,d*.55,hw-3,d*.55);
  [-1,1].forEach(q=>r(q*w*.26-1.5,d*.68,3,4,"usbo",.8))}

// ── Bestückung der Boards (Draufsicht nach den Pinouts der Hersteller): je Board eine Liste [Teil, u, v, …] mit u/v als Anteil von
//    Breite/Höhe der gezeichneten Platine (nach einer Drehung ins Hochformat). Teile: dip, qfp, qfn, soic, reg (SOT-223), sot (SOT-23),
//    cap (Elko), xtal (Quarz), led, r/c (SMD-Widerstand/-Kondensator), icsp (2×3-Leiste), btn, hole, silk, mod (Funkmodul), lcd, cer (Keramikantenne), mea (Leiterbahnantenne)
const SMD_R=[["r",.3,.46],["r",.3,.5],["c",.3,.54],["c",.66,.46],["r",.7,.5],["r",.7,.58],["c",.32,.76],["c",.66,.7]];
// Bestückungsdruck neben einer Arduino-Stiftleiste wie auf der Platine: Ziffer der Digitalpins, „~“ bei PWM (ATmega328P: 3, 5, 6, 9, 10, 11), TX▸1/RX◂0
const silkName=nm=>{const t=plain(tokens(nm)[0]||""),m=/^D(\d+)$/.exec(t);if(!m)return t.replace(/^SCL$|^SDA$/,"");const d=+m[1];
  return d===1?"TX▸1":d===0?"RX◂0":([3,5,6,9,10,11].includes(d)?"~":"")+d};
const ART={
  "Arduino Uno":[["reg",.36,.09],["btn",.88,.06,"RESET",1],["fuse",.5,.06],["cap",.27,.2,12],["cap",.27,.29,12],["soic",.4,.27,20],["xtal",.48,.17,0,18,7],["qfn",.58,.24,15],
    ["icsp",.7,.24,0,1],["silk",.7,.33,"ICSP2"],["sot",.38,.15],["d",.62,.13],
    ["led",.4,.36,3,"TX"],["led",.46,.36,3,"RX"],["led",.6,.36,3,"L"],["led",.68,.82,5,"ON"],["dip",.47,.63,28,"ATmega328P"],["res3",.6,.5],["icsp",.6,.93,0,1],["silk",.6,.85,"ICSP"],
    ["r",.32,.45],["r",.32,.49],["c",.32,.53],["c",.62,.6],["r",.63,.66],["r",.63,.7],["c",.32,.78],["c",.56,.31],["r",.65,.31],["r",.33,.36],["c",.53,.12],["c",.32,.62],["r",.32,.68],
    ["silk",.19,.34,"POWER",-90],["silk",.19,.73,"ANALOG IN",-90],["silk",.8,.73,"DIGITAL (PWM ~)",-90],["hole",.08,.94],["hole",.31,.94]],
  "Arduino Nano":[["led",.4,.11,3,"TX"],["led",.6,.11,3,"RX"],["led",.4,.17,5,"PWR"],["led",.6,.17,3,"L"],["btn",.5,.26,"RST"],["qfp",.5,.47,32,"ATmega328P",45],
    ["r",.42,.33],["r",.58,.33],["c",.42,.6],["c",.58,.6],["res3",.5,.67],["reg",.5,.78],["d",.4,.86],["c",.6,.86],["icsp",.5,.93,0,1]],
  "Arduino Pro Mini":[["btn",.5,.12,"RST"],["led",.62,.22,5,"L"],["qfp",.5,.44,32,"ATmega328P",45],["r",.38,.3],["c",.62,.3],["c",.38,.58],["r",.62,.58],
    ["res3",.5,.66],["sot",.4,.76],["led",.6,.76,1,"PWR"],["c",.44,.84],["r",.56,.84]],
  "ESP-01":[["qfn",.4,.45,30,"ESP8266EX"],["soic",.6,.45,32],["xtal",.4,.84,0,16,7],["led",.26,.14,1,"PWR"],["led",.26,.86,6,"TX"],["r",.55,.12],["c",.62,.86],["c",.26,.5],
    ["mea",.74,.06,.97,.94]],
  "D1 mini":[["btn",.24,.1,"RST"],["r",.74,.1],["c",.74,.17],["mod",.2,.3,.8,1.02,"ESP-12F"]],
  "NodeMCU":[["btn",.22,.07,"RST"],["btn",.78,.07,"FLASH"],["qfn",.38,.25,16],["reg",.64,.25,90],["led",.7,.38,6,"LED"],["r",.32,.38],["c",.4,.38],["c",.56,.38],["r",.32,.14],["c",.68,.14],
    ["mod",.19,.48,.81,1.0,"ESP-12E"]],
  "ESP32-DevKitC":[["btn",.2,.06,"EN"],["btn",.8,.06,"BOOT"],["qfn",.38,.22,18],["reg",.64,.22,90],["led",.7,.36,1,"PWR"],["r",.32,.35],["c",.4,.35],["c",.56,.35],["r",.3,.13],["c",.7,.13],
    ["r",.36,.44],["c",.64,.44],["mod",.17,.52,.83,1.0,"ESP32-WROOM-32E"]],
  "ESP32-C3 SuperMini":[["led",.34,.12,1,"PWR"],["btn",.32,.3,"BOOT"],["btn",.68,.3,"RST"],["sot",.34,.5],["r",.45,.44],["led",.7,.48,6,"IO8"],["qfp",.56,.62,22,"ESP32-C3",45],
    ["xtal",.34,.7,0,12,7],["c",.36,.6],["c",.75,.64],["r",.75,.72],["cer",.5,.92]],
  "ESP32-C6-LCD-1.47":[["btn",.28,.12,"BOOT"],["btn",.72,.12,"RST"],["lcd",.22,.24,.78,.8],["cer",.4,.9],["led",.68,.9,7,"RGB"]],
  "ESP32-S3-LCD-1.47":[["btn",.28,.1,"BOOT"],["btn",.72,.1,"RST"],["lcd",.22,.22,.78,.8],["cer",.4,.9],["led",.68,.9,7,"RGB"]]};

// ── Boards mit Fritzing-Grafik (src/fz.js): Grafik im Maßstab der Stiftleisten (0,1″ = P), bei rot = 90 ins Hochformat gedreht;
//    jeder Pin bekommt seine Kästchenreihe zur nächstgelegenen Platinenkante hin, Leitung vom Pin bis über die Kante
function drawFz(chip){
  const z=FZ[chip.id],names=pinNames(chip),pt=z.pt||7.2,s=z.k||19/pt,[vw,vh]=z.vb,rot=z.rot===90,bw=(rot?vh:vw)*s,bh=(rot?vw:vh)*s;
  const pos=z.pins.map(([x,y])=>rot?[(vh-y)*s,x*s]:[x*s,y*s]);
  const side=([x,y])=>{const d={L:x,R:bw-x,T:y+3,B:bh-y+3};return Object.keys(d).reduce((a,k)=>d[k]<d[a]?k:a,"L")};   // bei Gleichstand seitlich
  const sd=pos.map((p,i)=>(z.side&&z.side.length>1?z.side[i]:z.side)||side(p)),ts=z.ts||1;   // side: eine Kante für alle oder je Pin
  // innere Reihe einer Doppelleiste (gleiche Lage entlang der Kante, weiter innen): Leitung um eine halbe Teilung versetzt zwischen den
  // äußeren Kästchenreihen hindurch, Kästchen in einer zweiten Stufe hinter den längsten Kästchen der äußeren Reihe
  const Q=pt*s,along=i=>"LR".includes(sd[i])?pos[i][1]:pos[i][0],depth=i=>({L:pos[i][0],R:bw-pos[i][0],T:pos[i][1],B:bh-pos[i][1]})[sd[i]];
  // versetzte Reihen (Sub-D-Stecker): innerer Stift liegt schon zwischen den äußeren, Leitung ohne Versatz
  const near=(i,lim)=>pos.some((_,j)=>j!==i&&sd[j]===sd[i]&&Math.abs(along(j)-along(i))<lim&&depth(j)<depth(i)-Q/2);
  const inner=pos.map((_,i)=>near(i,Q*0.75)),jog=pos.map((_,i)=>near(i,Q/4)?Q/2:0);
  const nl=new Set(z.nolab||[]);   // Stifte ohne Kästchenreihe (z. B. Wannenstecker mitten auf der Platine: Belegung nur in der Tabelle)
  const outMax={L:0,R:0,T:0,B:0};names.forEach((nm,i)=>{if(!inner[i]&&!nl.has(i))outMax[sd[i]]=Math.max(outMax[sd[i]],rowLen(tokens(nm))*ts)});
  const need={L:8,R:8,T:8,B:8};names.forEach((nm,i)=>{if(!nl.has(i))need[sd[i]]=Math.max(need[sd[i]],rowLen(tokens(nm))*ts+(inner[i]?outMax[sd[i]]+8:0)+14)});
  const W=bw+need.L+need.R,Hh=bh+need.T+need.B,bx=need.L,by=need.T;
  const svg=el("svg",{viewBox:`0 0 ${W} ${Hh}`,class:"chipsvg board fz",role:"img"}),g=el("g",{},svg);
  const art=el("svg",{x:bx,y:by,width:bw,height:bh,viewBox:rot?`0 0 ${vh} ${vw}`:`0 0 ${vw} ${vh}`,overflow:"visible"},g);
  art.innerHTML=rot?`<g transform="translate(${vh} 0) rotate(90)">${z.svg}</g>`:z.svg;
  // 7-Segment-Anzeige: Segmentbuchstaben klein in Schwarz auf die Segmente (Mittelpunkte aus dem Import, z.segc)
  if(z.segc&&!rot)for(const [k,[cx,cy]] of Object.entries(z.segc))el("text",{x:cx,y:cy+1.1,"text-anchor":"middle",class:"segl"},art).textContent=k.toLowerCase();
  pos.forEach(([x,y],i)=>{const e=sd[i],hz=e==="T"||e==="B",ed=z.edge?{L:x,R:bw-x,T:y,B:bh-y}[e]:0,px=bx+x+(z.edge?{L:-x,R:bw-x,T:0,B:0}[e]:0),py=by+y+(z.edge?{T:-y,B:bh-y,L:0,R:0}[e]:0),dist={L:x,R:bw-x,T:y,B:bh-y}[e]-ed+10+(inner[i]?outMax[e]+8:0),d=e==="L"||e==="B"?-1:1;   // edge: Linie beginnt am Bildrand
    if(!nl.has(i)){const jg=inner[i]?jog[i]:0,gp=el("g",{transform:`translate(${px+(z.edge&&hz?jg:0)} ${py+(z.edge&&!hz?jg:0)})`+(hz?" rotate(-90)":"")+(ts!==1?` scale(${ts})`:"")},g);tagRow(gp,tokens(names[i]),d,dist/ts,i+1,z.edge?0:jg/ts);   /* edge: innere Reihe ohne Haken, gleich auf der versetzten Höhe */}
    el("circle",{cx:bx+x,cy:by+y,r:2.4,class:"fzp","data-n":i+1},g)});
  // Bestückungsdruck mit Pinnummern auf 2×20-Leisten (Raspberry Pi): je Reihe „ungerade·gerade“ innen neben der Leiste
  if(z.num==="pair")for(let i=0;i+1<pos.length;i+=2){const [x,y]=pos[i],e=sd[i],q=Math.hypot(pos[1][0]-pos[0][0],pos[1][1]-pos[0][1]);
    const o={R:[-q*0.85,0],L:[q*0.85,0],T:[0,q*0.85],B:[0,-q*0.85]}[e],an=e==="R"?"end":e==="L"?"start":"middle";
    el("text",{x:bx+x+o[0],y:by+y+o[1]+2.6,"text-anchor":an,class:"fzn"},g).textContent=`${i+1}·${i+2}`}
  svg._legend=tagLegendItems(names);
  if(SIM[chip.id])makeSim(svg,chip,names.length,SIM[chip.id]);   // z. B. 7-Segment-Anzeige: Regler und Vorschau unter dem Bild
  return svg}

// ── Boards und Module: Draufsicht (Platine mit Bestückung nach ART, Stiftleisten, USB), jede Stiftleiste mit Kästchenreihen nach außen;
//    breite Boards im Hochformat (90° gedreht), Seitenverhältnis wie im Original (chip.mm = [Breite, Höhe] in mm in Zeichenlage).
//    Doppelleisten: beide Reihen nach außen beschriftet, Kästchen der inneren Reihe um eine halbe Teilung versetzt
function drawBoard(chip){
  if(typeof FZ!=="undefined"&&FZ[chip.id])return drawFz(chip);
  const names=pinNames(chip),P=19,P2=32,G=16,pad=16;
  let k=0,H=chip.hd.map(([sd,cnt])=>{const ix=R(k,k+cnt-1,i=>i);k+=cnt;return {sd,ix}});
  const span=e=>H.filter(h=>h.sd===e).reduce((a,h)=>a+h.ix.length,0),rot=Math.max(span("T"),span("B"))>Math.max(span("L"),span("R"));
  const RT={T:"R",B:"L",L:"T",R:"B"},usb=rot&&chip.usb?RT[chip.usb]:chip.usb,ant=rot&&chip.ant?RT[chip.ant]:chip.ant;
  if(rot){H=H.map(h=>({sd:RT[h.sd[0]]+h.sd.slice(1),ix:"LR".includes(h.sd[0])?[...h.ix].reverse():h.ix}));
    H=H.map((h,i)=>({...h,o:"LR".includes(chip.hd[i][0][0])?-i:i}));H.sort((a,b)=>a.o-b.o)}
  const S={};H.forEach(h=>(S[h.sd]=S[h.sd]||[]).push(h));
  const pp=sd=>S[sd[0]+"2"]?P2:P;   // Teilung: Doppelleisten weiter, damit beide Reihen außen Platz haben
  const len=sd=>(S[sd]||[]).reduce((a,h)=>a+h.ix.length*pp(sd),0)+Math.max(0,(S[sd]||[]).length-1)*G;
  const need={L:0,R:0,T:0,B:0};for(const sd in S)S[sd].forEach(h=>h.ix.forEach(i=>{need[sd[0]]=Math.max(need[sd[0]],rowLen(tokens(names[i]))+12)}));
  const inn=sd=>(S[sd]?P:0)+(S[sd+"2"]?P:0),art=ART[chip.id];
  const ut=usb?USBT[chip.usbt||"micro"]:null,dc=usb&&chip.dc?USBT.DC:null;
  const core=art?90:(ant?100:84)+(usb?40:0);
  let bw=Math.max(Math.max(len("T"),len("B"))+inn("L")+inn("R")+2*pad,inn("L")+inn("R")+core+2*pad+20,art?100:150);
  let bh=Math.max(Math.max(len("L"),len("R"))+inn("T")+inn("B")+2*pad,inn("T")+inn("B")+core+2*pad,art?100:120);
  // Seitenverhältnis wie im Original: Maßstab aus der Richtung der Stiftleisten, die andere Seite folgt
  if(chip.mm){const [mw,mh]=chip.mm,alongY=len("L")+len("R")>=len("T")+len("B"),sc=alongY?bh/mh:bw/mw;
    if(alongY)bw=Math.max(Math.round(mw*sc),inn("L")+inn("R")+70);else bh=Math.max(Math.round(mh*sc),inn("T")+inn("B")+70)}
  const out=sd=>usb===sd?Math.max(ut.o,dc?dc.o:0)+4:0,mL=Math.max(need.L,8)+out("L"),mR=Math.max(need.R,8)+out("R"),mT=Math.max(need.T,8)+out("T")+2,mB=Math.max(need.B,8)+out("B")+2;
  const W=bw+mL+mR,Hh=bh+mT+mB,bx=mL,by=mT;
  const svg=el("svg",{viewBox:`0 0 ${W} ${Hh}`,class:"chipsvg board",role:"img"}),g=el("g",{},svg);
  const pcls="pcb"+(chip.pcb==="k"?" pcbk":"");
  if(chip.id==="Arduino Uno"){const c=22,r=8;   // Umriss des Uno: rechte untere Ecke abgeschrägt
    el("path",{d:`M${bx+r},${by} H${bx+bw-r} Q${bx+bw},${by} ${bx+bw},${by+r} V${by+bh-c} L${bx+bw-c},${by+bh} H${bx+r} Q${bx},${by+bh} ${bx},${by+bh-r} V${by+r} Q${bx},${by} ${bx+r},${by} Z`,class:pcls},g)}
  else el("rect",{x:bx,y:by,width:bw,height:bh,rx:chip.pk==="Modul"?4:7,class:pcls},g);
  const U=u=>bx+u*bw,V=v=>by+v*bh;
  // USB und Hohlbuchse an der Kante (Draufsicht)
  if(usb){const hz=usb==="T"||usb==="B",ang={T:0,B:180,L:-90,R:90}[usb];
    const at=(q,u)=>usb==="T"?[U(q),by-u.o]:usb==="B"?[U(q),by+bh+u.o]:usb==="L"?[bx-u.o,V(q)]:[bx+bw+u.o,V(q)];
    const [ux,uy]=at(chip.usbq??.5,ut);usbTop(g,chip.usbt||"micro",`translate(${ux} ${uy}) rotate(${ang})`);
    if(dc){const [dx,dy]=at(chip.dcq??.2,dc);usbTop(g,"DC",`translate(${dx} ${dy}) rotate(${ang})`)}}
  const meander=(x,y,w,h,hz,cls)=>{let dd="";const N=hz?Math.max(3,Math.floor(w/12)):Math.max(3,Math.floor(h/12));
    for(let i=0;i<=N;i++){if(hz){const xx=x+4+i*(w-8)/N;dd+=(i?`L${xx},${i%2?y+4:y+h-4}`:`M${xx},${y+h-4}`)+`L${xx},${i%2?y+h-4:y+4}`}
      else{const yy=y+4+i*(h-8)/N;dd+=(i?`L${i%2?x+4:x+w-4},${yy}`:`M${x+w-4},${yy}`)+`L${i%2?x+w-4:x+4},${yy}`}}
    el("path",{d:dd,class:cls},g)};
  const rc=(x,y,w,h,c,rx=0,par=g)=>el("rect",{x,y,width:w,height:h,rx,class:c},par),tx=(x,y,t,c,an="middle",rt=0,par=g)=>{const e=el("text",{x,y,"text-anchor":an,class:c,...(rt?{transform:`rotate(${rt} ${x} ${y})`}:{})},par);e.textContent=t;return e};
  if(art){const P_={
    dip:(x,y,n,lab)=>{const L=Math.min(bh*.5,n/2*12),w=26;let p="";for(let j=0;j<n/2;j++){const yy=y-L/2+6+j*(L-12)/(n/2-1);p+=`M${x-w/2-4},${yy}h4M${x+w/2},${yy}h4`}
      el("path",{d:p,class:"icl"},g);rc(x-w/2,y-L/2,w,L,"ic",1.5);el("path",{d:`M${x-5},${y-L/2} a5,5 0 0 0 10,0`,class:"icd"},g);tx(x+3,y,lab,"brdl","middle",-90)},
    qfp:(x,y,s,lab,rt=0)=>{const gg=el("g",{transform:`rotate(${rt} ${x} ${y})`},g),nl=Math.max(5,Math.floor(s/4));let p="";
      for(let j=0;j<nl;j++){const o=-s/2+3+j*(s-6)/(nl-1);p+=`M${x+o},${y-s/2-3}v3M${x+o},${y+s/2}v3M${x-s/2-3},${y+o}h3M${x+s/2},${y+o}h3`}
      el("path",{d:p,class:"icl"},gg);rc(x-s/2,y-s/2,s,s,"ic",1,gg);el("circle",{cx:x-s/2+4,cy:y-s/2+4,r:1.5,class:"icd"},gg);
      if(lab){const t=tx(x,y+2,lab,"brdl");t.style.fontSize=Math.min(8,s*1.3/lab.length*1.6)+"px"}},
    qfn:(x,y,s,lab)=>{let p="";const nl=Math.max(3,Math.floor(s/4));for(let j=0;j<nl;j++){const o=-s/2+2.5+j*(s-5)/(nl-1);p+=`M${x+o},${y-s/2-1.5}v1.5M${x+o},${y+s/2}v1.5M${x-s/2-1.5},${y+o}h1.5M${x+s/2},${y+o}h1.5`}
      el("path",{d:p,class:"icl"},g);rc(x-s/2,y-s/2,s,s,"ic",1);el("circle",{cx:x-s/2+3,cy:y-s/2+3,r:1.1,class:"icd"},g);
      if(lab){const t=tx(x,y+2,lab,"brdl");t.style.fontSize=Math.min(7,s/lab.length*1.5)+"px"}},
    soic:(x,y,L)=>{let p="";for(let j=0;j<4;j++){const yy=y-L/2+5+j*(L-10)/3;p+=`M${x-11},${yy}h3M${x+8},${yy}h3`}el("path",{d:p,class:"icl"},g);rc(x-8,y-L/2,16,L,"ic",1);el("circle",{cx:x-4,cy:y-L/2+4,r:1.1,class:"icd"},g)},
    reg:(x,y,rt=0)=>{const gg=el("g",{transform:`rotate(${rt} ${x} ${y})`},g);rc(x-6,y-11,12,5,"usbs",0,gg);rc(x-9,y-6,18,11,"ic",1,gg);[-6,0,6].forEach(o=>rc(x+o-1.3,y+5,2.6,4,"usbs",0,gg))},
    sot:(x,y)=>{rc(x-5,y-3.5,10,7,"ic",.8);[-3,3].forEach(o=>rc(x+o-1,y+3.5,2,2.5,"usbs"));rc(x-1,y-6,2,2.5,"usbs")},
    cap:(x,y,r)=>{el("circle",{cx:x,cy:y,r,class:"capb"},g);el("path",{d:`M${x},${y} L${x+r*Math.cos(-2.2)},${y+r*Math.sin(-2.2)} A${r},${r} 0 0 1 ${x+r*Math.cos(-.9)},${y+r*Math.sin(-.9)} Z`,class:"capm"},g);
      el("path",{d:`M${x-r*.45},${y}h${r*.9}M${x},${y-r*.45}v${r*.9}`,class:"capx"},g)},
    xtal:(x,y,rt,l,w)=>{const gg=el("g",{transform:`rotate(${rt} ${x} ${y})`},g);rc(x-l/2,y-w/2,l,w,"xt",w/2,gg);rc(x-l/2+2,y-w/2+2,l-4,w-4,"xti",(w-4)/2,gg)},
    led:(x,y,ci,lab)=>{rc(x-4,y-2.5,8,5,"ledb",.6);rc(x-2,y-2.5,4,5,"ledc",.4).setAttribute("style",`fill:var(--ld${ci})`);if(lab)tx(x,y+9,lab,"silk")},
    fuse:(x,y)=>{rc(x-6,y-3,12,6,"smdc",1);rc(x-6,y-3,2.2,6,"smde");rc(x+3.8,y-3,2.2,6,"smde")},
    d:(x,y)=>{rc(x-5,y-2.5,10,5,"smdr",.6);rc(x+2,y-2.5,1.6,5,"smde")},
    res3:(x,y)=>{rc(x-6,y-3,12,6,"smdc",1.5);[-4,0,4].forEach(o=>rc(x+o-1,y+3,2,2,"usbs"))},
    r:(x,y)=>{rc(x-3.5,y-1.8,7,3.6,"smdr",.4);rc(x-3.5,y-1.8,1.6,3.6,"smde");rc(x+1.9,y-1.8,1.6,3.6,"smde")},
    c:(x,y)=>{rc(x-3.5,y-1.8,7,3.6,"smdc",.4);rc(x-3.5,y-1.8,1.6,3.6,"smde");rc(x+1.9,y-1.8,1.6,3.6,"smde")},
    icsp:(x,y,rt,pins)=>{const gg=el("g",{transform:`rotate(${rt} ${x} ${y})`},g);if(pins)rc(x-9,y-14,18,28,"hdr",1.5,gg);
      for(let i=0;i<2;i++)for(let j=0;j<3;j++){el("circle",{cx:x-4.5+i*9,cy:y-9+j*9,r:3,class:"ph"},gg);el("circle",{cx:x-4.5+i*9,cy:y-9+j*9,r:1.2,class:"phh"},gg)}},
    btn:(x,y,lab,red)=>{rc(x-7,y-7,14,14,"btnb",2);el("circle",{cx:x,cy:y,r:4.4,class:red?"btnr":"btnc"},g);[[-5.5,-5.5],[5.5,-5.5],[-5.5,5.5],[5.5,5.5]].forEach(([a,b])=>el("circle",{cx:x+a,cy:y+b,r:.9,class:"usbo"},g));if(lab)tx(x,y+15,lab,"silk")},
    hole:(x,y)=>{el("circle",{cx:x,cy:y,r:5,class:"pcbr"},g);el("circle",{cx:x,cy:y,r:3.2,class:"pcbh"},g)},
    silk:(x,y,t,rt)=>tx(x,y,t,"silk","middle",rt||0),
    mea:(u0,v0,u1,v1)=>meander(U(u0),V(v0),U(u1)-U(u0),V(v1)-V(v0),false,"ant"),
    cer:(x,y)=>{rc(x-9,y-3.5,18,7,"cer",1);rc(x-9,y-3.5,3,7,"smde");rc(x+6,y-3.5,3,7,"smde")},
    lcd:(u0,v0,u1,v1)=>{const x0=U(u0),y0=V(v0),w=U(u1)-x0,h=V(v1)-y0;rc(x0,y0,w,h,"lcdf",4);rc(x0+4,y0+5,w-8,h-14,"lcd",2);rc(x0+w/2-8,y0+h-7,16,4,"usbs",1);
      bi(g,"Display§Display",{x:x0+w/2,y:y0+h/2-4,"text-anchor":"middle",class:"brdl"});tx(x0+w/2,y0+h/2+8,chip.lcd||"","brdl");if(chip.mcu)tx(x0+w/2,y0+h-16,chip.mcu,"brdl")},
    mod:(u0,v0,u1,v1,lab)=>{const x0=U(u0),y0=V(v0),w=U(u1)-x0,h=V(v1)-y0,A=Math.min(30,h*.26);rc(x0,y0,w,h,"modp",2);
      meander(x0+4,y0+h-A,w-8,A-4,true,"ant");rc(x0+4,y0+4,w-8,h-A-8,"can",2);
      for(let j=0;j<Math.floor((h-A)/9);j++){el("circle",{cx:x0+1.6,cy:y0+6+j*9,r:1.3,class:"pcbr"},g);el("circle",{cx:x0+w-1.6,cy:y0+6+j*9,r:1.3,class:"pcbr"},g)}
      const parts=lab.length*5.6>w-12?lab.split(/(?<=-)/):[lab];parts.forEach((t,i)=>tx(x0+w/2,y0+(h-A)/2+3+(i-(parts.length-1)/2)*10,t,"cant"))}};
    for(const [t,...a] of art){if(t==="mea"||t==="lcd"||t==="mod")P_[t](...a);else P_[t](U(a[0]),V(a[1]),...a.slice(2))}}
  else{// ohne eigene Bestückung: Hauptchip in der Mitte, Antenne an der Kante
    let ax0=bx+inn("L")+pad,ax1=bx+bw-inn("R")-pad,ay0=by+inn("T")+pad,ay1=by+bh-inn("B")-pad;
    if(ant){const d=30;if(ant==="R"){meander(ax1-d,ay0,d,ay1-ay0,false,"ant");ax1-=d+8}else if(ant==="L"){meander(ax0,ay0,d,ay1-ay0,false,"ant");ax0+=d+8}
      else if(ant==="T"){meander(ax0,ay0,ax1-ax0,d,true,"ant");ay0+=d+8}else{meander(ax0,ay1-d,ax1-ax0,d,true,"ant");ay1-=d+8}}
    if(chip.mcu){const sz=Math.max(40,Math.min(64,ax1-ax0-14,ay1-ay0-14)),cx=(ax0+ax1)/2,cy=(ay0+ay1)/2;rc(cx-sz/2,cy-sz/2,sz,sz,"ic",2);tx(cx,cy+3,chip.mcu,"brdl")}}
  // Stiftleisten mit Kästchenreihen
  for(const sd in S){const e=sd[0],hz=e==="T"||e==="B",L0=len(sd),inner=sd.length>1,Q=pp(sd);
    let pos=hz?bx+inn("L")+(bw-inn("L")-inn("R")-L0)/2:by+inn("T")+(bh-inn("T")-inn("B")-L0)/2;
    S[sd].forEach(h=>{const row=inner?1.5*P:P/2,c0=e==="L"?bx+row:e==="R"?bx+bw-row:e==="T"?by+row:by+bh-row,cnt=h.ix.length;
      el("rect",hz?{x:pos+1,y:c0-P/2+1,width:cnt*Q-2,height:P-2,rx:2,class:"hdr"}:{x:c0-P/2+1,y:pos+1,width:P-2,height:cnt*Q-2,rx:2,class:"hdr"},g);
      for(let j=0;j<cnt;j++){const i=h.ix[j],q=pos+Q/2+j*Q,x=hz?q:c0,y=hz?c0:q;
        // lokaler Rahmen: Pin im Ursprung, Kästchen entlang x; senkrechte Kanten über eine Drehung
        const dist={L:x-bx,R:bx+bw-x,T:y-by,B:by+bh-y}[e]+8,d=e==="L"||e==="B"?-1:1,
          gp=el("g",{transform:`translate(${x} ${y})`+(hz?" rotate(-90)":"")},g);
        tagRow(gp,tokens(names[i]),d,dist,i+1,inner?Q/2:0);
        if(chip.c==="ard"){const t=silkName(names[i]);if(t){const o=12,an=e==="L"||e==="B"?"start":"end";
          if(hz)tx(x+2.2,e==="T"?y+o:y-o,t,"silk",e==="T"?"end":"start",-90);else tx(e==="L"?x+o:x-o,y+2.2,t,"silk",an)}}
        el("rect",{x:x-4.2,y:y-4.2,width:8.4,height:8.4,rx:1,class:"ph","data-n":i+1},g);el("circle",{cx:x,cy:y,r:2,class:"phh"},g)}
      pos+=cnt*Q+G})}
  svg._legend=tagLegendItems(names);
  return svg}

// ── Chip zeichnen; gibt das SVG zurück
function drawChip(chip,opt={}){
  if(chip.c==="seg")return pinNames(chip).length===18?drawSeg16(chip,opt):drawSeg(chip,opt);
  if(chip.hd)return drawBoard(chip);
  if(chip.sym&&TR_ROLE[chip.sym])return drawTransistor(chip,opt);
  if(chip.sym==="rgb")return drawRgb(chip,opt);
  if(chip.pk==="5050")return drawWs(chip,opt);
  if(chip.sym==="pot")return drawPot(chip,opt);
  if(/^(ntc|ptc|ldr|rtd)$/.test(chip.sym||""))return drawVar(chip,opt);
  if(/^(diode|schottky|zener)$/.test(chip.sym||"")&&/^(DO-|SMA|SOT-23$)/.test(chip.pk||""))return drawDiode(chip,opt);
  if(/^(DO-|SMA)/.test(chip.pk||""))return drawAxial(chip,opt);
  if((chip.c==="vreg"||chip.c==="vref")&&/^(TO-220|TO-220-5|TO-92|SOT-223|SOT-23|DIP-8|SOIC-8|SOP-8)$/.test(chip.pk||""))return drawReg(chip,opt);
  if(/^SOT-23(-\d)?$/.test(chip.pk||""))return drawSot(chip,opt);
  if(chip.pk==="TO-3")return drawTO3(chip,opt);
  if(chip.sym&&TR_ROLE[chip.sym]&&/^SOIC/.test(chip.pk||"")&&!DRAW[chip.id])DRAW[chip.id]=mosSO8(chip);
  if(ROWPK.test(chip.pk||""))return drawRow(chip,opt);
  const names=pinNames(chip),n=names.length,rows=n/2;
  const isW=wired(chip,n);
  const es=chip.e||(chip.g&&!isW?gatesAsBlocks(chip):null);
  const fs=8.5;
  const lw=Math.max(...names.slice(0,rows).map(s=>plain(s).length))*fs*MONO;
  const rw=Math.max(...names.slice(rows).map(s=>plain(s).length))*fs*MONO;
  let center=120,B=null,cL=0,cR=0,s=1,T=0;P=24;
  const cust=DRAW[chip.id];let extra=0;
  if(cust){center=(cust.bw||440)-lw-rw-22;P=cust.P||60;extra=cust.extra??104}
  else if(isW){if(new Set(chip.g.map(x=>pinPos(x[1][0],n).side)).size>1)center=168;
    if(chip.g.some(x=>pinPos(x[1][0],n).side!==pinPos(x[2],n).side))center=110}
  else if(es){B=prepBlocks(es,names,n);
    const cnt=sd=>B.reduce((a,b)=>a+b[sd].filter(p=>p.pin).length,0);
    cL=Math.max(12,cnt("L")*6+12);cR=Math.max(12,cnt("R")*6+12);
    const H=B.reduce((a,b)=>a+b.h+EGAP,0)-EGAP+16;
    P=Math.max(24,Math.min(rows<=4?66:44,(H+P*.5)/rows));
    // ein Block, alle Anschlüsse an einzelnen Pins: Pinabstand so, dass jeder Anschluss auf Pinhöhe liegen kann (drawBlocks)
    if(B.length===1&&B[0].ports.every(p=>p.pin&&!p.bus)){P=Math.max(P,36);T=8}   // T: etwas mehr Platz oben für den Blocktitel unter der Kerbe
    // nur Gatter als Blöcke (Eingänge über beide Seiten): Platz für die englische Kennform-Zeichnung (gateSpan)
    if(B.every(b=>b.gate))P=Math.max(P,44);
    const gbW=B.every(b=>b.gate)&&chip.g.length>1;
    const bhh=rows*P+P*.5;s=Math.min(1,(bhh-16)/(H-16));
    center=Math.max(...B.map(b=>b.w))*s+cL+cR+10;
    if(gbW)center=Math.max(center,200)}   // mehrere Gatter-Blöcke: Platz in der Mitte für die englische Kennform-Zeichnung
  const bw=Math.max(rows<=2?130:150,Math.round(lw+rw+center+22));
  const bh=rows*P+P*.5+extra+T, M=PIN_LEN+20;
  const mcu=false,W=bw+2*M,lgH=0,Hh=bh+16;   // Pins im Schaltbild nicht nach Funktion färben (Farbe zeigt in der Simulation den Pegel); Funktionskästchen nur in der Pinbelegung
  const svg=el("svg",{viewBox:`0 0 ${W} ${Hh}`,class:"chipsvg",role:"img"});
  const g=el("g",{},svg);
  const x0=M,x1=M+bw,y0=8,yRow=r=>y0+T+P*.75+r*P;
  const ana=!!chip.an,io=isW&&!ana?ioPins(chip):simInputs(chip);   // Chips mit Analogpins (an) laufen über SIM
  // Pins und Nummern
  for(let i=0;i<n;i++){const {side,row}=pinPos(i+1,n),y=yRow(row),px=side==="L"?x0-PIN_LEN:x1,inp=io.has(i+1);
    el("rect",{x:px,y:y-3.5,width:PIN_LEN,height:7,class:"pin"+(inp?" inp":"")+supCls(names[i])+(mcu?" pf "+pfOf(names[i])[0]:""),"data-n":i+1,...(inp?{"data-p":i+1}:{})},g);
    el("text",{x:side==="L"?px-4:px+PIN_LEN+4,y:y+3,"text-anchor":side==="L"?"end":"start",class:"pnum"+(inp?" inp":""),...(inp?{"data-p":i+1}:{})},g).textContent=i+1}
  // Gehäuse mit Kerbe und Pin-1-Punkt
  const nr=9,cx=(x0+x1)/2;
  el("path",{d:`M${x0},${y0} H${cx-nr} A${nr},${nr} 0 0 0 ${cx+nr},${y0} H${x1} V${y0+bh} H${x0} Z`,class:"body"},g);
  el("circle",{cx:cx-nr-9,cy:y0+7,r:2.6,class:"dot"},g);
  // Blöcke zuerst (Pinnamen danach über den Leitungen)
  const used=new Set();
  if(B){B.forEach(b=>b.ports.forEach(p=>{if(p.bus)p.bus.forEach(q=>used.add(q));else if(p.pin)used.add(p.pin)}));
    // Blockspalte mittig zwischen den Kanälen
    // Gatter-Blöcke: DE als Rechteck-Block, EN in Kennform (einseitige Gatter verdrahtet, übergreifende Gatter mit Eingangsbalken)
    const gb=B.every(b=>b.gate),gd=gb?el("g",{"data-l":"de"},g):g;
    drawBlocks(gd,B,x0,x1,lw+(bw-lw-rw-22-center)/2,rw,yRow,y0,bh,cL,cR,s,n);
    if(gb){const ge=el("g",{"data-l":"en"},g);chip.g.forEach(gt=>{if(wired({g:[gt]},n))drawGates(ge,{g:[gt]},n,x0,x1,yRow,lw,rw);else gateSpan(ge,gt,n,x0,x1,yRow)})}}
  if(isW&&!cust)drawGates(g,chip,n,x0,x1,yRow,lw,rw);
  if(cust){cust(g,x0,x1,yRow,y0+bh);for(let i=1;i<=n;i++)used.add(i)}
  // Pinnamen: über der Leitung, sonst mittig zur Pinreihe
  for(let i=0;i<n;i++){const {side,row}=pinPos(i+1,n),inp=io.has(i+1),onWire=isW||used.has(i+1);
    const y=yRow(row)+(onWire?-3:fs*.35);
    label(g,names[i],side==="L"?x0+5:x1-5,y,side==="L"?"start":"end",fs,"pn"+(inp?" inp":"")+(mcu?" "+pfOf(names[i])[0]:""),inp?{"data-p":i+1}:{})}
  if(mcu)svg._legend=[...new Set(names.map(nm=>pfOf(nm)))].filter((c,i,a)=>a.findIndex(x=>x[0]===c[0])===i).sort((a,b)=>PF_CLS.indexOf(a)-PF_CLS.indexOf(b)).map(c=>[PF_VAR[c[0]]||"--mute",c[2]]);
  // große Trefferflächen für antippbare Eingänge
  io.forEach(p=>{const {side,row}=pinPos(p,n),y=yRow(row),wl=plain(names[p-1]).length*fs*MONO;
    el("rect",{x:side==="L"?x0-M+2:x1-wl-8,y:y-P/2+1,width:M-2+wl+8,height:P-2,class:"hit","data-p":p},g)});
  if(opt.interactive!==false){if(isW&&!ana)makeLive(svg,chip,n);else if(SIM[chip.id])makeSim(svg,chip,n,SIM[chip.id])}
  // Versorgung schaltbar: VCC/VDD antippen schaltet den Baustein aus (alle Pegel grau), erneut antippen wieder ein;
  // beim Laden immer eingeschaltet. Nicht bei Analogbausteinen, deren Versorgung ein Regler ist
  if(opt.interactive!==false&&svg.classList.contains("live"))names.forEach((nm,i)=>{if(supCls(nm)!==" pwr"||(chip.an&&nm in chip.an))return;
    const {side,row}=pinPos(i+1,n),y=yRow(row),wl=plain(nm).length*fs*MONO;
    svg.querySelectorAll(`.pin[data-n="${i+1}"],.pnum`).forEach(e=>{if(e.classList.contains("pnum")&&+e.textContent!==i+1)return;e.classList.add("pwrsw")});
    const h=el("rect",{x:side==="L"?x0-M+2:x1-wl-8,y:y-P/2+1,width:M-2+wl+8,height:P-2,class:"hit pwrsw","data-pwr":i+1},g);
    el("title",{},h).textContent="VCC ein/aus · on/off"});
  svg.addEventListener("click",ev=>{if(!ev.target.closest("[data-pwr]"))return;ev.stopPropagation();svg.classList.toggle("off")});
  return svg}

function ioPins(chip){const s=new Set();if(!chip.g||chip.g.some(x=>x[0]==="opamp"||x[0]==="cmp"))return s;
  chip.g.forEach(([,ins,,o={}])=>{ins.forEach(p=>s.add(p));if(o.en)s.add(o.en)});return s}

function drawGates(g,chip,n,x0,x1,yRow,lw,rw){
  const GW=30;
  chip.g.forEach(([type,ins,out,o={}])=>{
    const sIn=pinPos(ins[0],n).side,sOut=pinPos(out,n).side,rIn=ins.map(p=>pinPos(p,n).row),rOut=pinPos(out,n).row;
    const dirR=sIn==="L",edgeIn=dirR?x0:x1,edgeOut=sOut==="L"?x0:x1,sgn=dirR?1:-1,neg=NEG[type];
    const W=(pts,net)=>el("polyline",{points:pts,class:"w","data-n":net},g);
    if(sIn===sOut&&o.en&&ins.length===1){
      // Treiber mit Freigabe. DE (DIN EN 60617): Freigabe als Eingang auf der Eingangsseite mit Kennzeichen „EN“,
      // ▽ am Ausgang; EN (ANSI/IEEE 91): Dreieck, Freigabe von oben bzw. unten, Negationskreis bei low-aktiv
      const yD=yRow(rIn[0]),ye=yRow(pinPos(o.en,n).row),yo=yRow(rOut),GWd=40;
      const gx=edgeIn+sgn*(Math.max(dirR?lw:rw,22)+14);
      const de=el("g",{"data-l":"de"},g),en=el("g",{"data-l":"en"},g),Wl=(pts,net,par)=>el("polyline",{points:pts,class:"w","data-n":net},par);
      {const gxa=dirR?gx:gx-GWd,top=Math.min(yD,ye)-P*.31,bot=Math.max(yD,ye)+P*.31,xi=dirR?gxa:gxa+GWd,xo=dirR?gxa+GWd:gxa;
        el("rect",{x:gxa,y:top,width:GWd,height:bot-top,class:"gate"},de);
        el("text",{x:gxa+GWd/2+sgn*4,y:(top+bot)/2+4,"text-anchor":"middle",class:"gsym","font-size":11},de).textContent=SYM[type]||"1";
        Wl(`${edgeIn},${yD} ${xi},${yD}`,ins[0],de);
        Wl(`${edgeIn},${ye} ${xi-sgn*(o.low?5:0)},${ye}`,o.en,de);
        if(o.low)el("circle",{cx:xi-sgn*2.5,cy:ye,r:2.5,class:"bub"},de);
        el("text",{x:xi+sgn*3,y:ye+2.6,"text-anchor":dirR?"start":"end",class:"ep","font-size":7},de).textContent="EN";
        el("path",{d:`M${xo-sgn*9-3},${yD-3} h6 l-3,5 Z`,class:"mark"},de);
        const xj=xo+sgn*10;Wl(`${xo},${yD} ${xj},${yD} ${xj},${yo} ${edgeOut},${yo}`,out,de)}
      {const h=P*.9,yc=yD,gxa=dirR?gx:gx-GW,xm=gxa+GW/2,up=ye<yc,yb=up?yc-h/2:yc+h/2;
        Wl(`${edgeIn},${yD} ${dirR?gxa:gxa+GW},${yD}`,ins[0],en);
        Wl(`${edgeIn},${ye} ${xm},${ye} ${xm},${yb+(up?-1:1)*(o.low?5:0)}`,o.en,en);
        if(o.low)el("circle",{cx:xm,cy:up?yb-2.5:yb+2.5,r:2.5,class:"bub"},en);
        gateBox(en,type,gxa,yc-h/2,GW,h,{...o,tri:false},dirR);
        const xo=dirR?gxa+GW:gxa,xj=xo+sgn*10;Wl(`${xo},${yc} ${xj},${yc} ${xj},${yo} ${edgeOut},${yo}`,out,en)}
    }else if(sIn===sOut){
      // Gatter auf einer Seite: Eingänge direkt, Ausgang läuft zum Pin zurück
      const minR=Math.min(...rIn),maxR=Math.max(...rIn),yc=(yRow(minR)+yRow(maxR))/2;
      const h=Math.max((maxR-minR)*P+P*.62,P*.9);
      const gx=edgeIn+sgn*(Math.max(dirR?lw:rw,22)+14),gxa=dirR?gx:gx-GW;
      ins.forEach(p=>{const y=yRow(pinPos(p,n).row);W(`${edgeIn},${y} ${gx},${y}`,p)});
      if(o.en){const ye=yRow(pinPos(o.en,n).row),xm=gxa+GW/2,up=ye<yc,yb=up?yc-h/2:yc+h/2;
        W(`${edgeIn},${ye} ${xm},${ye} ${xm},${yb+(up?-1:1)*(o.low?5:0)}`,o.en);
        if(o.low)el("circle",{cx:xm,cy:up?yb-2.5:yb+2.5,r:2.5,class:"bub"},g)}
      gateBox(g,type,gxa,yc-h/2,GW,h,o,dirR);
      const xo=dirR?gxa+GW:gxa,xs=xo+sgn*(neg?5:0);
      if(neg)el("circle",{cx:xo+sgn*2.5,cy:yc,r:2.5,class:"bub"},g);
      const yo=yRow(rOut),xj=xs+sgn*10;
      W(`${xs},${yc} ${xj},${yc} ${xj},${yo} ${edgeOut},${yo}`,out);
      if(type==="opamp"||type==="cmp")signs(g,ins,n,dirR,gxa,GW,yRow);
    }else{
      // Durchfluss: Eingänge auf einer Seite, Ausgang auf der anderen
      const yIs=rIn.map(r=>yRow(r)),yO=yRow(rOut),multi=ins.length>1;
      const yc=multi?(Math.min(...yIs)+Math.max(...yIs))/2:(yIs[0]+yO)/2;
      const h=multi?(Math.max(...yIs)-Math.min(...yIs))+P*.62:Math.min(P*.72,18);
      const gxa=(x0+x1)/2-GW/2,a1=edgeIn+sgn*(Math.max(dirR?lw:rw,16)+6),a2=a1+sgn*10,gin=dirR?gxa:gxa+GW;
      ins.forEach((p,k)=>{const yI=yIs[k];W(multi?`${edgeIn},${yI} ${gin},${yI}`:`${edgeIn},${yI} ${a1},${yI} ${a2},${yc} ${gin},${yc}`,p)});
      gateBox(g,type,gxa,yc-h/2,GW,h,o,dirR);
      const xo=dirR?gxa+GW:gxa;
      if(neg)el("circle",{cx:xo+sgn*2.5,cy:yc,r:2.5,class:"bub"},g);
      const b1=edgeOut-sgn*(Math.max(dirR?rw:lw,16)+6),b2=b1-sgn*10;
      W(`${xo+sgn*(neg?5:0)},${yc} ${b2},${yc} ${b1},${yO} ${edgeOut},${yO}`,out);
      if(type==="opamp"||type==="cmp")signs(g,ins,n,dirR,gxa,GW,yRow);
    }});
}
// Gatter mit Eingängen auf beiden Gehäuseseiten (ANSI-Kennform, nur EN): Symbol zeigt nach unten zur Ausgangszeile,
// waagrechter Eingangsbalken unter der untersten Eingangszeile; jeder Eingang läuft waagrecht herein und senkrecht in den Balken
// (obere Pins weiter innen, damit sich nichts kreuzt), Ausgang über Negationskreis senkrecht hinunter und waagrecht zum Pin
function gateSpan(g,[type,ins,out],n,x0,x1,yRow){
  const W=(pts,net)=>el("polyline",{points:pts.map(q=>q.join(",")).join(" "),class:"w","data-n":net},g);
  const L=ins.filter(p=>pinPos(p,n).side==="L").sort((a,b)=>pinPos(b,n).row-pinPos(a,n).row);   // unterste zuerst (ganz links)
  const Rr=ins.filter(p=>pinPos(p,n).side==="R").sort((a,b)=>pinPos(a,n).row-pinPos(b,n).row);   // oberste zuerst (innen)
  const yLast=Math.max(...ins.map(p=>yRow(pinPos(p,n).row))),yO=yRow(pinPos(out,n).row),neg=NEG[type];
  if(yLast>=yO)return gateSpanH(g,type,ins,out,n,x0,x1,yRow,W);
  const sp=9,k=ins.length,bwid=(k-1)*sp+16,cx=(x0+x1)/2,xb0=cx-bwid/2,yb=yLast+10,tip=yO-(neg?13:8),hb=tip-yb;
  const xs=[...L,...Rr].map((p,i)=>[p,xb0+8+i*sp]);
  xs.forEach(([p,x])=>{const y=yRow(pinPos(p,n).row),e=pinPos(p,n).side==="L"?x0:x1;W([[e,y],[x,y],[x,yb]],p)});
  // Symbol: gateBox um 90° gedreht (Signalfluss nach unten); Breite = Flussrichtung, Höhe = Balkenlänge
  const r=el("g",{transform:`rotate(90 ${cx} ${yb}) translate(0 ${-bwid/2})`},g);
  r.setAttribute("transform",`translate(${cx+bwid/2} ${yb}) rotate(90)`);
  gateBox(r,type,0,0,hb,bwid,{},true);
  if(neg)el("circle",{cx,cy:tip+2.5,r:2.5,class:"bub"},g);
  const sO=pinPos(out,n).side==="L"?x0:x1;W([[cx,tip+(neg?5:0)],[cx,yO],[sO,yO]],out)}
// Variante waagrecht (Ausgang zwischen den Eingangszeilen, z. B. 4023 Gatter 1): Symbol zeigt zur Ausgangsseite, senkrechter
// Eingangsbalken; Eingänge der Balkenseite laufen gerade hinein, die der Ausgangsseite unter (bzw. über) dem Symbol herum
function gateSpanH(g,type,ins,out,n,x0,x1,yRow,W){
  const oS=pinPos(out,n).side,dirR=oS==="R",sg=dirR?1:-1,row=p=>yRow(pinPos(p,n).row),yO=row(out),neg=NEG[type];
  const near=ins.filter(p=>pinPos(p,n).side!==oS),far=ins.filter(p=>pinPos(p,n).side===oS).sort((a,b)=>row(a)-row(b));
  const nr=near.map(row),nMin=Math.min(...nr),nMax=Math.max(...nr),below=far.every(p=>row(p)>nMax);
  const GW=30,cx=(x0+x1)/2,xb=cx-sg*GW/2,eIn=dirR?x0:x1,eOut=dirR?x1:x0;
  // Einträge der umgeleiteten Eingänge: äußere Bahn (weiter vom Symbol) tritt näher an den geraden Eingängen ein
  const ord=below?[...far].reverse():far,ent=ord.map((p,k)=>[p,below?nMax+12+9*k:nMin-12-9*k,xb-sg*(12+8*k)]);
  near.forEach(p=>W([[eIn,row(p)],[xb,row(p)]],p));
  ent.forEach(([p,e,xl])=>W([[eOut,row(p)],[xl,row(p)],[xl,e],[xb,e]],p));
  const ys=[...nr,...ent.map(q=>q[1])],top=Math.min(...ys)-6,bot=Math.max(...ys)+6,yc=(top+bot)/2;
  gateBox(g,type,dirR?xb:xb-GW,top,GW,bot-top,{},dirR);
  const xt=xb+sg*GW;if(neg)el("circle",{cx:xt+sg*2.5,cy:yc,r:2.5,class:"bub"},g);
  const xs=xt+sg*(neg?5:0),xj=xs+sg*10;W([[xs,yc],[xj,yc],[xj,yO],[eOut,yO]],out)}
function signs(g,ins,n,dirR,gxa,GW,yRow){const xt=dirR?gxa+5:gxa+GW-5;
  [["−",ins[0]],["+",ins[1]]].forEach(([t,p])=>el("text",{x:xt,y:yRow(pinPos(p,n).row)+3.5,"text-anchor":dirR?"start":"end",class:"gsign"},g).textContent=t)}
// Gattersymbol: Deutsch nach DIN EN 60617 (Rechteck), Englisch nach ANSI/IEEE Std 91 (Kennform)
const EN_SYM={"&":"AND","≥1":"OR","=1":"XOR","1":"BUF","▷":"CMP"};
function gateBox(g,type,x,y,w,h,o,dirR){
  const de=el("g",{"data-l":"de"},g),en=el("g",{"data-l":"en"},g);
  // IEC: Rechteck mit Funktionszeichen
  el("rect",{x,y,width:w,height:h,class:"gate"},de);
  const sym=SYM[type];
  if(type==="opamp"||type==="cmp")el("text",{x:x+w/2+(dirR?4:-4),y:y+h/2+3.5,"text-anchor":"middle",class:"gsym","font-size":9},de).textContent=sym;
  else el("text",{x:x+w*(o.st?.3:.5),y:o.st?y+h/2+4:y+Math.min(h/2+4,13),"text-anchor":"middle",class:"gsym","font-size":sym.length>1?10:11},de).textContent=sym;
  // ANSI: Form zeichnen (für Signalfluss nach links gespiegelt)
  const m=el("g",dirR?{}:{transform:`translate(${2*x+w},0) scale(-1,1)`},en);
  const r=Math.min(w*.55,h/2),cy=y+h/2;
  const orP=(dx=0)=>`M${x+dx},${y} Q${x+w*.55},${y} ${x+w},${cy} Q${x+w*.55},${y+h} ${x+dx},${y+h} Q${x+dx+w*.22},${cy} ${x+dx},${y} Z`;
  switch(type){
    case"and":case"nand":el("path",{d:`M${x},${y} H${x+w-r} A${r},${h/2} 0 0 1 ${x+w-r},${y+h} H${x} Z`,class:"gate"},m);break;
    case"or":case"nor":el("path",{d:orP(),class:"gate"},m);break;
    case"xor":case"xnor":el("path",{d:orP(3),class:"gate"},m);el("path",{d:`M${x-1},${y} Q${x+w*.22-1},${cy} ${x-1},${y+h}`,class:"w"},m);break;
    case"bidir":el("path",{d:`M${x},${y} L${x+w/2},${y+h/2} L${x},${y+h} Z M${x+w},${y} L${x+w/2},${y+h/2} L${x+w},${y+h} Z`,class:"gate"},m);break;
    default:{const t=type==="opamp"||type==="cmp"?0:Math.max(0,(h-w*1.1)/2);
      el("path",{d:`M${x},${y+t} L${x+w},${cy} L${x},${y+h-t} Z`,class:"gate"},m)}}
  if(o.st){const cx=x+w*.66,yy=y+h/2+.5;el("path",{d:`M${cx-6},${yy+2.5} H${cx+1.5} V${yy-2.5} M${cx-1.5},${yy+2.5} V${yy-2.5} H${cx+6}`,class:"mark"},de);
    el("path",{d:`M${x+3},${cy+2} H${x+9} V${cy-3} M${x+6},${cy+2} V${cy-3} H${x+12}`,class:"mark"},m)}
  const xo=dirR?x+w-6:x+6;
  if(o.oc||type==="darl")el("path",{d:`M${xo},${y+2.5} l3,3 l-3,3 l-3,-3 Z M${xo-3},${y+8.5} h6`,class:"mark"},de);
  if(o.oc||type==="darl")el("path",{d:`M${x+w*.35},${cy-9} l2.5,2.5 l-2.5,2.5 l-2.5,-2.5 Z`,class:"mark"},m);
  if(o.tri||type==="tri")el("path",{d:`M${xo-3},${y+3} h6 l-3,5 Z`,class:"mark"},de);
  // ANSI/IEEE 91: Tri-State-Kennzeichen ▽ im Dreieck (Freigabe-Leitung kommt von oben an die Schräge, siehe Legende)
  if(o.tri||type==="tri")el("path",{d:`M${x+w*.22-3},${cy-2.5} h6 l-3,5 Z`,class:"mark"},m)}

// ── Interaktiv: Eingänge antippen, Pegel werden berechnet und eingefärbt
function evalGate(t,v,en){
  const a=v.every(Boolean),any=v.some(Boolean),x=v.filter(Boolean).length%2===1;
  switch(t){case"and":return +a;case"nand":return +!a;case"or":return +any;case"nor":return +!any;
    case"xor":return +x;case"xnor":return +!x;case"inv":case"darl":return +!v[0];
    case"tri":return en?v[0]:"z";default:return v[0]}}
function makeLive(svg,chip,n){
  const lv=new Array(n+1).fill(0);
  const upd=()=>{chip.g.forEach(([t,ins,out,o={}])=>{
      let en=true;if(o.en)en=o.low?!lv[o.en]:!!lv[o.en];
      let r=evalGate(t,ins.map(p=>lv[p]),en);if(t==="inv"&&o.tri)r=+!lv[ins[0]];lv[out]=r});
    svg.querySelectorAll("[data-n]").forEach(e=>{const v=lv[+e.dataset.n];e.classList.toggle("hi",v===1);e.classList.toggle("z",v==="z")})};
  svg.classList.add("live");
  svg.addEventListener("click",ev=>{const t=ev.target.closest("[data-p]");if(!t)return;const p=+t.dataset.p;lv[p]=lv[p]?0:1;upd()});
  upd()}
