// One local stereo bank. Offsets are PCM frames, not compressed byte ranges.
const voices=/*CUES*/{}
const soundBank=new Map(),limits=new Map(),takes=new Map()
let bank,output,background,headroom,variation=0,volume=.82
const audioReady=(async()=>{
 try{
  const encoded=atob('/*FOLEY*/')
  const bytes=new Uint8Array(encoded.length)
  for(let i=0;i<bytes.length;i++)bytes[i]=encoded.charCodeAt(i)
  bank=await new OfflineAudioContext(2,1,44100).decodeAudioData(bytes.buffer)
 }catch(error){console.warn('효과음 로딩 실패',error)}
})()
function sampleVoice(name,take){
 const key=name+take
 if(soundBank.has(key))return soundBank.get(key)
 const [start,n]=voices[name][take]
 const sample=audio.createBuffer(2,n,44100)
 for(let ch=0;ch<2;ch++)sample.copyToChannel(bank.getChannelData(ch).subarray(start,start+n),ch)
 soundBank.set(key,sample)
 return sample
}
function soundBus(){
 if(output)return
 const compressor=audio.createDynamicsCompressor()
 compressor.threshold.value=-13;compressor.ratio.value=4;compressor.knee.value=8
 compressor.attack.value=.003;compressor.release.value=.155
 output=audio.createGain()
 output.gain.value=muted?0:volume
 background=audio.createGain()
 combatBus=audio.createGain()
 combatBus.gain.value=combatVolume
 combatBus.connect(background).connect(compressor)
 headroom=audio.createGain()
 compressor.connect(headroom).connect(output).connect(audio.destination)
 return compressor
}
let foreground,combatBus,combatVolume=1
const heavySounds=['surf','bolt','cut','cut','prism','prism','vortex','boom','prism','cut','bolt','guard','boom','hammer','raise','cut','vortex','prism','surf','vortex','raise']
const linkSounds=['surf','bolt','raise','cut','guard','boom','vortex']
const launches={cut:'swing',arrow:'string',shell:'cannon',arc:'coil',bolt:'coil',wave:'wind',wind:'swing',light:'whip',soul:'swing',orb:'wind'}
function releaseVoice(u,kind){
 if(u.h&&[2,3,9,15].includes(u.id))return 'whip'
 return launches[kind]
}
function impactVoice(f){
 const id=f.ult??f.caster?.h?.id
 return id===13?'hammer':id===11?'guard':f.kind
}
// Track audible attack tails on the audio clock, independent of game speed.
const tails=[]
function soundDensity(t,duration){
 for(let i=tails.length-1;i>=0;i--)if(tails[i]<=t)tails.splice(i,1)
 const extra=Math.min(4,Math.max(0,tails.length-1))
 tails.push(t+Math.min(.22,duration))
 return extra
}
function playHit(name,x,level,priority=false){
 if(muted||!audio||!bank||!voices[name])return
 const t=audio.currentTime,large=name.startsWith('big_')
 if(!output)foreground=soundBus()
 // Rate-limit only the same material. Different attacks on the same tick
 // still sound together, with less gain per voice as the scene fills up.
 if(!priority&&combatVolume===0)return
 if(!priority&&t<(limits.get(name)||0))return
 if(!priority)limits.set(name,t+(name==='fall'?.105:.068))
 let simultaneous=0
 for(const until of limits.values())if(until>t)simultaneous++
 if(large){
  const duck=background.gain
  duck.cancelScheduledValues(t)
  duck.setTargetAtTime(.35,t,.012)
  duck.setTargetAtTime(1,t+.31,.115)
 }
 const take=(takes.get(name)||0)%voices[name].length
 takes.set(name,take+1)
 const source=audio.createBufferSource(),amp=audio.createGain(),pan=audio.createStereoPanner()
 source.buffer=sampleVoice(name,take)
 source.playbackRate.value=1+Math.sin(++variation*2.4)*(priority?.018:.044)
 const side=(x-camera.x)*camera.zoom/720
 const distance=1/(1+Math.max(0,Math.abs(side)-.65)*.83)
 // Leave room for a single release/impact pair at full strength.
 const extra=priority?0:soundDensity(t,source.buffer.duration/source.playbackRate.value)
 // Apply density compensation after the compressor as well, otherwise
 // its make-up gain can lift the entire tail of a multi-hero barrage.
 if(extra){
  headroom.gain.cancelScheduledValues(t)
  headroom.gain.setTargetAtTime(1/(1+.27*Math.min(3,extra)),t,.032)
  headroom.gain.setTargetAtTime(1,t+.41,.21)
 }
 const balance=priority?1:1/Math.sqrt(1+.68*extra)
 amp.gain.value=level*distance*balance*(priority?1.36:1.55/Math.sqrt(1+.23*(simultaneous-1)))
 pan.pan.value=Math.max(-.54,Math.min(.54,side*.54))
 source.connect(amp).connect(pan).connect(priority?foreground:combatBus)
 source.start(t)
 return take
}
function setSound(on){
 if(!bank)return tip('효과음을 불러오지 못했습니다.')
 audio??=new AudioContext()
 audio.resume()
 muted=!on
 if(output)output.gain.value=on?volume:0
 updateTools()
}
function initSound(){
 const knob=$('#volume'),combat=$('#combatVolume')
 try{
  const saved=Number(localStorage.getItem('riftwatch-volume'))
  const stored=localStorage.getItem('riftwatch-combat-volume')
  if(stored!==null&&stored.trim()&&Number(stored)>=0&&Number(stored)<=1)combatVolume=Number(stored)
  if(saved>0&&saved<=1)volume=saved
 }catch{}
 combat.value=Math.round(combatVolume*100)
 $('#combatValue').textContent=combat.value+'%'
 combat.oninput=()=>{
  combatVolume=combat.value/100
  $('#combatValue').textContent=combat.value+'%'
  if(combatBus)combatBus.gain.setTargetAtTime(combatVolume,audio.currentTime,.012)
  try{localStorage.setItem('riftwatch-combat-volume',combatVolume)}catch{}
 }
 combat.onchange=()=>playHit('arrow',camera.x,.18)
 function sync(){
  knob.value=Math.round(volume*100)
  $('#volumeValue').textContent=knob.value+'%'
 }
 sync()
 $('#sound').onclick=()=>{
  setSound(muted)
  playHit('switch',camera.x,.13,true)
 }
 knob.oninput=()=>{
  if(Number(knob.value)>0){
   volume=knob.value/100
   if(muted)setSound(true)
   if(output)output.gain.value=volume
   try{localStorage.setItem('riftwatch-volume',volume)}catch{}
  }else setSound(false)
  $('#volumeValue').textContent=knob.value+'%'
 }
 knob.onchange=()=>playHit('switch',camera.x,.13,true)
 $('#sound').addEventListener('click',sync)
}
