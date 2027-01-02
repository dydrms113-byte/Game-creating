"""Preview the existing squad on an isolated origin at two zoom levels."""
from pathlib import Path
import sys
from lobby_test import Build, Thread, ThreadingHTTPServer, sync_playwright

with ThreadingHTTPServer(('127.0.0.1',0),Build) as server, sync_playwright() as p:
    Thread(target=server.serve_forever,daemon=True).start()
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    t=b.new_page(viewport={'width':1440,'height':810})
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.goto('http://127.0.0.1:%s/'%server.server_port,timeout=90000)
    t.wait_for_function('ready',timeout=90000)
    run=t.evaluate
    run("window.requestAnimationFrame=()=>{}")
    prefix=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/detail')
    import base64
    preview=run("""()=>{
      const sheet=document.createElement('canvas')
      sheet.width=1200;sheet.height=480
      const g=sheet.getContext('2d')
      g.fillStyle='#233045';g.fillRect(0,0,1200,480)
      for(const [j,id] of [7,0,3,1,20,55,48,51,49,68].entries())
        g.drawImage(portrait(id),j%5*240,Math.floor(j/5)*240,240,240)
      return sheet.toDataURL()
    }""")
    Path(str(prefix)+'-gear.png').write_bytes(base64.b64decode(preview.split(',')[1]))
    for zoom in [0,2]:
        run("""zoom=>{
          startRun(null,orbital)
          wave=10;playing=true;goal=7
          for(const [i,s] of [[7,17],[0,16],[3,18],[1,5],[20,25]]) {
            const u=create(2,i,D.slots[s])
            u.face=u.pos[0]<700?1:-1
            if(i===3||i===1||i===20)empower(u)
          }
          count=1;spawn()
          const e=enemies[0];e.left=796;pathPosition(e)
          refresh();zoomTo(zoom,[635,337]);tip('나폴레옹　·　궤도 기지')
          draw()
        }""",zoom)
        t.screenshot(path=str(prefix)+f'-{zoom}.png')
    assert not errors,errors
    b.close()
    server.shutdown()
