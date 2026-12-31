"""Exercise boss counters, enemy abilities and the muted/unmuted sound path."""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1440,'height':810})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(Path('index.html').read_text())
    page.wait_for_function('ready')
    page.evaluate('startRun()')
    page.click('#sound')
    page.evaluate("""()=>{
      paused=true
      for(const name in voices)playHit(name,720,.01,true)
      wave=10;playing=true;count=1;spawn()
      const boss=enemies[0]
      boss.left=boss.path.total*.53
      pathPosition(boss)
      const near=D.slots.filter(p=>dist(p,boss.pos)<196)
      near.slice(0,3).forEach((pos,i)=>create(2,[0,3,20][i],pos))
      zoomTo(2,[boss.pos[0],boss.pos[1]-39])
      time=boss.warnAt;encounter(boss);refresh();draw()
      if(!boss.prep)throw Error('no warning')
    }""")
    page.screenshot(path='warning.png')
    page.evaluate("""()=>{
      const boss=enemies[0]
      hit(boss,boss.threshold,'#ffffff');encounter(boss)
      if(boss.prep||!(boss.stun>time))throw Error('counter failed')
      time=boss.warnAt;encounter(boss)
      time=boss.prep;encounter(boss)
      if(!(boss.chargeUntil>time))throw Error('rush failed')
      expedition=true;wave=11;serial=4;count=3;spawn()
      const elite=enemies.at(-1)
      serial=7;spawn()
      const runner=enemies.at(-1)
      runner.pos=elite.pos;time=elite.pulse;encounter(elite)
      if(!(runner.rush>time))throw Error('war cry')
      runner.left=runner.path.total/2;encounter(runner)
      if(!runner.dashed)throw Error('sprint')
      $('#sound').click()
      if(!muted||output.gain.value!==0)throw Error('mute')
    }""")
    assert not errors,errors
    browser.close()
