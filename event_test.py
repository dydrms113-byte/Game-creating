"""Play the four festival missions and exercise the portable reward ledger."""
import subprocess, sys
from lobby_test import Build, Thread, ThreadingHTTPServer, sync_playwright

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
      const old=freshProfile()
      delete old.market
      old.best[0]=15
      if(shards(decodeSave(JSON.stringify(old)))!==90)throw Error('legacy credit')
      for(const bad of [{owned:[0]},{kit:1},{skin:4},{cleared:[14]},{owned:[0,0]},{owned:[9]}]){
        let accepted=false
        try{decodeSave(JSON.stringify({...freshProfile(),market:{...emptyMarket(),...bad}}));accepted=true}catch{}
        if(accepted)throw Error('invalid market')
      }
      window.fight=n=>{
        for(let j=0;j<n&&playing&&!over;j++)tick(1/48)
        if(curtain)updateCurtain(2)
        draw()
      }
    }""")
    enc=None
    if len(sys.argv)>1:
        enc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','16','-i','-',
          '-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',sys.argv[1]],stdin=subprocess.PIPE)
    def hold(n):
        if enc: enc.stdin.write(page.screenshot(type='jpeg',quality=94)*n)
    def click(selector):
        page.locator(selector).click(timeout=5000)
    click('#shop')
    assert run("shards()===0&&$('.ware button').disabled")
    click('#toEvents')
    assert run("$('.marketFoot').getBoundingClientRect().bottom<=$('main').getBoundingClientRect().bottom")
    hold(44)
    for k in range(4):
        click('.festivalCard:nth-child(%d) button'%(k+1))
        if k:click('#accept')
        run("""k=>{
          if(stage!==12+k)throw Error('stage')
          ;[0,3,18,7,1,10,13,20].forEach((id,i)=>{
            const u=create(2,id,D.slots[[20,17,21,12,11,16,5,19][i]])
            if(i<2)empower(u)
            discover(u)
          })
          while(wave<festivalMissions[k].min-1){$("#go").click();fight(4000);if(over||playing)throw Error("setup wave")}
          refresh();$('#go').click();fight(100)
        }""",k)
        before=run('shards()')
        if enc:
            for _ in range(36):
                run('fight(3)')
                hold(1)
        run('fight(4000)')
        assert run('hp>0&&!playing&&profile.market.cleared.includes(stage)'),k
        assert run('shards()')==before+35+[10,15,0,25][k]
        assert run("completeFront()===''&&shards()===shards(decodeSave(localStorage.getItem(saveKey)))")
        hold(24)
        if k==3:click('#endHome')
        else:click('#home')
        click('#events')
        if not k:hold(24)
    hold(30)
    click('#toShop')
    hold(34)
    saved=run('profile.run')
    funds=run('shards()')
    click('[data-item="1"]')
    click('#cancel')
    assert run('shards()')==funds
    for i in (1,4):
        click('[data-item="%d"]'%i)
        hold(23)
        click('#accept')
        hold(24)
    assert run('shards()')==funds-55
    run('trade(1,true)')
    assert run('shards()')==funds-55
    assert run('profile.run')==saved
    assert run("$('.marketFoot').getBoundingClientRect().bottom<=$('main').getBoundingClientRect().bottom")
    click('#backHome')
    click('#launch')
    assert run('gold')==saved['gold']
    click('#endHome')
    click('#another')
    click('#accept')
    run('draw()')
    hold(32)
    assert run('gold===R.initial_gold+40&&profile.market.skin===4')
    market=run('profile.market')
    page.reload(timeout=90000)
    page.wait_for_function('ready',timeout=90000)
    assert run('profile.market')==market
    click('#launch')
    assert run('gold===R.initial_gold+40')
    run("""()=>{
      trade(0,true);startRun()
      if(stock!==2||gold!==R.initial_gold)throw Error('kit stacking')
      trade(2,true);startRun()
      if(units.length!==1||units[0].t!==1||stock!==0)throw Error('vanguard')
      trade(2,false);startRun()
      if(units.length||profile.market.kit!==null)throw Error('unequip')
    }""")
    assert not errors,errors
    if enc:
        enc.stdin.close()
        assert enc.wait()==0
    print('4 event wins, rewards, migration, validation, shop, loadout and reload OK')
    browser.close()
    server.shutdown()
