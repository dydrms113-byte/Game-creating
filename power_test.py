"""Measure single-target hits without defense, movement or other units."""
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=b.new_page(viewport={'width':1440,'height':810})
    page.set_content(Path('index.html').read_text())
    page.wait_for_function('ready')
    page.evaluate('startRun()')
    print(page.evaluate("""()=>{
    const stats=[];time=0
    for(let id=0;id<21;id++)for(let tier=0;tier<=3;tier++){
      if(tier<2&&id>=(tier===0?8:10))continue
      let u=create(Math.min(2,tier),id,D.slots[12])
      if(tier===3){seals=1;gold=150;ascend(u)}
      const record=[u.name,tier]
      for(const type of ['normal','proc','ult']){
        if(type==='ult'&&!u.h||type==='proc'&&!tier)continue
        fx.length=enemies.length=0
        count=1;wave=1;playing=true;spawn()
        let e=enemies[0]
        e.life=e.max=100000;e.pos=[640,330];u.shots=type==='proc'?cadence(u)-1:0
        if(type==='ult')ultimate(u);else attack(u,e)
        for(let k=0;k<60;k++){
          time+=.025;combatStep(.025)
          if(tier===3&&type==='ult'&&k===32)draw()
        }
        record.push(Number((100000-e.life).toFixed(2)))
        if(record.at(-1)<=0)throw Error(JSON.stringify(record))
      }
      units.length=0;stats.push(record)
    }
    for(let id=0;id<21;id++){
      const [h,a]=stats.filter(row=>row[0]===D.heroes[id].name)
      if(h.slice(2).some((value,k)=>a[k+2]<=value))throw Error(JSON.stringify([h,a]))
    }
    const ship=create(2,0,D.slots[12]);gold=150;seals=1;ascend(ship)
    fx.length=enemies.length=0;count=2;spawn();spawn()
    enemies[0].life=1;enemies[0].pos=[640,320];enemies[1].pos=[765,330]
    attack(ship,enemies[0])
    for(let i=0;i<50;i++){time+=.025;combatStep(.025)}
    if(enemies[1].life>=enemies[1].max)throw Error('salvo did not retarget')
    return stats.filter(row=>['보병','포병','이순신','관우','프랑켄슈타인'].includes(row[0]))
    }"""))
    b.close()
