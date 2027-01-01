"""Check sprite compositing and the seven linked effects in both motion modes."""
from lobby_test import Build, Thread, ThreadingHTTPServer, sync_playwright

with ThreadingHTTPServer(('127.0.0.1', 0), Build) as server, sync_playwright() as p:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 1440, 'height': 810})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:%s/' % server.server_port)
    page.wait_for_function('ready', timeout=90000)
    page.evaluate("""()=>{
        window.requestAnimationFrame=()=>{}
        startRun()
        paused=true
        for(let i=0;i<32;i++){
            const tile=effectTile(i>>2,i%4)
            const data=tile.getContext('2d').getImageData(0,0,tile.width,tile.height).data
            let bright=0
            for(let j=0;j<data.length;j+=4)
                if(data[j+3]>160&&Math.max(data[j],data[j+1],data[j+2])>80)bright++
            if(data[3]||data.at(-1)||bright<100)throw Error('bad tile '+i)
        }
        if(finisherRows.length!==finishers.length ||
           finisherRows.some(i=>i<0||i>7) ||
           disciplines.some(([kind])=>spellRows[kind]===undefined))throw Error('incomplete spell mapping')
        const u=create(2,1,[720,400])
        u.face=1
        const {cv,mask,foot}=sprite(1,'s',128)
        if(!Number.isFinite(foot)||Math.abs(foot)>.5||!mask.width)throw Error('contact')
        function pixels(source){
            return source.getContext('2d').getImageData(0,0,128,128).data
        }
        const original=pixels(cv)
        lights=[{p:[768,360],power:1,reach:220,col:'#34acff'}]
        const lit=pixels(litSurface(u,1,'s',128))
        let delta=[0,0]
        for(let j=0;j<lit.length;j+=4){
            if(lit[j+3]!==original[j+3])throw Error('light outside sprite')
            if(lit[j+3]>128)delta[(j/4%128)>>6]+=Math.abs(lit[j+2]-original[j+2])
        }
        if(delta[1]<=delta[0]||delta[1]<500)throw Error('directional light '+delta)
        lights=[]
        if(litSurface(u,1,'s',128)!==cv)throw Error('stale light')
    }""")
    for reduced in [False, True]:
        page.emulate_media(reduced_motion='reduce' if reduced else 'no-preference')
        page.evaluate("""reduced=>{
            if(lessMotion.matches!==reduced)throw Error('motion mode')
            zoomTo(reduced?2:1,[720,350])
            for(let i=0;i<links.length;i++){
                const f={i,link:true,start:0,dur:1.32,full:!reduced,radius:reduced?135:175,
                         pos:[710,342],sources:[[720,380],[605,365],[850,376]]}
                fx.length=0
                fx.push(f)
                for(time of [.2,.68,.9,1.31]){
                    draw()
                    if(lights.length!==1||lights[0].col!==links[i].color||
                       time===.68&&lights[0].power<.99)throw Error('link light '+i)
                }
            }
            fx.length=0
            draw()
            if(lights.length)throw Error('stale pool')
        }""", reduced)
    assert not errors, errors
    print('PASS 32 cells, directional light and alpha, 7 links in both motion modes')
    browser.close()
    server.shutdown()
