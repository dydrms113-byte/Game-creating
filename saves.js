// One local campaign per browser origin. Never serialize effects or enemies.
const saveKey='twilight-fortress:v1'
const starter=[20,0,3,1,10,5,8,19]
const freshProfile=()=>({version:2,arena:[0,0],market:emptyMarket(),deck:[...starter],map:orbital,mastery:links.map(()=>0),known:[],awakened:[],best:themes.map(()=>0),run:null})
let profile=freshProfile(),activeRun=false,saveIssue='',blockedSave=false
function decodeSave(raw){
 if(raw.length>64000)throw Error('size')
 const p=JSON.parse(raw)
 // The original sixteen stages retain their indices, including ongoing runs.
 if(p?.version===1&&Array.isArray(p.best)&&p.best.length===16){
  p.best.push(0);p.version=2
 }
 const int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
 const unique=(a,max)=>Array.isArray(a)&&new Set(a).size===a.length&&a.every(i=>int(i,max))
 if(p?.version!==2||!unique(p.deck,20)||p.deck.length!==R.deck_size||!int(p.map,themes.length-1)||
 !unique(p.known,20)||!unique(p.awakened,20)||!p.awakened.every(i=>p.known.includes(i))||
 !Array.isArray(p.best)||p.best.length!==themes.length||!p.best.every(n=>int(n,15)))throw Error('profile')
 if(!Object.hasOwn(p,'mastery'))p.mastery=links.map(()=>0)
 if(!Array.isArray(p.mastery)||p.mastery.length!==links.length||!p.mastery.every(n=>int(n,12)))throw Error('mastery')
 if(!Object.hasOwn(p,'arena'))p.arena=[0,0]
 if(!Array.isArray(p.arena)||p.arena.length!==2||!int(p.arena[0],41000)||!int(p.arena[1],500))throw Error('arena')
 validateMarket(p,unique)
 const s=p.run
 if(s===null)return p
 if(!s||!int(s.stage,themes.length-1)||!int(s.goal,20)||!int(s.wave,15)||typeof s.expedition!=='boolean'||
 (s.expedition?s.wave<10:s.wave>10)||!int(s.gold,100000)||!int(s.stock,10000)||!int(s.serial,10000)||
 !int(s.hp,R.gate_hp)||!s.hp||!int(s.seals,3)||!Array.isArray(s.units)||!unique(s.units.map(v=>v.slot),D.slots.length-1))throw Error('run')
 for(const v of s.units){
 if(!int(v.t,2)||!int(v.id,[7,9,20][v.t])||!int(v.shots,1e7)||typeof v.ascended!=='boolean'||
 (v.ascended&&v.t!==2)||![-1,1].includes(v.face)||
 ![v.cd,v.next,v.haste].every(x=>Number.isFinite(x)&&x>=0&&x<=30))throw Error('unit')
 }
 return p
}
function loadProfile(){
 try{
 const saved=localStorage.getItem(saveKey)
 if(saved)profile=decodeSave(saved)
 }catch(e){
 blockedSave=e.name!=='SecurityError'
 saveIssue=blockedSave?'저장 데이터 오류 · 파일을 불러와 복구하세요':'브라우저 저장 불가 · 파일로 보관하세요'
 }
}
function persist(){
 if(blockedSave)return
 try{
 localStorage.setItem(saveKey,JSON.stringify(profile))
 saveIssue=''
 }catch{saveIssue='브라우저 저장 불가 · 파일로 보관하세요'}
}
function checkpoint(){
 if(!activeRun||playing||over||!hp)return
 profile.run={stage,goal,wave,expedition,hp,gold,stock,seals,serial,units:units.map(u=>({
  slot:D.slots.indexOf(u.pos),t:u.t,id:u.id,face:u.face||1,shots:u.shots,ascended:!!u.ascended,
  cd:Math.max(0,u.cd),next:Math.max(0,u.next-time),haste:Math.max(0,(u.haste||0)-time)
 }))}
 persist()
}
function discover(u){
 if(!activeRun||!u.h)return
 if(!profile.known.includes(u.id))profile.known.push(u.id)
 if(u.ascended&&!profile.awakened.includes(u.id))profile.awakened.push(u.id)
 if(playing)persist()
}
function startRun(s=null,initialStage=profile.map,match=null){
 arena=match
 $('main').classList.toggle('inMatch',!!arena)
 activeRun=false
 resetLinks();endScene();over=playing=paused=manual=false
 selected=mode=null;time=count=spawnAt=0
 fx.length=units.length=enemies.length=0
 $('#veil').hidden=true;$('#tip').hidden=false
 speed=1;$('#speed').textContent='1×'
 wave=s?.wave??0;expedition=s?.expedition??false;stage=s?.stage??initialStage
 goal=s?.goal??profile.deck[0];stock=s?.stock??0;gold=s?.gold??R.initial_gold
 hp=s?.hp??R.gate_hp;seals=s?.seals??0;serial=s?.serial??0
 zoomTo(0,[720,356]);paintBoard()
 for(const v of s?.units||[]){
 const u=create(v.t,v.id,D.slots[v.slot])
 if(v.ascended)empower(u)
 Object.assign(u,{cd:v.cd,next:v.next,shots:v.shots,face:v.face,haste:v.haste})
 }
 if(!arena&&!s&&profile.market.kit!==null)goods[profile.market.kit].apply()
 activeRun=!arena
 leaveLobby();refresh()
 tip(s?'저장한 전장 복원 · '+themes[stage][0]+' · '+wave+'웨이브 방어 완료':'병사 모집  →  조합표에서 고급 병사 선택  →  빈자리 배치  →  영웅 합성')
 if(!s&&festivalStage(stage))tip(themes[stage][0]+' · '+festivalGoal(stage))
 if(wave===maxWave())finish(true)
}
function exportProfile(){
 const url=URL.createObjectURL(new Blob([JSON.stringify(profile,null,2)],{type:'application/json'}))
 const link=document.createElement('a')
 link.href=url;link.download='Riftwatch-'+new Date().toISOString().slice(0,10)+'.json'
 link.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
async function importProfile(file){
 if(!file)return
 try{
 if(file.size>64000)throw Error('size')
 const target=$('#fileNote')
 const incoming=decodeSave(await file.text())
 if(target!==$('#fileNote')||!inLobby())return
 askLobby('저장 파일 불러오기', '현재 덱과 도감 기록, 진행 중인 전장을 파일의 내용으로 교체합니다.',()=>{
 activeRun=false;blockedSave=false;profile=incoming;persist();showHome()
 })
 }catch{
 $('#fileNote').textContent='유효한 저장 파일이 아닙니다. 기존 기록은 유지됩니다.'
 }
}
