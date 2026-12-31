"""UI layout, promotion costs and animation lifecycle for all recipes."""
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
    page.evaluate("""()=>{
      window.requestAnimationFrame=()=>{}
      window.checkLayout=()=>{
        for(const h of D.heroes){
          goal=h.id;stock=6;refresh()
          for(const el of document.querySelectorAll('header, footer, #lineup, #recipe, .formula section, nav button, #troops button, #actions button')){
            if(el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+2)
             throw Error('overflow '+h.name+' '+el.tagName+' '+el.innerText+' '+el.scrollWidth+'/'+el.clientWidth)
          }
        }
      }
    }""")
    for w in [1280,1440,1920,2560]:
        page.set_viewport_size({'width':w,'height':w*9//16})
        page.evaluate('()=>{fitView();checkLayout()}')
    page.set_viewport_size({'width':1440,'height':810})
    print(page.evaluate("""()=>{
      fitView()
      window.build=(id)=>{
        units.length=fx.length=enemies.length=0
        selected=mode=null;goal=id;gold=300;seals=1;stock=6;playing=paused=false
        refresh()
        if(!$('nav').lastElementChild.disabled)throw Error('premature')
        for(let j=0;j<3;j++){
          $('nav').children[j].click()
          const [x,y]=D.slots[[20,14,17][j]]
          canvas.dispatchEvent(new MouseEvent('click',{clientX:x,clientY:y}))
        }
        if($('nav').lastElementChild.disabled||stock||units.length!==3)throw Error('materials')
        $('nav').lastElementChild.click()
        return selected
      }
      for(let i=0;i<21;i++){
        const u=build(i)
        const f=fx.find(f=>f.ritual&&f.unit===u)
        if(units.length!==1||u.id!==i||u.t!==2||f.sources.length!==3)throw Error('fusion '+i)
        tick(.42);draw();tick(.61);draw()
        ascend(u);ascend(u)
        if(!u.ascended||gold!==150||seals!==0)throw Error('cost '+i)
        const a=fx.filter(f=>f.ritual&&!f.compact)
        if(a.length!==1||a[0].id!==i+48)throw Error('ascension '+i)
        tick(.51);draw();tick(.76);draw();tick(1.5);draw()
        if(fx.some(f=>f.ritual)||$('#tip').hidden)throw Error('cleanup')
      }
      build(0);$('#go').click();tick(.03)
      if(fx.some(f=>f.ritual&&!f.compact))throw Error('modal combat')
      ascend(units[0]);draw()
      if(!fx.some(f=>f.ritual&&f.compact&&f.exalt))throw Error('field')
      return '21 recipes, ascensions, combat and layout OK'
    }"""))
    page.emulate_media(reduced_motion='reduce')
    page.evaluate("""()=>{
      build(20);ascend(selected);draw()
      if(!lessMotion.matches||fx.some(f=>f.ritual&&!f.compact))throw Error('motion')
    }""")
    assert not errors,errors
    b.close()
