"""Sample every hero track, death variant, and the victory handoff."""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=b.new_page(viewport={'width':1440,'height':810})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(Path('index.html').read_text())
    page.wait_for_function('ready')
    page.evaluate('startRun()')
    print(page.evaluate("""()=>{
      paused=true
      const names=new Set()
      for(const asc of [false,true]){
        zoomTo(asc?2:0,[790,335])
        for(let i=0;i<21;i++){
          const u=create(2,i,D.slots[18])
          u.ascended=asc
          count=1;wave=1;spawn()
          const e=enemies[0]
          e.pos=[750,370];e.life=1e5
          attack(u,e)
          const d=u.action.duration
          names.add(motionAt(u).gesture)
          for(const [at,frame] of [[u.wind,'charge'],[u.fire+d*.2,'strike'],[u.fire+d*.72,'recover'],[u.fire+d+.01,'s']]){
            time=at
            if(poseFrame(u)!==frame)throw Error(u.name+frame)
            combatStep(.01);draw()
          }
          units.length=enemies.length=fx.length=0
        }
      }
      if(names.size!==21)throw Error('missing gesture')
      for(let i=0;i<8;i++){
        wave=i===2?5:i===3?10:1;stage=i>=4?i+8:0
        serial=i===1?3:2;count=1;spawn()
        const e=enemies.pop(),before=gold
        e.pos=[790,355]
        hit(e,1e6,'#77cfff',['cut','bolt','shell','soul','arrow','wave','wind','fire'][i])
        hit(e,1e6,'#77cfff')
        const f=fx.find(v=>v.fall)
        if(!f||f.row!==(i<4?i:undefined)||gold-before!==(stage===seasonal?12:6))throw Error('fall '+i)
        for(const k of [.1,.25,.41,.55,.84,1.01]){
          time=f.start+f.dur*k;combatStep(.01);draw()
        }
        if(fx.some(v=>v.fall))throw Error('cleanup')
      }
      stage=0;wave=10;count=1;playing=true;spawn()
      hit(enemies[0],1e6,'#aabbcc','cut')
      tick(.02)
      if(!over||!curtain||enemies.length)throw Error('victory transition')
      for(let i=0;i<20&&curtain;i++)updateCurtain(.1)
      if(curtain||$('#veil').hidden||$('article').style.visibility==='hidden')throw Error('result hidden')
      $('#continue').click()
      if(!expedition||over)throw Error('cannot continue')
      return [names.size,'heroes, two tiers, eight enemies and victory OK']
    }"""))
    assert not errors,errors
    b.close()
