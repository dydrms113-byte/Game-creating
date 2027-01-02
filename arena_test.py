"""Play special matches through the UI and optionally capture a silent highlights reel."""
import subprocess, sys
from lobby_test import Build, Thread, ThreadingHTTPServer, sync_playwright

with ThreadingHTTPServer(('127.0.0.1',0),Build) as server, sync_playwright() as p:
    Thread(target=server.serve_forever,daemon=True).start()
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=b.new_page(viewport={'width':1440,'height':810})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:%s/'%server.server_port,timeout=90000)
    page.wait_for_function('ready',timeout=90000)
    run=page.evaluate
    run("""()=>{
      window.requestAnimationFrame=()=>{}
      const old=freshProfile();delete old.arena
      if(decodeSave(JSON.stringify(old)).arena.join()!=='0,0')throw Error('legacy')
      startRun();wave=11;expedition=true;gold=503;stock=3;hp=14
      empower(create(2,3,D.slots[20]));refresh();openLobby()
      window.block=()=>{
        for(let i=0;i<3&&!over;i++){
          tick(1/48)
          if(over)break
          const frame=Math.round(arena.elapsed*48)
          if(frame%24===1){
            arenaHUD()
            if(arena.mode||arena.boss.shield>0)$('#matchAction').click()
            if(frame%144===1){
              const u=units.findIndex(v=>!v.cd)
              if(u>=0)$('#matchDock').children[u].click()
            }
          }
        }
      }
    }""")
    saved=run('profile.run')
    layout=run('JSON.stringify([D.slots,D.paths])')
    enc=None
    if len(sys.argv)>1:
        enc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','16','-i','-',
          '-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',sys.argv[1]],stdin=subprocess.PIPE)
    def hold(n):
        if enc: enc.stdin.write(page.screenshot(type='jpeg',quality=93)*n)
    def click(selector):
        page.locator(selector).click(timeout=5000)
    click('#arena')
    assert run("$('.squads').children.length===7")
    for mode in (0,1):
        click('.matchCard:nth-child(%d)'%(mode+1))
        hold(13)
        click('#enterMatch')
        run('draw()')
        hold(21)
        assert run("!activeRun&&!playing&&units.length===3&&units[0].ascended&&$('#matchDock').children.length===4")
        assert run('JSON.stringify([D.slots,D.paths])')==layout
        assert run('units.every(u=>arena.sites.includes(u.pos))&&arena.sites.length===(arena.mode?9:10)')
        for site in (0,3,3,0):
            page.mouse.click(*run('arena.sites[%d]'%site))
        assert run('units[0].pos===arena.sites[0]&&!selected')
        click('#go')
        click('#pause')
        assert run('paused')
        click('#pause')
        click('#home')
        click('#stay')
        assert run('arena.mode?arena.path.points.at(-1)[0]<150&&arena.enemyPath.points.at(-1)[0]>1290:arena.boss.path===arena.path&&dist(arena.boss.pos,[720,372])<60')
        for start,length in ([(0,100),(194,42)] if not mode else [(0,36),(110,56),(552,52)]):
            run('start=>{while(!over&&arena.elapsed*16<start-.1)block()}',start)
            for _ in range(length):
                if run('()=>{block();draw();return over}'):break
                hold(1)
        run('()=>{for(let j=0;j<1000&&!over;j++)block();if(curtain)updateCurtain(2);draw()}')
        print(run("[$('.matchResult h2').textContent,arena.elapsed,hp,arena.rivalHp,arena.spent,shards()]"),flush=True)
        assert run("$('.matchResult h2').textContent==='승리'&&(!arena.mode?arena.boss.phase===2:arena.spent>=4)")
        assert run('shards()')==30*(mode+1)
        hold(34)
        click('#rematch')
        click('#go')
        run('()=>{for(let j=0;j<1000&&!over;j++)block();if(curtain)updateCurtain(2);draw()}')
        assert run('shards()')==30*(mode+1)
        assert run('profile.run')==saved
        click('#modeSelect')
    if enc:
        enc.stdin.close()
        assert enc.wait()==0
    run("""()=>{
      prepareArena(0,0);arenaStart();arena.elapsed=40;tick(.02)
      if(!over||$('.matchResult h2').textContent!=='패배')throw Error('timeout')
      prepareArena(0,0);arenaStart();arena.boss.prep=time+.01;arena.boss.remaining=100;hp=7;tick(.02)
      if(!over||hp)throw Error('charge')
      prepareArena(1,0);arenaStart();arena.elapsed=60;tick(.02)
      if(!over||$('.matchResult h2').textContent!=='무승부')throw Error('draw')
      prepareArena(1,0);arenaStart();hp=2;arenaEnemy(100,false);enemies[0].left=1;tick(.02)
      if(!over||hp)throw Error('breach')
      exitArena()
    }""")
    assert run('shards()===60&&profile.mastery.every(n=>!n)&&profile.best.every(n=>!n)')
    page.reload(timeout=90000)
    page.wait_for_function('ready',timeout=90000)
    assert run('profile.run')==saved
    click('#launch')
    assert run('!arena&&activeRun&&wave===11&&expedition&&gold===503&&hp===14&&units[0].ascended&&shards()===60')
    assert run('JSON.stringify([D.slots,D.paths])')==layout
    assert not errors,errors
    print('Special matches, first wins, defeats, draw, resume and persistence OK')
    b.close()
    server.shutdown()
