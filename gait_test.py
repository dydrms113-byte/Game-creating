"""Check the idle and walking animation clocks in the portable game."""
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
    print(page.evaluate("""()=>{
      paused=true
      for(const ascended of [false,true]){
        zoomTo(ascended?2:0,[790,335])
        for(let id=0;id<21;id++){
          const u=create(2,id,D.slots[18])
          u.ascended=ascended
          const samples=[]
          for(const t of [0,.4,1,1.7]){
            time=t
            samples.push(stillPose(u).lift)
            figure(u)
          }
          if(Math.max(...samples)-Math.min(...samples)<.15)throw Error('static '+id)
          const enemy={pos:[781,365],life:500}
          attack(u,enemy)
          if(Math.abs(motionAt(u).y+samples.at(-1)*appearance(u).size/100)>.001)throw Error('wind-up '+id)
          time=u.action.end+.75
          const lift=stillPose(u).lift
          attack(u,enemy)
          if(Math.abs(motionAt(u).y+lift*appearance(u).size/100)>.001)throw Error('repeat '+id)
          fx.length=units.length=0
        }
      }
      for(let i=0;i<4;i++){
        wave=[1,2,5,10][i];serial=i===1?3:0;count=1;spawn()
        const e=enemies[0],id=appearance(e).id
        if(gaitRow(id)!==i)throw Error('incorrect row')
        const length=stepLength(e)
        for(let k=0;k<6;k++){
          e.stride=length*(k+.2)/6
          if(poseFrame(e)!=='walk'+k)throw Error('cycle')
          const {cv}=sprite(id,poseFrame(e),96)
          const rgba=cv.getContext('2d').getImageData(0,0,96,96).data
          let solid=0
          for(let a=3;a<rgba.length;a+=4)if(rgba[a]>170)solid++
          if(solid<1200||solid>7400)throw Error('atlas '+i+' '+k+' '+solid)
        }
        const before=e.stride
        e.stun=time+1;moveEnemy(e,.1)
        if(e.stride!==before)throw Error('stunned walk')
        e.stun=0;e.push=80;moveEnemy(e,.1)
        if(e.stride!==before)throw Error('knockback walk')
        e.push=0;e.slow=time+1;moveEnemy(e,.1)
        if(Math.abs(e.stride-before-e.v*.045)>1e-6)throw Error('slow')
        e.slow=0;e.rush=time+1;moveEnemy(e,.1)
        if(Math.abs(e.stride-before-e.v*.195)>1e-6)throw Error('rush')
        enemies.length=fx.length=0
      }
      return '42 idle tracks, 24 walk poses, stun, knockback, slow, rush OK'
    }"""))
    page.emulate_media(reduced_motion='reduce')
    page.wait_for_function("lessMotion.matches")
    page.evaluate("""()=>{
      const u=create(2,0,D.slots[18])
      if(stillPose(u).lift!==0)throw Error('idle motion')
      count=1;spawn();advanceFeet(enemies[0],100,0)
      if(fx.some(f=>f.dust))throw Error('dust')
      draw()
    }""")
    assert not errors,errors
    browser.close()
