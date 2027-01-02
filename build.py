import base64
import json
from pathlib import Path
from subprocess import check_output

# Retain original art in git and embed WebP in the portable game.
def asset(path):
    data = check_output(['convert', str(path), '-quality', '97' if path.stem.startswith(('s0','s1','charge','strike','recover','drive','ascend')) else '92', 'webp:-'])
    return 'data:image/webp;base64,' + base64.b64encode(data).decode()

assets = {p.stem: asset(p) for p in sorted(Path('art').glob('*.png')) if p.stem != 'fortress'}
html = Path('screen.html').read_text().replace('/*HUD*/', Path('hud.css').read_text()).replace('/*LOBBY*/', Path('lobby.css').read_text())
html = html.replace('/*DATA*/', Path('game-data.json').read_text())
html = html.replace('/*ART*/', json.dumps(assets))
scripts = (
    "hud", "ritual", "atlas", "idle", "gait", "motion", "contact", "rig", "defeat", "sound",
    "depth", "siege", "arsenal", "transcend", "terrain", "effects", "lighting", "surge", "render", "regalia", "aura",
    "combat", "gallery", "links", "events", "saves", "lobby", "campaign", "arena", "battlefields", "game",
)
html = html.replace('/*GAME*/', "\n".join(Path(name + ".js").read_text() for name in scripts))
html = html.replace('/*CUES*/{}', Path('art/cues.json').read_text())
html = html.replace('/*FOLEY*/', base64.b64encode(Path('art/foley.mp3').read_bytes()).decode())
Path('index.html').write_text(html)
