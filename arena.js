// One-off matches share combat and rendering, never the campaign checkpoint.
let arena=null
const arenaPrize=30
const arenaNames=['심연 군주 토벌','코어 대전 · AI']
const arenaLimits=[40,60]
function arenaLobby(mode=0,team=0){
 pageFrame('특별전','전투별 첫 승리 ✦ '+arenaPrize+'　·　원정 저장 지점 유지　·　물자 미적용',
  '<div class="matches"></div><div class="squadTitle">출전 조 선택　<small>첫 영웅은 초월 상태로 참전합니다</small></div><div class="squads"></div><div id="readySquad"></div>')
 const choices=[
  ['보스 레이드','40초 안에 두 장벽을 깨고 보스를 처치하세요. 돌진을 세 번 허용하면 코어가 무너집니다.'],
  ['AI 생존전','처치 4회마다 정예병을 보낼 수 있습니다. 60초 후 코어 체력이 같으면 처치 수로 승부합니다.']
 ]
 choices.forEach(([tag,rule],i)=>{
  const b=document.createElement('button'),record=profile.arena[i]
  b.className='matchCard'+(mode===i?' chosen':'')
  b.innerHTML='<div><small>'+tag+'</small><h3>'+arenaNames[i]+'</h3><p>'+rule+'</p><b>'+
   (record?('✓ 최고 기록　'+(i?record+' 처치':(record/1000).toFixed(2)+'초')):'첫 승리　✦ '+arenaPrize)+'</b></div>'
  b.prepend(portrait(i?61:43))
  b.onclick=()=>arenaLobby(i,team)
  $('.matches').append(b)
 })
 links.forEach((g,i)=>{
  const b=document.createElement('button')
  b.className=i===team?'chosen':''
  b.append(relicIcon(i),g.name)
  b.onclick=()=>arenaLobby(mode,i)
  $('.squads').append(b)
 })
 const g=links[team]
 $('#readySquad').innerHTML='<div><strong>'+g.ids.map((id,i)=>(i?'':'✦ ')+D.heroes[id].name).join('　·　')+'</strong><p>'+g.detail+'</p></div><button id="enterMatch" class="gold">전투 준비 ▸</button>'
 byId('enterMatch',()=>{
  const enter=()=>prepareArena(mode,team)
  if(activeRun&&playing)askLobby('특별전 입장','진행 중인 웨이브는 시작 전 저장 지점으로 돌아갑니다. 특별전에 입장할까요?',enter)
  else enter()
 })
}
function prepareArena(mode,team){
 const a={mode,team,elapsed:0,kills:0,rivalKills:0,rivalHp:R.gate_hp,spent:0,rivalSpent:0,
  next:0,shot:0,sendAt:0,rivals:[],limit:arenaLimits[mode]}
 startRun(null,mode?3:6,a)
 wave=mode?8:15
 const g=links[team]
 g.ids.forEach((id,i)=>{
  const u=create(2,id,D.slots[[20,17,12][i]])
  if(!i)empower(u)
 })
 selected=units[0]
 $('#matchBar').innerHTML='<strong>'+arenaNames[mode]+'</strong><b id="remaining"></b><div class="opponent"><span></span><i></i></div><b id="enemyStat"></b>'
 if(mode)$('#matchBar').insertAdjacentHTML('beforeend','<div id="aiLane" aria-label="AI 진영에 진입한 적의 위치"></div>')
 const dock=$('#matchDock')
 dock.replaceChildren()
 units.forEach(u=>{
  const b=document.createElement('button')
  b.append(portrait(u.id+(u.ascended?48:0)),document.createElement('span'))
  b.onclick=()=>{if(!paused&&playing&&!over)ultimate(u)}
  dock.append(b)
 })
 dock.insertAdjacentHTML('beforeend','<button id="matchAction" class="gold"></button>')
 byId('matchAction',()=>{
  if(!playing||paused||over)return
  if(mode&&a.kills-a.spent>=4){
   a.spent+=4
   a.rivals.push({life:330,progress:0,elite:true})
   tip('정예병 출격 · 상대 코어에 도달하면 피해 4')
  }else if(!mode&&a.elapsed>=a.sendAt&&a.boss.life>0){
   a.sendAt=a.elapsed+12
   const e=a.boss
   hit(e,e.shield?650:240,'#ffde84','bolt')
   flare(elements.bolt,center(e),115,.38)
   playHit('bolt',e.pos[0],.32,true)
  }
  arenaHUD()
 })
 refresh();arenaHUD()
 tip('영웅을 누르고 빈자리로 이동하세요. 준비가 끝나면 오른쪽 위 시작 버튼을 누르세요.')
}
function arenaStart(){
 if(playing||over||paused)return
 playing=true;resetLinks()
 const a=arena
 if(!a.mode){
  count=1;spawn()
  const e=a.boss=enemies[0]
  e.max=e.life=4400;e.v=14
  e.left=e.path.total-e.path.d[4]
  pathPosition(e)
  tip('장벽이 생기면 파쇄포를 사용하세요. 돌진 예고 중에는 궁극기로 차단하세요.')
 }else tip('적 4마리 처치마다 정예병 출격 가능 · 일반 적 통과 시 피해 2, 정예병은 4')
 refresh();arenaHUD()
}
function arenaWave(dt){
 const a=arena
 a.elapsed+=dt
 if(!a.mode)return
 // Both sides receive the same timed spawns. The AI fires at the closest threat.
 if(a.elapsed>=a.next){
  const life=110+Math.floor(a.elapsed/10)*25
  a.next+=Math.max(.66,1.15-.008*a.elapsed)
  a.rivals.push({life,progress:0,elite:false})
  arenaEnemy(life,false)
 }
 if(a.rivalKills-a.rivalSpent>=4&&a.elapsed>=a.sendAt){
  a.rivalSpent+=4;a.sendAt=a.elapsed+5
  arenaEnemy(330,true)
  tip('AI가 정예병을 보냈습니다. 궁극기로 저지하세요!')
 }
 const line=a.rivals
 for(const v of line)v.progress+=dt/(v.elite?9:8)
 if(line.length&&a.elapsed>=a.shot){
  const target=line.reduce((x,y)=>x.progress>=y.progress?x:y)
  a.shot=a.elapsed+.25
  target.life-=64
  if(target.life<=0){line.splice(line.indexOf(target),1);a.rivalKills++}
 }
 for(let i=line.length-1;i>=0;i--)if(line[i].progress>=1){
  a.rivalHp=Math.max(0,a.rivalHp-(line[i].elite?4:2))
  line.splice(i,1)
 }
}
function arenaEnemy(life,elite){
 count=1;spawn()
 const e=enemies.at(-1)
 e.elite=elite;e.fast=false;e.max=e.life=life
 e.left=Math.min(e.left,920);e.v=elite?102:115;e.dashed=true;e.pulse=Infinity
 pathPosition(e)
}
function matchLabel(el,text){
 if(el.textContent!==text)el.textContent=text
}
function arenaHUD(){
 const a=arena
 if(!a)return
 const e=a.boss
 matchLabel($('#remaining'),Math.max(0,Math.ceil(a.limit-a.elapsed))+'초')
 const meter=$('.opponent')
 const value=a.mode?a.rivalHp/R.gate_hp:e?Math.max(0,e.life/e.max):1
 meter.firstChild.style.width=value*100+'%'
 meter.lastChild.style.width=(!a.mode&&e?e.shield/(e.max*.22)*100:0)+'%'
 if(a.mode){
  const track=$('#aiLane')
  const icons=a.rivals.map(v=>'<i class="'+(v.elite?'heavy':'')+'" style="left:'+Math.floor(v.progress*100)+'%"></i>').join('')
  if(track.dataset.line!==icons){track.innerHTML=icons;track.dataset.line=icons}
 }
 matchLabel($('#enemyStat'),a.mode?'AI '+a.rivalHp+' / 20　처치 '+a.kills+' : '+a.rivalKills:
  '체력 '+Math.ceil(value*100)+'%　장벽 '+(e?.phase||0)+' / 2')
 const action=$('#matchAction')
 matchLabel(action,a.mode?'정예병 출격　'+(a.kills-a.spent)+' / 4':
  a.sendAt>a.elapsed?'파쇄포　'+Math.ceil(a.sendAt-a.elapsed)+'초':'장벽 파쇄포')
 action.disabled=!playing||paused||over||(a.mode?a.kills-a.spent<4:a.sendAt>a.elapsed)
 units.forEach((u,i)=>{
  const b=$('#matchDock').children[i]
  b.disabled=!playing||paused||over||u.cd>0
  matchLabel(b.lastChild,u.name+'　'+(u.cd>0?Math.ceil(u.cd)+'초':skillName(u)))
 })
}
function arenaCheck(){
 const a=arena
 if(!a.mode){
  if(a.boss.life<=0)return arenaEnd(1,'심연 군주 처치')
  if(!hp)return arenaEnd(-1,'돌진으로 코어가 무너졌습니다.')
  if(a.elapsed>=a.limit)return arenaEnd(-1,'제한 시간 종료')
 }else if(!hp||!a.rivalHp||a.elapsed>=a.limit){
  arenaEnd(Math.sign(hp-a.rivalHp||a.kills-a.rivalKills),'코어 '+hp+' : '+a.rivalHp+'　·　처치 '+a.kills+' : '+a.rivalKills)
 }
}
function arenaEnd(outcome,detail){
 if(over)return
 playing=false;over=true
 const a=arena,old=profile.arena[a.mode],ms=Math.max(1,Math.round(a.elapsed*1000))
 const win=outcome===1
 if(win){
  profile.arena[a.mode]=a.mode?Math.max(old,a.kills):Math.min(old||ms,ms)
  persist()
 }
 arenaHUD()
 if(win)showLastFall()
 $('#veil').hidden=false
 $('article').innerHTML='<div class="matchResult"><small>'+arenaNames[a.mode]+'　·　'+(ms/1000).toFixed(2)+'초</small><h2>'+
  (win?'승리':outcome?'패배':'무승부')+'</h2><p>'+detail+'</p><strong>'+
  (win&&!old?'첫 승리　✦ 별조각 +'+arenaPrize:win?(saveIssue||'기록 저장 완료'):'다른 조합과 궁극기 타이밍을 시도해 보세요.')+
  '</strong><p><button id="rematch" class="gold">다시 도전</button> <button id="modeSelect">특별전 선택</button> <button id="exitArena">로비로</button></p></div>'
 byId('rematch',()=>prepareArena(a.mode,a.team))
 byId('modeSelect',()=>{exitArena();arenaLobby(a.mode,a.team)})
 byId('exitArena',exitArena)
}
function exitArena(){
 arena=null
 $('main').classList.remove('inMatch')
 endScene();openLobby()
}
