# Prüft alle Schaltbilder auf Mini-Knicke in Leitungen und überlappende Texte (beide Sprachen)
# Aufruf im Repo-Wurzelordner: python3 tools/schaltbild_check.py  → Ausgabe muss „0 Knicke, 0 Überlappungen“ sein
import pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
JS = r"""()=>{const out={jogs:[],over:[]};
document.querySelectorAll('.fig[data-chip] svg').forEach(svg=>{const id=svg.closest('.fig').dataset.chip;
 svg.querySelectorAll('polyline').forEach(pl=>{const pts=pl.getAttribute('points').trim().split(/\s+/).map(s=>s.split(',').map(Number));
  for(let i=1;i<pts.length;i++){const dx=Math.abs(pts[i][0]-pts[i-1][0]),dy=Math.abs(pts[i][1]-pts[i-1][1]);
   if((dx<0.01&&dy>0.3&&dy<6)||(dy<0.01&&dx>0.3&&dx<3&&i>1&&i<pts.length-1))out.jogs.push(`${id} Pin ${pl.dataset.n}: Knick ${(dx+dy).toFixed(1)} px`)}});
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
