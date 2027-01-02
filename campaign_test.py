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
    assert not errors,errors
    if enc:
        enc.stdin.close()
        assert enc.wait()==0
    print('Route, expedition, defeat, exact checkpoint retry, completion and resume OK')
    browser.close()
    server.shutdown()
