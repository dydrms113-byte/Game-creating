// Seals belong to this run. Recovery is disabled once a hero is bound.
let seals=0, expedition=false
const sealWaves=[3,6,9], price=150
const ascensions=[
 ['거북선 제독','용두 삼연포','매 공격에 함포 두 발 추가 · 궁극기 후 해일'],
 ['뇌전 기관사','과부하','매 공격에 전류가 두 적에게 전이'],
 ['이도류 검성','잔영 베기','매 공격에 추가 참격'],
 ['적토마 무신','청룡 쇄도','고유기로 적을 밀어냄'],
 ['황금 동력로','영구 기관','공격 간격 25% 단축'],
 ['천문 관측자','별의 궤도','일반 공격에도 주변 피해'],
 ['운룡 군사','빙결진','고유기로 주변 적 2초 감속'],
 ['황제의 포대','융단 폭격','고유기 폭발 반경 175'],
 ['백마의 성녀','은총','웨이브 방어 시 코어 체력 1 회복'],
 ['진홍의 투신','파군','보스에게 피해 65% 증가'],
 ['천공의 왕','천둥 봉인','고유기로 적 0.6초 기절'],
 ['승리의 수호자','아이기스 결계','웨이브마다 첫 코어 피해 3 감소'],
 ['황금 태양궁','태양의 흔적','고유기로 3초간 화상'],
 ['뇌신의 전차','낙뢰 망치','매 공격에 번개 추가 타격'],
 ['명계의 심판관','영혼의 저울','고유기로 받는 피해 35% 증가'],
 ['근두운 대성','여의봉 연장','추가 사거리 70'],
 ['천상의 화공','불꽃 부적','고유기에 불꽃탄 세 발 추가'],
 ['세라핌','최후의 심판','체력이 절반 이하인 적에게 두 배 피해'],
 ['해룡왕','용오름','매 공격에 감속 효과'],
 ['대현자','시간의 서','궁극기 대기시간 10초'],
 ['골렘의 주인','불멸의 군단','고유기 망자 2기 · 궁극기 망자 8기']
]
const phaseColumn={s:0,charge:1,strike:2,recover:3}
const maxWave=()=>expedition?15:R.waves
const bossWave=n=>R.boss_waves.includes(n)||n===15
function ascensionTarget(i){
 if(selected?.h&&selected.id===i&&!selected.ascended)return selected
 return available(2,i).find(u=>!u.ascended)
}
function restriction(u){
 if(!u)return '먼저 영웅을 합성하세요'
 if(u.ascended)return '이미 초월한 영웅입니다'
 if(!seals)return '초월 인장이 없습니다'
 if(gold<price)return '금화 '+(price-gold)+' G 부족'
 return ''
}
function empower(u){
 u.ascended=true;u.shots=0;u.damage*=1.5;u.range+=30;u.cd=0
 if(u.id===4)u.rate*=.75
 if(u.id===15)u.range+=70
 if(u.id===11)u.barrier=true
}
function ascend(u){
 if(over||!units.includes(u)||!u.h||restriction(u))return
 gold-=price;seals--
 empower(u);discover(u)
 selected=u;mode=null;manual=true;closeBook()
 ceremony(u);refresh()
 tip('✦ '+u.name+' 초월 · '+ascensions[u.id][2])
}
function ascensionPanel(i,info,action){
 const u=ascensionTarget(i),reason=restriction(u)
 info.insertAdjacentHTML('beforeend','<small>공격력 +50%　사거리 +30　고유기 3타마다<br>마무리 · '+finishers[i][1]+'</small><small>3 · 6 · 9 웨이브 방어 시 인장 1개<br>보유 인장 '+seals+'개　·　'+gold+' G</small>')
 if(!u&&!available(2,i).length){
 action('조합 목표로 선택',()=>{goal=i;closeBook();refresh();tip(D.heroes[i].name+' 합성 후 초월 메뉴를 여세요.')})
 }else{
 action(!u?'초월 완료':reason||'초월하기 · 인장 1개 + 150 G',()=>ascend(u),!!reason)
 }
 info.insertAdjacentHTML('beforeend','<small>초월 후 이동 가능 · 병력 회수 불가</small>')
}
function extraShots(u,e,special,delay,flight){
 const id=u.id
 function fire(kind,n,power,target=e){
 const side=n%2?1:-1
 const from=[u.pos[0]+u.face*(id===0?37:19),u.pos[1]-31+side*9]
 projectile(u,target,kind,u.damage*power,delay+n*.095,flight,{from,redirect:true,radius:id===0?58:0})
 }
 if(id===0){
 for(let j=1;j<=2;j++){
 fire('shell',j,special?.95:.63)
 flare(8,[u.pos[0]+u.face*53,u.pos[1]-26+j*6],59,.125,u.face,delay+j*.095)
 }
 }
 if(id===1)enemies.filter(v=>v!==e&&v.life>0&&dist(v.pos,e.pos)<142).slice(0,2)
 .forEach((v,j)=>projectile(u,v,'arc',u.damage*.56,delay+flight+j*.045,.105,{from:center(e)}))
 if(id===2||id===13)fire(id===2?'cut':'bolt',1,.65)
 if(id===16&&special)for(let i=1;i<=3;i++)fire('orb',i,.52)
}
function empoweredHit(id,v,special){
 if(id===18||special&&id===6)v.slow=Math.max(v.slow||0,time+(special?2:.55))
 if(!special)return
 if(id===3)v.push=(v.push||0)+(v.boss?12:36)
 if(id===10)v.stun=Math.max(v.stun||0,time+(v.boss?.3:.6))
 if(id===12){v.burn=time+3.1;v.ember=time+.5}
 if(id===14)v.mark=time+3
}
function ascensionRing(u){
 const [x,y]=u.pos
 c.save();c.translate(x,y);c.scale(1,.43)
 const theme=auras[u.id+48]
 const ship=u.id===0,r=ship?62:39
 c.rotate(lessMotion.matches?0:time*.55)
 c.globalAlpha=.61
 for(let i=0;i<6;i++){
 c.beginPath();c.arc(0,0,r,tau*i/6+.15,tau*(i+1)/6-.15)
 c.strokeStyle=theme?theme.ink:ship?'#81faff':'#ffda78';c.lineWidth=1.6;c.stroke()
 }
 c.globalAlpha=.73
 for(let i=0;i<6;i++){
 c.rotate(tau/6)
 line([[r-5,0],[r,5],[r+5,0],[r,-5]],1,'#fffbd0',theme?theme.core:ship?'#38bcf4':'#ffb12e')
 }
 c.restore()
}
function advance(){
 if(!over||wave!==10||hp<=0||expedition)return
 endScene();expedition=true;over=false;closeBook();refresh()
 tip('초월 원정 · 11~15 웨이브 · 정예 적과 최종 보스를 막으세요.')
}
function gateDamage(e){
 const defender=units.find(u=>u.barrier)
 let damage=e.boss?10:1
 if(defender){defender.barrier=false;damage=Math.max(0,damage-3);burst(e.pos,'#ffe397',45,'결계')}
 return damage
}
function awardWave(){
 for(const u of units)if(u.ascended&&u.id===8)hp=Math.min(R.gate_hp,hp+1)
 if(sealWaves.includes(wave))seals++
}

// Reject translucent atlas matte while preserving high-alpha edges.
function prepareAtlas(image,separate){
 const buffer=document.createElement('canvas')
 buffer.width=image.width;buffer.height=image.height
 const g=buffer.getContext('2d',{willReadFrequently:true})
 g.drawImage(image,0,0)
 const frame=g.getImageData(0,0,image.width,image.height)
 const pixels=frame.data
 for(let i=3;i<pixels.length;i+=4){
 const a=clamp01((pixels[i]-147)/96)
 pixels[i]=255*a*a*(3-2*a)
 }
 if(separate)return isolatePoses(frame)
 g.putImageData(frame,0,0)
 return buffer
}

// Two breakable barriers. Large hits carry through a broken shield.
function abyssGuard(e,damage){
 if(!e.abyss)return damage
 if(!e.shield&&e.phase<2&&e.life-damage<=e.max*(e.phase===0?.72:.34)){
 e.phase++
 e.shield=e.max*.22
 e.rush=time+1.5
 burst(center(e),'#92deff',72,'심연 장벽 '+e.phase)
 tip('심연 장벽 · 보스가 1.5초간 돌진합니다. 감속과 집중 공격을 사용하세요.')
 }
 if(e.shield>0){
 const absorbed=Math.min(e.shield,damage)
 e.shield-=absorbed
 damage-=absorbed
 if(!e.shield)burst(center(e),'#ffeabe',56,'장벽 파괴')
 }
 return damage
}
function drawGuard(e,size){
 const [x,y]=e.pos
 const r=size*.56
 c.save()
 c.translate(x,y-size*.45)
 glow(0,0,r,'#68c6ff33')
 c.rotate(time*.7)
 for(let i=0;i<6;i++){
 c.rotate(tau/6)
 line([[r,0],[r*.5,r*.866]],3,'#81e9ff')
 oval(r,0,3,3,'#e1ffff')
 }
 c.restore()
 c.fillStyle='#64f7ff'
 c.fillRect(x-38,y-size-10,76*e.shield/(e.max*.22),4)
}
