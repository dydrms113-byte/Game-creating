// Merges and ascensions commit on input. These snapshots only affect rendering.
function ceremony(u,parts){
 const exalt=!parts,compact=playing||u.t===1||lessMotion.matches
 if(paused||over)return
 skipCeremony()
 fx.push({ritual:true,exalt,compact,unit:u,id:appearance(u).id,pos:[...u.pos],
  sources:parts?parts.map(v=>({id:appearance(v).id,pos:[...v.pos]})):[{id:u.id,pos:[...u.pos]}],
  color:exalt?'#d8b3ff':u.t===1?'#99ddff':'#66f6ff',
  start:time,dur:compact?(u.t===1?.45:.86):(exalt?2.55:2.15)*speed})
 playHit(u.t===1?'light':exalt?'awakening':'gather',u.pos[0],u.t===1?.14:.33,true)
}
function skipCeremony(){
 let skipped=false
 for(let i=fx.length-1;i>=0;i--){
 if(fx[i].ritual&&!fx[i].compact){fx.splice(i,1);skipped=true}
 }
 return skipped
}
function ritualStep(f){
 if(!units.includes(f.unit)||dist(f.unit.pos,f.pos)>1||!f.compact&&playing){
 f.cancelled=true
 return
 }
 if(!f.revealed&&time-f.start>=f.dur*.39){
 f.revealed=true
 if(f.unit.h){
 playHit('reveal',f.pos[0],f.compact?.2:.46,true)
 if(f.exalt)playHit('quake',f.pos[0],.32,true)
 }
 }
}
const ritualEase=t=>{t=clamp01(t);return t*t*(3-2*t)}
function sigilDisc(radius,t,ink,exalt){
 c.save()
 c.rotate(t)
 // Two counter-rotating rings, with bright registration marks.
 for(const [scale,n,stroke,color] of [[1,4,2,ink],[.94,12,7,ink+'aa'],[.82,3,1.4,'#e6ffff'],[.79,exalt?24:12,3,ink]]){
  c.rotate(-t*.75)
  for(let i=0;i<n;i++){
   c.rotate(tau/n)
   c.beginPath();c.arc(0,0,scale*radius,.035,tau/n-.045)
   c.strokeStyle=color;c.lineWidth=stroke;c.stroke()
  }
 }
 for(let i=0;i<72;i++){
  c.rotate(tau/72)
  const long=i%9===0
  line([[0,-radius*1.04],[0,-radius*(long?1.13:1.063)]],long?2.8:1,ink)
 }
 c.restore()
}
function stageSprite(id,x,y,size,alpha=1,face=1){
 c.save();c.translate(x,y);c.scale(face,1)
 c.globalAlpha*=clamp01(alpha)
 if(auras[id])drawAura(c,id,size,lessMotion.matches?0:time)
 const {cv}=sprite(id,'s',id<32?360:400)
 c.drawImage(cv,-size/2,-size/2,size,size)
 if(id===58){
  c.translate(-size/2,-size/2)
  stormBody(c,'s',size,lessMotion.matches?0:time)
 }
 c.restore()
}
function ceremonyBanner(f,k){
 const alpha=ritualEase((k-.4)/.12)*(1-ritualEase((k-.8)/.1))
 if(!alpha)return
 const ink=f.color
 c.save();c.translate(720,524+16*(1-alpha))
 c.globalAlpha=alpha
 const bg=c.createLinearGradient(-340,0,340,0)
 for(const [t,a] of [[0,'00'],[.27,'f5'],[.5,'ff'],[.73,'f5'],[1,'00']])bg.addColorStop(t,'#081321'+a)
 c.fillStyle=bg;c.fillRect(-340,-20,680,99)
 for(const sign of [-1,1]){
 c.save();c.scale(sign,1)
 line([[77,-18],[216,-18],[233,-12],[300,-12]],1.3,ink)
 line([[0,77],[208,77],[227,70],[250,70]],1,ink)
 line([[220,-18],[230,-22],[240,-18],[230,-14]],1,ink,ink)
 c.restore()
 }
 function textAt(text,y,sz,color){
 c.font='800 '+sz+'px system-ui';c.textAlign='center';c.fillStyle=color
 c.shadowColor='#02070c';c.shadowBlur=6;c.fillText(text,0,y)
 }
 textAt(f.exalt?'//   초 월   //':'//   영웅 합성   //',-11,18,ink)
 textAt(f.unit.name,28,37,'#f0ffff')
 textAt(f.exalt?ascensions[f.unit.id][0]+'   ·   '+skillName(f.unit):titles[f.unit.id]+'   ·   '+f.unit.h.skill,60,18,ink)
 c.restore()
}
function showcaseRitual(f,k){
 // Screen space keeps the presentation clear of the command bar at every zoom.
 const point=p=>[720+(p[0]-camera.x)*camera.zoom,356+(p[1]-camera.y)*camera.zoom]
 const [dx,dy]=point(f.pos),ink=f.color,exalt=f.exalt
 const lift=ritualEase(k/.2),returning=ritualEase((k-.84)/.16)
 const alpha=lift*(1-returning),entry=ritualEase(k/.28)
 const flare=1-clamp01(Math.abs(k-.39)/.115),reveal=ritualEase((k-.39)/.14)
 const scale=canvas.width/1440
 c.save();c.setTransform(scale,0,0,canvas.height/810,0,0)
 c.fillStyle='rgba(3,9,23,'+alpha*.8+')'
 c.fillRect(0,63,1440,587)
 c.save();c.translate(720,311)
 c.globalAlpha=alpha
 glow(0,0,430,exalt?'#6a3fafd9':'#147e89b3')
 glow(0,0,265,ink+'79')
 c.save();c.scale(1,.33);c.translate(0,405)
 sigilDisc(186+reveal*46,k*2,ink,exalt);c.restore()
 for(let i=0;i<32;i++){
 c.save();c.rotate(i*2.4+k*.35)
 const r=(160+110*Math.sin(i*11)**2)*(1+.52*flare)
 const beam=grad(-r,r,ink+'00',ink+'17',ink+'89')
 c.fillStyle=beam;c.beginPath();c.moveTo(0,0);c.lineTo(-5-i%6*4,-r);c.lineTo(9,-r);c.fill()
 c.restore()
 }
 c.save();c.globalAlpha*=.73
 sigilDisc(143+22*entry+16*reveal-65*flare,k*(exalt?.8:-.94),ink,exalt)
 c.restore()
 if(exalt){
 for(const side of [-1,1]){
 c.save();c.scale(side,1)
 for(let j=0;j<7;j++){
 const x=110+reveal*(247-22*j),y=40+reveal*(j*38-190)
 const feather=c.createLinearGradient(70,20,x,y)
 feather.addColorStop(0,'#70377600');feather.addColorStop(.6,'#895fff99');feather.addColorStop(1,'#86faffed')
 line([[57,60],[x*.7,y*.53],[x,y],[x*.82-9,y*.8+29],[118,78]],1.2,'#a6eaffb0',feather)
 }
 c.restore()
 }
 }
 for(let i=0;i<76;i++){
 const u=(i*.618+k*(.6+(i%5)*.1))%1
 const x=Math.sin(i*78.51+u*.65)*(144+i%7*31),y=209-u*465
 const r=1+i%4
 c.globalAlpha=alpha*Math.sin(u*Math.PI)
 glow(x,y,2.7*r,ink+'9c')
 line([[x,y-r],[x,y+r]],1.3,'#fff9ca');line([[x-r*.6,y],[x+r*.6,y]],1,ink)
 }
 c.restore()
 if(k<.4){
 const converge=ritualEase((k-.18)/.21)
 f.sources.forEach(({id,pos},j)=>{
 const [sx,sy]=point(pos)
 const a=tau*j/3-1.57+converge*1.55
 const radius=exalt?0:(1-converge)*136
 const x=(1-entry)*sx+entry*(720+radius*Math.cos(a))
 const y=(1-entry)*(sy-30*camera.zoom)+entry*(311+radius*Math.sin(a))
 const size=exalt?205:104
 c.save();c.globalAlpha=alpha
 glow(x,y,size*.86,ink+'c0')
 if(!exalt){
 c.translate(x,y);oval(0,0,57,57,'#0a1e2bdc')
 c.strokeStyle=ink;c.lineWidth=2;c.stroke()
 c.rotate(-a);line([[0,-68],[5,-57],[0,-47],[-5,-57]],1,ink,ink)
 }
 c.restore()
 stageSprite(id,x,y,((1-entry)*(exalt?94:73)*camera.zoom+entry*size)*(1-.4*flare),1-flare,exalt?f.unit.face||1:1)
 })
 }else{
 const size=appearance(f.unit).size*camera.zoom
 const endY=dy-size*(.5-soles.get('s'+f.id))
 const y=311+37*(1-reveal)+Math.sin(k*13)*3
 stageSprite(f.id,720+(dx-720)*returning,y+(endY-y)*returning,
 (exalt?318:266)*(.6+.4*reveal)*(1-returning)+size*returning,1-flare*.85,f.unit.face||1)
 }
 if(flare>0){
 c.globalAlpha=flare*flare
 glow(720,311,277,ink);glow(720,311,153,'#fffbea')
 const beam=grad(63,520,'#fffbc200','#ffffefde','#fffbc200')
 c.fillStyle=beam;c.fillRect(720-58*flare,63,116*flare,520)
 c.globalAlpha=1
 }
 ceremonyBanner(f,k)
 c.restore()
}
function localRitual(f,k){
 const [x,y]=f.pos,r=f.unit.h?65:37,alpha=Math.sin(k*Math.PI)
 c.save();c.translate(x,y);c.globalAlpha=alpha
 glow(0,-r*.5,r,f.color+'9d')
 if(!lessMotion.matches){
 c.save();c.scale(1,.4);sigilDisc(r*(.66+.6*k),k*1.7,f.color,f.exalt);c.restore()
 for(let i=0;i<12;i++){
 const a=i*tau/12+k,rise=k*(48+17*(i%4))
 const dx=Math.cos(a)*r*.77
 line([[dx,-rise],[dx,-rise+9]],1.6,f.color)
 }
 }
 c.restore()
}
