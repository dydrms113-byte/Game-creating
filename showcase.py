"""Capture a reproducible skill showcase, with game sound rendered on the sim clock."""
import base64, subprocess, tempfile, sys
from lobby_test import Build, ThreadingHTTPServer, Thread
from playwright.sync_api import sync_playwright

with ThreadingHTTPServer(('127.0.0.1',0),Build) as server, sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
    Thread(target=server.serve_forever,daemon=True).start()
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    t=b.new_page(viewport={'width':1440,'height':810})
    errors=[]
    t.on("pageerror",lambda e:errors.append(str(e)))
    t.goto('http://127.0.0.1:%s/'%server.server_port,timeout=90000)
    t.wait_for_function('ready',timeout=90000)
    t.evaluate('startRun()')
    linked='--links' in sys.argv
    frames=504 if linked else 288
    t.evaluate("""frames=>{
    window.requestAnimationFrame=()=>{}
    paused=true
    const mixer=new OfflineAudioContext(2,44100*frames/24,44100)
    window.mixer=mixer;window.stampTime=0
    audio={get currentTime(){return window.stampTime},destination:mixer.destination,
      createBuffer:(...a)=>mixer.createBuffer(...a),createBufferSource:()=>mixer.createBufferSource(),
      createStereoPanner:()=>mixer.createStereoPanner(), createDynamicsCompressor:()=>mixer.createDynamicsCompressor(),
      createGain:()=>mixer.createGain(),createOscillator:()=>{
        const osc=mixer.createOscillator()
        return {frequency:osc.frequency,connect:n=>osc.connect(n),start:()=>osc.start(window.stampTime),
        stop:end=>osc.stop(end),set type(v){osc.type=v}}
      }}
    window.scene=id=>{
      muted=true
      units.length=enemies.length=fx.length=0
      time=serial=0;wave=10;count=39;spawnAt=0;playing=true;gold=300;seals=1
      selected=create(2,id,D.slots[20]);goal=id;ascend(selected)
      for(let i=0;i<305;i++)tick(1/48)
      zoomTo(2,[650,383])
      tip('초월 기술 시연 · '+selected.name+'  /  '+skillName(selected))
      refresh();muted=false
    }
    window.renderFrame=i=>{
      window.stampTime=i/24
      if(i%96===0)scene([0,3,20][i/96])
      if(i%96===40){paused=false;ultimate(selected);paused=true}
      tick(1/48);tick(1/48);draw()
    }
    }""", frames)
    contact='--contact' in sys.argv
    if contact:
        t.evaluate("""()=>{
          window.renderFrame=i=>{
            window.stampTime=i/24
            const frame=i%36,scene=Math.floor(i/72),asc=i%72>=36
            if(!frame){
              muted=true;paused=false;playing=true;time=serial=0
              units.length=enemies.length=fx.length=0
              wave=scene%2?10:5;count=1;gold=350;seals=1
              spawn()
              const e=enemies[0]
              e.left=e.path.total-e.path.d[5]-46
              pathPosition(e)
              const [x,y]=e.pos
              goal=[3,1,0,20][scene]
              const u=create(2,goal,[x+Math.min(118,D.heroes[goal].range-24),y+14])
              if(asc)empower(u)
              u.next=scene===3?.29:.25;u.face=-1;u.shots=asc?2:0;selected=null
              zoomTo(2,[x+54,y-38]);pan(x+54,y-38)
              muted=false;refresh()
              tip(u.name+'　·　'+(asc?'초월 고유기':'일반 공격')+'　 /　'+['참격','전류','폭발','속박'][scene])
            }
            tick(1/48);tick(1/48);draw()
            if(frame===8&&!asc&&poseFrame(units[0])!=='drive')throw Error('missed drive '+scene)
            if(frame===30&&!enemies[0]?.reaction)throw Error('missed contact '+scene)
          }
        }""")
    motion='--motion' in sys.argv
    if motion:
        t.evaluate("""()=>{
          window.requestAnimationFrame=()=>{}
          window.renderFrame=i=>{
            window.stampTime=i/24
            if(i%72===0){
              muted=true
              units.length=enemies.length=fx.length=0
              const scene=i/72
              const [id,level,life,offset]=[[3,4,80,75],[1,6,95,20],[0,5,130,70],[20,10,49,63]][scene]
              time=0;serial=scene===1?3:0;wave=level;count=1;playing=true;gold=350;seals=1
              const hero=create(2,id,D.slots[18]);goal=id;ascend(hero)
              selected=null;fx.length=0
              spawn()
              const enemy=enemies[0]
              enemy.left=enemy.path.total-enemy.path.d[5]-offset
              enemy.life=life
              pathPosition(enemy)
              hero.next=.25
              zoomTo(2,[790,331]);pan(790,331)
              window.fallen=false
              muted=false;refresh()
            }
            for(let step=0;step<2;step++){
              if(!over)tick(1/48)
              else if(curtain)updateCurtain(1/48)
            }
            if(over)$('#veil').hidden=true
            if(fx.some(f=>f.fall))window.fallen=true
            if(i%72===71&&!window.fallen)throw Error('missed death '+i)
            tip('동작 시연 · '+units[0].name+'   /   '+['꼬마 악마','가시충','화염 마왕','서리 군주'][Math.floor(i/72)])
            draw()
          }
        }""")
    patrol='--patrol' in sys.argv
    if patrol:
        t.evaluate("""()=>{
          window.requestAnimationFrame=()=>{}
          function setup(n){
            muted=true
            units.length=enemies.length=fx.length=0
            selected=null;playing=false;time=wave=count=serial=0;gold=400;seals=1
            chooseStage([0,2,6][n])
            goal=[0,1,3][n]
            const s=D.slots
            if(n===0){
              create(2,9,s[17])
              ascend(create(2,0,s[20]))
              const doc=create(2,20,s[18]);doc.face=-1
              selected=null;fx.length=0
              zoomTo(2,[690,354])
            }else{
              const u=create(2,goal,s[18]);u.face=-1
              if(n===2){ascend(u);selected=null;fx.length=0}
              wave=n===1?4:10;playing=true
              const positions=n===1?[1,-122,-177,-238]:[-30]
              count=positions.length;serial=n===1?2:0
              for(const dx of positions){
                spawn()
                const e=enemies.at(-1)
                e.path=paths[0];e.left=e.path.total-e.path.d[5]-dx
                pathPosition(e)
              }
              pan(n===1?710:740,337)
            }
            muted=false;refresh()
          }
          window.renderFrame=i=>{
            window.stampTime=i/24
            const n=Math.floor(i/96)
            if(i%96===0)setup(n)
            tick(1/48);tick(1/48)
            tip(['단풍 산성  ·  출전 준비','죽림 관문  ·  꼬마 악마와 가시충','얼음 피오르  ·  서리 군주'][n])
            draw()
          }
        }""")
    promotion='--promotion' in sys.argv
    if promotion:
        t.evaluate("""()=>{
          window.requestAnimationFrame=()=>{}
          window.renderFrame=i=>{
            window.stampTime=i/24
            if(i===0){
              paused=false;time=0;wave=3;seals=1;gold=400;stock=8;goal=1
              chooseStage(orbital)
              for(let k=0;k<3;k++)create(1,D.heroes[goal].elites[k],D.slots[[20,17,18][k]])
              refresh();muted=false;$('#sound').setAttribute('aria-pressed','true')
              tip('고급 병사 3명 준비 완료 · 영웅 합성')
            }
            if(i===20)$('nav').lastElementChild.click()
            if(i===85)$('#ascend').click()
            if(i===112)$('aside button').click()
            if(i===184){
              if(!selected?.ascended||seals||gold!==250)throw Error('promotion')
              $('#go').click()
              for(let j=0;j<128;j++)tick(1/48)
            }
            if($('#veil').hidden){tick(1/48);tick(1/48)}
            draw()
          }
        }""")
    if linked:
        t.evaluate("""()=>{
          window.requestAnimationFrame=()=>{}
          window.renderFrame=i=>{
            window.stampTime=i/24
            const frame=i%72,section=Math.floor(i/72)
            const group=[1,0,2,3,4,5,6][section],g=links[group]
            if(frame===0){
              muted=true;paused=playing=false
              units.length=fx.length=enemies.length=0
              time=serial=0;seals=1;gold=350;wave=9;goal=g.ids[0]
              chooseStage([orbital,6,9,1,4,7,10][section])
              const squad=g.ids.map((id,j)=>create(2,id,D.slots[[20,17,21][j]]))
              empower(squad[0]);selected=null
              squad[0].next=.9;squad[0].shots=2
              zoomTo(1,[700,350]);pan(700,350)
              $('#go').click();count=6
              for(let j=0;j<6;j++){
                spawn()
                const e=enemies.at(-1)
                e.path=paths[0]
                e.left=e.path.total-e.path.d[5]+(j===5?42:95+j*46)
                pathPosition(e)
              }
              muted=false;refresh()
              tip(g.name+'　·　'+g.ids.map(id=>D.heroes[id].name).join(' + '))
            }
            tick(1/48);tick(1/48);draw()
            if(frame===65&&!linkState[group].used)throw Error('missed link '+group)
          }
        }""")
    video='--video' in sys.argv
    if video:
        enc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','24','-i','-','-c:v','libx264','-crf','15','-pix_fmt','yuv420p',tmp+'/scene.mp4'],stdin=subprocess.PIPE)
    for i in range(frames):
        t.evaluate('i=>renderFrame(i)',i)
        if contact and i in [8, 82, 162, 234]:t.screenshot(path=['drive.png','spark.png','recoil.png','bind.png'][i//72])
        if motion and i in [18,83,183,265]:t.screenshot(path=['sweep.png','coil.png','collapse.png','fallen.png'][i//72])
        if patrol and i in [36,128,235]:t.screenshot(path=['idle.png','march.png','frost.png'][i//96])
        if promotion and i in [12,29,52,148,265]:t.screenshot(path=['hud.png','converge.png','fusion.png','awakening.png','defense.png'][[12,29,52,148,265].index(i)])
        if linked and i%72==37 and i<216:t.screenshot(path=['thunder.png','fleet.png','nether.png'][i//72])
        if not contact and not linked and not promotion and not patrol and not motion and i%96==63:t.screenshot(path=['tide.png','blade.png','legion.png'][i//96])
        if video: enc.stdin.write(t.screenshot(type='jpeg',quality=96))
    if video:
        enc.stdin.close()
        assert enc.wait()==0
        pcm=t.evaluate("""async()=>{
          const mix=await mixer.startRendering(),left=mix.getChannelData(0),right=mix.getChannelData(1)
          const data=new Float32Array(left.length*2)
          for(let i=0;i<left.length;i++){data[i*2]=left[i];data[i*2+1]=right[i]}
          const bytes=new Uint8Array(data.buffer)
          let s=''
          for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192))
          return btoa(s)
        }""")
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',tmp+'/scene.mp4','-f','f32le','-ar','44100','-ac','2','-i','pipe:0','-c:v','copy','-c:a','aac','-movflags','+faststart','contact.mp4' if contact else 'links.mp4' if linked else 'promotion.mp4' if promotion else 'patrol.mp4' if patrol else 'motion.mp4' if motion else 'showcase.mp4'],input=base64.b64decode(pcm),check=True)
    assert not errors,errors
    b.close()
    server.shutdown()
