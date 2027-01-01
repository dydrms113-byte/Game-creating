"""Exercise actual UI, team eligibility, each relic, and wave-scoped rewards."""
from lobby_test import Build, ThreadingHTTPServer, Thread, sync_playwright

with ThreadingHTTPServer(('127.0.0.1',0),Build) as server, sync_playwright() as p:
    Thread(target=server.serve_forever,daemon=True).start()
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    t=b.new_page(viewport={'width':1440,'height':810})
    errors=[]
    t.on('pageerror',lambda e:(errors.append(str(e)),print(str(e)[:240],flush=True)))
    t.goto('http://127.0.0.1:%s/'%server.server_port)
    click=t.click
    run=t.evaluate
    click('#links')
    click('.linkList button:nth-child(2)')
    t.screenshot(path='relics.png')
    click('#equipLink');click('#cancel')
    assert run('profile.deck[0]===20')
    click('#equipLink');click('#accept')
    assert run('profile.deck.join(",").startsWith("1,10,13,")&&new Set(profile.deck).size===8')
    click('#launch');click('#linkStatus')
    click('.members button:nth-child(3)')
    assert run('goal===13&&$("#veil").hidden')
    run('window.requestAnimationFrame=()=>{}')
    print(run("""()=>{
     if(new Set(links.flatMap(g=>g.ids)).size!==21)throw Error('groups')
     const old={...profile};delete old.mastery
     if(decodeSave(JSON.stringify(old)).mastery.some(Boolean))throw Error('migration')
     let rejected=false
     try{decodeSave(JSON.stringify({...old,mastery:[13,0,0,0,0,0,0]}))}catch{rejected=true}
     if(!rejected)throw Error('invalid progress')
     for(let i=0;i<links.length;i++){
      const g=links[i]
      units.length=fx.length=enemies.length=0
      resetLinks();time=0;playing=true;count=1;wave=4;hp=10
      spawn()
      const e=enemies[0]
      e.life=e.max=10000;e.pos=[640,330]
      const make=(j,slot)=>create(2,g.ids[j],D.slots[slot])
      const u=make(0,20),copy=make(0,18)
      empower(u)
      launchLink(u,e)
      if(fx.length)throw Error('duplicate')
      const v=make(1,17)
      launchLink(v,e)
      if(fx.length)throw Error('unascended trigger')
      u.shots=2;attack(u,e)
      const strike=fx.find(f=>f.link)
      if(!strike||strike.full||strike.power!==g.power)throw Error('pair')
      launchLink(u,e)
      if(fx.filter(f=>f.link).length!==1)throw Error('cooldown')
      fx.length=0;fx.push(strike)
      time=.67;combatStep(.01);draw()
      if(e.life!==10000)throw Error('early impact')
      time=.7;combatStep(.03);draw()
      const after=e.life
      combatStep(0)
      if(after>=10000||after!==e.life||![e.slow,e.stun,e.mark,after<10000,hp===11,e.burn,e.slow][i])throw Error('impact '+i)
      time=6.1;make(2,12);launchLink(u,e)
      const full=fx.at(-1)
      if(!full.full||full.power!==Math.round(g.power*1.5)||full.radius!==175)throw Error('full')
      time=6.85;combatStep(.025)
      if(i===4&&hp!==11)throw Error('repeat heal')
      if(!awardLinks()||awardLinks()||profile.mastery[i]!==1)throw Error('reward')
     }
     profile.mastery[1]=11
     linkState[1].used=true
     if(!awardLinks().includes('Lv.4')||linkPower(1,false)!==92)throw Error('rank four')
     linkState[1].used=true
     if(awardLinks()||profile.mastery[1]!==12)throw Error('cap')
     for(const level of [0,1,2]){
      zoomTo(level,[720,356])
      for(const x of [camera.x-700/camera.zoom,camera.x+700/camera.zoom]){
       const [ox,oy]=linkAnchor({pos:[x,camera.y-285/camera.zoom]})
       if(Math.abs(ox-camera.x)*camera.zoom>660||(oy-camera.y)*camera.zoom< -231)
        throw Error('relic clipped')
      }
     }
     zoomTo(0,[720,356])
     profile.mastery.fill(2)
     units.length=fx.length=enemies.length=0
     playing=false;wave=3;hp=18;time=0
     const hero=create(2,1,D.slots[20])
     empower(hero);create(2,10,D.slots[17]);create(2,13,D.slots[18]);goal=1
     refresh();$('#go').click()
     count=1;spawn();enemies[0].life=10000
     launchLink(hero,enemies[0])
     time=.72;combatStep(.025)
     enemies[0].life=0;tick(.025)
     if(playing||linkRank(1)!==2||linkPower(1,false)!==84)throw Error('level')
     return '7 links, 2/3 tiers, cooldowns, rewards and migration OK'
    }"""),flush=True)
    t.reload()
    click('#launch')
    assert run('wave===4&&formation(1).active&&linkRank(1)===2&&profile.mastery[1]===3')
    click('#linkStatus')
    for width in [1024,1280,1920]:
        t.set_viewport_size({'width':width,'height':width*9//16})
        assert run("""()=>Array.from(document.querySelectorAll('#fieldGuide .linkList button')).every(el=>{
            el.click()
            const content=document.querySelector('#fieldGuide .linkDetails')
            return content.scrollHeight<=content.clientHeight+2 && content.getBoundingClientRect().bottom<innerHeight
        })""")
    assert not errors,errors
    print('Restore and guide layout OK')
    b.close()
    server.shutdown()
