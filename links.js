// All groups use stable integer IDs in saves and in the two-row relic atlas.
const links=[
 {name:'용왕 함대',ids:[0,18,7],color:'#62e3ff',type:'wave',power:85,detail:'용포로 적을 밀어내고 2초간 감속'},
 {name:'천둥 회로',ids:[1,10,13],color:'#70baff',type:'bolt',power:80,detail:'전격 망치로 적을 0.9초간 기절'},
 {name:'명계 공명',ids:[20,14,19],color:'#bf91ff',type:'soul',power:62,detail:'영혼에 표식을 남겨 3초간 받는 피해 35% 증가'},
 {name:'잔영 참격',ids:[2,9,15],color:'#ff7778',type:'cut',power:100,detail:'교차 참격으로 보스에게 2배 피해'},
 {name:'불멸 전선',ids:[3,8,11],color:'#61ffba',type:'light',power:64,detail:'방패로 적을 밀어내고 웨이브당 코어 1 회복'},
 {name:'태양 궤도',ids:[4,5,12],color:'#ffd064',type:'shell',power:70,detail:'인공 태양을 폭발시켜 3초간 화상'},
 {name:'천공 폭풍',ids:[6,16,17],color:'#d3acff',type:'wind',power:76,detail:'폭풍으로 3초간 감속 · 체력 절반 이하에 2배 피해'}
]
const linkOf=id=>links.findIndex(g=>g.ids.includes(id))
const linkLevels=[0,3,7,12]
const linkRank=i=>linkLevels.filter(x=>profile.mastery[i]>=x).length
const linkPower=(i,full)=>Math.round(links[i].power*(full?1.5:1)*(1+.05*(linkRank(i)-1)))
const linkState=links.map(()=>({}))
function resetLinks(){
 for(const state of linkState)Object.assign(state,{ready:0,used:false})
}
function formation(i){
 const team=[]
 for(const id of links[i].ids){
  const allies=available(2,id)
  const u=allies.find(v=>v.ascended)||allies[0]
  if(u)team.push(u)
 }
 return {team,active:team.length>=2&&team.some(u=>u.ascended)}
}
function launchLink(u,target){
 if(!playing||!u.ascended)return
 const i=linkOf(u.id),state=linkState[i]
 if(time<state.ready)return
 const {team,active}=formation(i)
 if(!active)return
 state.ready=time+6
 const sources=team.map(v=>center(v.id===u.id?u:v))
 const full=team.length===3
 fx.push({link:true,i,full,sources,focus:target,pos:center(target),start:time,dur:1.32,
  radius:full?175:135,power:linkPower(i,full),landed:false})
 playHit('sync',u.pos[0],.28,true)
}
function stepLink(f){
 if(f.landed)return
 const t=f.focus
 if(t.life>0)f.pos=center(t)
 if(time-f.start<.68)return
 f.landed=true
 const g=links[f.i],state=linkState[f.i]
 const victims=enemies.filter(e=>e.life>0&&dist(center(e),f.pos)<=f.radius)
 if(!victims.length)return
 if(f.i===4&&!state.used)hp=Math.min(R.gate_hp,hp+1)
 state.used=true
 for(const e of victims){
  const mult=e.boss?.5:1
  let d=f.power
  switch(f.i){
   case 0:e.slow=Math.max(e.slow||0,time+2);e.push=(e.push||0)+40*mult;break
   case 1:e.stun=Math.max(e.stun||0,time+.9*mult);break
   case 2:e.mark=Math.max(e.mark||0,time+3);break
   case 3:if(e.boss)d*=2;break
   case 4:e.push=(e.push||0)+54*mult;break
   case 5:e.burn=Math.max(e.burn||0,time+3.1);e.ember=time+.5;break
   case 6:e.slow=Math.max(e.slow||0,time+3);if(e.life<=e.max*.5)d*=2;break
  }
  hit(e,d,g.color,g.type,f.sources[0])
 }
 flare(elements[g.type],f.pos,f.full?163:121,.46)
 playHit(g.type,f.pos[0],.46,true)
 if(f.i===4)refresh()
}
function awardLinks(){
 const gains=[]
 linkState.forEach((s,i)=>{
  if(s.used&&profile.mastery[i]<linkLevels.at(-1)){
   profile.mastery[i]++
   const rank=linkRank(i)
   gains.push(links[i].name+(linkLevels[rank-1]===profile.mastery[i]?' Lv.'+rank:' +1'))
  }
  s.used=false
 })
 return gains.length?'연계 숙련　'+gains.join(' · '):''
}
function relic(ctx,i,x,y,size){
 const sheet=sheets.relics,w=sheet.width/4,h=sheet.height/2
 ctx.drawImage(sheet,i%4*w,Math.floor(i/4)*h,w,h,x-size/2,y-size/2,size,size)
}
function relicIcon(i){
 const cv=document.createElement('canvas')
 cv.width=cv.height=320
 relic(cv.getContext('2d'),i,160,160,316)
 return cv
}
// Place relics on the open flank and clamp to the camera, leaving the
// target, health bars and damage numbers readable through the whole cast.
function linkAnchor(f){
 const [x,y]=f.pos,z=camera.zoom
 const scale=1/Math.sqrt(z)
 if(f.side===undefined)f.side=x<camera.x?1:-1
 const span=720/z-85*scale
 return [Math.max(camera.x-span,Math.min(camera.x+span,x+f.side*220*scale)),
  Math.max(camera.y-292/z+74*scale,y-125*scale)]
}
function linkField(f){
 const t=time-f.start,charge=clamp01(t/.68),end=clamp01((t-.68)/.64)
 const col=links[f.i].color,[x,y]=f.pos,r=f.radius
 c.save()
 c.globalAlpha=Math.min(.82,t*6,1-end)
 c.translate(x,y);c.scale(1,.62)
 if(!lessMotion.matches)c.rotate(charge*.87+end*.42)
 for(let j=0;j<6;j++){
  c.rotate(tau/6)
  c.beginPath();c.arc(0,0,r,.04,.95)
  c.lineWidth=f.full?2.2:1.6;c.strokeStyle=col;c.stroke()
  line([[r-2,0],[r-12,-5],[r-12,5],[r-2,0]],1,col,col)
 }
 if(end>0){
  const rad=r*Math.sqrt(end)
  oval(0,0,rad,rad,col+'36');c.strokeStyle=col;c.lineWidth=4;c.stroke()
 }
 c.restore()
 if(lessMotion.matches||t>=.68)return
 const [ox,oy]=linkAnchor(f)
 for(const [a,b] of f.sources){
  const path=[]
  for(let k=0;k<=16;k++){
   const v=k/16*Math.min(1,t*2.6)
   path.push([a+(ox-a)*v,b+(oy-b)*v-127*v*(1-v)])
  }
  line(path,4,col+'4a');line(path,1.2,col)
  glow(...path.at(-1),14,col+'cc')
 }
}
function drawLink(f){
 const t=time-f.start,charge=clamp01(t/.68),end=clamp01((t-.68)/.64)
 const g=links[f.i],col=g.color,[x,y]=f.pos
 const scale=1/Math.sqrt(camera.zoom),origin=linkAnchor(f)
 const [ox,oy]=origin,size=(f.full?104:86)*scale
 c.save()
 c.globalAlpha=Math.min(1,t*6,1-end)
 if(charge>.68&&end<.55){
  const reach=clamp01((charge-.68)/.32),ray=[]
  for(let j=0;j<=12;j++){
   const v=reach*j/12
   let offset=0
   if(!lessMotion.matches){
    const phase=v*12-t*19
    offset=Math.sin(v*Math.PI)*(g.type==='bolt'?Math.sin(j*51+Math.floor(t*29))*18:
     g.type==='wave'?Math.sin(phase)*14:g.type==='soul'?Math.cos(phase)*8:0)
   }
   ray.push([ox+v*(x-ox),oy+v*(y-oy)+offset*scale])
  }
  line(ray,19*scale,col+'56');line(ray,7*scale,col);line(ray,2*scale,'#f2ffff')
  glow(...ray.at(-1),31*scale,col+'cd')
 }
 if(!lessMotion.matches&&end>0){
  for(let j=0;j<4;j++){
   const a=j*tau/4+end*2
   stamp(elements[g.type],x+Math.cos(a)*f.radius*end,y+Math.sin(a)*f.radius*end*.52,64,1-end,a)
  }
 }
 c.translate(ox,oy)
 glow(0,0,size*.98,col+'99')
 oval(0,0,size*.55,size*.55,'#050f27b3')
 for(let j=0;j<3;j++){
  const a=j*tau/3+(lessMotion.matches?0:t*2)
  c.beginPath();c.arc(0,0,size*.56,a,a+1.8);c.lineWidth=2*scale;c.strokeStyle=col;c.stroke()
 }
 c.save()
 if(!lessMotion.matches){
  const tilt=[-.17,.25,-.13,.27,0,.55,-.4][f.i]
  c.rotate(tilt*(1-charge))
  const q=.72+.28*charge+.1*Math.sin(end*Math.PI)
  c.scale(q,q)
 }
 if(!f.i&&ox>x)c.scale(-1,1)
 relic(c,f.i,0,0,size)
 c.restore()
 label(0,size*.76,(f.full?'✦ ':'')+g.name,col,17*scale)
 c.restore()
}

// Shared guide in the lobby and in the combat overlay. Only deployed units count.
function linkGuide(i=linkOf(profile.deck[0])){
 const home=inLobby()
 if(!home){
  if(over)return
  $('#veil').hidden=false
  $('article').innerHTML='<section id="tabs"><strong>차원 연계</strong><button id="closeGuide">전투로 돌아가기 ×</button></section><div id="fieldGuide"></div>'
  byId('closeGuide',closeBook)
 }else pageFrame('차원 연계','같은 조의 서로 다른 영웅 2명 배치　·　그중 1명 초월','<div id="homeGuide"></div>')
 const root=$(home?'#homeGuide':'#fieldGuide')
 root.innerHTML='<div class="linkGuide"><div class="linkList"></div><div class="linkDetails"></div></div>'
 const list=root.querySelector('.linkList'),info=root.querySelector('.linkDetails')
 const member=id=>home?profile.deck.includes(id):available(2,id).length>0
 function choose(k){
  const g=links[k],rank=linkRank(k),xp=profile.mastery[k],next=linkLevels[rank]
  const {team,active}=formation(k)
  Array.from(list.children).forEach((el,j)=>el.classList.toggle('current',j===k))
  info.style.setProperty('--link',g.color)
  const status=home?'덱 편성':active?(team.length===3?'강화 연계':'연계 활성'):team.length<2?'배치 필요':'초월 필요'
  const n=g.ids.filter(member).length
  info.innerHTML='<div class="relicView"></div><div class="linkReadout"><small>RELIC　/　0'+(k+1)+'</small><h3>'+g.name+'</h3>'+
   '<b>Lv. '+rank+'　·　'+(next?'숙련 '+xp+' / '+next:'숙련 완료')+'</b><div class="linkMeter"><i style="width:'+100*(next?xp/next:1)+'%"></i></div>'+
   '<small>연계 명중 후 방어 시 숙련 +1<br>레벨마다 연계 피해 +5%</small></div>'+
   '<div class="linkInfo"><b>'+g.detail+'</b><p>초월 영웅의 3타마다 발동　·　조별 대기 6초<br>2인 피해 '+linkPower(k,false)+'　→　3인 피해 '+linkPower(k,true)+' · 반경 135 → 175</p></div>'+
   '<div class="members"></div><section><span>'+status+'　'+n+' / 3</span><button class="gold" id="equipLink">세 명을 덱 앞에 편성</button></section>'
  info.querySelector('.relicView').append(relicIcon(k))
  for(const id of g.ids){
   const b=document.createElement('button'),up=!home&&team.some(u=>u.id===id&&u.ascended)
   b.className=member(id)?'member':''
   b.textContent=(up?'✦ ':member(id)?'✓ ':'')+D.heroes[id].name
   b.prepend(portrait(id+(up?48:0)))
   b.onclick=()=>{
    if(home)return library(false,id)
    goal=id;closeBook();refresh();tip(D.heroes[id].name+' · 합성 목표로 선택했습니다.')
   }
   info.querySelector('.members').append(b)
  }
  const equip=info.querySelector('#equipLink')
  if(home){
   if(g.ids.every((id,j)=>profile.deck[j]===id)){equip.disabled=true;equip.textContent='덱 앞 3칸 편성 완료'}
   equip.onclick=()=>{
    const deck=[...g.ids,...profile.deck.filter(id=>!g.ids.includes(id))].slice(0,R.deck_size)
    askLobby('연계 영웅 편성','덱 앞 3칸에 '+g.ids.map(id=>D.heroes[id].name).join(', ')+' 배치<br>나머지 5칸　'+deck.slice(3).map(id=>D.heroes[id].name).join(' · '),()=>{
     profile.deck=deck;deckSlot=0;persist();showHome()
    })
   }
  }else{
   equip.remove()
   info.querySelector('section').insertAdjacentHTML('beforeend','<small>2명 배치 · 1명 초월 필요　/　영웅 선택 시 합성 목표 변경</small>')
  }
 }
 links.forEach((g,k)=>{
  const b=document.createElement('button')
  b.style.setProperty('--link',g.color)
  b.innerHTML='<span>'+g.name+'<small>'+g.ids.map(id=>D.heroes[id].name).join(' · ')+'</small></span><em>'+(home?'Lv. '+linkRank(k):formation(k).active?'활성':formation(k).team.length+' / 3')+'</em>'
  b.prepend(relicIcon(k));b.onclick=()=>choose(k);list.append(b)
 })
 choose(i)
}
function linkHUD(){
 const b=$('#linkStatus'),chosen=linkOf(selected?.h?selected.id:goal)
 const active=links.map((g,i)=>i).filter(i=>formation(i).active)
 const i=active.includes(chosen)?chosen:active[0]??chosen
 b.onclick=()=>linkGuide(i)
 if(Number(b.dataset.id)===i&&Number(b.dataset.count)===active.length)return linkClock()
 b.dataset.id=i
 b.style.setProperty('--link',links[i].color)
 b.innerHTML='<span>'+(active.length?links[i].name:'차원 연계')+'<small></small></span>'
 b.prepend(relicIcon(active.length?i:7))
 b.dataset.count=active.length
 linkClock()
}
function linkClock(){
 const b=$('#linkStatus'),i=Number(b.dataset.id),n=Number(b.dataset.count)
 const cd=playing?Math.ceil(linkState[i].ready-time):0
 const msg=!n?'조합 확인　›':cd>0?'재충전 '+cd+'초':'활성 '+n+'조　·　준비'
 const el=b.querySelector('small')
 if(el.textContent!==msg)el.textContent=msg
}
