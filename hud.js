// Inline heraldry keeps the portable build independent of fonts and networks.
const glyphs={
 orbit:'<circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="12" ry="4" transform="rotate(-35 12 12)"/><circle cx="12" cy="12" r="2" fill="currentColor"/>',
 archive:'<path d="M3 4h15l3 3v13H3ZM7 4v6h9V4M8 20v-6h8v6"/>',
 core:'<path d="M12 2 21 7v10l-9 5-9-5V7Z"/><path d="m12 6 5 6-5 6-5-6Z" fill="#57edee"/>',
 coin:'<circle cx="12" cy="12" r="10" fill="#b87224"/><circle cx="12" cy="12" r="7" fill="#f3ac3a"/><path d="m12 6 4 6-4 6-4-6Z" fill="#915218"/>',
 helmet:'<path d="M5 12a7 7 0 1 1 14 0l2 7-6 2-1-5h-4l-1 5-6-2Z" fill="#36637a"/><path d="M3 12h18M12 2v10M9 3h6"/>',
 swords:'<path d="m3 3 4 1 13 16m-7-2 5-5M21 3l-4 1L4 20m7-2-5-5M3 3l1 4 5 4m12-8-1 4-5 4"/>',
 seal:'<path d="m12 1 4 7 6 4-6 4-4 7-4-7-6-4 6-4Z" fill="#8855c8"/><path d="m12 7 3 5-3 5-3-5Z" fill="#fff7cd"/>',
 star:'<path d="m12 1 2.5 8L23 12l-8.5 3L12 23l-2.5-8L1 12l8.5-3Z" fill="currentColor"/>',
 book:'<path d="M12 6Q7 2 2 4v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15"/>',
 map:'<path d="m2 20 7-13 4 7 3-5 6 11H2ZM6 14l3-1 3 1"/><circle cx="16" cy="5" r="2"/>',
 zoom:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
 back:'<path d="M8 4 2 10l6 6M3 10h12a5 5 0 0 1 0 10h-3"/>',
 mute:'<path d="M2 9h4l6-5v16l-6-5H2zm14 0 6 6m0-6-6 6"/>',
 sound:'<path d="M2 9h4l6-5v16l-6-5H2zm14 0q3 3 0 6m3-10q7 7 0 14"/>',
 pause:'<path d="M6 4h4v16H6zm8 0h4v16h-4Z" fill="currentColor"/>',
 play:'<path d="m6 4 13 8-13 8Z" fill="currentColor"/>',
 bolt:'<path d="M14 2 4 14h7l-2 8 11-13h-8Z" fill="currentColor"/>'
}
function glyph(name){
 return '<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+glyphs[name]+'</svg>'
}
function updateTools(){
 $('#zoom').innerHTML=glyph('zoom')+camera.zoom+'×'
 $('#sound').innerHTML=glyph(muted?'mute':'sound')
 $('#sound').title=muted?'소리 켜기':'소리 끄기'
 $('#sound').setAttribute('aria-label',$('#sound').title)
 $('#sound').setAttribute('aria-pressed',String(!muted))
 $('#pause').innerHTML=glyph(paused?'play':'pause')
 $('#pause').title=paused?'전투 재개':'일시 정지'
}
function buildHUD(){
 $('#home').innerHTML=glyph('orbit')
 $('#region').innerHTML=glyph('map')+'<span></span> ▾'
 $('#status').innerHTML='<div class="stat gate">'+glyph('core')+'<span>코어 <b id="life"></b><i></i></span></div>'+
 '<div class="stat wallet">'+glyph('coin')+'<b id="coins"></b></div>'+
 '<div class="stat reserve">'+glyph('helmet')+'대기 <b id="reserve"></b></div>'+
 '<button class="waves" id="route" title="원정 진행 경로 보기"><b id="waveTitle"></b><span id="track"></span></button>'
 $('#route').onclick=()=>{if(!over&&$('#veil').hidden)campaignPanel()}
 $('#ascend').innerHTML=glyph('seal')+'초월 <b></b>'
 $('#return').innerHTML=glyph('back')+'회수'
 $('#book').innerHTML=glyph('book')+'영웅 선택'
 $('#hire').innerHTML='<span>병사 '+R.recruit_count+'명 모집</span>'+glyph('coin')+R.recruit_price
 $('#lineup').insertAdjacentHTML('afterbegin',glyph('helmet'))
 D.units.forEach((name,i)=>{
 const b=document.createElement('button')
 b.innerHTML='<span>'+name+'</span><b></b>'
 b.style.setProperty('--glint',colors[i]);b.prepend(icon(24+i))
 b.onclick=()=>{
 if(!stock)return tip('오른쪽에서 병사를 먼저 모집하세요.')
 selected=null;mode=i;refresh();tip(name+' · 빈 원을 눌러 배치하세요. 연속 배치도 가능합니다.')
 }
 $('#troops').append(b)
 })
 updateTools()
}
function updateStatus(){
 $('#region span').textContent=themes[stage][0]
 $('#life').textContent=hp+' / '+R.gate_hp
 $('.gate i').style.setProperty('--health',hp/R.gate_hp*100+'%')
 $('.gate').classList.toggle('danger',hp<=5)
 $('#coins').textContent=gold
 $('#reserve').textContent=stock
 $('#waveTitle').textContent=(expedition?'원정 ':'웨이브 ')+wave+' / '+maxWave()
 $('#track').innerHTML=Array.from({length:maxWave()},(_,i)=>'<i class="'+(i<wave?'done ':'')+(bossWave(i+1)?'boss':sealWaves.includes(i+1)?'seal':'')+'"></i>').join('')
 $('#ascend b').textContent=seals
 $('#ascend').classList.toggle('lit',seals>0&&gold>=price&&units.some(u=>u.h&&!u.ascended))
 $('#return').disabled=!selected||selected.ascended||playing||paused
 $('#go').disabled=playing||paused||over
 $('#go').innerHTML=playing?glyph('swords')+'교전 중':(bossWave(wave+1)?'보스 도전':'전투 시작')+glyph('play')
 if(arena)$('#go').textContent=playing?'교전 중':'특별전 시작'
 $('#hire').disabled=gold<R.recruit_price
 Array.from($('#troops').children).forEach((b,i)=>{
 b.classList.toggle('active',mode===i)
 b.setAttribute('aria-pressed',mode===i)
 b.querySelector('b').textContent=available(0,i).length
 })
 updateTools()
}
function recipeHUD(){
 const h=D.heroes[goal],box=$('#recipe')
 if(box.dataset.goal!==String(goal)){
 box.dataset.goal=goal
 box.innerHTML='<button id="target" title="합성 목표 변경"><span></span></button><div class="formula"><section><strong>'+h.name+'</strong><small>'+h.skill+' · '+h.ultimate+'</small><b id="progress"></b></section><nav></nav></div>'
 const target=$('#target')
 target.onclick=()=>gallery()
 for(const i of h.elites){
 const b=document.createElement('button')
 b.innerHTML='<div>'+D.elite[i]+'<small>'+D.pairs[i].map(j=>D.units[j]).join(' + ')+'</small></div><em></em>'
 b.prepend(icon(32+i));b.onclick=()=>merge(1,i)
 $('nav').append(b)
 }
 const fuse=document.createElement('button')
 fuse.innerHTML=glyph('star')+'영웅 합성'
 fuse.onclick=()=>merge(2,goal)
 $('nav').append(fuse)
 }
 let total=0
 h.elites.forEach((i,k)=>{
 const b=$('nav').children[k],have=available(1,i).length
 const need=missingSoldiers(i).length
 if(have)total++
 b.className=mode===8+i?'active':have?'owned':!need||need<=stock?'possible':''
 b.querySelector('em').textContent=have?'✓':need===0?'합성':need<=stock?'+'+need:''
 b.title=have?'보유 '+have+'명':need===0?'지금 합성 가능':need<=stock?'빈자리에 배치 · 대기 병사 '+need+'명 사용':'병사 '+(need-stock)+'명 추가 모집 필요'
 })
 const can=!!ingredients(2,goal)
 const bound=selected?.h&&selected.id===goal&&selected.ascended
 const target=$('#target')
 const art=bound?goal+48:goal
 if(target.dataset.art!==String(art)){
 target.dataset.art=art
 target.querySelector('canvas')?.remove()
 target.prepend(portrait(art))
 }
 target.querySelector('span').textContent=bound?'초월 영웅':'합성 목표'
 $('#progress').textContent='재료 '+total+' / 3'
 $('nav').lastElementChild.className=can?'gold ready':''
 $('nav').lastElementChild.disabled=!can
}
let skillHero=null
function skillHUD(){
 const u=selected?.h?selected:units.find(v=>v.h&&v.cd<=0)||units.find(v=>v.h)
 skillHero=u
 const b=$('#skill')
 b.disabled=!u||u.cd>0||!playing||paused
 b.innerHTML=glyph('bolt')+(u?skillName(u)+(u.cd>0?' · '+Math.ceil(u.cd)+'초':''):'궁극기 대기')
 b.title=u?u.name+' · '+skillDetail(u)+' · '+disciplines[u.id][3]:'영웅을 합성하세요'
 b.onclick=()=>ultimate(u)
}
function skillFill(){
 const u=skillHero
 const pct=!u?0:1-clamp01(u.cd/(u.ascended?(u.id===19?10:16):21))
 $('#skill').style.setProperty('--charge',Math.round(pct*100)+'%')
}
