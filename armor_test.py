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
    data=run("""()=>{
      const cv=document.createElement('canvas')
      cv.width=900;cv.height=1080
      const g=cv.getContext('2d')
      g.fillStyle='#233048';g.fillRect(0,0,900,1080)
      for(const [row,id] of [2,50,9,57,10,58].entries()){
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
    }""")
    Path(str(prefix)+'-poses.png').write_bytes(base64.b64decode(data.split(',')[1]))
    for up in (0,1):
        run("""up=>{
          startRun(null,orbital)
          wave=10;playing=true;goal=9
          for(const [i,s] of [[2,16],[9,17],[10,18]]){
            const u=create(2,i,D.slots[s])
            u.face=i===10?-1:1
            if(up)empower(u)
          }
          count=1;spawn()
          const e=enemies[0];e.left=663;pathPosition(e)
          refresh();zoomTo(2,[638,329]);tip(up?'초월　·　무사시　여포　제우스':'일반　·　무사시　여포　제우스')
          draw()
        }""",up)
        t.screenshot(path=str(prefix)+f'-{up}.png')
    assert not errors,errors
    b.close()
    server.shutdown()
