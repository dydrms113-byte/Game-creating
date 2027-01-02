"""Exercise the embedded rig, actual audio bank and browser controls."""
from lobby_test import Build, Thread, ThreadingHTTPServer, sync_playwright

with ThreadingHTTPServer(('127.0.0.1',0),Build) as server, sync_playwright() as p:
    Thread(target=server.serve_forever,daemon=True).start()
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=b.new_page(viewport={'width':1440,'height':810})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:%s/'%server.server_port,timeout=90000)
    page.wait_for_function('ready',timeout=90000)
    page.evaluate('startRun();window.requestAnimationFrame=()=>{}')
    print(page.evaluate("""()=>{
      const phases=['s','charge','strike','recover']
      let frames=0
      for(let id=0;id<21;id++)for(const ascended of [false,true]){
        units.length=0
        const u=create(2,id,[700,350])
        u.ascended=ascended;u.face=1
        const tex=appearance(u).id
        time=0;u.wind=0;u.fire=.19
        startMotion(u,true)
        for(const frame of ascended?phases:[...phases,'drive']){
          time=({s:1,charge:.08,drive:.15,strike:.19+u.action.duration*.21,recover:.19+u.action.duration*.78})[frame]
          const pose=motionAt(u)
          if((pose?.frame||'s')!==frame)throw Error('phase')
          const rig=bindRig(tex,frame), state=stillPose(u)
          const bones=solveRig(rig,u,state,pose)
          if(bones.length!==15 || bones.some(b=>!Number.isFinite(b.x+b.y+b.angle)))throw Error('invalid joint '+tex)
          if(frame==='charge'&&Math.abs(bones[5].angle-bones[3].angle)<.01)throw Error('wrist')
          if(!state.flying&&!rig.seat)for(const j of [11,14]){
            if(dist([bones[j].x,bones[j].y],rig.points[j])>.01)throw Error('sliding foot')
          }
          c.save()
          riggedPose(u,tex,100,state,pose)
          c.restore()
          if(uv.some(v=>!Number.isFinite(v)||Math.abs(v)>23))throw Error('unstable rig '+tex+' '+frame)
          frames++
        }
      }
      const mob={pos:[700,380],face:-1}
      for(const kind of ['shell','wind','cut','arc','soul','fire','light']){
        time+=1
        reactToHit(mob,kind,[400,350],120,kind==='light')
        time+=.035
        const kick=recoilAt(mob,60)
        if(!Number.isFinite(kick.x+kick.y+kick.angle))throw Error(kind)
        if(kind==='cut'&&kick.x>=0||kind==='soul'&&kick.x<=0)throw Error('direction')
        time+=.4
        if(recoilAt(mob,60)||mob.pos[0]!==700||mob.pos[1]!==380)throw Error('drift')
      }
      return frames+' poses and recoil OK'
    }"""),flush=True)
    print(page.evaluate("""()=>{
      const mob={pos:[720,400],path:paths[0],life:1000,max:1000,boss:true,abyss:true,phase:2,shield:65}
      const start=fx.length
      enemies.push(mob)
      for(const d of [25,40,20,25,35]){
        hit(mob,d,'#ffffff','cut')
        time+=.015
      }
      const added=fx.slice(start)
      if(mob.life!==920||mob.shield!==0||mob.guardNumber.value!==65||mob.number.value!==80)
        throw Error('guard / HP split')
      if(added.filter(f=>f.number).length!==2||added.filter(f=>f.sparks).length!==1)
        throw Error('overlapping hits')
      const slots=[]
      combatText(slots)
      if(slots.length<3||slots.slice(-2).some(b=>b.y>=400-appearance(mob).size-10))
        throw Error('boss bar overlap')
      time+=.23
      hit(mob,60,'#ffffff','cut')
      if(mob.number.value!==60||fx.filter(f=>f.sparks).length!==2)throw Error('new volley')
      enemies.pop()
      fx.length=start
      return 'Burst totals, barrier, label placement and sparks OK'
    }"""),flush=True)
    page.click('#sound')
    page.wait_for_function("audio.state==='running'")
    print(page.evaluate("""()=>{
      if(muted||!bank||bank.numberOfChannels!==2)throw Error('bank')
      let count=0
      for(const [key,cues] of Object.entries(voices)){
        for(let i=0;i<cues.length;i++){
          const sample=sampleVoice(key,i)
          const a=sample.getChannelData(0),b=sample.getChannelData(1)
          let energy=0,side=0
          for(let k=0;k<a.length;k++){energy+=a[k]*a[k];side+=Math.abs(a[k]-b[k])}
          if(!(energy>3&&side>1))throw Error('empty clip '+key+i)
          count++
        }
      }
      for(const key of [...linkSounds,...heavySounds])if(!voices['big_'+key])throw Error(key)
      for(const key of Object.values(launches))if(!voices[key])throw Error(key)
      if([0,.02,.04,.3].map(t=>soundDensity(t,.4)).join(',')!=='0,0,1,0')
        throw Error('audio overlap or decay')
      tails.length=0
      if(playHit('cut',450,.1)!==0||playHit('arrow',920,.1)!==0)throw Error('cross suppression')
      if(playHit('cut',450,.1)!==undefined)throw Error('repeat gate')
      const variants=[1,2,3].map(()=>playHit('cut',720,.01,true))
      if(variants.join(',')!=='1,2,0')throw Error('takes')
      if(playHit('big_bolt',720,.1,true)!==0)throw Error('priority')
      return count+' stereo clips OK'
    }"""),flush=True)
    page.hover('#sound')
    page.locator('#combatVolume').focus()
    page.keyboard.press('Home')
    page.wait_for_function('combatBus.gain.value<.001')
    assert page.evaluate('''()=>{
      if(muted||combatVolume!==0||playHit('cut',720,.1)!==undefined)return false
      return playHit('quake',720,.1,true)!==undefined&&localStorage.getItem('riftwatch-combat-volume')==='0'
    }''')
    page.keyboard.press('End')
    page.wait_for_function('combatBus.gain.value>.999')
    assert page.evaluate("combatVolume===1&&$('#combatValue').textContent==='100%'")
    page.locator('#volume').focus()
    page.keyboard.press('Home')
    assert page.evaluate('muted&&output.gain.value===0')
    page.keyboard.press('End')
    assert page.evaluate('!muted&&volume===1&&output.gain.value===1')
    page.click('#sound')
    assert page.evaluate('muted&&output.gain.value===0')
    page.emulate_media(reduced_motion='reduce')
    page.evaluate('draw()')
    page.evaluate("localStorage.setItem('riftwatch-combat-volume','0')")
    page.reload(timeout=90000)
    page.wait_for_function('ready',timeout=90000)
    assert page.evaluate("muted&&combatVolume===0&&$('#combatVolume').value==='0'")
    assert not errors,errors
    print('Volume, mute and reduced motion OK')
    b.close()
    server.shutdown()
