"""Capture a reproducible skill showcase, with game sound rendered on the sim clock."""
import base64, subprocess, tempfile, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    t=b.new_page(viewport={'width':1440,'height':810})
    errors=[]
    t.on("pageerror",lambda e:errors.append(str(e)))
    t.set_content(Path('index.html').read_text())
    t.wait_for_function('ready')
    t.evaluate("""()=>{
    paused=true
    const mixer=new OfflineAudioContext(2,44100*12,44100)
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
    }""")
    video='--video' in sys.argv
    if video:
        enc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','24','-i','-','-c:v','libx264','-crf','15','-pix_fmt','yuv420p',tmp+'/scene.mp4'],stdin=subprocess.PIPE)
    for i in range(288):
        t.evaluate('i=>renderFrame(i)',i)
        if i%96==63:t.screenshot(path=['tide.png','blade.png','legion.png'][i//96])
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
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',tmp+'/scene.mp4','-f','f32le','-ar','44100','-ac','2','-i','pipe:0','-c:v','copy','-c:a','aac','-movflags','+faststart','showcase.mp4'],input=base64.b64decode(pcm),check=True)
    assert not errors,errors
    b.close()
