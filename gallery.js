const themes=[
 ['단풍 산성','조선','단청 성문과 붉은 단풍','#ffa647'],
 ['벚꽃 참배길','일본','벚꽃비와 주홍빛 도리이','#ffbacc'],
 ['죽림 관문','중국','대나무 숲과 한나라 군기','#baff76'],
 ['전류의 밤','미국','뉴욕 발전소와 푸른 코일','#7cfbff'],
 ['백합의 성채','프랑스','라벤더 정원과 푸른 첨탑','#d7b4ff'],
 ['올림포스','그리스 신화','구름 위의 대리석 신전','#ffd055'],
 ['얼음 피오르','북유럽 신화','바이킹 전당과 빙하','#d6fffe'],
 ['태양의 묘역','이집트 신화','나일강과 모래에 묻힌 석상','#ffdd93'],
 ['아발론의 숲','브리튼 전설','오래된 참나무와 요정의 폐허','#eaff89'],
 ['생명의 연구소','고딕 판타지','산속 고성과 영혼을 깨우는 배양관','#5bfab3'],
 ['여명의 회랑','천상계','천사 석상과 황금빛 구름','#fff28e'],
 ['산호 용궁','동아시아 설화','해저 궁전과 비취색 물결','#5bfaff'],
 ['호박 달밤','10월','호박귀신 · 처치 시 추가 금화','#ffab39'],
 ['붉은 등불제','2월','등불 요괴 · 처치 시 추가 금화','#ffe278'],
 ['별빛 설원','12월','눈사람 · 처치 시 추가 금화','#e6ffff'],
 ['파도 축제','7~8월','파도용 · 처치 시 추가 금화','#a0faff'],
 ['궤도 기지','지구 궤도','차원문을 지키는 연합 지휘소','#62eaff']
]
// Save IDs are permanent. Arrange the cards independently of those IDs.
const orbital=16
const festivalStage=i=>i>=12&&i<=15
const stageOrder=[orbital,3,5,0,6,9,1,7,4,2,10,8,11,12,13,14,15]
const homes=[0,3,1,2,3,0,2,4,4,2,5,5,5,6,7,2,0,10,11,8,9]
const titles=['불멸의 수군','번개의 설계자','두 자루의 검','청룡언월도','빛의 발명가','별을 읽는 자','동풍의 책사','대포의 황제','백합의 성녀','붉은 비장','천둥의 왕','방패의 여신','태양의 명궁','폭풍의 망치','저승의 인도자','화과산 대성','부적의 도사','새벽의 대천사','동쪽의 수호신','아발론의 현자','망자를 깨우는 박사']
const enemyNames=['망자','꼬마 악마','가시충','화염 마왕','서리 군주','호박귀신','등불 요괴','눈사람','파도용']
const seasonal=({2:13,7:15,8:15,10:12,12:14})[new Date().getMonth()+1]
const sheets={}
for(let [name,src] of Object.entries(ART)){
 let img=new Image();img.src=src;sheets[name]=img
}
const loaded=Promise.all(Object.entries(sheets).map(async ([name,img])=>{
 await img.decode()
 if(name.startsWith('ascend')||name==='walk'||name==='relics')sheets[name]=prepareAtlas(img,name.startsWith('ascend'))
}))
let stage=orbital,ready=false
function tile(g,id,x,y,w,h,map=false,pose='s'){
 if(!map&&pose==='drive')return driveTile(g,id,x,y,w,h)
 if(!map&&pose.startsWith('walk')){
 const atlas=sheets.walk,side=atlas.width/6
 g.drawImage(atlas,Number(pose.slice(4))*side+1,gaitRow(id)*side+1,side-2,side-2,x,y,w,h)
 return
 }
 if(!map&&id>=48){
 const hero=id-48,atlas=sheets['ascend'+Math.floor(hero/3)]
 const rect=atlas.frames[hero%3*4+phaseColumn[pose]]
 // The lightning tip of the adjacent strike crosses into recovery.
 if(id===58&&pose==='recover'){
  g.save();g.beginPath();g.rect(x+w*.16,y,w*.84,h*.435)
  g.rect(x,y+h*.435,w,h*.565);g.clip()
 }
 g.drawImage(atlas,...rect,x,y,w,h)
 if(id===58&&pose==='recover')g.restore()
 return
 }
 if(map&&sheets['land'+id]){
 g.drawImage(sheets['land'+id],x,y,w,h);return
 }
 const n=map?2:4,rows=map?2:3,im=sheets[(map?'m':pose)+Math.floor(id/(n*rows))]
 if(!im?.naturalWidth)return
 const sw=im.width/n,sh=im.height/rows,pad=map?3:1
 g.drawImage(im,id%n*sw+pad,Math.floor(id/n)%rows*sh+pad,sw-pad*2,sh-pad*2,x,y,w,h)
}
const portraitCache=new Map()
function heroCard(g,id,n){
 const key=id+':'+n
 if(!portraitCache.has(key)){
  const cv=document.createElement('canvas')
  cv.width=cv.height=n
  const ink=cv.getContext('2d',{willReadFrequently:true})
  ink.imageSmoothingQuality='high'
  tile(ink,id,0,0,n,n)
  finishGear(ink,id,n,'s')
  if(auras[id]){
   ink.save();ink.globalCompositeOperation='destination-over'
   ink.translate(n/2,n*.49)
   drawAura(ink,id,n*.80)
   ink.restore()
  }
  if(id===58)stormBody(ink,'s',n)
  portraitCache.set(key,cv)
 }
 g.drawImage(portraitCache.get(key),0,0)
}
function portrait(id,map=false){
 const cv=document.createElement('canvas')
 cv.width=360;cv.height=map?202:360
 if(map&&id===orbital)cv.getContext('2d').drawImage(sheets.orbit,0,0,cv.width,cv.height)
 else if(!map&&(id<21||id>=48))heroCard(cv.getContext('2d'),id,360)
 else tile(cv.getContext('2d'),id,0,0,cv.width,cv.height,map)
 return cv
}
function closeBook(){if(!over)$('#veil').hidden=true}
function gallery(tab=0){
 if(over)return
 $('#veil').hidden=false
 const pane=$('article')
 pane.innerHTML='<section id="tabs"><strong>RIFTWATCH</strong><button>영웅</button><button>병사</button><button>마물과 소환수</button><button>전장</button><button>✦ 초월</button><button>닫기 ×</button></section><div class="spread"><aside></aside><div id="cards"></div></div>'
 pane.querySelectorAll('button').forEach((b,i)=>{
 b.className=i===tab?'active':''
 b.onclick=i===5?closeBook:()=>gallery(i)
 })
 const cards=$('#cards'),map=tab===3
 const names=[D.heroes.map(h=>h.name),D.units.concat(D.elite),enemyNames,themes.map(t=>t[0]),D.heroes.map(h=>h.name)][tab]
 const order=map?stageOrder:names.map((_,i)=>i)
 const ids=names.map((_,i)=>tab===4?48+i:map?i:tab===2?i<3?21+i:39+i:tab===1?24+i:i)
 function show(i){
 const info=$('aside'),h=tab===0?D.heroes[i]:null,t=themes[map?i:homes[i]]
 Array.from(cards.children).forEach((b,k)=>b.classList.toggle('active',order[k]===i))
 info.replaceChildren(portrait(ids[i],map))
 let description=map?t[2]:h?h.skill+'　✦　'+h.ultimate:tab===1?i<8?'모집한 병사를 배치할 때 선택':D.pairs[i-8].map(j=>D.units[j]).join(' + '):['프랑켄슈타인의 소환수','기본 적','빠른 적','5웨이브 보스','10웨이브 보스',...themes.slice(12,16).map(v=>v[0])][i]
 let tag=map?(festivalStage(i)?'축제 · ':'')+t[1]:h?titles[i]:tab===1?(i<8?'일반 병사':'고급 병사'):'마물 도감'
 if(tab===4){
 tag=ascensions[i][0]
 description='<b>'+ascensions[i][1]+'</b><br>'+ascensions[i][2]
 }
 info.insertAdjacentHTML('beforeend','<small>'+tag+'</small><strong>'+names[i]+'</strong><div>'+description+'</div>')
 function action(text,fn,locked=false){
 let b=document.createElement('button');b.textContent=text;b.className='gold';b.onclick=fn;b.disabled=locked;info.append(b)
 }
 if(tab===4)ascensionPanel(i,info,action)
 if(h){
 info.insertAdjacentHTML('beforeend','<small>'+disciplines[i][3]+'</small>')
 info.insertAdjacentHTML('beforeend','<small>'+h.elites.map(k=>D.elite[k]).join(' + ')+'</small>')
 action('조합 목표로 선택',()=>{goal=i;refresh();closeBook();tip(h.name+' · 조합표의 고급 병사와 빈자리를 차례로 누르세요.')})
 action(playing?'교전 중 전장 변경 불가':t[0]+'에서 시작',()=>{goal=i;chooseStage(homes[i])},playing)
 }
 if(map){
 info.insertAdjacentHTML('beforeend','<small>'+(festivalStage(i)?(i===seasonal?'축제 진행 중 · 보너스 +6 G':'상시 도전 · 시즌 중 +6 G'):i===orbital?'모든 시대의 영웅이 모이는 곳':D.heroes.filter(v=>homes[v.id]===i).map(v=>v.name).join(' · '))+'</small>')
 info.insertAdjacentHTML('beforeend','<small>초월 원정 · '+invasionText(i)+'</small>')
 action(playing?'웨이브 종료 후 이동':'이 전장으로 이동',()=>chooseStage(i),playing)
 }
 }
 cards.className=map?'maps':tab===4?'ascended':''
 order.forEach(i=>{
 const name=names[i]
 let b=document.createElement('button');b.append(portrait(ids[i],map),document.createTextNode(map&&i===seasonal?'★ '+name:name))
 b.onclick=()=>show(i);cards.append(b)
 })
 show(map?stage:tab===4?(selected?.h?selected.id:units.find(u=>u.h&&!u.ascended)?.id??0):tab===0?goal:0)
}
function chooseStage(i){
 if(playing||!ready)return
 stage=i;paintBoard();closeBook();refresh()
 tip(themes[i][0]+' · '+(festivalStage(i)?festivalGoal(i):themes[i][2]))
}
