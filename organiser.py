import re
from pathlib import Path

if Path('francais').exists():
    raise SystemExit(0)

src = Path('index.html').read_text(encoding='utf-8')
BACK = '<p><a href="../index.html" style="color:inherit;font-weight:700">← Accueil</a></p>'

def write(path, text):
    p = Path(path)
    p.parent.mkdir(exist_ok=True)
    p.write_text(text, encoding='utf-8')

def dictees(folder, lang, title, remove, tab):
    m = re.search(r'const D=\[\n(.*?)\];\n', src, re.S)
    rows = [l.rstrip(',') for l in m.group(1).split('\n') if "lang:'%s'" % lang in l]
    assert rows
    s = src[:m.start()] + 'const D=[\n' + ',\n'.join(rows) + '];\n' + src[m.end():]
    for e in remove:
        s, n = re.subn(r'<button[^>]*data-e="%s">[^<]*</button>' % e, '', s)
        assert n == 1
    s = s.replace("let esp='fr'", "let esp='%s'" % tab)
    s = s.replace('<body data-e="fr">', '<body data-e="%s">' % tab)
    s = s.replace('<title>Mes dictées</title>', '<title>%s</title>' % title)
    s = s.replace('<main>', '<main>' + BACK, 1)
    write(folder + '/index.html', s)

dictees('francais', 'fr-FR', 'Dictées de français', ['en'], 'fr')
dictees('anglais', 'en-GB', 'Dictées d’anglais', ['fr', 'cp'], 'en')

old = Path('evaluation-chapitre4.html')
write('physique-chimie/evaluation-chapitre4.html', old.read_text(encoding='utf-8').replace('<main>', '<main>' + BACK, 1))
old.unlink()

links = [('francais/index.html', '📖 Français', 'Dictées 5ème et CP'),
         ('anglais/index.html', '🗣️ Anglais', 'Dictées 5ème'),
         ('physique-chimie/evaluation-chapitre4.html', '🧪 Physique-Chimie', 'Évaluation 5ème, chapitre 4')]
cards = ''.join('<a href="%s"><b>%s</b><br>%s</a>' % l for l in links)
write('index.html', '''<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Soutien scolaire</title>
<style>
:root{color-scheme:light dark}
body{font:18px/1.5 system-ui,sans-serif;max-width:600px;margin:0 auto;padding:20px}
a{display:block;padding:18px;margin:14px 0;border:2px solid #6c5ce7;border-radius:18px;text-decoration:none;color:inherit}
footer{text-align:center;margin-top:32px;font-size:14px}
</style></head><body>
<h1>🎒 Soutien scolaire</h1>
<p>Choisis ta matière.</p>
''' + cards + '''
<footer>© 2026 Hamid AMEZIANI. Tous droits réservés.</footer>
</body></html>
''')
Path(__file__).unlink()
