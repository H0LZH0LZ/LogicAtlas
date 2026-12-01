# Baut index.html aus den Quellen in src/ (eine Datei, CSS und JS inline)
# Aufruf im Repo-Wurzelordner: python3 src/build.py
import pathlib
d = pathlib.Path(__file__).parent
s = (d / 'shell.html').read_text()
for k, f in [('DATA', 'data.js'), ('RENDER', 'render.js'), ('SIM', 'sim.js'), ('PINS', 'pins.js'), ('APP', 'app.js')]:
    s = s.replace(f'/*{k}*/', (d / f).read_text().strip())
s = s.replace('<!--NAV-->\n', '').replace('<!--SECTIONS-->\n', '')
(d.parent / 'index.html').write_text(s)
print('index.html:', len(s), 'Zeichen')
