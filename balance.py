"""Repeatable fixed-position trial. Simulate equal-cost rosters without rendering."""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    t=browser.new_page(viewport={'width':1440,'height':810})
    t.set_content(Path('index.html').read_text())
    t.wait_for_function('ready')
    t.evaluate('startRun(null,0)')
    print(t.evaluate("""()=>{
    const records=[]
    for(const team of [[20,0,3,1],[0,1,10,19],[2,3,9,13],[4,5,12,20]]){
      units.length=fx.length=enemies.length=0
      wave=count=serial=time=0;playing=over=false;hp=20;gold=50
      $('#veil').hidden=true
      team.forEach((id,i)=>create(2,id,D.slots[[20,12,18,21][i]]))
      const record={team:units.map(u=>u.name),gate:[],seconds:0}
      while(!over&&wave<10){
        refresh();$('#go').click()
        if(!playing)throw Error('wave failed to start')
        for(let n=0;n<3000&&playing&&!over;n++)tick(.025)
        if(playing&&!over)throw Error('timeout')
        record.gate.push(hp)
      }
      record.seconds=Math.round(time)
      records.push(record)
    }
    return records
    }"""))
    browser.close()
