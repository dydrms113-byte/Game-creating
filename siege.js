// Boss charges are interruptible by damage, including damage to barriers.
function encounter(e){
 if(e.boss){
 if(e.prep){
 if(e.remaining<=0){
 e.prep=0;e.stun=Math.max(e.stun||0,time+1.35)
 burst(center(e),'#7affec',66,'돌진 차단')
 playHit('light',e.pos[0],.32,true)
 }else if(time>=e.prep){
 e.prep=0;e.chargeUntil=time+2.15
 if(arena&&e===arena.boss){
  hp=Math.max(0,hp-7);refresh()
  tip('돌진 허용 · 코어 피해 7　/　다음 돌진에는 궁극기를 집중하세요.')
 }
 burst(center(e),'#ff602d',78,'폭주')
 playHit('quake',e.pos[0],.39,true)
 }
 }else if(time>=e.warnAt&&time>=(e.stun||0)){
 e.prep=time+2.25;e.warnAt=time+8
 e.remaining=e.threshold=Math.round(e.max*(e.abyss?.17:.13))
 playHit('charge',e.pos[0],.26,true)
 tip('보스 돌진 준비 · 주황색 막대가 사라지도록 집중 공격하면 기절합니다.')
 }
 }else if(e.elite&&time>=e.pulse){
 e.pulse=time+6
 burst(e.pos,'#ffb14d',95,'전투 함성')
 for(const v of enemies)if(!v.boss&&v.life>0&&dist(v.pos,e.pos)<135)v.rush=time+1.45
 }else if(e.fast&&!e.elite&&wave>=6&&!e.dashed&&e.left<e.path.total*.55){
 e.dashed=true;e.rush=time+1.1
 burst(e.pos,'#ff8951',32)
 }
}
function warning(e,size){
 const [x,y]=e.pos
 if(!e.prep&&!(time<e.rush||time<e.chargeUntil))return
 c.save()
 c.translate(x,y)
 if(e.prep){
 const amount=clamp01((e.prep-time)/2.25)
 c.save()
 c.translate(0,Math.max(0,camera.y-288/camera.zoom+size+48-y))
 c.fillStyle='#1c0e25';c.fillRect(-45,-size-24,90,8)
 c.fillStyle='#ffae3f';c.fillRect(-44,-size-23,88*clamp01(e.remaining/e.threshold),6)
 label(0,-size-30,'차단  '+(e.prep-time).toFixed(1)+'초','#ffdf86',15)
 c.restore()
 c.scale(1,.46);c.rotate(time*2)
 for(let j=0;j<8;j++){
 c.rotate(tau/8)
 const r=55+44*amount
 line([[r+9,-9],[r,0],[r+9,9]],3,'#ff822e')
 }
 }else{
 c.scale(e.face||1,1)
 for(let i=0;i<3;i++){
 let a=-15-((time*120+17*i)%29)
 line([[a,-10-i*9],[a-22,-8-i*9]],2,'#ffbb6c')
 }
 }
 c.restore()
}
