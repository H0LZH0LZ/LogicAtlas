# Baut index.html aus den Quellen in src/ (eine Datei, CSS und JS inline)
# Aufruf im Repo-Wurzelordner: python3 src/build.py
import pathlib
d = pathlib.Path(__file__).parent
s = (d / 'shell.html').read_text()
for k, f in [('DATA', 'data.js'), ('RENDER', 'render.js'), ('SIM', 'sim.js'), ('PINS', 'pins.js'), ('APP', 'app.js')]:
    t = (d / f).read_text().strip()
    if k == 'DATA':   # Board-Grafiken aus Fritzing (tools/fritzing_import.js) gehören zu den Daten
        t += '\n' + (d / 'fz.js').read_text().strip()
        t += '\n' + (d / 'fzx.js').read_text().strip()
    s = s.replace(f'/*{k}*/', t)
s = s.replace('<!--NAV-->\n', '').replace('<!--SECTIONS-->\n', '')
# Versionskennung: Hash des Inhalts (ohne die Kennung selbst) in die Seite und nach version.json – die Seite lädt eine neue Version selbst nach
import hashlib, json
h = hashlib.sha1(s.encode()).hexdigest()[:12]
s = s.replace('__BUILD__', h)
(d.parent / 'version.json').write_text(json.dumps({'v': h}) + '\n')
(d.parent / 'index.html').write_text(s)
print('index.html:', len(s), 'Zeichen')
