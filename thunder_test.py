"""Capture the ascended Zeus card and a staged attack in the portable game."""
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
    prefix=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/zeus')
    import base64
    import subprocess
    run("""()=>{
      startRun(null,orbital)
      wave=10;playing=true;goal=10
      const u=create(2,10,D.slots[17])
      empower(u);u.face=1
      count=1;spawn()
      const e=enemies[0];e.pos=[u.pos[0]+169,u.pos[1]];e.life=e.max=9999;e.face=-1
      refresh();zoomTo(2,[588,325])
      tip('제우스　·　천공의 왕')
      draw()
    }""")
    data=run("""()=>{
      const cv=portrait(58)
      const g=cv.getContext('2d')
      g.globalCompositeOperation='destination-over'
      g.fillStyle='#142239';g.fillRect(0,0,360,360)
      return cv.toDataURL()
    }""")
    Path(str(prefix)+'-card.png').write_bytes(base64.b64decode(data.split(',')[1]))
    t.screenshot(path=str(prefix)+'.png')
    enc=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','24','-i','-','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',str(prefix)+'.mp4'],stdin=subprocess.PIPE)
    poses=set()
    for i in range(120):
        phase=run("""i=>{
          const u=units[0]
          if(i===25||i===77)attack(u,enemies[0])
          time+=1/24;combatStep(1/24);draw()
          return motionAt(u)?.frame||'s'
        }""",i)
        if phase not in poses:
            t.screenshot(path=str(prefix)+'-'+phase+'.png')
            poses.add(phase)
        enc.stdin.write(t.screenshot(type='jpeg',quality=97))
    enc.stdin.close()
    assert enc.wait()==0
    assert poses=={'s','charge','strike','recover'},poses
    assert run("enemies[0].life<9999")
    assert run('''()=>{
      const u=units[0],r=heroSocket(u)
      u.face=-1
      const l=heroSocket(u)
      return r[0]>u.pos[0]&&Math.abs(l[0]+r[0]-2*u.pos[0])<.001&&l[1]===r[1]
    }''')
    t.emulate_media(reduced_motion='reduce')
    run("()=>{units[0].face=-1;draw()}")
    assert not errors,errors
    b.close()
    server.shutdown()
