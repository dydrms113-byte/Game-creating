const lobby=document.querySelector('#lobby')
const inLobby=()=>!lobby.hidden
const byId=(id,callback)=>{document.getElementById(id).onclick=callback}
let panel='home',deckSlot=0
function buttonArt(button,id,map=false){
 button.prepend(portrait(id,map))
}
function badgeButton(id,icon,text,style=''){
 return '<button id="'+id+'" class="'+style+'">'+glyph(icon)+text+'</button>'
}
function openLobby(){
 lobby.hidden=false
 for(const el of lobby.parentElement.children)if(el!==lobby)el.inert=true
 if(!lobby.querySelector('.lobbyArt')){
 const art=sheets.orbit
 art.className='lobbyArt';art.alt=''
 lobby.replaceChildren(art)
 lobby.insertAdjacentHTML('beforeend','<div id="hall"></div>')
 }
 showHome()
}
function leaveLobby(){
 lobby.hidden=true
 for(const el of lobby.parentElement.children)el.inert=false
 last=performance.now()
}
function closePrompt(){
 $('#promptBox').remove()
 $('#hall').inert=false
}
function escapeLobby(){
 if($('#promptBox'))closePrompt()
 else if(panel!=='home')showHome()
 else if(activeRun)leaveLobby()
}
function askLobby(title,body,accept){
 if($('#promptBox'))return
 lobby.insertAdjacentHTML('beforeend','<div id="promptBox" role="dialog" aria-modal="true"><div><strong>'+title+'</strong><p>'+body+'</p><button id="cancel">취소</button> <button class="gold" id="accept">확인</button></div></div>')
 $('#hall').inert=true
 byId('cancel',closePrompt)
 byId('accept',()=>{closePrompt();accept()})
 $('#cancel').focus()
}
function newCampaign(destination=profile.map){
 const begin=()=>{profile.map=destination;startRun(null,destination)}
 if(profile.run)askLobby('새 전투 시작',themes[destination][0]+'에서 1웨이브부터 시작합니다.<br>기존 저장 지점은 교체되며 덱, 도감, 연계 숙련과 최고 기록은 유지됩니다.',begin)
 else begin()
}
const progressText=n=>n?n+'웨이브 완료':'첫 웨이브 준비 중'
function showHome(){
 panel='home';lobby.className='home'
 const s=profile.run,map=profile.map
 const progress=activeRun?(playing?wave+'웨이브 교전 중':progressText(wave)):s?progressText(s.wave):''
 const resume=activeRun||!!s
 const launchText=activeRun?'이어하기':!s?'출전 준비':s.wave===15?'원정 결과':s.wave===R.waves&&!s.expedition?'초월 원정 진입':s.expedition?'원정 이어하기':'이어하기'
 $('#hall').innerHTML='<div class="homeTop">'+badgeButton('arena','swords','레이드 · 대전','gold')+badgeButton('events','map','축제 전장')+badgeButton('shop','star','상점　'+shards())+badgeButton('records','archive','기록 · 저장')+'</div>'+
 '<div class="brand"><div class="ornament">'+glyph('orbit')+' 리프트 워치 <i></i> 차원 방어전</div><h1>RIFT<span>WATCH</span></h1>'+
 '<div class="mainChoice">'+badgeButton('launch','play',launchText,'gold')+
 (resume?'<button id="another">새 전투</button>':'')+'</div>'+
 (resume?'<div class="saveLine">'+themes[activeRun?stage:s.stage][0]+'　·　'+((activeRun?expedition:s.expedition)?'원정 ':'')+progress+'　·　코어 '+(activeRun?hp:s.hp)+' / 20</div>':'')+
 '<div class="libraryLinks">'+badgeButton('codex','book','영웅 도감')+badgeButton('deckEdit','helmet','덱 편성')+badgeButton('links','bolt','차원 연계')+badgeButton('mapSelect','map','전장 선택')+'</div></div>'+
 '<div class="homeBand"><div><div class="bandLabel"><b>출전 덱</b> <small>영웅 '+R.deck_size+'명</small></div><div class="lineup"></div></div>'+
 '<div><div class="bandLabel"><b>새 전투 전장</b><small>최고 '+profile.best[map]+'웨이브</small></div><button id="fieldCard"><span>'+themes[map][0]+'　›</span></button></div></div>'+
 '<div class="saveNotice">'+(saveIssue||'준비 단계 자동 저장')+'</div>'
 byId('launch',()=>activeRun?leaveLobby():s?startRun(s):newCampaign())
 if(resume)byId('another',()=>newCampaign())
 byId('arena',()=>arenaLobby())
 byId('events',eventHall);byId('shop',shop)
 byId('records',records);byId('codex',()=>library(false))
 byId('links',()=>linkGuide())
 byId('deckEdit',()=>library(true));byId('mapSelect',()=>maps());byId('fieldCard',()=>maps())
 buttonArt($('#fieldCard'),map,true)
 drawDeck($('#hall .lineup'),i=>{deckSlot=i;library(true)})
}
function drawDeck(box,fn,focus=-1){
 box.replaceChildren()
 profile.deck.forEach((id,i)=>{
 const b=document.createElement('button')
 b.textContent=D.heroes[id].name;b.classList.toggle('picked',focus===i)
 b.onclick=()=>fn(i);buttonArt(b,id);box.append(b)
 })
}
function pageFrame(title,subtitle,content){
 lobby.className='inside';panel=title
 $('#hall').innerHTML='<div class="heading"><button id="backHome">‹　로비</button><h2>'+title+'</h2><span>'+subtitle+'</span></div>'+content
 byId('backHome',showHome)
}
function library(edit,hero=profile.deck[deckSlot],exalted=false){
 pageFrame(edit?'덱 편성':'영웅 도감',edit?'위쪽에서 자리를 고른 뒤 아래에서 영웅을 선택하세요.':'합성 '+profile.known.length+' / 21　　초월 '+profile.awakened.length+' / 21',
 '<div class="library"><div>'+(edit?'<div class="lineup"></div>':'<div class="collectionIntro">영웅 21명　 ·　 <b>◆</b> 합성 완료　 <em>✦</em> 초월 완료</div>')+
 '<div id="rosterGrid"></div></div><div id="details"></div></div>')
 const box=$('#rosterGrid')
 function select(id,up=false){
 hero=id
 const h=D.heroes[id],a=ascensions[id],inDeck=profile.deck.indexOf(id)
 Array.from(box.children).forEach((b,i)=>{
 b.classList.toggle('picked',i===id)
 b.querySelector('i').textContent=edit?(profile.deck.includes(i)?profile.deck.indexOf(i)+1:''):profile.awakened.includes(i)?'✦':profile.known.includes(i)?'◆':''
 })
 if(edit)drawDeck($('#hall .lineup'),i=>{deckSlot=i;select(profile.deck[i])},deckSlot)
 const info=$('#details')
 info.innerHTML='<small>'+themes[homes[id]][1]+'　·　'+(up?a[0]:titles[id])+'</small><h3>'+h.name+'</h3>'+
 '<button id="form">'+(up?'기본 모습':'✦ 초월 모습')+'</button>'+
 '<div class="stats"><span>공격 <b>'+Number((h.damage*1.9*(up?1.5:1)).toFixed(2))+'</b></span><span>사거리 <b>'+(h.range+(up?(id===15?100:30):0))+'</b></span><span>간격 <b>'+Number((h.interval*(up&&id===4?.75:1)).toFixed(3))+'초</b></span></div>'+
 '<div class="abilities"><b>'+(up?a[1]:h.skill)+'　·　'+(up?finishers[id][1]:h.ultimate)+'</b><p>'+(up?a[2]:disciplines[id][3])+'</p><small>합성　'+h.elites.map(i=>D.elite[i]).join(' + ')+'</small></div>'+
 '<button class="gold" id="bind">'+(!edit?'덱에 편성하기':inDeck===deckSlot?'현재 자리':(deckSlot+1)+'번 자리와 '+(inDeck<0?'교체':(inDeck+1)+'번 맞바꾸기'))+'</button>'
 const pic=portrait(id+(up?48:0))
 info.insertBefore(pic,$('#form'))
 byId('form',()=>select(id,!up))
 $('#bind').disabled=edit&&inDeck===deckSlot
 byId('bind',()=>{
 if(!edit){library(true,id,up);return}
 if(inDeck!==-1)profile.deck[inDeck]=profile.deck[deckSlot]
 profile.deck[deckSlot]=id;persist();select(id,up)
 })
 }
 for(const h of D.heroes){
 const b=document.createElement('button')
 b.innerHTML='<i></i>'+h.name
 buttonArt(b,h.id);b.onclick=()=>select(h.id);box.append(b)
 }
 select(hero,exalted)
}
function maps(initial=profile.map){
 pageFrame('전장 선택','방어 성공 '+profile.best.filter(n=>n>=R.waves).length+' / '+themes.length+'　　초월 원정 완수 '+conquest()+' / '+themes.length,'<div id="mapGrid"></div><div id="chosen"></div>')
 function preview(i){
 Array.from($('#mapGrid').children).forEach((b,k)=>b.classList.toggle('picked',stageOrder[k]===i))
 const note=i===seasonal?'　축제 적 +6 G':festivalStage(i)?'　이벤트 전장':''
 $('#chosen').innerHTML='<div><strong>'+themes[i][0]+'</strong>'+note+'<div class="invasion">11~15웨이브　'+invasionText(i)+'</div></div>'+
  '<button id="chooseMap">전장 선택</button><button id="deployMap" class="gold">새 전투 시작</button>'
 byId('deployMap',()=>newCampaign(i))
 byId('chooseMap',()=>{profile.map=i;persist();showHome()})
 }
 stageOrder.forEach(i=>{
 const [name,country]=themes[i]
 const b=document.createElement('button')
 b.dataset.stage=i
 b.classList.toggle('conquered',profile.best[i]===15)
 b.innerHTML='<span><small>'+(i===seasonal?'★ 축제 진행 중':country)+'</small>'+name+'</span><i>'+(profile.best[i]===15?'✓ 원정 완수':profile.best[i]+' / 15')+'</i>'
 buttonArt(b,i,true);b.onclick=()=>preview(i);$('#mapGrid').append(b)
 })
 preview(initial)
}
function records(){
 const s=profile.run
 pageFrame('기록 · 저장','이 브라우저의 저장 데이터',
 '<div class="saveBox"><h3>'+(s?themes[s.stage][0]+'　·　'+progressText(s.wave):'저장한 전장이 없습니다')+'</h3>'+
 (s?'<p>코어 '+s.hp+' / 20　·　금화 '+s.gold+'　·　대기 병사 '+s.stock+'　·　인장 '+s.seals+'</p>':'')+
 '<div class="stats"><span>최고 웨이브 <b>'+Math.max(...profile.best)+'</b></span><span>합성 <b>'+profile.known.length+' / 21</b></span><span>초월 <b>'+profile.awakened.length+' / 21</b></span></div>'+
 '<p>전투 준비 중에는 변경할 때마다 저장됩니다.<br>교전 중 새로고침하면 해당 웨이브 시작 전으로 돌아갑니다.<br>다른 기기나 새 버전으로 옮길 때는 저장 파일을 내보내세요.</p>'+
 '<button id="exportSave" class="gold">저장 파일 내보내기</button>　<button id="importSave">불러오기</button><input type="file" hidden id="saveInput" accept=".json,application/json">'+
 '<p id="fileNote" role="status">'+(saveIssue||'자동 저장 사용 중')+'</p></div>')
 byId('exportSave',exportProfile);byId('importSave',()=>$('#saveInput').click())
 $('#saveInput').onchange=e=>{importProfile(e.target.files[0]);e.target.value=''}
}
function quickDeck(){
 if(over)return
 $('#veil').hidden=false
 $('article').innerHTML='<section id="tabs"><strong>출전 덱</strong><button id="allHeroes">영웅 도감 · 21명</button><button id="backField">닫기 ×</button></section><div class="lineup"></div>'
 drawDeck($('article .lineup'),i=>{goal=profile.deck[i];closeBook();refresh();tip(D.heroes[goal].name+' · 합성할 고급 병사를 선택하세요.')},profile.deck.indexOf(goal))
 byId('allHeroes',()=>gallery(0));byId('backField',closeBook)
}
byId('home',()=>{
 if(!arena)return openLobby()
 if(over||!playing)return exitArena()
 $('#veil').hidden=false
 $('article').innerHTML='<h2>특별전에서 나갈까요?</h2><p>진행 중인 특별전은 종료됩니다. 기존 원정은 유지됩니다.</p><button id="stay">계속 전투</button> <button id="leaveMatch">나가기</button>'
 byId('stay',closeBook);byId('leaveMatch',exitArena)
})
