// A checkpoint stores completed waves. While fighting, wave is the one in progress.
function campaignPanel(result=null,reward=''){
 const win=result===true,failed=result===false
 const cleared=failed||playing&&!win?Math.max(0,wave-1):wave
 const title=failed?'코어가 파괴되었습니다':win?(expedition?'초월 원정 완수':'차원 방어 성공'):'방어전과 초월 원정'
 const heroes=units.filter(u=>u.h)
 const stops=[
  ...sealWaves.map(n=>[n,'초월 인장']),
  ...R.boss_waves.map(n=>[n,n===R.waves?'원정 개방':'마왕']),
  [15,'심연 마왕']
 ].sort((a,b)=>a[0]-b[0])
 const target=stops.find(([n])=>n>cleared)
 const route=stops.map(([n,label])=>{
  const state=n<=cleared?'cleared':n===target?.[0]?'target':''
  return '<li class="'+state+'"><b>'+(n<=cleared?'✓ ':'')+n+'</b>'+label+'</li>'
 }).join('')
 const saved=profile.run
 const retry=failed&&activeRun&&saved&&saved.stage===stage&&saved.wave===cleared&&saved.expedition===expedition
 const objective=failed?(retry?wave+'웨이브 시작 전으로 돌아가 병력을 다시 편성할 수 있습니다.':'로비에서 저장한 전장을 확인하세요.'):
  win?(expedition?'심연 마왕을 막고 15개 웨이브를 모두 방어했습니다.':'현재 병력과 코어 체력으로 11~15웨이브에 도전할 수 있습니다.'):
  expedition?'15웨이브의 심연 마왕은 두 번 장벽을 펼칩니다. 궁극기를 남겨 두세요.':
  '3·6·9웨이브 방어로 인장을 얻습니다. 준비 중에 영웅과 인장 1개, '+price+' G로 초월하세요.'
 const next=win&&expedition?nextFront(stage):undefined
 const summary=win&&expedition?
  '<p class="frontSummary">원정 완수 '+conquest()+' / '+themes.length+'　·　'+(next===undefined?'모든 전장 방어 성공':'다음 전장 추천　'+themes[next][0])+'</p>':
  !failed?'<p class="frontSummary">초월 원정　 /　'+invasionText(stage,expedition?Math.min(15,cleared+1):11)+'</p>':''
 const action=result===null?'<button id="fieldBack" class="gold">전장으로</button>':
  (retry?'<button id="retryWave" class="gold">'+wave+'웨이브 재도전</button>':
   win&&!expedition?'<button id="continue" class="gold">초월 원정 · 11~15 웨이브 ▸</button>':'')+
  (next===undefined?'':'<button id="nextFront" class="gold">다음 전장 보기 ▸</button>')+
  '<button id="endHome" class="'+(win&&expedition&&next===undefined?'gold':'')+'">로비로</button>'
 $('#veil').hidden=false
 $('article').innerHTML='<section class="campaign"><small>'+themes[stage][0]+'　 /　'+(expedition?'초월 원정':'차원 방어전')+'　 ·　'+cleared+' / 15 완료</small>'+
  '<h2>'+title+'</h2><ol>'+route+'</ol><p>'+objective+'</p>'+
  '<div class="stats"><span>코어 <b>'+hp+' / '+R.gate_hp+'</b></span><span>영웅 <b>'+heroes.length+'</b></span><span>초월 <b>'+heroes.filter(u=>u.ascended).length+'</b></span><span>보유 인장 <b>'+seals+'</b></span><span>금화 <b>'+gold+'</b></span></div>'+
  summary+(festivalStage(stage)?'<p>'+festivalGoal(stage)+'</p>':'')+(reward?'<p>'+reward+'</p>':'')+'<div class="choices">'+action+'</div></section>'
 if(result===null){
  byId('fieldBack',()=>{closeBook();$('#route').focus()})
  $('#fieldBack').focus()
 }else{
  byId('endHome',()=>{activeRun=false;openLobby()})
  if(next!==undefined)byId('nextFront',()=>{activeRun=false;openLobby();maps(next)})
  if(retry)byId('retryWave',()=>startRun(saved))
  if(win&&!expedition)byId('continue',advance)
 }
}
function finish(win,reward=''){
 over=true
 if(win)showLastFall()
 campaignPanel(win,reward)
}

// Indexed by permanent stage ID. Only expedition waves change their deployment.
const invasionTypes=[
 ['균등 진격','세 차원문에서 번갈아 출현'],
 ['집중 공세','6명 중 4명이 한 차원문에 집중 · 웨이브마다 이동'],
 ['연속 돌파','3명씩 빠르게 등장한 뒤 다음 무리까지 짧은 휴식'],
 ['정예 호위','정예병과 뒤따르는 병사 2명이 같은 길로 진격'],
 ['양동 작전','6명씩 두 차원문을 번갈아 공격 · 한 곳은 비활성']
]
const invasionByStage=[3,2,1,2,3,4,1,3,4,2,1,4,3,2,1,4,0]
function invasionText(i,n){
 const type=invasionByStage[i]
 const [name,details]=invasionTypes[type]
 const lane=n>=11?(n-11)%3+1:null
 const hint=lane&&type===1?'입구 '+lane+' 집중':lane&&type===4?'입구 '+lane+' 제외':details
 return name+' · '+hint
}
function deployment(type,n,ordinal,sequence){
 // ordinal is zero-based within a wave. Keep the original serial for enemy traits.
 const lead=(n-11)%3,normal=(sequence-1)%3
 let lane=normal,interval=1
 if(type===1)lane=(lead+Math.max(0,ordinal%6-3))%3
 if(type===2)interval=[.48,.48,2.04][ordinal%3]
 if(type===3&&sequence%5<3&&sequence%5<=ordinal)lane=(sequence-1-sequence%5)%3
 if(type===4)lane=(lead+1+Math.floor(ordinal/6)%2)%3
 return {lane,interval}
}
function nextFront(current){
 const index=stageOrder.indexOf(current)
 return stageOrder.slice(index+1).concat(stageOrder.slice(0,index)).find(i=>profile.best[i]<15)
}
function conquest(){
 return profile.best.filter(n=>n===15).length
}
