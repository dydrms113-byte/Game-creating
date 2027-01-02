"""Compare the same ordinary wave at both speeds, using the embedded Web Audio mix."""
import base64
import sys
import wave
from pathlib import Path
import numpy as np
from lobby_test import Build, ThreadingHTTPServer, Thread, sync_playwright

RENDER = """async rate=>{
 await audioReady
 window.requestAnimationFrame=()=>{}
 startRun()
 speed=rate
 wave=10;count=39;playing=true
 ;[0,1,5,9,13,18].forEach((id,i)=>create(2,id,D.slots[[10,11,15,16,17,20][i]]))
 const mix=new OfflineAudioContext(2,44100*(16/rate+1),44100)
 let stamp=0
 audio=new Proxy(mix,{get(ctx,key){
   if(key==='currentTime')return stamp
   const v=ctx[key]
   return typeof v==='function'?v.bind(ctx):v
 }})
 output=undefined;muted=false;volume=.82
 limits.clear();takes.clear();tails.length=0;variation=0
 const events=[],original=playHit
 playHit=(...args)=>{
   const n=original(...args)
   events.push([args[0],n!==undefined])
   return n
 }
 try{
   for(let i=0;i<16*60;i++){
     stamp=Math.floor(i/rate)/60
     tick(1/60)
   }
 }finally{playHit=original}
 const buffer=await mix.startRendering()
 const pcm=new Float32Array(buffer.length*2)
 for(let c=0;c<2;c++){
   const samples=buffer.getChannelData(c)
   for(let i=0;i<samples.length;i++)pcm[2*i+c]=samples[i]
 }
 const bytes=new Uint8Array(pcm.buffer)
 let raw=''
 for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192))
 return [btoa(raw),events]
}"""

def check(page):
    previous=None
    levels=[]
    for rate in (1,2):
        data,events=page.evaluate(RENDER,rate)
        names=[key for key,played in events]
        assert len(names)>60 and (previous is None or previous==names)
        previous=names
        samples=np.frombuffer(base64.b64decode(data),dtype='<f4')
        peak=np.max(np.abs(samples))
        rms=np.sqrt(np.mean(samples[:-88200]**2))
        levels.append(20*np.log10(rms))
        print(f'{rate}x  voices {sum(ok for _,ok in events)}/{len(events)}  peak {20*np.log10(peak):.1f} dBFS  RMS {levels[-1]:.1f} dBFS',flush=True)
        assert np.isfinite(samples).all() and 0.02<peak<1
        if len(sys.argv)>1:
            with wave.open(str(Path(sys.argv[1])/f'wave10-{rate}x.wav'),'wb') as out:
                out.setparams((2,2,44100,0,'NONE',''))
                out.writeframes((samples*32767).astype('<i2').tobytes())
    assert abs(levels[0]-levels[1])<3,levels

with ThreadingHTTPServer(('127.0.0.1',0),Build) as server, sync_playwright() as p:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page()
    page.goto('http://127.0.0.1:%s/'%server.server_port,timeout=90000)
    page.wait_for_function('ready',timeout=90000)
    check(page)
    browser.close()
    server.shutdown()
