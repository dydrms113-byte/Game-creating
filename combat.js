// One profile per hero, in game-data order. Effects apply on contact.
const disciplines=[
 ['shell','#59dafa',140,'함포 일제 사격 · 적을 2초간 감속'],
 ['arc','#77cfff',130,'연쇄 전류 · 0.7초간 마비'],
 ['cut','#ffe5c6',105,'교차 참격 · 두 번 타격'],
 ['cut','#52ffac',185,'청룡의 일격 · 밀어내기'],
 ['arc','#ffc149',100,'전력 방출 · 5초간 공격 가속'],
 ['arrow','#71edff',64,'연노 · 세 발 연속 사격'],
 ['wind','#caffc5',115,'회오리 · 밀어내고 3초간 감속'],
 ['shell','#ff9849',95,'시간차 포격 · 두 번 폭발'],
 ['light','#fff5a1',100,'성광 · 코어 내구도 2 회복'],
 ['cut','#ff6556',71,'붉은 난무 · 삼연격'],
 ['bolt','#cba9ff',145,'낙뢰 · 보스 추가 피해'],
 ['light','#ffda7b',145,'방패 충격 · 1.2초 기절'],
 ['arrow','#ffb534',100,'태양의 화살 · 지속 화상'],
 ['bolt','#8dffff',170,'망치 낙뢰 · 기절과 밀어내기'],
 ['orb','#c497ff',115,'죽음의 표식 · 5초간 받는 피해 증가'],
 ['cut','#ffcb59',97,'분신과 함께 두 번 타격'],
 ['wind','#54ffe2',135,'도술 폭발 · 4초간 감속'],
 ['light','#fff5b8',185,'심판 · 체력 절반 이하 추가 피해'],
 ['wave','#4be9ff',110,'해일 · 밀어내고 4초간 감속'],
 ['orb','#b091ff',142,'차원 구속 · 1초간 정지 후 감속'],
 ['soul','#78ffbc',0,'망자 5기 · 5초간 적을 추적']
]
const clamp01=x=>Math.max(0,Math.min(1,x))
const center=e=>[e.pos[0],e.pos[1]-(e.boss?42:21)]
function technique(u){
 if(u.pet)return 'soul'
 if(u.h)return disciplines[u.id][0]
 return (u.t?['cut','arrow','cut','orb','arc','orb','light','shell','cut','wind']:['cut','arrow','cut','cut','orb','shell','light','orb'])[u.id]
}
function animateCast(u,target,delay){
 u.face=target.pos[0]<u.pos[0]?-1:1
 u.wind=time;u.fire=time+delay
}
function projectile(u,e,kind,damage,delay,flight,extra={}){
 const from=u.h?heroSocket(u):[u.pos[0]+(u.face||1)*(u.pet?9:18),u.pos[1]-(u.pet?18:u.t===2?38:25)]
 fx.push({tier:u.ascended?3:u.t||0,kind,from,target:e,pos:center(e),damage,color:u.color,start:time+delay,dur:flight,...extra})
}
function attack(u,e){
 const n=cadence(u),special=n>0&&++u.shots%n===0,kind=technique(u)
 const delay=Math.min(.16,u.rate*.23)
 animateCast(u,e,delay)
 if(u.h)startMotion(u,!!special)
 const launch=releaseVoice(u,kind)
 if(launch)fx.push({foley:launch,start:time+(kind==='cut'?delay*.24:delay),dur:0,
  x:u.pos[0],level:kind==='shell'?(u.h?.29:.18):special?.15:u.h?.105:.068})
 const flight=kind==='cut'?.09:kind==='arc'||kind==='bolt'?.105:.075+dist(u.pos,e.pos)/1150
 const baseRadius=u.ascended?(u.h.role===2?32:78):u.h?.role===0?56:u.h?.role===1?48:0
 const radius=special?(u.ascended?(u.id===7?175:138):u.h?115:u.id===7?89:58):baseRadius
 const power=special?(u.ascended?3.4:u.h?2.6:1.85):1
 const name=special?(u.h?u.h.skill:eliteArts[u.id]):''
 const battery=u.h&&u.id===7&&u.ascended&&!lessMotion.matches?
  commandArt[55].ports.map((_,i)=>commandPort(u,i)):null
 projectile(u,e,kind,u.damage*power,delay,flight,{radius,special:name,caster:u,battery})
 if(special&&u.ascended)launchLink(u,e)
 if(special)followThrough(u,e,delay,flight)
 if(kind==='shell'&&u.h){
  const ports=battery||[heroSocket(u)]
  ports.forEach((p,i)=>flare(8,p,battery?44:50,.14,i<2?u.face:-u.face,delay+i*flight*.075))
 }
 if(u.ascended)extraShots(u,e,special,delay,flight)
 u.next=time+u.rate*(time<u.haste?.62:1)
}
function raise(u,n){
 for(let i=0;i<n;i++){
 const a=(i-(n-1)/2)*.53
 const pos=[u.pos[0]+Math.sin(a)*70,u.pos[1]+Math.cos(a)*34]
 fx.push({start:time,dur:5,pet:true,enhanced:u.ascended,pos,next:time+.22+i*.05,color:u.color})
 burst(pos,u.color,26)
 }
}
function ultimate(u){
 const alive=enemies.filter(e=>e.life>0)
 if(!u||!u.h||u.cd>0||paused||!playing||!alive.length)return tip('적이 나타나면 사용하세요.')
 const [kind,color,power]=disciplines[u.id]
 u.cd=u.ascended?(u.id===19?10:16):21;animateCast(u,alive[0],.26);u.next=Math.max(u.next,time+.51)
 playHit(u.id===20||u.id===14?'summon':'charge',u.pos[0],.27,true)
 startMotion(u,true,true)
 fx.push({sigil:true,hero:u.id,pos:[...u.pos],start:time,dur:.96,color,text:u.h.ultimate})
 if(u.ascended)prepareFinisher(u,alive)
 else fx.push({invoke:true,art:elements[kind],kind:kind==='arc'?'bolt':kind,pos:[...alive[0].pos],
 face:u.face,start:time+.08,dur:.8,color})
 if(u.id===20)raise(u,u.ascended?8:5)
 else{
 if(u.id===4)u.haste=time+5
 if(u.id===8)hp=Math.min(R.gate_hp,hp+2)
 const repeats=({2:2,5:3,7:2,9:3,15:2})[u.id]||1
 alive.forEach((e,i)=>{

 for(let j=0;j<repeats;j++){
 const lag=.26+Math.min(i,12)*.028+j*.155
 const from=kind==='cut'?[e.pos[0]+(j%2?65:-65),e.pos[1]+24]:
 kind==='wave'||kind==='wind'?[e.pos[0]+130,e.pos[1]-20]:
 [e.pos[0]+(j%2?-54:54),e.pos[1]-175]
 projectile(u,e,kind,power*(u.ascended?1.65:1.35),lag,.17,{ult:u.id,from})
 }
 })
 }
 refresh()
}
function impact(f){
 const e=f.target
 if(e.life<=0)return
 const col=f.color,id=f.ult
 if(id!==undefined){
 const slow=({0:2,6:3,16:4,18:4,19:3})[id]
 const stun=({1:.7,11:1.2,13:.65,19:1})[id]
 if(slow)e.slow=Math.max(e.slow||0,time+slow)
 if(stun)e.stun=Math.max(e.stun||0,time+stun*(e.boss?.5:1))
 if([3,6,13,18].includes(id))e.push=(e.push||0)+(e.boss?18:53)
 if(id===12){e.burn=time+3.1;e.ember=time+.5}
 if(id===14)e.mark=time+5
 if(id===10&&e.boss||id===17&&e.life<e.max/2)f.damage*=1.65
 }
 const targets=[e,...(f.radius?enemies.filter(v=>v!==e&&v.life>0&&dist(v.pos,e.pos)<=f.radius):[])]
 if(f.special&&f.caster.h&&f.caster.id===20)raise(f.caster,f.caster.ascended?2:1)
 if(f.special&&f.caster.h&&[1,10,13].includes(f.caster.id)){
 let last=e
 for(let [i,v] of targets.slice(1,5).entries()){
 projectile(f.caster,v,'arc',f.damage,.06*i,.09,{from:center(last)})
 last=v
 }
 targets.length=1
 }
 for(let v of targets){
 skillProc(f,v)
 let damage=f.damage
 if(f.caster?.ascended){
 const hero=f.caster.id
 empoweredHit(hero,v,f.special)
 if(hero===9&&v.boss)damage*=1.65
 if(hero===17&&v.life<v.max/2)damage*=2
 }
 hit(v,damage,col,f.kind,f.from)
 }
 blastFeedback(f)
 if(f.special||id!==undefined||f.tier>=2&&f.kind==='cut'){
 const radius=id!==undefined?26:f.special?37:21
 fx.push({style:f.kind,pos:center(e),text:f.special,start:time,dur:.37,color:col,radius,direction:f.from[0]<e.pos[0]?1:-1})
 }
 playHit(impactVoice(f),e.pos[0],f.special?.34:id!==undefined?.245:f.tier>=2?.235:.14)
}
function updatePet(f,dt){
 const target=enemies.find(v=>v.life>0)
 if(!target)return
 const [x,y]=target.pos
 const a=f.start*27+time*1.4
 const dest=[x+Math.cos(a)*44,y+Math.sin(a)*26]
 const travel=Math.min(1,dt*270/Math.max(1,dist(f.pos,dest)))
 f.pos=f.pos.map((p,i)=>p+(dest[i]-p)*travel)
 f.face=x<f.pos[0]?-1:1
 if(time>=f.next){
 animateCast(f,target,.06)
 projectile(f,target,'soul',f.enhanced?29:20,.06,.14)
 f.next=time+.52
 }
}
function combatStep(dt){
 for(const f of [...fx]){
 if(f.start>time)continue
 if(f.foley)playHit(f.foley,f.x,f.level)
 if(f.link)stepLink(f)
 if(f.ritual&&!f.cancelled)ritualStep(f)
 if(f.fall&&!f.landed&&time-f.start>=f.dur*.52)fallSound(f)
 if(f.finale&&!f.landed&&time-f.start>=f.dur*.44)triggerFinale(f)
 if(f.redirect&&f.target.life<=0){
 const replacement=enemies.find(v=>v.life>0&&dist(f.target.pos,v.pos)<=165)
 if(replacement)f.target=replacement
 }
 if(f.target)f.pos=center(f.target)
 if(time-f.start>=f.dur){
 fx.splice(fx.indexOf(f),1)
 if(f.target)impact(f)
 }else if(f.pet)updatePet(f,dt)
 }
}
function drawEffect(f,k){
 const [x,y]=f.pos,col=f.color
 if(f.sparks){
 for(let i=0;i<7;i++){
 const a=i*2.4+f.start,r=(14+i*3)*Math.sqrt(k)
 line([[x+r*Math.cos(a),y+r*Math.sin(a)+14*k*k],[x+r*1.35*Math.cos(a),y+r*1.35*Math.sin(a)+14*k*k]],2,col)
 }
 glow(x,y,25*(1-k),col+'ee')

 return
 }
 if(f.battery)imperialVolley(f,k)
 const [a,b]=f.from,kind=f.kind,dx=x-a,dy=y-b,angle=Math.atan2(dy,dx)
 c.globalAlpha=1-.35*k
 const weight=f.tier===3?1.45:f.tier===2?1:f.tier===1?.77:.56
 if(kind==='arc'||kind==='bolt'){
 const branch=!lessMotion.matches&&f.tier>=2&&f.ult===undefined
 fork([a,b],[x,y],lessMotion.matches?0:Math.floor(time*31),weight,col,branch)
 if(branch)glow(a+dx*k,b+dy*k,21*weight,col+'c2')
 if(f.tier>=2)stamp(2,x,y,44*weight,.82)
 }else if(kind==='cut'){
 const reach=Math.hypot(dx,dy)
 c.save();c.translate(a,b);c.rotate(angle)
 if(f.caster?.h)meleeTrail(f,k,reach,weight)
 else for(let j=0;j<13;j++){
 const t=j/13,v=-1.9+1.6*k+t*1.12
 c.beginPath();c.arc(0,0,reach,v,v+.105)
 c.strokeStyle=col;c.lineWidth=(1+9*t)*weight;c.stroke()
 c.strokeStyle='#ffffef';c.lineWidth=4*t*weight;c.stroke()
 }
 c.restore()
 }else{
 const arc=kind==='shell'?44:kind==='arrow'?6:15
 const point=t=>[a+dx*t,b+dy*t-arc*4*t*(1-t)]
 const p=point(k),q=point(Math.max(0,k-.14))
 const length=Math.min(k,kind==='arrow'?.29:.43)
 const trail=Array.from({length:11},(_,j)=>point(k-length*j/10))
 line(trail,10*weight,col+'38')
 for(let j=0;j<10;j++){
 const v=1-j/10
 line([trail[j],trail[j+1]],v*6*weight,col+'c3')
 if(f.tier>=2&&!lessMotion.matches&&j%3===2){
 const [tx,ty]=trail[j]
 const lift=kind==='shell'?-j:Math.sin(j*7+k*9)*j
 glow(tx,ty+lift,4*weight,col+'ee')
 oval(tx,ty+lift,1.2,1.2,'#fff9d2')
 }
 }
 line(trail.slice(0,6),1.7*weight,'#fffbde')
 c.save();c.translate(...p);c.rotate(Math.atan2(p[1]-q[1],p[0]-q[0]))
 glow(0,0,17*weight,col+'dc')
 if(f.tier>=2){
 if(kind==='shell')stamp(9,-17*weight,0,57*weight)
 if(kind==='arrow')stamp(7,-12*weight,0,42*weight)
 if(kind==='orb'||kind==='soul')stamp(kind==='orb'?5:4,-6*weight,0,35*weight)
 }
 if(kind==='arrow'){
 line([[-19,0],[3,0]],2,'#fff8da');line([[0,-4],[8,0],[0,4]],1,col,'#fffaec')
 }else if(kind==='wave'||kind==='wind'){
 for(let i=0;i<3;i++){
 c.beginPath();c.arc(-18-i*7,0,26-i*3,-1.18,1.18);c.lineWidth=4-i;c.strokeStyle=i===1?'white':col;c.stroke()
 }
 }else if(kind==='light'){
 line([[-13,0],[13,0]],3,'#fffdeb');line([[0,-10],[0,10]],2,'white')
 }else{
 oval(0,0,7,7,col);oval(0,0,5,5,kind==='shell'?'#302238':'#fffbea')
 }
 c.restore()
 }
}
function moveEnemy(e,dt){
 if(time<e.burn&&time>=e.ember){hit(e,15,'#ff9538','fire');e.ember+=.5}
 if(e.life<=0)return
 const push=Math.min(e.push||0,dt*260)
 e.push=(e.push||0)-push
 const travel=dt*e.v*(e.prep?.38:time<e.chargeUntil?2.6:time<e.rush?1.5:1)*(time<e.stun?0:time<e.slow?(e.festival&&stage===14?.725:.45):1)
 advanceFeet(e,travel,push)
 e.left=Math.min(e.path.total,e.left+push-travel)
}
function pathPosition(e){
 const {points,d,total}=e.path,s=total-e.left
 // A symmetric sample rounds the corners without changing distance or arrival time.
 function at(n){
 let i=d.findIndex(x=>x>=n)
 if(i<=0)return n<=0?points[0]:points.at(-1)
 return points[i].map((v,k)=>points[i-1][k]+(v-points[i-1][k])*(n-d[i-1])/(d[i]-d[i-1]))
 }
 const delta=Math.min(20,s,e.left),p=at(s-delta),q=at(s+delta),m=at(s)
 e.pos=m.map((v,j)=>(p[j]+2*v+q[j])/4)
 if(Math.abs(q[0]-p[0])>3)e.face=Math.sign(q[0]-p[0])
}
function poseFrame(u){
 if(u.h)return motionAt(u)?.frame||'s'
 if(u.path)return walkFrame(u)
 if(time>=u.wind&&time-u.fire<.275){
 if(time<u.fire)return 'charge'
 return time-u.fire<.13?'strike':'recover'
 }
 return 's'
}
function pose(u,id,size){
 if(commandArt[id])return drawSprite(u,id,'s',size,0)
 const motion=u.h&&motionAt(u)
 if(motion)return animateHero(u,id,size,motion)
 if(u.h)return heroBody(u,id,size)
 const frame=poseFrame(u)
 const offset=u.path?gaitOffset(u,id):0
 if(!u.path&&frame!=='s'){
 const age=time-u.fire
 const kind=technique(u)
 const stride=(kind==='cut'?14:kind==='shell'?-7:kind==='arrow'?-3:5)

 const t=age<0?(time-u.wind)/(u.fire-u.wind):age/.275
 const shift=age<0?-3*t:stride*Math.sin(Math.PI*Math.sqrt(t))-3*(1-t)
 const up=kind==='soul'||kind==='orb'||kind==='light'||kind==='bolt'
 c.translate(shift,age<0?0:-Math.sin(Math.PI*t)*(up?6:kind==='cut'?4:1))
 }
 drawSprite(u,id,frame,size,offset)
 if(frame==='charge'&&!u.path){
 glow(size*.18,-size*.53,19,u.color+'bb')
 if(u.ascended)stamp(10,0,-10,100,.85)
 }
}

// Read each pose once to anchor the lowest opaque row to the deployment ring.
const soles=new Map()
function measurePoses(){
 const buffer=document.createElement('canvas')
 buffer.width=buffer.height=128
 const g=buffer.getContext('2d',{willReadFrequently:true})
 for(let id=0;id<69;id++){
 for(let pose of ['s','charge','strike','recover',...(id<21?['drive']:[])]){
 g.clearRect(0,0,128,128)
 tile(g,id,0,0,128,128,false,pose)
 const rgba=g.getImageData(0,0,128,128).data
 let bottom=127
 for(;bottom>0;bottom--){
 let solid=0
 for(let x=6;x<122;x++)if(rgba[4*(bottom*128+x)+3]>180)solid++
 if(solid>=7)break
 }
 soles.set(pose+id,(127-bottom)/128)
 }
 }
}
