"""Check equipment alignment in all poses and capture both forms on the battlefield."""
from pathlib import Path
import sys
from lobby_test import Build, Thread, ThreadingHTTPServer, sync_playwright

with ThreadingHTTPServer(('127.0.0.1',0),Build) as server, sync_playwright() as p:
    Thread(target=server.serve_forever,daemon=True).start()
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    t=b.new_page(viewport={'width':1440,'height':810})
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.goto('http://127.0.0.1:%s/'%server.server_port,timeout=90000)
    t.wait_for_function('ready',timeout=90000)
    run=t.evaluate
    run("window.requestAnimationFrame=()=>{}")
    prefix=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/armor')
    import base64
    root=prefix
    checked=set()
    for ids,label,suffix in [([2,9,10],'무사시　여포　제우스',''),([11,8,13],'아테나　잔다르크　토르','-guardians'),
                             ([4,5,6],'에디슨　장영실　제갈량','-arts'),
                             ([12,14,15],'아폴론　아누비스　손오공','-myth'),
                             ([16,17,18],'전우치　미카엘　청룡','-sky'),
                             ([19,1,3],'멀린　테슬라　관우','-magic'),
                             ([20,7,0],'프랑켄슈타인　나폴레옹　이순신','-lead')]:
        checked.update(ids)
        prefix=Path(str(root)+suffix)
        data=run("""ids=>{
          const cv=document.createElement('canvas')
          cv.width=900;cv.height=1080
          const g=cv.getContext('2d')
          g.fillStyle='#233048';g.fillRect(0,0,900,1080)
          for(const [row,id] of ids.flatMap(i=>[i,i+48]).entries()){
            for(const [col,phase] of ['s','charge','strike','recover','drive'].entries()){
              if(id>=48&&col===4)continue
              const raw=document.createElement('canvas')
              raw.width=raw.height=180
              const ink=raw.getContext('2d',{willReadFrequently:true})
              tile(ink,id,0,0,180,180,false,phase)
              const before=ink.getImageData(0,0,180,180).data
              if(phase==='drive'&&(id===9||id===10)){
                for(let y=0;y<80;y++)for(let x=0;x<12;x++)
                  if(before[(y*180+x)*4+3]>80)throw Error('weapon spill '+id)
              }
              if(id===8&&(phase==='s'||phase==='recover')){
                for(let y=0;y<180;y++)for(let x=175;x<180;x++)
                  if(before[(y*180+x)*4+3]>80)throw Error('cape spill')
              }
              insignia(ink,id,180,phase)
              const after=ink.getImageData(0,0,180,180).data
              let changed=0
              for(let i=0;i<before.length;i+=4){
                if(before[i+3]!==after[i+3])throw Error('silhouette '+id+' '+phase)
                if(Math.abs(before[i]-after[i])>12)changed++
              }
              if(changed<50)throw Error('missing ornament '+id+' '+phase)
              g.drawImage(sprite(id,phase,180).cv,col*180,row*180)
            }
          }
          return cv.toDataURL()
        }""",ids)
        Path(str(prefix)+'-poses.png').write_bytes(base64.b64decode(data.split(',')[1]))
        for up in (0,1):
            run("""([up,ids,label])=>{
              startRun(null,orbital)
              wave=10;playing=true;goal=ids[1]
              for(const [i,s] of ids.map((i,j)=>[i,16+j])){
                const u=create(2,i,D.slots[s])
                u.face=i===ids[2]?-1:1
                if(up)empower(u)
              }
              count=1;spawn()
              const e=enemies[0];e.left=663;pathPosition(e)
              refresh();zoomTo(2,[638,329]);tip((up?'초월':'일반')+'　·　'+label)
              draw()
            }""",[up,ids,label])
            t.screenshot(path=str(prefix)+f'-{up}.png')
        # Verify the small battlefield view, card compositing and reduced motion.
        run("()=>{zoomTo(0,[720,356]);draw()}")
        t.screenshot(path=str(prefix)+'-base.png')
        cards=run("""ids=>{
          const sheet=document.createElement('canvas')
          sheet.width=900;sheet.height=300
          const g=sheet.getContext('2d')
          g.fillStyle='#142239';g.fillRect(0,0,900,300)
          for(const [i,id] of ids.map(i=>i+48).entries()){
            g.drawImage(portrait(id),i*300,0,300,300)
            if(auraLayer(id)!==auraLayer(id))throw Error('uncached aura')
          }
          return sheet.toDataURL()
        }""",ids)
        Path(str(prefix)+'-cards.png').write_bytes(base64.b64decode(cards.split(',')[1]))
    assert checked==set(range(21))
    # Full roster, using the same cached cards as the in-game codex.
    sheet=run("""()=>{
      const cv=document.createElement('canvas')
      cv.width=1680;cv.height=876
      const g=cv.getContext('2d')
      g.fillStyle='#0a1526';g.fillRect(0,0,cv.width,cv.height)
      g.textAlign='center'
      for(let i=0;i<21;i++){
        const x=i%7*240,y=Math.floor(i/7)*292
        const grad=g.createLinearGradient(x,y,x,y+282)
        grad.addColorStop(0,'#1d3353');grad.addColorStop(1,'#101f34')
        g.fillStyle=grad;g.beginPath();g.roundRect(x+4,y+4,232,284,12);g.fill()
        g.drawImage(portrait(i+48),x+8,y+6,224,224)
        g.fillStyle='#ffdf91';g.font='bold 21px system-ui'
        g.fillText(D.heroes[i].name,x+120,y+251)
        g.fillStyle='#b1d8f1';g.font='16px system-ui'
        g.fillText(ascensions[i][0],x+120,y+275)
      }
      return cv.toDataURL()
    }""")
    Path(str(root)+'-roster.png').write_bytes(base64.b64decode(sheet.split(',')[1]))
    t.emulate_media(reduced_motion='reduce')
    assert run("""()=>{
      function capture(clock){
        time=clock
        const target=document.createElement('canvas')
        target.width=1440;target.height=810
        const prior=c
        c=target.getContext('2d')
        try{for(const u of units)battleAura(u)}finally{c=prior}
        return target.toDataURL()
      }
      return lessMotion.matches&&capture(1)===capture(2)
    }""")
    assert not errors,errors
    b.close()
    server.shutdown()
