"""Exercise both commander cards, static battle art and artillery in the portable build."""
from pathlib import Path
import subprocess, sys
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
    run("""()=>{
      window.requestAnimationFrame=()=>{}
      window.checkArt=(id,up)=>{
        startRun(null,orbital)
        wave=10;count=1;playing=true;serial=0;spawn()
        const e=enemies[0]
        const u=create(2,id,D.slots[17])
        if(up)empower(u)
        goal=id;u.face=1
        refresh()
        const art=appearance(u).id
        if(art!==id+(up?48:0)||!commandArt[art]||soles.get('s'+art)>.08)throw Error('anchor')
        const ports=commandArt[art].ports
        if(ports.length!==(up&&id===7?4:up&&id===0?3:1))throw Error('port count')
        for(let i=0;i<ports.length;i++){
          u.face=1
          const [x,y]=commandPort(u,i)
          u.face=-1
          const [xx,yy]=commandPort(u,i)
          if(Math.abs(x+xx-2*u.pos[0])>.001||y!==yy)throw Error('mirror')
        }
        u.face=1
        const [x,y]=u.pos
        e.pos=[x+178,y+3];e.face=-1;e.life=e.max=1800
        zoomTo(2,[x+85,y-52])
        tip(u.name+'　·　'+(up?ascensions[id][0]:titles[id]))
        draw()
        window.fireTest=()=>{
          attack(u,e)
          const shots=fx.filter(f=>f.target)
          if(shots.length!==(id===0&&up?3:1))throw Error('damage count')
          if(id===7&&up&&!lessMotion.matches&&shots[0].battery?.length!==4)throw Error('guns')
          for(const [i,shot] of shots.entries()){
            if(dist(shot.from,commandPort(u,i))>.001)throw Error('port')
          }
        }
      }
    }""")
    enc=None
    if len(sys.argv)>1:
        out=Path(sys.argv[1])
        enc=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','20','-i','-',
          '-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',str(out)],stdin=subprocess.PIPE)
    def capture(n=1):
        if enc:enc.stdin.write(t.screenshot(type='jpeg',quality=97)*n)
    for hero,name in [(3,'관우'),(1,'테슬라'),(20,'프랑켄슈타인'),(7,'나폴레옹'),(0,'이순신')]:
        for form in [0,1]:
            run('([i,up])=>{openLobby();library(false,i,!!up)}',[hero,form])
            assert run("$('#details h3').textContent") ==name
            capture(24)
            run('([i,up])=>checkArt(i,!!up)',[hero,form])
            if enc and hero in (3,1,20):t.screenshot(path=str(out.with_name(f'hero-{hero}-{form}.png')))
            capture(18)
            run('fireTest()')
            for frame in range(24):
                run('()=>{time+=.05;combatStep(.05);draw()}')
                capture()
            assert run('enemies[0].life<1800')
    if enc:
        enc.stdin.close()
        assert enc.wait()==0
        run("""()=>{
          startRun(null,orbital)
          wave=10;playing=true;count=5
          for(const [i,s] of [[3,17],[1,5],[20,25],[0,8],[7,28]]){
            let u=create(2,i,D.slots[s])
            if(i!==7&&i!==0)empower(u)
            u.face=u.pos[0]<710?1:-1
          }
          while(count){
            spawn()
            const e=enemies.at(-1)
            e.left=565+count*59
            pathPosition(e)
          }
          goal=3;refresh();tip('초월 영웅　·　관우　테슬라　프랑켄슈타인')
          for(let i=0;i<12;i++)tick(.02)
          draw()
        }""")
        t.screenshot(path=str(out.with_name('Rift-Watch-Squad.png')))
    t.emulate_media(reduced_motion='reduce')
    run("()=>{checkArt(7,true);fireTest();if(fx.find(f=>f.target).battery)throw Error('reduced motion');draw()}")
    assert not errors,errors
    print('Both forms, codex, ground anchors, mirrored gun ports, combat and reduced motion OK')
    b.close()
    server.shutdown()
