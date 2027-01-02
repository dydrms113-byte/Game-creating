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
 const action=result===null?'<button id="fieldBack" class="gold">전장으로</button>':
  (retry?'<button id="retryWave" class="gold">'+wave+'웨이브 재도전</button>':
   win&&!expedition?'<button id="continue" class="gold">초월 원정 · 11~15 웨이브 ▸</button>':'')+
  '<button id="endHome" class="'+(win&&expedition?'gold':'')+'">로비로</button>'
 $('#veil').hidden=false
 $('article').innerHTML='<section class="campaign"><small>'+themes[stage][0]+'　 /　'+(expedition?'초월 원정':'차원 방어전')+'　 ·　'+cleared+' / 15 완료</small>'+
  '<h2>'+title+'</h2><ol>'+route+'</ol><p>'+objective+'</p>'+
  '<div class="stats"><span>코어 <b>'+hp+' / '+R.gate_hp+'</b></span><span>영웅 <b>'+heroes.length+'</b></span><span>초월 <b>'+heroes.filter(u=>u.ascended).length+'</b></span><span>보유 인장 <b>'+seals+'</b></span><span>금화 <b>'+gold+'</b></span></div>'+
  (reward?'<p>'+reward+'</p>':'')+'<div class="choices">'+action+'</div></section>'
 if(result===null){
  byId('fieldBack',()=>{closeBook();$('#route').focus()})
  $('#fieldBack').focus()
 }else{
  byId('endHome',()=>{activeRun=false;openLobby()})
  if(retry)byId('retryWave',()=>startRun(saved))
  if(win&&!expedition)byId('continue',advance)
 }
}
function finish(win,reward=''){
 over=true
 if(win)showLastFall()
 campaignPanel(win,reward)
}
