import json,pathlib
p=pathlib.Path
p('index.html').write_text(p('screen.html').read_text().replace('/*DATA*/',json.dumps(json.loads(p('game-data.json').read_text()),ensure_ascii=False)).replace('/*GAME*/',p('game.js').read_text()))
