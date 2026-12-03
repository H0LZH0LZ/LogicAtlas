// Fritzing-Grafiken (Steckplatinen-Ansicht, CC BY-SA 3.0, github.com/fritzing/fritzing-parts) für die Boards übernehmen.
// Aufruf: node tools/fritzing_import.js <Pfad zu fritzing-parts> [<Pfad zu svgo>]
// Ergebnis: src/fz.js mit FZ[id] = {vb:[Breite,Höhe], rot, svg:"…", pins:[[x,y], …]} – pins in der Reihenfolge von p (data.js),
// Koordinaten im viewBox der Grafik. Logos (Hersteller-, Prüf- und Funkzeichen) werden entfernt, Ids erhalten ein Präfix je Board.
const fs=require("fs"),path=require("path");
const {chromium}=require(process.env.PLAYWRIGHT||"playwright");
const FP=process.argv[2],SVGO=process.argv[3]||"svgo";
const {optimize}=require(SVGO);
// Board: fzp, Grafik, Drehung (90 = im Uhrzeigersinn ins Hochformat), Logos per Id oder als Bereich [x0,y0,x1,y1] im viewBox,
// map: Zuordnung Pin (Index in p) → Connector; ohne map über die Namen (nächster freier Connector gleichen Namens)
const B={
  "Arduino Uno":{fzp:"core/arduino_Uno_Rev3(fix).fzp",svg:"arduino_Uno_Rev3_breadboard.svg",rot:90,cut:[[104,29,183,59]]},
  "Arduino Nano":{fzp:"core/Arduino Nano3(fix).fzp",svg:"Arduino Nano3_breadboard.svg",rot:0,skip:([x,y])=>y<15&&x>10&&x<40},   // ICSP-Leiste nicht zuordnen
  "Arduino Pro Mini":{fzp:"core/Arduino-Pro-Mini_5v-v14.fzp",svg:"Arduino-Pro-Mini_breadboard.svg",rot:0,cut:[[9,64,19,77]]},
  "D1 mini":{fzp:"core/WeMos-D1-mini-male-headers-above_fixed.fzp",svg:"WeMos-D1-mini-male-headers-above_breadboard.svg",rot:0,ids:["label-logo","wemos-logo","fcc-logo"]},
  "NodeMCU":{fzp:"core/Amica_NodeMCU_DEVKIT_1.0.fzp",svg:"Amica_NodeMCU_DEVKIT_1.0_breadboard.svg",rot:0,ids:["FCC","WiFi","espressif"],
    map:i=>i<15?30-i:i-14},
  // cid: Pin (Index in p) → Connector-Id (connectorN), wenn Namen mehrdeutig sind; pt: Rastermaß im viewBox (Grafiken mit 1000 Einheiten je Zoll: 100);
  // side: Kante der Kästchen (eine für alle Pins oder je Pin als Zeichenkette), in Zeichenlage nach der Drehung
  // 40-polige Leiste: Pin 1 innen links (ungerade Pins innere Reihe), Pin 2 außen; rot 90 → Leiste rechts, Pin 1 oben
  // mv: Grafikelemente ganz im Bereich [x0,y0,x1,y1] um [dx,dy] verschieben (Platz für die Pinnummern neben der Leiste)
  "Raspberry Pi 3 B / 4 B":{num:"pair",fzp:"core/Raspberry Pi 3.fzp",svg:"raspberry_pi_3_rev-1.2.svg",rot:90,side:"R",cid:i=>i%2?40-(i+1)/2:i/2,
    mv:[[40,16,130,32,0,13]],
    cut:[[57,17,77,39]]},
  "Raspberry Pi Zero":{num:"pair",fzp:"core/Raspberry_Pi_Zero_1.fzp",svg:"raspberrypi_zero_1_breadboard.svg",rot:90,pt:100,side:"R",cid:i=>i,cut:[[1690,280,1930,570]]},
  "STM32 Blue Pill":{fzp:"core/STM32F103C8T6 blue mini board.fzp",svg:"STM32F103C8T6_blue_mini_2.svg",rot:90,pt:100,
    cid:i=>i<20?i:i<40?59-i:i,side:"L".repeat(20)+"R".repeat(20)+"BBBB"},
  // segs: Segmentflächen (Füllfarbe #FF034B, Reihenfolge der Vorlage) als data-seg markieren, damit die Simulation sie ein- und ausschaltet
  "SA56-11":{fzp:"core/7-segment_display.fzp",svg:"7-segment display.svg",rot:0,cid:i=>i,segs:["B","A","G","C","D","E","F","DP"]}};
const norm=s=>s.toUpperCase().replace(/N\/C/,"NC").replace(/^G$/,"GND").replace(/RESET2?/,"RST").replace(/\s*PWM/,"").split(/[\/\s]+/).filter(Boolean);
(async()=>{
  const data=fs.readFileSync(path.join(__dirname,"../src/data.js"),"utf8");
  const b=await chromium.launch(),pg=await b.newPage({viewport:{width:1200,height:1200}}),out={};let k=0;
  for(const [id,c] of Object.entries(B)){
    const m=new RegExp(`\\{id:"${id.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}"[\\s\\S]*?\\bp:"([^"]*)"((?:\\s*\\+"[^"]*")*)`).exec(data);
    const names=(m[1]+(m[2]||"").replace(/\s*\+"/g,"").replace(/"/g,"")).split("|").map(s=>s.replace(/^~/,""));
    const x=fs.readFileSync(path.join(FP,c.fzp),"utf8");
    // Attribute in beliebiger Reihenfolge (id vor oder nach name)
    const cons=[...x.matchAll(/<connector\b([^>]*)>([\s\S]*?)<\/connector>/g)]
      .map(q=>({id:(/\bid=["']([^"']+)/.exec(q[1])||[])[1],name:(/\bname=["']([^"']*)/.exec(q[1])||[])[1]||"",svgId:(/<breadboardView>[\s\S]*?svgId=["']([^"']+)["']/.exec(q[2])||[])[1]}));
    let svg=fs.readFileSync(path.join(FP,"svg/core/breadboard",c.svg),"utf8").replace(/<\?xml[^>]*>/,"").replace(/<!DOCTYPE[^>]*>/,"");
    await pg.setContent(`<body style="margin:0">${svg}</body>`);
    const res=await pg.evaluate(({cons,cut,ids,mv,segs})=>{const segc={};const s=document.querySelector("svg");s.removeAttribute("width");s.removeAttribute("height");s.style.width="1000px";
      const R=s.getBoundingClientRect(),vb=s.viewBox.baseVal,f=vb.width/R.width,box=e=>{const r=e.getBoundingClientRect();return [(r.x-R.x)*f,(r.y-R.y)*f,(r.right-R.x)*f,(r.bottom-R.y)*f]};
      const pos=cons.map(q=>{const e=q.svgId&&document.getElementById(q.svgId);if(!e)return null;const a=box(e);return [(a[0]+a[2])/2,(a[1]+a[3])/2]});
      (ids||[]).forEach(i=>{const e=document.getElementById(i);if(e)e.remove()});
      // Editor-Reste mit Namensraum-Präfix (RDF-Metadaten, sodipodi:/inkscape:) entfernen – die Präfixe gehen beim Auslesen verloren
      s.querySelectorAll("metadata").forEach(e=>e.remove());
      [...s.querySelectorAll("*")].forEach(e=>{if(e.tagName.includes(":")){e.remove();return}
        [...e.attributes].forEach(a=>{if(a.name.includes(":")&&!/^(xlink|xml):/.test(a.name))e.removeAttribute(a.name)})});
      // Logos als Bereich: alle Grafikelemente, die ganz darin liegen
      (cut||[]).forEach(([x0,y0,x1,y1])=>[...s.querySelectorAll("path,polygon,rect,circle,ellipse,text,line,polyline,image")].forEach(e=>{if(e.closest("[id*=connector]"))return;const a=box(e);
        if(a[2]-a[0]>0&&a[0]>=x0&&a[1]>=y0&&a[2]<=x1&&a[3]<=y1)e.remove()}));
      if(segs){const el=[...s.querySelectorAll("[fill='#FF034B'],[fill='#ff034b']")].flatMap(e=>e.tagName==="g"?[...e.children]:[e]);
        if(el.length!==segs.length)throw new Error("Segmente: "+el.length);el.forEach((e,i)=>{e.setAttribute("data-seg",segs[i]);if(!e.getAttribute("fill"))e.setAttribute("fill","#FF034B");
          const a=box(e);segc[segs[i]]=[+((a[0]+a[2])/2).toFixed(2),+((a[1]+a[3])/2).toFixed(2)]})}
      (mv||[]).forEach(([x0,y0,x1,y1,dx,dy])=>[...s.querySelectorAll("path,polygon,rect,circle,ellipse,text,line,polyline,image")].forEach(e=>{if(e.closest("[id*=connector]"))return;const a=box(e);
        if(a[2]-a[0]>0&&a[0]>=x0&&a[1]>=y0&&a[2]<=x1&&a[3]<=y1){const g=document.createElementNS("http://www.w3.org/2000/svg","g");g.setAttribute("transform",`translate(${dx} ${dy})`);e.replaceWith(g);g.append(e)}}));
      return {vb:[vb.width,vb.height],pos,svg:s.innerHTML,segc}},{cons,cut:c.cut,ids:c.ids,mv:c.mv,segs:c.segs});
    // Zuordnung Pin → Connector
    // Zuordnung in zwei Durchgängen: erst Pins, deren erster Name einem Connector-Namen vorne entspricht, dann der Rest;
    // bei mehreren gleichnamigen Connectoren der nächste zum Nachbarpin derselben Leiste
    const used=new Set(),pins=[],first=nm=>cons.some(q=>norm(q.name)[0]===norm(nm)[0]);
    const order=[...names.keys()].sort((a,b)=>(first(names[b])-first(names[a]))||a-b);
    for(const i of order){const nm=names[i];let j=-1;const prev=pins[i-1]||pins[i+1]||null;
      if(c.cid){j=cons.findIndex(q=>q.id==="connector"+c.cid(i))}
      else if(c.map){const t=String(c.map(i));j=cons.findIndex(q=>q.name.replace(/\D/g,"")===t)}
      else{const want=norm(nm);let best=1e9;cons.forEach((q,ci)=>{if(used.has(ci)||!res.pos[ci]||(c.skip&&c.skip(res.pos[ci])))return;const have=norm(q.name);if(!want.some(w=>have.includes(w)))return;
        const d=(have[0]===want[0]?0:have.includes(want[0])?200:500)+(prev?Math.hypot(res.pos[ci][0]-prev[0],res.pos[ci][1]-prev[1]):0);if(d<best){best=d;j=ci}})}
      if(j<0)throw new Error(`${id}: kein Connector für ${nm}`);used.add(j);pins[i]=res.pos[j].map(v=>+v.toFixed(2))}
    // verkleinern, Ids mit Präfix
    let inner=optimize(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${res.vb[0]} ${res.vb[1]}">${res.svg}</svg>`,{multipass:true,
      plugins:[{name:"preset-default",params:{overrides:{cleanupIds:{minify:true}}}}]}).data.replace(/^<svg[^>]*>/,"").replace(/<\/svg>$/,"");
    const P="fz"+(k++)+"-";inner=inner.replace(/id="([^"]+)"/g,`id="${P}$1"`).replace(/url\(#([^)]+)\)/g,`url(#${P}$1)`).replace(/href="#([^"]+)"/g,`href="#${P}$1"`);
    out[id]={vb:res.vb.map(v=>+v.toFixed(3)),rot:c.rot,pins,svg:inner};if(c.pt)out[id].pt=c.pt;if(c.side)out[id].side=c.side;if(c.num)out[id].num=c.num;if(c.segs)out[id].segc=res.segc;
    console.log(id,names.length,"Pins,",inner.length,"Zeichen")}
  await b.close();
  fs.writeFileSync(path.join(__dirname,"../src/fz.js"),"// Erzeugt von tools/fritzing_import.js – nicht von Hand bearbeiten.\n// Board-Grafiken aus der Fritzing-Bibliothek (fritzing-parts, CC BY-SA 3.0), Logos entfernt.\nconst FZ="+JSON.stringify(out)+";\n");
})();
