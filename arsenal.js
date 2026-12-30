// Atlas cell, finisher name and follow-up attack by hero.
const finishers=[
 [12,'용왕의 해일','wave'],[13,'폭풍 전도','bolt'],[17,'월영십자','cut'],
 [14,'청룡강림','cut'],[15,'백열 폭발','light'],[7,'별비','arrow'],
 [20,'폭풍진','wind'],[23,'황제의 유성포','shell'],[19,'성검 강림','light'],
 [21,'적토 돌파','cut'],[13,'신왕의 벼락','bolt'],[19,'승리의 창','light'],
 [15,'태양 폭풍','arrow'],[18,'천둥 파쇄','bolt'],[4,'저승의 문','soul'],
 [21,'대성 돌진','cut'],[20,'태풍 부적','wind'],[19,'종말의 검','light'],
 [12,'용궁 해일','wave'],[22,'은하 붕괴','orb'],[16,'사령 거신','soul']
]
const eliteArts=['회전 베기','관통 화살','돌파','부식탄','방전','냉기 구체','성광탄','산탄포','충격 방패','봉쇄진']
const elements={shell:0,cut:1,arc:2,bolt:2,light:3,soul:11,orb:5,wave:6,arrow:7,wind:20}
function cadence(u){return u.ascended?3:u.h?4:u.t===1?5:0}
function skillName(u){return u.ascended?finishers[u.id][1]:u.h.ultimate}
function skillDetail(u){
 if(!u.t)return '일반 · 단일 공격'
 const skill=u.h?u.h.skill:eliteArts[u.id]
 return (u.ascended?'초월':u.h?'영웅':'고급')+' · '+cadence(u)+'타마다 '+skill+(u.h?' · '+skillName(u):'')
}
function skillProc(f,v){
 const u=f.caster
 if(!u||!f.special)return
 function slow(t){v.slow=Math.max(v.slow||0,time+t)}
 function stun(t){v.stun=Math.max(v.stun||0,time+t*(v.boss?.5:1))}
 function burn(){v.burn=time+2.1;v.ember=time+.5}
 function mark(){v.mark=time+2}
 if(u.t===1){
 if([2,8].includes(u.id))stun(.45)
 if([5,9].includes(u.id))slow(1.5)
 if(u.id===3)mark()
 if(u.id===7)burn()
 return
 }
 switch(u.id){
 case 0: case 6: case 18: case 19: slow(1.2); break
 case 1: case 10: case 11: case 13: stun(.32); break
 case 3: case 9: case 15: v.push=(v.push||0)+(v.boss?5:13);break
 case 7: case 12: case 16: burn();break
 case 14: case 17: mark();break
 case 4: u.haste=time+1;break
 }
}
function followThrough(u,e,delay,flight){
 if(!u.h||![2,5,8].includes(u.id))return
 const kind=technique(u)
 for(let j=1;j<=(u.id===5?2:1);j++){
 projectile(u,e,kind,u.damage*.72,delay+j*.095,flight,{redirect:true,from:[u.pos[0]+u.face*25,u.pos[1]-24-j*14]})
 }
}
function prepareFinisher(u,alive){
 const [art,name,kind]=finishers[u.id],color=u.color
 // The second blow is resolved later, so targets entering during the cast can be hit.
 const point=[...u.pos]
 // Keep the signature apparition clear of the caster and top HUD.
 const face=alive.filter(e=>e.pos[0]<u.pos[0]).length>alive.length/2?-1:1
 point[0]=u.pos[0]+face*121
 point[1]=Math.max(191,Math.min(534,u.pos[1]-18))
 fx.push({finale:true,id:u.id,kind,art,color,text:name,pos:point,origin:[...u.pos],
  face,start:time+.52,dur:1.06,landed:false,damage:u.id===0?225:u.id===20?155:175})
}
function triggerFinale(f){
 f.landed=true
 if(f.visualOnly)return
 let n=0
 for(const e of enemies){
 if(e.life<=0)continue
 const d=f.damage*(e.boss?1.6:1)
 if(f.kind==='wave'){e.push=(e.push||0)+(e.boss?18:68);e.slow=time+3}
 if(f.kind==='bolt')e.stun=time+(e.boss?.45:.95)
 if(f.kind==='wind'||f.kind==='orb')e.slow=time+3
 if(f.kind==='soul')e.mark=time+4
 if(f.kind==='arrow'||f.kind==='shell'){e.burn=time+3.1;e.ember=time+.5}
 hit(e,d,f.color)
 if(n++<10)flare(elements[f.kind],center(e),48,.27,f.face,.019*n)
 }
 boom(true)
}
function flare(art,pos,width,dur,face=1,delay=0){
 fx.push({flare:true,art,pos:[...pos],width,dur,face,start:time+delay})
}
function stamp(id,x,y,size,opacity=1,angle=0,face=1){
 const sheet=sheets['spells'+Math.floor(id/12)],w=sheet.width/4,h=sheet.height/3
 c.save()
 c.globalCompositeOperation='screen'
 c.globalAlpha*=clamp01(opacity)
 c.translate(x,y);c.rotate(angle);c.scale(face,1)
 c.drawImage(sheet,(id%4)*w+3,(Math.floor(id/4)%3)*h+3,w-6,h-6,-size/2,-size/2,size,size)
 c.restore()
}
function drawSignature(f,k){
 const [x,y]=f.pos
 if(f.flare){
 stamp(f.art,x,y-f.width*k*.09,f.width*(.53+.64*Math.sqrt(k)),Math.min(1,(1-k)*1.8),0,f.face)
 return
 }
 const t=clamp01(k/.48),eased=1-(1-t)**3
 const sweep=f.kind==='wave'||f.kind==='cut'
 const dx=sweep?f.face*(k*115-48):0,dy=sweep?-28:-(1-eased)*110-36
 const size=(f.kind==='wave'?225:175)*(.56+.5*eased)
 const opacity=Math.min(1,k*6,(1-k)*2.4)
 if(f.kind==='wave'){
 for(let i=1;i<=2;i++)stamp(6,x+dx-f.face*i*35,y,105-i*10,opacity*.44,0,f.face)
 }
 glow(x+dx,y+dy,size*.65,'#030918c9')
 stamp(f.art,x+dx,y+dy,size,opacity,0,f.face)
 if(f.landed){
 const r=12+Math.max(0,k-.44)*176
 c.save();c.translate(x,y);c.scale(1,.46);c.globalAlpha=opacity*.82
 c.strokeStyle=f.color;c.lineWidth=3;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
 c.restore()
 }
}
function blastFeedback(f){
 const focus=f.ult!==undefined||f.special
 const strong=f.tier===3
 const size=f.ult!==undefined?59:focus?(strong?87:76):[0,30,47,62][f.tier]
 if(size&&(focus||f.kind==='shell'||f.kind==='cut'||strong)){
 flare(elements[f.kind],f.pos,size,focus?.42:.25,f.from[0]<f.pos[0]?1:-1)
 }
 if(focus&&f.ult===undefined&&f.caster?.h){
 const id=f.caster.id
 flare(id===0?6:finishers[id][0], [f.pos[0],f.pos[1]-26],strong?134:94,.44,f.caster.face,.045)
 }
 if(focus||strong&&f.kind==='shell')boom(false)
}
// Short impact transient and a pitch fall. Limit concurrent low-frequency hits.
function boom(big){
 if(muted||!audio)return
 const now=audio.currentTime
 if(!big&&now<(boom.next||0))return
 boom.next=now+(big?.36:.16)
 const osc=audio.createOscillator(),volume=audio.createGain()
 osc.type='triangle';osc.connect(volume).connect(audio.destination)
 osc.frequency.setValueAtTime(big?198:146,now)
 osc.frequency.exponentialRampToValueAtTime(38,now+.18)
 volume.gain.setValueAtTime(big?.24:.12,now)
 volume.gain.exponentialRampToValueAtTime(.0001,now+(big?.59:.27))
 osc.start(now);osc.stop(now+.61)
}
function skillPips(u,x,y){
 const n=cadence(u)
 if(!n)return
 c.save();c.translate(x,y+3);c.scale(1/Math.sqrt(camera.zoom),1/Math.sqrt(camera.zoom))
 for(let i=0;i<n;i++){
 const a=(i-(n-1)/2)*8
 line([[a-2,0],[a+2,0]],4.6,'#171523')
 line([[a-2,0],[a+2,0]],2.5,i<u.shots%n?u.color:'#776a6a')
 }
 c.restore()
}
