const $=s=>document.querySelector(s), canvas=$('canvas'),ctx=canvas.getContext('2d')
let c=ctx,seed=77
const rand=()=> (seed=seed*16807%2147483647)/2147483647, tau=Math.PI*2
function oval(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()}
function line(pts,w,col,fill=false){
 c.beginPath();for(const p of pts)c.lineTo(...p)
 c.lineCap=c.lineJoin='round';c.lineWidth=w;c.strokeStyle=col
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}c.stroke()
}
function grad(y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function label(x,y,s,col='#fff4c5',size=16){
 c.font='bold '+size+'px system-ui';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#0b1522';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)
}
function glow(x,y,r,col){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');oval(x,y,r,r,g)
}
const back=document.createElement('canvas')
back.width=2880;back.height=1620
const original=structuredClone({slots:D.slots,paths:D.paths})
function paintBoard(){
 $('#region').textContent='전장 · '+themes[stage][0]+' ▾'
 c=back.getContext('2d')
 c.setTransform(2,0,0,2,0,0)
 tile(c,stage,0,63,1440,590,true)
 seed=stage+77
 // Bend both routes and their build sites together. Keep existing slot references.
 function bend([x,y]){
 let d=stage%4
 let off=[0,50*Math.sin(x/162),-42*Math.sin(x/125),40*Math.cos(x/96)][d]
 return [x, y+off*Math.sin(Math.PI*(y-115)/500)]
 }
 original.slots.forEach((p,i)=>D.slots[i].splice(0,2,...bend(p)))
 original.paths.forEach((path,i)=>path.forEach((p,k)=>D.paths[i][k].splice(0,2,...bend(p))))
 if(typeof paths!=='undefined')for(let path of paths){
 let {points,d}=path
 for(let i=1;i<points.length;i++)d[i]=d[i-1]+dist(points[i],points[i-1])
 path.total=d.at(-1)
 }
 ground()
 c=ctx
}
function rune(x,y,col,gate=false){
 c.save();c.translate(x,y-14)
 oval(0,0,31,32,'#120e2ed9');glow(0,0,54,col+'cc')
 for(let i=0;i<3;i++){
 c.rotate(time*(i%2?-.65:.95))
 for(let j=0;j<4;j++){
 c.rotate(Math.PI/2);c.beginPath();c.arc(0,0,19+i*6,0,1.3)
 c.lineWidth=i===1?4:1.5;c.strokeStyle=i===1?col:'#ffefbd';c.stroke()
 line([[0,26],[3,31],[0,36],[-3,31]],1,'#fff2c5',col)
 }
 }
 c.restore()
 if(gate)line([[x,y-35],[x+12,y-15],[x,y+5],[x-12,y-15]],2,'#ffe3a8','#66fbea')
 else oval(x,y-14,16,16,'#240e29aa')
}
const R=D.rules, units=[],enemies=[],fx=[],paths=D.paths.map(points=>{
 let d=[0];for(let i=1;i<points.length;i++)d.push(d[i-1]+dist(points[i],points[i-1]))
 return {points,d,total:d.at(-1)}
})
function dist(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1])}
let manual=false
let gold=R.initial_gold,hp=R.gate_hp,wave=0,stock=0,goal=20,mode=null,selected=null
let time=0,playing=false,paused=false,over=false,speed=1,count=0,spawnAt=0,serial=0,audio,muted=true
const colors=['#64dbf9','#ffc257','#ff7075','#b2a4ff','#9aeaff','#ff9842','#fff7bc','#52ffb2']
function tone(freq,duration=.11,end=80){
 if(muted)return
 let osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
 osc.connect(gain).connect(audio.destination);osc.frequency.value=freq;osc.frequency.exponentialRampToValueAtTime(end,t+duration)
 gain.gain.value=.045;gain.gain.exponentialRampToValueAtTime(.0001,t+duration);osc.start();osc.stop(t+duration)
}
function tip(msg){$('#tip').textContent=msg}
function available(t,id){return units.filter(u=>u.t===t&&u.id===id)}
function ingredients(t,id){
 let ids=t===1?D.pairs[id]:D.heroes[id].elites,found=[]
 for(let i of ids){
 let candidates=available(t-1,i);let u=manual&&candidates.includes(selected)&&!found.includes(selected)?selected:candidates.find(v=>!found.includes(v))
 if(!u)return null
 found.push(u)
 }
 return found
}
$('#return').onclick=()=>{
 if(!selected||selected.ascended||playing||paused)return
 units.splice(units.indexOf(selected),1);stock+=[1,2,6][selected.t];selected=null
 tip('회수한 병력을 대기 병사로 돌려보냈습니다.');refresh()
}
function refresh(){
 $('#return').disabled=!selected||selected.ascended||playing||paused
 $('#ascend').textContent='✦ 초월 '+seals
 $('#ascend').classList.toggle('lit',seals>0&&gold>=price)

 $('#status').textContent='성문  '+hp+' / 20       ◆  '+gold+' G       대기 병사  '+stock+'명     '+(expedition?'원정 ':'웨이브 ')+wave+' / '+maxWave()
 $('#go').disabled=playing||paused;$('#go').textContent=playing?'교전 중':bossWave(wave+1)?'보스 도전 ▸':'전투 시작 ▸'
 $('#hire').disabled=gold<R.recruit_price
 $('#troops').innerHTML=D.units.map((n,i)=>'<button class="'+(mode===i?'active':'')+'" style="color:'+colors[i]+'">'+n+' '+available(0,i).length+'</button>').join('')
 Array.from($('#troops').children).forEach((b,i)=>b.onclick=()=>{
 if(!stock)return tip('오른쪽에서 병사를 먼저 모집하세요.')
 selected=null;mode=i;refresh();tip(D.units[i]+' · 빈 원을 눌러 배치하세요. 연속 배치도 가능합니다.')
 })
 let hero=D.heroes[goal]
 if(ready)Array.from($('#troops').children).forEach((b,i)=>b.prepend(icon(24+i)))
 $('#recipe').innerHTML='<section><strong>'+hero.name+'</strong><small>'+hero.skill+'  /  '+hero.ultimate+'</small></section><nav></nav>'
 if(ready){
 let img=icon(goal);img.onclick=()=>gallery();$('#recipe section').prepend(img)
 }
 for(let i of hero.elites){
 let b=document.createElement('button'),have=available(1,i).length,ready=ingredients(1,i)
 b.innerHTML=D.elite[i]+(have?' ✓':ready?' ↑':'')+'<br><small>'+D.pairs[i].map(j=>D.units[j]).join(' + ')+'</small>'
 if(ready)b.className='mint';if(mode===8+i)b.className='active'
 b.onclick=()=>merge(1,i);$('nav').append(b)
 }
 let b=document.createElement('button');b.textContent='영웅 합성';b.className=ingredients(2,goal)?'gold':'';b.onclick=()=>merge(2,goal);$('nav').append(b)
 let u=selected?.t===2?selected:units.find(v=>v.t===2&&v.cd<=0)||units.find(v=>v.t===2)
 $('#skill').disabled=!u||u.cd>0||!playing||paused
 $('#skill').textContent=u?skillName(u)+(u.cd>0?' '+Math.ceil(u.cd)+'초':' ⚡'):'궁극기 대기'
 $('#skill').title=u?skillDetail(u)+' · '+disciplines[u.id][3]:'';$('#skill').onclick=()=>ultimate(u)
}
function create(t,id,pos){
 let h=t===2?D.heroes[id]:null
 let u={t,id,pos,h,name:h?h.name:(t?D.elite:D.units)[id],cd:0,next:time,shots:0,
 color:h?disciplines[id][1]:colors[id%8],range:h?h.range:t?162:[104,176,100,120,150,153,146,165][id],
 damage:h?h.damage*1.9:t?11:4,rate:h?h.interval:t?.9:1.05}
 units.push(u);return u
}
function merge(t,id){
 let parts=ingredients(t,id)
 if(!parts&&t===1){
 let missing=D.pairs[id].filter((i,k,a)=>available(0,i).length<=a.slice(0,k).filter(j=>j===i).length)
 if(stock>=missing.length){
 mode=8+id;selected=null;refresh()
 return tip('빈자리를 누르면 '+missing.map(j=>D.units[j]).join(' + ')+' 배치 후 '+D.elite[id]+' 합성 · 대기 병사 '+missing.length+'명 사용')
 }
}
 if(!parts)return tip(t===1?'병사를 모집한 뒤 다시 눌러 주세요.':'세 종류의 고급 병사를 먼저 합성하세요.')
 let base=parts.includes(selected)&&manual?selected:parts[0];manual=false
 for(let u of parts)units.splice(units.indexOf(u),1)
 selected=create(t,id,base.pos);mode=null
 burst(base.pos,selected.color,73,selected.name);tone(300,.4,1050);refresh();tip(selected.name+' 합성 완료 · 빈자리를 눌러 이동할 수 있습니다.')
}
canvas.onclick=e=>{
 if(paused||over)return
 if(skipClick)return
 let p=worldPoint(e)
 let pos=D.slots.find(s=>dist(p,s)<30)||units.find(u=>dist(p,[u.pos[0],u.pos[1]-32])<23)?.pos
 let unit=units.find(u=>u.pos===pos)
 if(unit){manual=true;selected=unit;mode=null;tip(unit.name+' · 사거리 '+unit.range+' · '+skillDetail(unit))}
 else if(pos&&mode!==null&&stock){
 if(mode>=8){
 let id=mode-8
 for(let [k,i] of D.pairs[id].entries()){
 if(available(0,i).length<=D.pairs[id].slice(0,k).filter(j=>j===i).length){create(0,i,pos);stock--}
 }
 manual=false;merge(1,id);selected.pos=pos;return
 }
 create(0,mode,pos);stock--;tone(370,.09,620);burst(pos,colors[mode],27)
 if(!stock)mode=null
 tip('하단 조합표에서 ↑ 표시가 뜨는 병사를 눌러 합성하세요.')
 }else if(pos&&selected){selected.pos=pos;selected=null;tip('이동 완료')}
 else{selected=null;mode=null;tip('병사를 모집한 뒤 원하는 병종과 배치할 자리를 선택하세요.')}
 refresh()
}
$('#hire').onclick=()=>{if(gold<R.recruit_price)return;gold-=R.recruit_price;stock+=R.recruit_count;tone(600,.16,950);refresh();tip('빠른 합성은 가운데 고급 병사와 빈자리를 차례로 누르세요. 일반 병사는 왼쪽에서 선택하세요.')}
$('#ascend').onclick=()=>gallery(4)
$('#book').onclick=()=>gallery()
$('#region').onclick=()=>gallery(3)
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeBook()})
$('#sound').onclick=()=>{audio??=new AudioContext();audio.resume();muted=!muted;if(output)output.gain.value=muted?0:1;$('#sound').textContent=muted?'소리 끔':'소리 켬';tone(500)}
$('#speed').onclick=()=>{$('#speed').textContent=(speed=3-speed)+'×'}
$('#pause').onclick=()=>{paused=!paused;$('#pause').textContent=paused?'▶ 재개':'Ⅱ 정지';refresh()}
$('#go').onclick=()=>{
 if(over)return
 if(!units.length)return tip('병사를 한 명 이상 배치한 뒤 전투를 시작하세요.')
 for(const u of units)if(u.ascended&&u.id===11)u.barrier=true
 wave++;playing=true;count=9+wave*3;spawnAt=time;refresh()
 tip(bossWave(wave)?'마지막에 마왕이 등장합니다. 궁극기를 준비하세요!':'성문을 지키세요!  ·  전투 중에도 모집과 합성이 가능합니다.')
}
function finish(win){
 over=true;$('#veil').hidden=false
 if(win)showLastFall()
 $('article').innerHTML='<strong>'+(win?'산성을 지켜냈습니다':'성문이 무너졌습니다')+'</strong><p>웨이브 '+wave+' / '+maxWave()+'　·　생존 영웅 '+units.filter(u=>u.t===2).length+'명</p><button class="gold">다시 도전</button>'
 $('article button').onclick=()=>location.reload()
 if(win&&!expedition){
 $('article').insertAdjacentHTML('beforeend',' <button id="continue" class="mint">초월 원정 · 11~15 웨이브 ▸</button>')
 $('#continue').onclick=advance
 }
}
function spawn(){
 let path=paths[serial++%3],boss=count===1&&bossWave(wave),fast=!boss&&serial%4===0
 let life=Math.round((24+wave*9+wave*wave*4)*(boss?11:fast?.63:1))
 const elite=expedition&&!boss&&serial%5===0
 if(elite)life=Math.round(life*1.75)
 const abyss=boss&&wave===15
 if(abyss)life=Math.round(life*1.6)
 if(wave>5)life=Math.round(life*(1+(wave-5)*(boss?.095:.068)))
 enemies.push({path,boss,warnAt:time+4,pulse:time+2.8,elite,abyss,phase:0,shield:0,fast,festival:stage>=12&&!boss&&serial%3===0,life,max:life,v:boss?43:fast?120:63+wave*2,left:path.total,pos:path.points[0]})
 count--;spawnAt=time+.78-wave*.033
}
function burst(pos,color,r,text=''){fx.push({pos,color,r,text,start:time,dur:text?.85:.36})}
function hit(e,d,color,kind='impact',from=null){
 if(e.life<=0)return
 d*=time<e.mark?1.35:1
 if(e.prep)e.remaining-=d
 if(time>=(e.brace||0)||d>e.force){
 e.force=d;e.brace=time+.19
 }
 d=abyssGuard(e,d)
 e.life-=d;e.flash=time+.105
 damageNumber(e,d)
 fx.push({pos:center(e),color,start:time,dur:.29,sparks:true})
 if(e.life<=0){gold+=R.kill_gold+(e.festival&&stage===seasonal?6:0);fall(e,color,kind,from);refresh()}
}
function tick(dt){
 time+=dt
 if(playing&&count&&time>=spawnAt)spawn()
 for(let e of enemies){
 if(e.life<=0)continue
 encounter(e);moveEnemy(e,dt);if(e.life<=0)continue
 if(e.left<=0){e.life=0;hp=Math.max(0,hp-gateDamage(e));refresh();if(!hp)return finish(false);continue}
 pathPosition(e)
 }
 enemies.sort((a,b)=>a.left-b.left)
 for(let u of units){
 if(u.cd>0&&playing){let old=Math.ceil(u.cd);u.cd-=dt;if(old!==Math.ceil(u.cd))refresh()}
 if(time>=u.next){let e=enemies.find(v=>v.life>0&&dist(u.pos,v.pos)<u.range);if(e)attack(u,e)}
 }
 combatStep(dt)
 for(let i=enemies.length-1;i>=0;i--)if(enemies[i].life<=0)enemies.splice(i,1)
 if(playing&&!count&&!enemies.length){
 playing=false
 for(let i=fx.length-1;i>=0;i--)if(fx[i].target||fx[i].pet)fx.splice(i,1)
 for(const f of fx)if(f.finale)f.visualOnly=true
 awardWave();gold+=R.wave_gold;refresh()
 if(wave===maxWave())finish(true)
 else if(sealWaves.includes(wave))tip('✦ 초월 인장 획득 · 영웅을 선택하고 상단 초월 버튼을 누르세요.')
 else tip('웨이브 방어 성공  +50 G  ·  다음 전투를 준비하세요.')
 }
}
function appearance(u){
 const [x,y]=u.pos,bad=!!u.path,hero=u.t===2
 const id=bad?(u.boss?(wave===5?42:43):u.festival?44+stage-12:u.fast?23:22):u.pet?21:hero?u.id+(u.ascended?48:0):u.id+24+(u.t===1?8:0)
 const depth=1+(y-350)*.00025
 const size=(bad?(u.abyss?131:u.boss?104:u.elite?68:u.fast?46:55):u.pet?43:u.ascended?(u.id===0?131:111):hero?94:u.t?73:60)*depth
 return {id,size}
}
function figure(u){
 const [x,y]=u.pos,bad=!!u.path,hero=u.t===2
 const {id,size}=appearance(u)
 const pulse=Math.sin(time*3.2+x*.08)
 c.save();c.translate(x,y)

 if(hero||u.boss)glow(0,-size*.34,size*.65,(hero?u.color:'#ff4934')+'77')
 // Discrete movement and cast FX preserve the painted silhouette.
 c.scale(u.face||1,1)
 if(u.pet)c.translate(0,pulse*3)
 pose(u,id,size)
 if(!hero&&!bad&&time>=u.fire&&time-u.fire<.18)glow(size*.32,-size*.5,22,u.color+'cf')
 c.restore()
}
function figureInfo(u){
 const [x,y]=u.pos,bad=!!u.path,hero=u.t===2
 const {size}=appearance(u)
 if(bad){
 const state=time<u.stun?'기절':time<u.burn?'화상':time<u.mark?'표식':time<u.slow?'감속':''
 if(u.shield>0)drawGuard(u,size)
 if(state&&!u.prep)label(x,y-size-16,state,'#ffdfa3',12)
 if(time<u.flash)glow(x,y-23,32,'#fffce6ee')
 let w=u.boss?76:34;c.fillStyle='#151022';c.fillRect(x-w/2-1,y-size-4,w+2,6)
 c.fillStyle=u.festival?'#ffb348':u.boss?'#ff7434':u.elite?'#ffd357':'#ff5d67';c.fillRect(x-w/2,y-size-3,w*u.life/u.max,4)
 }else if(!u.pet){skillPips(u,x,y);label(x,y+16,(u.ascended?'✦ ':'')+u.name,u.ascended?'#ffcc58':hero?'#ffe683':'#efffff',(hero?16:13)/Math.sqrt(camera.zoom))}
}
function draw(){
 if(!ready)return
 startScene()
 const finale=fx.findLast(f=>f.finale&&time>=f.start)
 const phase=finale?(time-finale.start)/finale.dur:0
 if(phase>.44&&phase<.63&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const v=1-(phase-.44)/.19
 c.translate(Math.sin(phase*111)*2*v,Math.cos(phase*98)*2*v)
 }
 c.drawImage(back,0,0,1440,810)
 c.fillStyle='#13173522';c.fillRect(0,63,1440,586)
 if(finale){
 c.fillStyle='rgba(5,10,35,'+(.58*Math.sin(phase*Math.PI))+')'
 c.fillRect(0,63,1440,590)
 }
 weather()
 rune(1342,382,'#34ebfb',true)
 for(let [x,y] of D.slots){
 let occupied=units.some(u=>u.pos[0]===x&&u.pos[1]===y)
 pedestal(x,y,occupied)
 }
 for(let [i,road] of D.paths.entries()){
 let [x,y]=road[0];rune(x,y,'#ff6336');label(x,y+30,'입구 '+(i+1))
 }
 label(1355,442,'성문  '+hp)
 if(selected){
 let [x,y]=selected.pos;c.strokeStyle='#a5ffe5';c.lineWidth=2;oval(x,y,selected.range,selected.range,'#70ffcf22');c.stroke();glow(x,y,40,'#8dffeca8')
 }
 const actors=[...units,...enemies,...fx.filter(f=>f.pet)].filter(visible).sort((a,b)=>a.pos[1]-b.pos[1])
 for(const u of actors){silhouette(u);if(u.ascended)ascensionRing(u)}
 for(const f of fx)if(f.sigil)castSeal(f,clamp01((time-f.start)/f.dur))
 const volumes=fx.filter(f=>(f.finale||f.invoke)&&time>=f.start&&visible(f)).slice(-3)
 .map(f=>spellVolume(f,clamp01((time-f.start)/f.dur)))
 for(const render of volumes)render(false)
 const bodies=fx.filter(f=>f.fall&&visible(f))
 const scene=bodies.length?[...actors,...bodies].sort((a,b)=>a.pos[1]-b.pos[1]):actors
 for(const u of scene)u.fall?drawFall(u):figure(u)
 for(let f of fx){
 if(f.fall||f.invoke||f.pet||f.sigil||f.number||f.finale||time<f.start)continue
 let [x,y]=f.pos,k=(time-f.start)/f.dur,col=f.color
 c.save();c.globalAlpha=1-k*k
 if(f.dust)footfall(f,k)
 else if(f.flare)drawSignature(f,k)
 else if(f.style)impactFX(f,k)
 else if(f.kind||f.sparks)drawEffect(f,k)
 else{
 let r=Math.sqrt(k)*f.r
 glow(x,y,r+2,col+'88');c.strokeStyle=col;c.lineWidth=3*(1-k);oval(x,y,r,r*.6,'#ffffff13');c.stroke()
 for(let i=0;i<11;i++){let a=i*2.4;line([[x+r*Math.cos(a),y+r*Math.sin(a)],[x+1.25*r*Math.cos(a),y+1.25*r*Math.sin(a)]],2,'#fff9c7')}

 }
 c.restore()
 }
 for(const render of volumes)render(true)
 for(const u of actors)figureInfo(u)
 combatText()
 for(const u of actors)if(u.path)warning(u,appearance(u).size)
 c.restore()
}
let last=performance.now()
function frame(now){
 let left=Math.min(.1,(now-last)/1000)*speed;last=now
 if(over&&curtain)updateCurtain(left/speed)
 while(left>0&&!over&&!paused&&$('#veil').hidden){let dt=Math.min(left,.025);tick(dt);left-=dt}
 draw();requestAnimationFrame(frame)
}
tip('① 병사 모집  →  ② 병종과 빈자리 선택  →  ③ 조합표에서 합성  →  전투 시작')
const icons=new Map()
function icon(id){
 if(!icons.has(id)){
 let cv=document.createElement('canvas');cv.width=cv.height=112
 tile(cv.getContext('2d'),id,0,0,112,112);icons.set(id,cv)
 }
 return icons.get(id)
}
loaded.then(()=>{
 setupCamera();measurePoses();ready=true;paintBoard();refresh();requestAnimationFrame(frame)
 if(seasonal!==undefined)tip('★ '+themes[seasonal][0]+' 진행 중 · 왼쪽 위 전장 메뉴에서 참여하세요.')
})
