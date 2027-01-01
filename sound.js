// Short, cached effects. Each layer is [onset, tail, level, start Hz, end Hz,
// noise fraction, attack]. Noise follows a moving band-pass filter.
const voices={
 sync:[[0,.43,.46,220,1220,.04,.19],[.09,.42,.48,440,1900,.16,.22],[.31,.32,.59,180,61,.09]],
 gather:[[0,.76,.48,123,496,.09,.49],[0,.81,.8,340,4550,1,.53]],
 awakening:[[0,.88,.92,54,212,.22,.56],[.08,.86,.67,211,1900,1,.55],[.22,.71,.36,1220,2740,.35,.5]],
 reveal:[[0,.59,.62,194,62,.19],[0,.55,.75,4100,1030,1],[.034,.98,.27,1030,1010,0],[.064,1.12,.23,2110,2080,0],[.094,.77,.12,3170,3110,0]],
 stomp:[[0,.23,.8,109,42,.14],[.002,.11,.55,1280,192,1],[.027,.17,.31,2430,630,1]],
 fall:[[0,.12,.58,940,96,1],[.004,.23,.74,156,52,.28],[.035,.2,.53,3300,630,1]],
 shell:[[0,.09,.8,4600,550,1],[.005,.32,.96,164,40,.2],[.02,.63,.75,720,85,1],[.095,.2,.28,2150,260,1]],
 cut:[[0,.058,.82,5600,1300,1],[.004,.13,.51,270,78,.24],[.006,.31,.26,1960,1840,0],[.011,.19,.19,3017,2810,0]],
 arrow:[[0,.046,.76,5300,730,1],[.006,.11,.6,433,137,.27],[.027,.09,.47,1330,460,1]],
 bolt:[[0,.14,.77,6500,120,1],[.022,.13,.52,1360,62,.12],[.054,.18,.63,4570,89,1],[.04,.39,.49,160,42,.43]],
 light:[[0,.19,.73,2900,370,1],[.004,.28,.5,310,66,0],[.02,.53,.24,1550,1480,0],[.028,.43,.17,2407,2150,0]],
 wave:[[0,.3,.68,160,49,.37],[.012,.77,.96,450,2730,1,.074],[.13,.85,.83,1860,260,1,.089]],
 soul:[[0,.33,.77,187,38,.32],[.025,.59,.62,668,94,1],[.064,.61,.34,244,74,.24],[.09,.39,.56,3160,450,1]],
 wind:[[0,.41,.97,2300,240,1,.026],[.012,.22,.42,181,68,.45]],
 orb:[[0,.26,.65,620,75,.12],[.01,.31,.84,3650,240,1],[.035,.45,.3,245,79,.23]],
 swing:[[0,.18,.85,620,4020,1,.062],[.025,.17,.47,520,140,1,.04]],
 string:[[0,.054,.63,1680,280,1],[.009,.12,.49,470,142,0],[.004,.12,.8,5590,870,1]],
 charge:[[0,.39,.71,110,440,.45,.22],[.01,.44,.95,350,4920,1,.28]],
 quake:[[0,.13,.65,3700,133,1],[0,.79,.95,104,33,.14],[.02,1.08,.89,380,69,1],[.13,.64,.61,1030,120,1],[.22,.75,.37,87,40,.19]]
}
const soundBank=new Map(),limits=new Map()
let variation=0, output
function sampleVoice(name){
 if(soundBank.has(name))return soundBank.get(name)
 const hz=24000,layers=voices[name]
 const n=Math.ceil(hz*(Math.max(...layers.map(([s,d])=>s+d))+.15))
 const sample=audio.createBuffer(1,n,hz),a=sample.getChannelData(0)
 let random=17
 for(const [s,d,level,lo,hi,noise,rise=.001] of layers){
 let phase=0,low=0,band=0
 for(let i=0;i<d*hz;i++){
 const t=i/hz,k=t/d,f=lo*(hi/lo)**k
 phase+=tau*f/hz
 random=random*16807%2147483647
 const g=Math.min(.86,tau*f/hz)
 low+=g*band;band+=g*(random/1073741824-1-low-.64*band)
 const env=Math.min(1,t/rise)*Math.exp(-4*Math.max(0,t-rise)/d)*(1-k*k)
 a[Math.round(s*hz)+i]+=level*env*((1-noise)*Math.sin(phase)+noise*band/Math.sqrt(g))
 }
 }
 for(let i=0;i<n;i++)a[i]=Math.tanh(a[i]+(a[i-1949]||0)*.17+(a[i-3137]||0)*.09)
 soundBank.set(name,sample)
 return sample
}
function soundBus(){
 if(output)return output
 const compressor=audio.createDynamicsCompressor()
 compressor.threshold.value=-12;compressor.ratio.value=6;compressor.knee.value=9
 output=audio.createGain()
 output.connect(compressor).connect(audio.destination)
 return output
}
function playHit(name,x,level,priority=false){
 if(muted||!audio)return
 if(name==='arc')name='bolt'
 const t=audio.currentTime
 if(!priority){
 if(t<(limits.get(name)||0)||t<(limits.get('*')||0))return
 limits.set(name,t+.085);limits.set('*',t+.029)
 }
 const source=audio.createBufferSource(),amp=audio.createGain(),pan=audio.createStereoPanner()
 source.buffer=sampleVoice(name)
 source.playbackRate.value=(priority?.84:1)+Math.sin(++variation*2.4)*.065
 amp.gain.value=level
 pan.pan.value=Math.max(-.76,Math.min(.76,(x-camera.x)*camera.zoom/820))
 source.connect(amp).connect(pan).connect(soundBus())
 source.start(t)
}
