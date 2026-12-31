import base64
import json
from pathlib import Path
from subprocess import check_output

# Retain original art in git and embed WebP in the portable game.
def asset(path):
    data = check_output(['convert', str(path), '-quality', '92', 'webp:-'])
    return 'data:image/webp;base64,' + base64.b64encode(data).decode()

assets = {p.stem: asset(p) for p in sorted(Path('art').glob('*.png'))}
html = Path('screen.html').read_text().replace('/*HUD*/', Path('hud.css').read_text())
html = html.replace('/*DATA*/', Path('game-data.json').read_text())
html = html.replace('/*ART*/', json.dumps(assets))
html = html.replace('/*GAME*/', "\n".join(Path(name+".js").read_text() for name in ("hud","ritual","atlas","idle","gait","motion","defeat","sound","depth","siege","arsenal")) + '\n' + Path('transcend.js').read_text() + '\n' + Path('terrain.js').read_text() + '\n' + Path('effects.js').read_text() + '\n' + Path('render.js').read_text() + '\n' + Path('combat.js').read_text() + '\n' + Path('gallery.js').read_text() + '\n' + Path('game.js').read_text())
Path('index.html').write_text(html)
