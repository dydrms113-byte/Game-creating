from pathlib import Path
import subprocess, sys
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    page=b.new_page(viewport={'width':1440,'height':810})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(Path('index.html').read_text())
    page.wait_for_function('ready')
    page.evaluate('startRun()')
    run=page.evaluate
    run("""()=>{
    for(let id=0;id<21;id++){
      if(id===0){const probe={abyss:true,life:1000,max:1000,phase:0,shield:0,pos:[500,300]};for(let i=0;i<14;i++)probe.life-=abyssGuard(probe,100);if(probe.phase!==2||probe.life!==40)throw Error("barrier")}
      const u=create(2,id,D.slots[20]);seals=0;gold=500
      ascend(u)
      if(u.ascended)throw Error('free upgrade')
      seals=1;gold=149;ascend(u)
      if(u.ascended)throw Error('insufficient gold')
      gold=500;ascend(u);ascend(u)
      if(seals||gold!==350||!u.ascended||appearance(u).id!==48+id)throw Error('cost')
      playing=true;count=1;spawn()
      const e=enemies[0];e.life=e.max=1e5
      u.shots=2;attack(u,e)
      if(id===0&&fx.filter(f=>f.kind==='shell').length!==3)throw Error('salvo')
      ultimate(u)
      if(id===20&&fx.filter(f=>f.pet).length!==8)throw Error('summons')
      for(let j=0;j<40;j++){tick(.025);if(j%10===0)draw()}
      if(e.life>=1e5)throw Error('no impact')
      units.length=enemies.length=fx.length=0
    }
    serial=wave=count=time=seals=0;gold=350;hp=20;playing=false;selected=null;refresh()
    window.buildHero=(id,j)=>{
      goal=id
      while(stock<6&&gold>=50)$('#hire').click()
      if(stock<6)throw Error('recruit cost')
      refresh()
      for(let m=0;m<3;m++){
        const [x,y]=D.slots[m===0?j:m]
        $('nav').children[m].click()
        canvas.dispatchEvent(new MouseEvent('click',{clientX:x,clientY:y}))
      }
      $('nav').children[3].click()
      if(selected?.h?.id!==id)throw Error('craft')
    }
    window.clearWave=()=>{
      if(!playing)$('#go').click()
      for(let k=0;k<3200&&playing&&!over;k++){
        tick(.025)
        if(wave>=6&&!count&&k%14===0){
          const hero=units.find(v=>v.h&&v.cd<=0)
          if(hero)ultimate(hero)
        }
      }
      if(!hp||playing&&!over)throw Error('lost on '+wave)
    }
    buildHero(20,20);buildHero(3,18);buildHero(1,17);buildHero(0,12)
    for(let i=0;i<3;i++)clearWave()
    if(seals!==1)throw Error('seal')
    }""")
    page.click('#ascend')
    page.screenshot(path='ascension.png')
    page.click('aside button')
    assert run('selected.ascended&&selected.id===0&&seals===0')
    run("""()=>{clearWave();$('#go').click();for(let i=0;i<209;i++)tick(.025)
    paused=true;zoomTo(2,[676,286]);draw()}""")
    page.screenshot(path='turtle.png')
    if '--video' in sys.argv:
        enc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','24','-i','-','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','turtle.mp4'],stdin=subprocess.PIPE)
        for i in range(192):
            if i==67:run("()=>{paused=false;ultimate(selected);paused=true}")
            if i==119:run("zoomTo(1,[700,360])")
            run('()=>{tick(1/48);tick(1/48);draw()}')
            enc.stdin.write(page.screenshot(type='jpeg',quality=96))
        enc.stdin.close()
        assert enc.wait()==0
    print(run("""()=>{
      paused=false;zoomTo(0,[720,356]);clearWave()
      const log=[]
      for(let [id,s] of [[10,21],[5,19],[8,5],[4,22],[6,13],[13,14]])buildHero(id,s)
      for(let i=6;i<=15;i++){
        clearWave();log.push([wave,hp,gold,seals])
        if(i===6)ascend(units[0])
        if(i===9)ascend(units[1])
        if(i===10){
          $('#continue').click()
          if(!expedition||over)throw Error('expedition')
          for(let [id,s] of [[19,8],[17,26],[7,7],[12,6],[14,27],[11,11],[18,25]])buildHero(id,s)
        }
      }
      if(!over||hp<=0||wave!==15)throw Error('finish')
      return log
    }"""))
    assert not errors,errors
    b.close()
