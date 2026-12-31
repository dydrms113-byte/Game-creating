// All six poses in a row share a floor. An airborne foot must not be
// independently aligned to the ground when the next frame is selected.
const walkFloor=[242,217,234,238]
function gaitRow(id){
 return id===22?0:id===23?1:id===42?2:id===43?3:-1
}
function stepLength(e){
 if(e.boss)return e.abyss?60:48
 if(e.festival)return 43
 return (e.fast?37:34)*(e.elite?1.22:1)
}
function cycle(e){
 return ((e.stride||0)/stepLength(e))%1
}
function walkFrame(e){
 if(e.festival)return 's'
 return 'walk'+Math.floor(cycle(e)*6)
}
function floorAt(phase,id){
 return phase.startsWith('walk')?1-walkFloor[gaitRow(id)]/256:soles.get(phase+id)
}
function advanceFeet(e,travel,push){
 const distance=Math.max(0,travel-push)
 if(!distance)return
 const step=stepLength(e)/2
 const start=e.stride||0
 e.stride=start+distance
 if(Math.floor(start/step)===Math.floor(e.stride/step))return
 if(e.boss&&visible(e))playHit('stomp',e.pos[0],.17)
 if(lessMotion.matches)return
 const side=Math.floor(e.stride/step)%2?1:-1
 const pos=[e.pos[0]+side*(e.boss?14:5),e.pos[1]+2]
 fx.push({dust:true,pos,start:time,dur:e.boss?.42:.23,boss:e.boss,face:e.face||1,
   tint:e.festival?themes[stage][3]:e.boss?(wave===5?'#ff9847':'#79d9ff'):'#edcc98'})
}
function footfall(f,k){
 if(lessMotion.matches)return
 const [x,y]=f.pos,r=f.boss?24:10
 c.save()
 c.globalAlpha=(1-k)*.64
 for(let j=0;j<(f.boss?6:3);j++){
 const a=j*2.4+f.start
 const dx=r*(Math.cos(a)-f.face*.44)*Math.sqrt(k),dy=r*(Math.sin(a)*.29-.38)*k
 glow(x+dx,y+dy,r*(.15+.29*k),f.tint+'bf')
 }
 if(f.boss){
 c.beginPath();c.ellipse(x,y,r*k*1.42,r*k*.45,0,0,tau)
 c.strokeStyle=f.tint;c.lineWidth=1.5;c.stroke()
 }
 c.restore()
}
function gaitOffset(e,id){
 const t=cycle(e)*tau
 if(lessMotion.matches)return 0
 if(e.festival){
 // Pumpkin hops, lantern and dragon float, snowman waddles.
 if(id===44)return -Math.abs(Math.sin(t))*6
 if(id===45)return -6-4*Math.sin(t)
 if(id===46)return -2*Math.abs(Math.sin(t))
 return -4-5*Math.sin(t)
 }
 return -(e.boss?1.8:e.fast?1:1.65)*Math.sin(t)**2
}
