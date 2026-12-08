# Prüft alle Schaltbilder auf Mini-Knicke, übereinanderliegende Leitungen, Leitungen durch Pinbeschriftungen und überlappende Texte (beide Sprachen)
# Aufruf im Repo-Wurzelordner: python3 tools/schaltbild_check.py  → Ausgabe muss „0 Knicke, 0 Überlappungen“ sein
import pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
JS = r"""()=>{const out={jogs:[],over:[]};
document.querySelectorAll('.fig[data-chip] svg').forEach(svg=>{const id=svg.closest('.fig').dataset.chip;
 svg.querySelectorAll('polyline:not(.fdot)').forEach(pl=>{if(!pl.getClientRects().length)return;const pts=pl.getAttribute('points').trim().split(/\s+/).map(s=>s.split(',').map(Number));
  for(let i=1;i<pts.length;i++){const dx=Math.abs(pts[i][0]-pts[i-1][0]),dy=Math.abs(pts[i][1]-pts[i-1][1]);
   if((dx<0.01&&dy>0.3&&dy<6)||(dy<0.01&&dx>0.3&&dx<3&&i>1&&i<pts.length-1))out.jogs.push(`${id} Pin ${pl.dataset.n}: Knick ${(dx+dy).toFixed(1)} px`)}});
 // Leitungen verschiedener Netze, die übereinander liegen (gleiche Höhe bzw. gleiche x-Lage und überlappend)
 const seg=[];svg.querySelectorAll('polyline.w,line.w').forEach((e,k)=>{if(!e.getClientRects().length)return;const n=e.dataset.n||('bus'+k),ns=e.dataset.pins?e.dataset.pins.split(','):[n];
  const pts=e.tagName==='line'?[[+e.getAttribute('x1'),+e.getAttribute('y1')],[+e.getAttribute('x2'),+e.getAttribute('y2')]]:e.getAttribute('points').trim().split(/\s+/).map(s=>s.split(',').map(Number));
  for(let i=1;i<pts.length;i++)seg.push({n,ns,a:pts[i-1],b:pts[i]})});
 for(let i=0;i<seg.length;i++)for(let j=i+1;j<seg.length;j++){const s1=seg[i],s2=seg[j];if(s1.ns.some(x=>s2.ns.includes(x)))continue;
  const h=s=>Math.abs(s.a[1]-s.b[1])<.01,v=s=>Math.abs(s.a[0]-s.b[0])<.01;
  const ov=(p1,p2,q1,q2)=>Math.min(Math.max(p1,p2),Math.max(q1,q2))-Math.max(Math.min(p1,p2),Math.min(q1,q2));
  if(h(s1)&&h(s2)&&Math.abs(s1.a[1]-s2.a[1])<2&&ov(s1.a[0],s1.b[0],s2.a[0],s2.b[0])>-1)out.over.push(`${id}: Leitungen ${s1.n}/${s2.n} waagrecht übereinander`);
  if(v(s1)&&v(s2)&&Math.abs(s1.a[0]-s2.a[0])<2&&ov(s1.a[1],s1.b[1],s2.a[1],s2.b[1])>-1)out.over.push(`${id}: Leitungen ${s1.n}/${s2.n} senkrecht übereinander`)}
 // Leitungen durch Pinbeschriftungen
 svg.querySelectorAll('text.pn').forEach(t=>{if(!t.getBoundingClientRect().width)return;const b=t.getBBox(),x0=b.x+1,x1=b.x+b.width-1,y0=b.y+1.5,y1=b.y+b.height-1.5;
  for(const g of seg){const ax=Math.min(g.a[0],g.b[0]),bx=Math.max(g.a[0],g.b[0]),ay=Math.min(g.a[1],g.b[1]),by=Math.max(g.a[1],g.b[1]);
   if(bx>x0&&ax<x1&&by>y0&&ay<y1){out.over.push(`${id}: Leitung ${g.n} durch Pinbeschriftung „${t.textContent}“`);break}}});
 const T=[...svg.querySelectorAll('text.ep,text.et,text.gsym,text.gsign,path.mark,text.pn')].filter(e=>e.getBoundingClientRect().width>0).map(e=>({e,r:e.getBoundingClientRect()}));
 for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const a=T[i].r,b=T[j].r;
  const ix=Math.min(a.right,b.right)-Math.max(a.left,b.left),iy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
  if(ix>1&&iy>1.5)out.over.push(`${id}: „${T[i].e.textContent||T[i].e.getAttribute('class')}“ / „${T[j].e.textContent||T[j].e.getAttribute('class')}“`)}});
return out}"""
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8790'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
bad = 0
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = b.new_page(viewport={'width': 1300, 'height': 900})
        pg.goto('http://localhost:8790/index.html'); pg.wait_for_timeout(600)
        pg.evaluate("document.querySelectorAll('.grp.closed,.sub.closed').forEach(g=>g.classList.remove('closed'));document.querySelectorAll('.fig[data-chip]').forEach(renderFig);document.querySelectorAll('article.chip.shut').forEach(a=>a.classList.remove('shut'));document.querySelectorAll('svg.chipsvg').forEach(s=>{if(s._gl||s.querySelector('.split'))balance2(s)})")   # zugeklappte Kapitel (7, 8) mitprüfen
        for lang in ('de', 'en'):
            pg.evaluate(f"document.documentElement.lang='{lang}'"); pg.wait_for_timeout(200)
            r = pg.evaluate(JS)
            print(f"[{lang}] {len(r['jogs'])} Knicke, {len(r['over'])} Überlappungen")
            for x in r['jogs'] + r['over']: print('  ', x)
            bad += len(r['jogs']) + len(r['over'])
        b.close()
finally:
    srv.kill()
sys.exit(1 if bad else 0)
