"""Exercise real wave transitions from a staged party. Optional silent video."""
from lobby_test import Build, Thread, ThreadingHTTPServer, sync_playwright
import subprocess, sys

with ThreadingHTTPServer(('127.0.0.1',0),Build) as server, sync_playwright() as p:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1440,'height':810})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:%s/'%server.server_port,timeout=90000)
    page.wait_for_function('ready',timeout=90000)
    run=page.evaluate
    run("""()=>{
      window.requestAnimationFrame=()=>{}
      startRun();wave=9;gold=660
      ;[0,3,20,18,7,1,10,13,14,19].forEach((id,i)=>{
        const u=create(2,id,D.slots[[20,17,18,21,12,11,16,5,6,19][i]])
        if(i<3)empower(u)
        discover(u)
      })
      refresh();draw()
      window.stepBattle=n=>{
        for(let j=0;j<n&&playing&&!over;j++){
          tick(1/48)
          if(!count&&enemies.some(e=>e.boss)&&!units[0].cd)ultimate(units[0])
        }
        if(curtain)updateCurtain(2)
        draw()
      }
    }""")
    enc=None
    if len(sys.argv)>1:
        enc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','16','-i','-',
          '-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',sys.argv[1]],stdin=subprocess.PIPE)
    def hold(n):
        assert run("""()=>{
          const panel=$('.campaign')
          if($('#veil').hidden||!panel)return true
          const box=panel.getBoundingClientRect()
          return panel.scrollWidth<=panel.clientWidth+1&&box.top>=0&&box.bottom<=innerHeight&&
            panel.querySelector('h2').getBoundingClientRect().bottom<panel.querySelector('ol').getBoundingClientRect().top
        }"""),'Campaign panel overflow'
        if enc:
            enc.stdin.write(page.screenshot(type='jpeg',quality=95)*n)
    def click(key):
        run("id=>document.getElementById(id).click()",key)
    click('route')
    assert run("$('.campaign .target b').textContent==='10'")
    hold(36)
    click('fieldBack')
    click('go')
    run('stepBattle(262)')
    click('route')
    assert run("$('.campaign .target b').textContent==='10'&&playing")
    page.keyboard.press('Escape')
    assert run("$('#veil').hidden")
    if enc:
        for _ in range(64):
            run('stepBattle(3)')
            hold(1)
    run('stepBattle(4000)')
    assert run("over&&hp>0&&profile.run.wave===10&&!profile.run.expedition&&!!$('#continue')")
    hold(38)
    click('continue')
    assert run('!over&&profile.run.expedition&&wave===10')
    click('route')
    assert run("$('.campaign .target b').textContent==='15'")
    hold(32)
    click('fieldBack')
    click('go')
    if enc:
        run('stepBattle(220)')
        for _ in range(48):
            run('stepBattle(3)')
            hold(1)
    run('stepBattle(4000)')
    assert run('wave===11&&hp>0&&!playing')
    saved=run('profile.run')
    click('go')
    run('()=>{hp=1;gold=0;spawn();enemies[0].left=.01;tick(.025);draw()}')
    assert run("over&&hp===0&&!!$('#retryWave')&&wave===12")
    hold(35)
    click('retryWave')
    assert run('profile.run')==saved
    assert run('!over&&!playing&&expedition&&wave===11&&units.filter(u=>u.ascended).length===3')
    for wave in range(12,16):
        click('go')
        run('stepBattle(4000)')
        assert run('wave===%d&&hp>0&&!playing'%wave)
    assert run("over&&!$('#continue')&&profile.run.wave===15&&profile.best[stage]===15")
    hold(42)
    click('endHome')
    assert run("$('#launch').textContent.includes('원정 결과')")
    click('launch')
    assert run("over&&wave===15&&!!$('#endHome')")
    completed=run('profile.run')
    click('nextFront')
    assert run("Number($('#mapGrid .picked').dataset.stage)===stageOrder[1]&&conquest()===1")
    assert run("$('#chosen').getBoundingClientRect().bottom<=$('main').getBoundingClientRect().bottom")
    hold(40)
    click('deployMap')
    hold(25)
    click('cancel')
    assert run('profile.run')==completed
    click('deployMap')
    click('accept')
    assert run('stage===stageOrder[1]&&wave===0&&profile.best[orbital]===15&&!expedition&&!units.length')
    run('draw()')
    click('route')
    hold(32)
    click('fieldBack')
    # Exercise the combat loop, including the final boss, on each new pattern.
    for pattern in range(1,5):
        state=dict(saved,wave=10,stage=run('p=>invasionByStage.indexOf(p)',pattern))
        run('s=>startRun(s)',state)
        for n in range(11,16):
            click('go')
            run('stepBattle(4000)')
            assert run('wave===%d&&!playing&&hp>0'%n),(pattern,n)
        assert run('over&&profile.best[stage]===15')
    run('startRun()')
    # Preview the same party at each front, isolated from the saved profile.
    if enc:
        for pattern in range(1,5):
            run("""([party,pattern])=>{
              activeRun=false;stage=invasionByStage.indexOf(pattern)
              wave=10;expedition=true;playing=over=false;time=serial=count=0
              units.length=enemies.length=fx.length=0
              for(const v of party.units){
                const u=create(v.t,v.id,D.slots[v.slot])
                if(v.ascended)empower(u)
              }
              gold=party.gold;hp=party.hp;paintBoard();refresh()
              $('#go').click();stepBattle(110)
            }""",[saved,pattern])
            for _ in range(44):
                run('stepBattle(3)')
                hold(1)
    run("""()=>{
      const total=stageOrder.length
      if(new Set(invasionByStage).size!==5)throw Error('pattern count')
      for(stage of stageOrder)for(wave=1;wave<=15;wave++){
        expedition=wave>10
        serial=wave*13
        const size=count=waveSize(wave)
        const seen=[0,0,0],type=expedition?invasionByStage[stage]:0
        let duration=0
        enemies.length=0
        for(let k=0;k<size;k++){
          spawn()
          const e=enemies.at(-1),i=paths.indexOf(e.path)
          seen[i]++
          if(i<0||e.boss!==(k===size-1&&bossWave(wave)))throw Error('boss or path')
          if(!type&&i!==(serial-1)%3)throw Error('baseline')
          if(type===1&&k%6<4&&i!==(wave-11)%3)throw Error('focused lane')
          if(type===3&&k>=serial%5&&serial%5<3&&e.path!==enemies[k-serial%5].path)throw Error('escort')
          if(type===4&&i===(wave-11)%3)throw Error('inactive lane')
          duration+=spawnAt-time
        }
        if(Math.abs(duration-size*(.78-wave*.033))>.001)throw Error('cadence')
        if(type===4&&seen.filter(Boolean).length!==2)throw Error('split')
      }
      profile.best.fill(15)
      if(nextFront(orbital)!==undefined||conquest()!==total)throw Error('all cleared')
      profile.best[orbital]=10
      if(nextFront(stageOrder.at(-1))!==orbital)throw Error('wrap')
    }""")
    assert not errors,errors
    if enc:
        enc.stdin.close()
        assert enc.wait()==0
    print('Route, expedition, defeat, exact checkpoint retry, resume, next front and 255 stage/wave combinations OK')
    browser.close()
    server.shutdown()
