// Each biome has a verge, path base, stone/soil highlight and a particle tint.
const environs=[
 ['trail','#72482d','#bd8753','#efc888','#ff742a'],
 ['trail','#87644d','#d0a875','#ffe4aa','#ffbdd5'],
 ['trail','#584234','#a68258','#dfbc7c','#dcf079'],
 ['stone','#211d2c','#745247','#c89970','#67f3ff'],
 ['stone','#684e46','#b58a6c','#ebcb92','#dec6ff'],
 ['stone','#886537','#d4b577','#fff1be','#ffdc68'],
 ['ice','#2d526c','#74a3c4','#d6fcff','#f9ffff'],
 ['trail','#985c33','#c78d4c','#ffe298','#ffd675'],
 ['trail','#443832','#967048','#d4b77e','#b5ff72'],
 ['stone','#15252f','#3d666b','#82c2ae','#61ffc0'],
 ['stone','#7e6257','#c3a487','#fff4de','#ffdd7e'],
 ['ice','#175260','#439aaa','#93f9eb','#9ffbff'],
 ['stone','#2a1935','#684a71','#ac82a8','#ff9f36'],
 ['stone','#43202f','#86605a','#dda685','#ffcc54'],
 ['ice','#405778','#86a3ca','#e2faff','#fbffff'],
 ['trail','#a96941','#d59651','#ffdf9e','#fff7cc'],
 ['alloy','#0b1633','#263e5b','#688ab6','#69f3ff']
]
function routeTrace(path){
 const pts=[],e={path}
 for(let s=0;s<path.total;s+=4){
 e.left=path.total-s
 pathPosition(e)
 pts.push(e.pos)
 }
 pts.push(path.points.at(-1))
 return pts
}
// Track distance from the core so both the arrows and running lights
// line up when the three lanes converge.
let laneLights=[]
function orbitalLanes(roads,edge,body,top,accent){
 c.save()
 for(const [width,tint] of [[65,'#02081755'],[56,edge],[53,top],[50,edge],[45,'#248fd2'],[43,accent],[40,body]]){
  for(const road of roads)line(road,width,tint)
 }
 laneLights=[]
 const drawn=new Set()
 for(const road of roads)line(road,26,'#182c4799')
 for(const path of paths){
  const marker={path}
  for(let left=36;left<path.total-24;left+=36){
   marker.left=left;pathPosition(marker)
   const [x,y]=marker.pos,key=Math.round(x)+':'+Math.round(y)
   if(drawn.has(key))continue
   drawn.add(key)
   marker.left-=2;pathPosition(marker)
   const angle=Math.atan2(marker.pos[1]-y,marker.pos[0]-x)
   c.save();c.translate(x,y);c.rotate(angle)
   for(const side of [-1,1]){
    line([[-2,side*10],[1,side*13],[1,side*19]],2,'#0e1f37')
    line([[-1,side*10],[2,side*13],[2,side*19]],1,'#6895b7')
   }
   if(left%144===72){
    laneLights.push({x,y,angle,left})
    laneArrow()
   }
   c.restore()
  }
 }
 c.restore()
}
function laneArrow(){
 for(const a of [-4,3])line([[a-4,-6],[a+1,0],[a-4,6]],2.3,'#7aedffad')
}
function guideLights(){
 for(const {x,y,angle,left} of laneLights){
  const v=Math.max(0,Math.cos((left/144+time*2.8)*tau/5))
  if(!v)continue
  c.save();c.translate(x,y);c.rotate(angle)
  c.globalAlpha=v*v*(playing?.42:1)
  glow(0,0,24,'#00ceff99')
  laneArrow()
  c.restore()
 }
}
function ground(){
 const [kind,edge,body,top,accent]=environs[stage]
 const roads=paths.map(routeTrace)
 if(kind==='alloy')return orbitalLanes(roads,edge,body,top,accent)
 const samples=[],seen=new Set()
 for(const road of roads)for(let i=1;i<road.length;i++){
 const [x,y]=road[i],key=Math.round(x/9)+':'+Math.round(y/9)
 if(seen.has(key))continue
 seen.add(key)
 const prev=road[i-1]
 samples.push([x,y,Math.atan2(y-prev[1],x-prev[0])])
 }
 c.save()
 // Soft, uneven transitions between painted ground and road.
 for(const [w,col] of [[68,edge+'29'],[59,edge+'52'],[49,edge],[44,body]]){
 for(const road of roads)line(road,w,col)
 }
 for(const [x,y,a] of samples){
 c.save();c.translate(x,y);c.rotate(a)
 for(let j=0;j<12;j++){
 let side=j%2?1:-1,v=side*(19+rand()*13)
 oval(rand()*10-5,v,1+rand()*7,1+rand()*4,rand()>.5?body+'86':edge+'76')
 }
 for(let j=0;j<5;j++)oval(rand()*12-6,rand()*37-18,rand()*10,rand()*6,top+'44')
 if(kind==='stone'){
 for(let side of [-1,1]){
 const dx=rand()*5-2.5,dy=side*(10+rand()*3)
 c.beginPath();c.roundRect(dx-5,dy-8,10,16,2)
 c.fillStyle=grad(dy-8,16,top+'e6',body+'b5',edge+'b0');c.fill()
 }
 }else if(kind==='ice'){
 line([[-4,7],[0,4],[3,7],[9,8]],1,top+'90')
 }else{
 for(let j=0;j<9;j++)oval(rand()*14-7,rand()*40-20,rand()*2+.4,rand()*1.4,rand()<.6?top+'93':edge+'7c')
 }
 for(const side of [-1,1]){
 if(rand()<.38)continue
 const y=side*(22+rand()*10),r=1+rand()*4
 oval(1,y+1,r*1.25,r*.88,edge+'da')
 oval(0,y,r,r*.72,grad(y-r,r*2,top,body,edge))
 if(kind==='trail'&&stage!==7&&stage!==15){
 for(let k=-1;k<2;k++)line([[3,y],[3+k*3,y-side*(rand()*5+2)]],1.6,k?'#85933c':'#b9bd55')
 }
 }
 c.restore()
 }
 // Restore the worn center at joins and scatter leaves and mineral chips.
 for(const road of roads)line(road,27,top+'26')
 for(const [x,y] of samples){
 for(let i=0;i<2;i++){
 const t=rand()*tau,r=18+rand()*30
 oval(x+Math.cos(t)*r,y+Math.sin(t)*r,1+rand()*2,.5+rand(),rand()<.6?accent+'b5':top+'af')
 }
 }
 const fade=c.createRadialGradient(707,352,233,707,352,790)
 fade.addColorStop(0,'#03051b00');fade.addColorStop(1,'#08092365')
 c.fillStyle=fade;c.fillRect(0,62,1440,593)
 c.restore()
}
function pedestal(x,y,occupied){
 c.save();c.translate(x,y);c.scale(1,.57)
 if(occupied){
  glow(0,0,31,'#14163185')
  c.restore();return
 }
 const active=mode!==null
 const alloy=stage===orbital
 const color=active?'#8affdc':alloy?'#88eaff':'#eddbab'
 c.globalAlpha=active?1:playing?.33:.85
 if(active)glow(0,0,34,'#64ffbb88')
 if(alloy){
 oval(0,4,23,23,'#08142c')
 oval(0,0,22,22,grad(-22,44,'#5487aa','#1d3048','#3c6795'))
 oval(0,0,17,17,'#081b35')
 for(let i=0;i<4;i++){
 c.rotate(Math.PI/2);c.beginPath();c.arc(0,0,19,.1,1.44)
 c.strokeStyle=color;c.lineWidth=2.5;c.stroke()
 }
 }else{
 oval(0,5,23,22,'#24192596')
 oval(0,2,22,22,grad(-20,45,'#d4c493','#433331'))
 oval(0,0,21,21,color);oval(0,0,19,19,grad(-19,38,'#253238','#586457'))
 for(let i=0;i<4;i++){
 c.rotate(Math.PI/2)
 line([[0,-23],[3,-19],[0,-15],[-3,-19]],.65,'#665335',color)
 }
 }
 line([[-6,0],[6,0]],2.4,color);line([[0,-8],[0,8]],2.4,color)
 c.restore()
}
function weather(){
 if(stage===orbital&&!lessMotion.matches)guideLights()
 const [kind,,,,color]=environs[stage]
 for(let k=0;k<42;k++){
 const a=k*2.53+time*(.6+k%3*.2)
 const up=stage===orbital||[3,9,11,12,13].includes(stage)
 const x=(k*179+time*(5+k%6)+Math.sin(a)*20+1440)%1440
 const y=65+(k*241+time*(14+k%20))%580
 c.save();c.translate(x,up?710-y:y);c.globalAlpha=.48+.35*Math.sin(a)
 if(up){glow(0,0,6,color+'b0');oval(0,0,1.4,1.4,color)}
 else if(kind==='ice')oval(0,0,1+k%3*.5,1+k%3*.5,color)
 else{
 c.rotate(a);oval(0,0,2.8,1.6+Math.cos(a),color)
 }
 c.restore()
 }
}
