// Permanent IDs. Rewards are derived from saved achievements, never from a mutable balance.
const milestones=[[3,10],[5,15],[10,25],[15,40]]
const festivalMissions=[
 {min:3,rule:'호박귀신의 체력 +20%',goal:'한 웨이브에 호박귀신 4마리 처치',met:()=>festivalKills>=4},
 {min:5,rule:'등불 요괴의 이동 속도 +15%',goal:'적을 한 마리도 통과시키지 않고 방어',met:()=>!breached},
 {min:6,rule:'눈사람은 둔화 효과를 절반만 받음',goal:'서로 다른 영웅 2명 이상 배치 후 방어',met:()=>new Set(units.filter(u=>u.h).map(u=>u.id)).size>=2},
 {min:10,rule:'파도용은 등장 직후 1초간 가속',goal:'초월 영웅 1명 이상 배치 후 방어',met:()=>units.some(u=>u.ascended)}
]
const festivalPrize=35
let festivalKills=0,breached=false
const goods=[
 {name:'지원 부대',price:10,icon:'helmet',text:'대기 병사 2명 추가',apply(){stock+=2}},
 {name:'원정 금고',price:25,icon:'coin',text:'시작 금화 40 G 추가',apply(){gold+=40}},
 {name:'선발대',price:40,icon:'swords',text:'덱 첫 영웅의 첫 고급 병사 배치',apply(){create(1,D.heroes[profile.deck[0]].elites[0],D.slots[20])}},
 {name:'호박빛 불씨',price:20,color:'#ff9243'},
 {name:'자수정 별빛',price:30,color:'#c48cff'},
 {name:'비취 여명',price:40,color:'#54ffae'}
]
const emptyMarket=()=>({cleared:[],owned:[],kit:null,skin:null})
const milestoneValue=n=>milestones.reduce((v,[w,amount])=>v+(n>=w?amount:0),0)
function shards(p=profile){
 const m=p.market
 return (p.arena||[]).filter(Boolean).length*arenaPrize+p.best.reduce((v,n)=>v+milestoneValue(n),0)+m.cleared.length*festivalPrize-
  m.owned.reduce((v,i)=>v+goods[i].price,0)
}
function validateMarket(p,unique){
 if(!Object.hasOwn(p,'market'))p.market=emptyMarket()
 const m=p.market
 if(!m||!unique(m.owned,goods.length-1)||!unique(m.cleared,15)||
  !m.cleared.every(i=>festivalStage(i)&&p.best[i]>=festivalMissions[i-12].min)||
  !(m.kit===null||m.owned.includes(m.kit)&&!goods[m.kit].color)||
  !(m.skin===null||m.owned.includes(m.skin)&&goods[m.skin].color)||shards(p)<0)throw Error('market')
}
function festivalGoal(i){
 const m=festivalMissions[i-12]
 return profile.market.cleared.includes(i)?'✓ 임무 완료':m.min+'웨이브 이상 · '+m.goal
}
function completeFront(){
 const previous=profile.best[stage]
 profile.best[stage]=Math.max(previous,wave)
 let gain=milestoneValue(profile.best[stage])-milestoneValue(previous)
 const mission=festivalMissions[stage-12]
 let prefix='첫 방어'
 if(mission&&!profile.market.cleared.includes(stage)&&wave>=mission.min&&mission.met()){
  profile.market.cleared.push(stage)
  gain+=festivalPrize
  prefix=gain>festivalPrize?'첫 방어와 축제 임무':'축제 임무'
 }
 return gain?prefix+' · 별조각 +'+gain:''
}
function eventHall(){
 pageFrame('이벤트 전장','상시 도전　 /　전장마다 임무 보상 1회　 ·　 별조각 '+shards(),
  '<div class="festivals"></div><div class="marketFoot"><span>시즌 중에는 축제 몬스터를 처치할 때마다 6 G를 더 받습니다.</span>'+badgeButton('toShop','star','별조각 상점')+'</div>')
 byId('toShop',shop)
 festivalMissions.forEach((m,k)=>{
  const i=12+k,done=profile.market.cleared.includes(i)
  const card=document.createElement('div')
  card.className='festivalCard'
  card.style.setProperty('--tint',themes[i][3])
  card.innerHTML='<div class="festivalArt"><b>'+(i===seasonal?'★ 시즌 진행 중':themes[i][1]+' 보너스')+'</b></div>'+
   '<div class="festivalBody"><h3>'+themes[i][0]+'</h3><div>'+m.rule+'</div><hr><strong>'+m.min+'웨이브 이상</strong><p>'+m.goal+'</p>'+
   '<b>'+(done?'✓ 수령 완료':'✦ 별조각 +'+festivalPrize)+'</b><button class="'+(done?'':'gold')+'">전투 시작</button></div>'
  card.firstChild.prepend(portrait(i,true),portrait(44+k))
  card.querySelector('button').onclick=()=>newCampaign(i)
  $('.festivals').append(card)
 })
}
function trade(i,buy){
 const m=profile.market,item=goods[i],slot=item.color?'skin':'kit'
 if(buy){
  if(m.owned.includes(i)||shards()<item.price)return
  m.owned.push(i)
 }else if(!m.owned.includes(i))return
 m[slot]=m[slot]===i?null:i
 persist()
 shop()
}
function shop(){
 pageFrame('별조각 상점','보유 별조각　✦ '+shards(),
  '<div class="earn">전장별 첫 방어 보상　'+milestones.map(([n,v])=>n+'웨이브 <b>+'+v+'</b>').join('　 ·　')+'　 /　축제 임무 <b>+'+festivalPrize+'</b></div>'+
  '<div class="shelf"></div><div class="marketFoot"><span role="status">'+(saveIssue||'영구 소장 · 물자와 코어 외형은 각각 하나씩 장착합니다. 물자는 새 전투에만 적용됩니다.')+'</span>'+badgeButton('toEvents','map','이벤트 전장')+'</div>')
 byId('toEvents',eventHall)
 goods.forEach((item,i)=>{
  const m=profile.market,owned=m.owned.includes(i),equipped=(item.color?m.skin:m.kit)===i
  const card=document.createElement('div')
  card.className='ware'+(equipped?' worn':'')
  card.style.setProperty('--tint',item.color||'#ffd794')
  card.innerHTML='<div class="emblem">'+glyph(item.icon||'star')+'</div><div><small>'+(item.color?'코어 외형':'출전 물자')+'</small><h3>'+item.name+'</h3></div>'+
   '<p>'+(item.text||'전장 코어의 빛과 문양 색상 변경')+'</p><button data-item="'+i+'">'+
   (equipped?'✓ 장착 중　·　해제':owned?'장착':'✦ '+item.price+'　구매')+'</button>'
  const button=card.querySelector('button')
  button.disabled=!owned&&shards()<item.price
  if(!owned&&!button.disabled)button.className='gold'
  button.onclick=()=>owned?trade(i,false):askLobby(item.name+' 구매','별조각 '+item.price+'개를 사용해 영구 소장하고 바로 장착합니다.<br>구매 후 잔액　✦ '+(shards()-item.price),()=>trade(i,true))
  $('.shelf').append(card)
 })
}
