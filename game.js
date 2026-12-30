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
const back=document.createElement('canvas');back.width=1440;back.height=810;c=back.getContext('2d')
c.fillStyle=grad(60,620,'#255652','#96a752','#52794c','#123d40');c.fillRect(0,0,1440,810)
for(let i=0;i<12000;i++){
 let x=rand()*1440,y=rand()*680
 oval(x,y,rand()*18,rand()*5,rand()<.5?'#fcdb6317':'#06382b12')
 if(i%9===0)line([[x,y],[x+2,y-4]],2,'#e8ea8955')
}
for(let [w,col] of [[64,'#25392c55'],[55,'#685637'],[50,'#ae834c'],[43,'#e3bd78'],[34,'#d9ac69']])for(let path of D.paths)line(path,w,col)
for(let path of D.paths)for(let i=1;i<path.length;i++){
 let [x,y]=path[i-1],dx=path[i][0]-x,dy=path[i][1]-y,l=Math.hypot(dx,dy)
 for(let j=0;j<l;j+=3){
 let v=(rand()-.5)*48
 oval(x+(dx*j-dy*v)/l,y+(dy*j+dx*v)/l,rand()*7,rand()*3,rand()<.5?'#fff7be50':'#81422a32')
 }
}
function tree(x,y,s){
 c.save();c.translate(x,y);c.scale(s,s)
 oval(9,0,37,11,'#132d3199');line([[0,0],[0,-46]],10,'#422f27')
 let palette=rand()<.25?['#753b28','#c55d24','#eb9229','#ffca48']:['#0b3537','#135047','#257059','#54a46c']
 for(let j=0;j<4;j++){
 let r=40-j*6,h=-23-j*16
 oval(0,h,r,r*.68,palette[0])
 for(let i=0;i<24;i++){let a=i*2.4;oval(Math.cos(a)*r*.7-3,h+Math.sin(a)*r*.45-6,r*.39,r*.32,palette[i%3+1])}
 }
 c.restore()
}
for(let y=74;y<740;y+=32)for(let x=0;x<1490;x+=41){
 if(x<55||x>1390||y<110||y>661|| (x<165&&y>300&&y<480)||(x>1170&&y<240)||(x>1260&&y>540)||(x>800&&y>610))
 tree(x+rand()*28,y+rand()*15,.65+rand()*.6)
}
for(let p of D.paths){
 let [x,y]=p[0];oval(x,y,38,15,'#241935aa')
 for(let i=0;i<5;i++)oval(x,y-18,32-5*i,38-6*i,['#392433','#88576c','#ff8a59','#bd333c','#330f34'][i])
 glow(x,y-18,54,'#fa473599')
}
for(let [x,y] of [[1370,366],[1325,401],[1386,411]]){
 c.fillStyle=grad(y-72,80,'#fbedd0','#837864');c.fillRect(x-24,y-72,48,72)
 line([[x-34,y-68],[x,y-111],[x+34,y-68]],4,'#193843',grad(y-105,40,'#57b4bc','#184466'))
 for(let j of [-12,0,12])line([[x+j,y-53],[x+j,y-44]],5,'#3b373c')
 oval(x,y-12,10,16,'#352a2e')
}
c=ctx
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
 if(!selected||playing||paused)return
 units.splice(units.indexOf(selected),1);stock+=[1,2,6][selected.t];selected=null
 tip('회수한 병력을 대기 병사로 돌려보냈습니다.');refresh()
}
function refresh(){
 $('#return').disabled=!selected||playing||paused

 $('#status').textContent='성문  '+hp+' / 20       ◆  '+gold+' G       대기 병사  '+stock+'명       웨이브  '+wave+' / 10'
 $('#go').disabled=playing||paused;$('#go').textContent=playing?'교전 중':R.boss_waves.includes(wave+1)?'보스 도전 ▸':'전투 시작 ▸'
 $('#hire').disabled=gold<R.recruit_price
 $('#troops').innerHTML=D.units.map((n,i)=>'<button class="'+(mode===i?'active':'')+'" style="color:'+colors[i]+'">'+n+' '+available(0,i).length+'</button>').join('')
 Array.from($('#troops').children).forEach((b,i)=>b.onclick=()=>{
 if(!stock)return tip('오른쪽에서 병사를 먼저 모집하세요.')
 selected=null;mode=i;refresh();tip(D.units[i]+' · 빈 원을 눌러 배치하세요. 연속 배치도 가능합니다.')
 })
 let hero=D.heroes[goal]
 $('#recipe').innerHTML='<section><strong>'+hero.name+'</strong><small>'+hero.skill+'  /  '+hero.ultimate+'</small></section><nav></nav>'
 for(let i of hero.elites){
 let b=document.createElement('button'),have=available(1,i).length,ready=ingredients(1,i)
 b.innerHTML=D.elite[i]+(have?' ✓':ready?' ↑':'')+'<br><small>'+D.pairs[i].map(j=>D.units[j]).join(' + ')+'</small>'
 if(ready)b.className='mint';if(mode===8+i)b.className='active'
 b.onclick=()=>merge(1,i);$('nav').append(b)
 }
 let b=document.createElement('button');b.textContent='영웅 합성';b.className=ingredients(2,goal)?'gold':'';b.onclick=()=>merge(2,goal);$('nav').append(b)
 let u=selected?.t===2?selected:units.find(v=>v.t===2&&v.cd<=0)||units.find(v=>v.t===2)
 $('#skill').disabled=!u||u.cd>0||!playing||paused
 $('#skill').textContent=u?u.h.ultimate+(u.cd>0?' '+Math.ceil(u.cd)+'초':' ⚡'):'궁극기 대기'
 $('#skill').onclick=()=>ultimate(u)
}
function create(t,id,pos){
 let h=t===2?D.heroes[id]:null
 let u={t,id,pos,h,name:h?h.name:(t?D.elite:D.units)[id],cd:0,next:time,shots:0,
 color:h&&id===20?'#78ffbc':colors[id%8],range:h?h.range:t?162:[104,176,100,120,150,153,146,165][id],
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
 let r=canvas.getBoundingClientRect(),p=[(e.clientX-r.left)*1440/r.width,(e.clientY-r.top)*810/r.height]
 let pos=D.slots.find(s=>dist(p,s)<30)||units.find(u=>dist(p,[u.pos[0],u.pos[1]-32])<23)?.pos
 let unit=units.find(u=>u.pos===pos)
 if(unit){manual=true;selected=unit;mode=null;tip(unit.name+' · 사거리 '+unit.range+' · 빈자리로 이동 가능'+(unit.h?' · '+unit.h.skill+' / '+unit.h.ultimate:''))}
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
$('#book').onclick=()=>{
 $('#veil').hidden=false
 $('article').innerHTML='<strong>목표 영웅 선택</strong><p>원하는 영웅의 조합표를 전장에 표시합니다. 기존 병력은 유지됩니다.</p><div id="roster"></div>'
 for(let h of D.heroes){
 let b=document.createElement('button');b.innerHTML=h.name+'<br><small>'+['광역 포격','근접 범위','원거리 속사'][h.role]+' · '+h.ultimate+'</small>'
 if(h.id===goal)b.className='active'
 b.onclick=()=>{goal=h.id;$('#veil').hidden=true;refresh();tip(h.name+' · 각 조합에 필요한 일반 병사를 배치하고 고급 병사 버튼을 누르세요.')}
 $('#roster').append(b)
 }
}
$('#sound').onclick=()=>{audio??=new AudioContext();audio.resume();muted=!muted;$('#sound').textContent=muted?'소리 끔':'소리 켬';tone(500)}
$('#speed').onclick=()=>{$('#speed').textContent=(speed=3-speed)+'×'}
$('#pause').onclick=()=>{paused=!paused;$('#pause').textContent=paused?'▶ 재개':'Ⅱ 정지';refresh()}
$('#go').onclick=()=>{
 if(!units.length)return tip('병사를 한 명 이상 배치한 뒤 전투를 시작하세요.')
 wave++;playing=true;count=9+wave*3;spawnAt=time;refresh()
 tip(R.boss_waves.includes(wave)?'마지막에 마왕이 등장합니다. 궁극기를 준비하세요!':'성문을 지키세요!  ·  전투 중에도 모집과 합성이 가능합니다.')
}
function finish(win){
 over=true;$('#veil').hidden=false
 $('article').innerHTML='<strong>'+(win?'산성을 지켜냈습니다':'성문이 무너졌습니다')+'</strong><p>웨이브 '+wave+' / 10　·　생존 영웅 '+units.filter(u=>u.t===2).length+'명</p><button class="gold">다시 도전</button>'
 $('article button').onclick=()=>location.reload()
}
function spawn(){
 let path=paths[serial++%3],boss=count===1&&R.boss_waves.includes(wave),fast=!boss&&serial%4===0
 let life=Math.round((24+wave*9+wave*wave*4)*(boss?11:fast?.63:1))
 enemies.push({path,boss,fast,life,max:life,v:boss?43:fast?120:63+wave*2,left:path.total,pos:path.points[0]})
 count--;spawnAt=time+.78-wave*.033
}
function burst(pos,color,r,text=''){fx.push({pos,color,r,text,start:time,dur:text?.85:.36})}
function hit(e,d,color){
 if(e.life<=0)return
 e.life-=d;e.flash=time+.09
 if(e.life<=0){gold+=R.kill_gold;burst(e.pos,color,27);refresh()}
}
function attack(u,e){
 let special=u.h&&++u.shots%4===0,area=u.h?.role===0?56:u.h?.role===1?48:0
 let col=u.color
 u.fire=time;u.face=e.pos[0]<u.pos[0]?-1:1
 let targets=enemies.filter(v=>v.life>0&&(v===e||dist(e.pos,v.pos)<(special?115:area)))
 if(special&&[1,10,13].includes(u.id)){
 targets=[e,...targets.filter(v=>v!==e)].slice(0,5)
 targets.forEach((v,i)=>fx.push({from:i?targets[i-1].pos:[v.pos[0]-18,v.pos[1]-140],pos:v.pos,start:time,dur:.25,color:col,bolt:true}))
 }
 if(special&&u.id===20)raise(u,1)
 fx.push({from:[u.pos[0],u.pos[1]-30],pos:e.pos,start:time,dur:.19,color:col,slash:u.range<140,targets,damage:u.damage*(special?2:1),special:special?u.h.skill:''})
 u.next=time+u.rate;tone(special?850:240,.075)
}
function raise(u,n){
 for(let i=0;i<n;i++)fx.push({start:time,dur:5,pet:true,pos:[u.pos[0]+(i-(n-1)/2)*32,u.pos[1]+34],next:time,color:u.color})
}
function ultimate(u){
 if(!u||u.cd>0||paused||!playing||!enemies.length)return tip('적이 나타나면 사용하세요.')
 u.cd=21;u.fire=time;tone(115,.65,850);burst(u.pos,u.color,165,u.h.ultimate)
 if(u.id===20)raise(u,5)
 for(let e of enemies){
 if(u.id!==20){
 hit(e,[125,160,100][u.h.role],u.color)
 if(u.h.role===2)e.slow=time+3
 fx.push({from:[e.pos[0]-45,e.pos[1]-185],pos:e.pos,start:time,dur:.36,color:u.color,bolt:true})
 }}
 refresh()
}
function tick(dt){
 time+=dt
 if(playing&&count&&time>=spawnAt)spawn()
 for(let e of enemies){
 if(e.life<=0)continue
 e.left-=dt*e.v*(time<e.slow?.45:1)
 if(e.left<=0){e.life=0;hp=Math.max(0,hp-(e.boss?10:1));refresh();if(!hp)return finish(false);continue}
 let {points,d,total}=e.path,s=total-e.left,i=d.findIndex(n=>n>=s)
 if(i>0)e.pos=points[i].map((v,k)=>points[i-1][k]+(v-points[i-1][k])*(s-d[i-1])/(d[i]-d[i-1]))
 }
 enemies.sort((a,b)=>a.left-b.left)
 for(let u of units){
 if(u.cd>0&&playing){let old=Math.ceil(u.cd);u.cd-=dt;if(old!==Math.ceil(u.cd))refresh()}
 if(time>=u.next){let e=enemies.find(v=>v.life>0&&dist(u.pos,v.pos)<u.range);if(e)attack(u,e)}
 }
 for(let f of [...fx]){
 if(time-f.start>=f.dur){
 fx.splice(fx.indexOf(f),1)
 if(f.targets){
 for(let v of f.targets)hit(v,f.damage,f.color)
 burst(f.pos,f.color,f.special?65:21,f.special)
 }
 }else if(f.pet&&time>=f.next){
 let v=enemies.find(e=>e.life>0)
 if(v){hit(v,16,f.color);f.next=time+.52;fx.push({from:[f.pos[0],f.pos[1]-24],pos:v.pos,start:time,dur:.16,color:f.color,bolt:true})}
 }
 }
 for(let i=enemies.length-1;i>=0;i--)if(enemies[i].life<=0)enemies.splice(i,1)
 if(playing&&!count&&!enemies.length){
 playing=false;gold+=R.wave_gold;refresh()
 if(wave===R.waves)finish(true)
 else tip('웨이브 방어 성공  +50 G  ·  다음 전투를 준비하세요.')
 }
}
function figure(u){
 let [x,y]=u.pos,bad=!!u.path,hero=u.t===2,frank=hero&&u.id===20,pet=u.pet
 let a=bad?u.fast?'#ba75ff':'#f05447':u.color,dark='#141729'
 let scale=u.boss?1.6:bad?u.fast?.62:.78:pet?.58:hero?1.16:u.t?.97:.84
 c.save();c.translate(x,y);c.scale(scale*(u.face||1),scale)
 oval(0,0,22,7,'#12162680')
 let wind=Math.max(0,1-(time-(u.fire??-10))*4),swing=Math.sin(wind*3.14)
 let walk=bad?Math.sin(time*13+x*.024):0
 for(let j of [-1,1])line([[j*5,-12],[j*7+j*walk*5,-3]],7,dark)
 c.translate(swing*5,Math.sin(time*4+x)*1.3-Math.abs(walk)*3)
 c.rotate(bad?.18:swing*.21)
 let armor=grad(-34,30,frank?'#f5ffff':a,dark)
 if(hero||bad)line([[-9,-26],[-23,-34],[-28,-17+walk*4],[-39,-7+Math.sin(time*5)*4],[-5,-12]],2,dark,armor)
 line([[-11,-24],[9,-25],[14,-7],[0,-4],[-14,-8]],2,dark,armor)
 line([[-10,-14],[10,-14]],3,'#f8bc59')
 oval(-11,-23,7,6,dark);oval(-12,-24,6,4,a)
 oval(0,-36,16,15,dark);oval(1,-36,14,13,pet?'#d8ffda':bad?'#392039':'#f9bf86')
 for(let j of [-1,1]){
 oval(3+6*j,-34,bad?3:2.2,3.5,pet?dark:bad?'#ffcb39':'#142239')
 if(!bad)oval(3+6*j,-35,.9,1,'white')
 if(bad||hero&&!frank)line([[10*j,-40],[18*j,-44],[20*j,-56],[6*j,-46]],1,dark,grad(-55,14,'#fffcb0','#ad5727'))
 }
 if(!pet){
 if(frank){
 line([[-14,-25],[-21,-34],[-16,-49],[-6,-56],[12,-53],[18,-41],[9,-45],[5,-36],[1,-45],[-9,-39],[-11,-21]],2,'#764123',grad(-53,24,'#fff8ab','#ee9b22'))
 line([[-12,-46],[-5,-50],[5,-50]],2,'#fff9c9')
 }else{
 line([[-16,-30],[-17,-43],[-8,-51],[2,-54],[15,-46],[17,-39],[-8,-40]],2,dark,armor)
 line([[-10,-40],[15,-39]],2,hero?'#ffda68':a)
 if(u.t||u.boss)line([[-2,-50],[-7,-60],[-19,-56],[-22,-49],[-12,-54],[0,-49]],1,dark,hero?'#ffda64':a)
 }
 }
 if(!bad&&!pet){
 c.save();c.translate(15,-18);c.rotate(.14+swing*1.18)
 line([[0,8],[0,-26]],5,dark)
 if(frank||u.id>=4){
 line([[0,8],[0,-25]],2,'#ffe4a0');glow(0,-28,17,a+'bb');oval(0,-28,6,6,a);oval(-1,-29,3,3,'white')
 }else if(u.id===1&&!hero){
 line([[-4,-24],[6,-15],[7,-4],[-4,7]],3,'#edb352');line([[-4,-24],[-4,7]],1,'white')
 }else{
 line([[-3,-6],[0,-34],[5,-25],[4,-6]],1,dark,'#e3ffff');line([[-6,-6],[7,-6]],3,'#f9ba46')
 }
 oval(0,0,4,4,'#ffd397');c.restore()
 }
 c.restore()
 if(bad){
 if(time<u.flash)glow(x,y-23,32,'#fffce6ee')
 let w=u.boss?76:34;c.fillStyle=dark;c.fillRect(x-w/2-1,y-62*scale-1,w+2,6)
 c.fillStyle=u.boss?'#ff9034':'#ff5d67';c.fillRect(x-w/2,y-62*scale,w*u.life/u.max,4)
 }else if(!pet)label(x,y+17,u.name,hero?'#ffe683':'#efffff',hero?16:13)
}
function draw(){
 c.drawImage(back,0,0)
 for(let [x,y] of D.slots){
 let occupied=units.some(u=>u.pos[0]===x&&u.pos[1]===y)
 oval(x,y+3,23,13,'#1c322f99');oval(x,y,22,13,occupied?'#ffcc65':mode===null?'#efdfabac':'#98ffdd')
 oval(x,y,19,11,'#324a42aa')
 if(!occupied){line([[x-5,y],[x+5,y]],2,'#fff6d8');line([[x,y-5],[x,y+5]],2,'#fff6d8')}
 }
 for(let [i,road] of D.paths.entries()){
 let [x,y]=road[0];glow(x,y-15,32+8*Math.sin(time*4),'#ff563b99');label(x,y+30,'입구 '+(i+1))
 }
 label(1355,442,'성문  '+hp)
 if(selected){
 let [x,y]=selected.pos;c.strokeStyle='#a5ffe5';c.lineWidth=2;oval(x,y,selected.range,selected.range,'#70ffcf22');c.stroke();glow(x,y,40,'#8dffeca8')
 }
 for(let u of [...units,...enemies,...fx.filter(f=>f.pet)].sort((a,b)=>a.pos[1]-b.pos[1]))figure(u)
 for(let f of fx){
 if(f.pet)continue
 let [x,y]=f.pos,k=(time-f.start)/f.dur,col=f.color
 c.save();c.globalAlpha=1-k*k
 if(f.from){
 let [a,b]=f.from;y-=18
 if(f.bolt){
 let p=Array.from({length:10},(_,j)=>[a+(x-a)*j/9+Math.sin(j*16+time*55)*7,b+(y-b)*j/9])
 line(p,7,col+'99');line(p,2,'white')
 }else if(f.slash){
 let angle=Math.atan2(y-b,x-a)
 c.beginPath();c.arc(a,b,dist([a,b],[x,y]),angle-1+k,angle+k)
 c.strokeStyle=col;c.lineWidth=9;c.stroke();c.lineWidth=3;c.strokeStyle='white';c.stroke()
 }else{
 let point=t=>[a+(x-a)*t,b+(y-b)*t-25*Math.sin(t*Math.PI)],p=point(k)
 line([point(Math.max(0,k-.17)),p],5,col);glow(...p,19,col+'cc');oval(...p,4,4,'white')
 }
 }else{
 let r=Math.sqrt(k)*f.r
 glow(x,y,r+2,col+'88');c.strokeStyle=col;c.lineWidth=3*(1-k);oval(x,y,r,r*.6,'#ffffff13');c.stroke()
 for(let i=0;i<11;i++){let a=i*2.4;line([[x+r*Math.cos(a),y+r*Math.sin(a)],[x+1.25*r*Math.cos(a),y+1.25*r*Math.sin(a)]],2,'#fff9c7')}
 if(f.text)label(x,y-45-35*k,f.text,col,21)
 }
 c.restore()
 }
}
let last=performance.now()
function frame(now){
 let left=Math.min(.1,(now-last)/1000)*speed;last=now
 while(left>0&&!over&&!paused&&$('#veil').hidden){let dt=Math.min(left,.025);tick(dt);left-=dt}
 draw();requestAnimationFrame(frame)
}
tip('① 병사 모집  →  ② 병종과 빈자리 선택  →  ③ 조합표에서 합성  →  전투 시작')
refresh();requestAnimationFrame(frame)
