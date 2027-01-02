// Ground layer, drawn before units so the glyphs never cover faces.
function castSeal(f,k){
 const [x,y]=f.pos,r=52+14*Math.sin(k*Math.PI)
 c.save();c.translate(x,y);c.scale(1,.53)
 c.globalAlpha=Math.sin(Math.PI*Math.sqrt(k))
 c.rotate(k*1.9)
 glow(0,0,r*1.3,f.color+'ae')
 for(let j=0;j<3;j++){
 c.beginPath();c.arc(0,0,r-5*j,0,tau)
 c.strokeStyle=j===1?'#ffffcf':f.color;c.lineWidth=j===0?3:1;c.stroke()
 }
 const points=f.hero===20?5:6+f.hero%3
 for(let i=0;i<points;i++){
 c.rotate(tau/points)
 line([[0,-r+10],[Math.sin(2*tau/points)*(r-10),-Math.cos(2*tau/points)*(r-10)]],1.5,f.color)
 line([[-5,r],[0,r+11],[5,r],[0,r-6]],1.5,'#fffbd4',f.color)
 }
 c.restore()
}
function impactFX(f,k){
 const col=f.color,p=Math.sqrt(k),r=p*f.radius
 c.save();c.translate(...f.pos)
 if(f.text&&!fx.some(v=>v.link&&dist(v.pos,f.pos)<v.radius)){
  sequence(spellRows[f.style],0,-14,122,.34+.66*k,lessMotion.matches?.3:.76,f.direction)
 }
 c.globalAlpha=(1-k)**1.4
 c.globalCompositeOperation='lighter'
 glow(0,0,Math.max(1,r*.8),col+'bc')
 if(f.style==='cut'){
 c.rotate(f.direction*.65)
 for(const i of [-1,1]){
 const a=i*r
 line([[0,0],[a*.65,-i*4],[a,0]],3,col)
 line([[0,0],[a,0]],1.5,'#fffee3')
 }
 }else if(f.style==='shell'){
 for(let i=0;i<7;i++){
 const a=i*2.4
 glow(r*.43*Math.cos(a),r*.29*Math.sin(a)-k*12,12+p*7,i%2?'#ff7228d2':'#ffca45cb')
 }
 }else if(['light','bolt','arc'].includes(f.style)){
 for(let j=-1;j<2;j++){
 const x=j*r*.38
 line([[x,6],[x,-r],[x+j*6,-r*1.6]],4,col+'90')
 line([[x,4],[x,-r]],1.4,'#ffffe4')
 }
 }else{
 for(let i=0;i<4;i++){
 c.rotate(tau/4)
 c.beginPath();c.arc(0,0,r,k*3,k*3+1.12);c.lineWidth=3;c.strokeStyle=col;c.stroke()
 }
 }
 c.scale(1,.48);c.beginPath();c.arc(0,0,r,0,tau);c.lineWidth=2;c.strokeStyle=col;c.stroke()
 c.restore()
}
function damageNumber(e,d,guard=false){
 if(d<=0)return
 const key=guard?'guardNumber':'number'
 // Count small hits from the first contact, but only draw a meaningful total.
 let f=e[key]
 if(!f||time-f.first>=.21){
  f=e[key]={number:true,guard,first:time,dur:.58,value:0}
 }
 f.value+=d
 if(f.value<55)return
 f.pos=[e.pos[0],e.pos[1]-appearance(e).size]
 if(f.start===undefined){
  f.start=time
  fx.push(f)
 }
}
function combatText(occupied){
 const top=camera.y-287/camera.zoom
 const busy=fx.some(f=>(f.finale||f.link||f.invoke)&&time>=f.start)
 const reserved=enemies.map(e=>({x:e.pos[0],y:e.pos[1]-appearance(e).size-7,width:e.boss?42:21}))
 let numbers=0
 const scale=Math.sqrt(camera.zoom)
 for(const f of [...fx].sort((a,b)=>Number(!!a.number)-Number(!!b.number))){
 if(!(f.sigil||f.number||f.text)||time<f.start)continue
 const k=(time-f.start)/f.dur
 const msg=f.number?(f.guard?'장벽 ':'')+Math.round(f.value):f.text
 const size=(f.number?16:f.sigil?22:17)/scale
 const x=f.pos[0],width=msg.length*size/2
 let y=f.pos[1]-(f.finale?112:f.sigil?89:f.number?26:56)-k*21
 if(f.number&&(x<camera.x-715/camera.zoom+width||x>camera.x+715/camera.zoom-width||busy&&(k>.68||numbers>=4)))continue
 y=Math.max(top+size,y)
 const overlap=()=>occupied.some(b=>Math.abs(b.x-x)<b.width+width&&Math.abs(b.y-y)<size+3)
 const blocked=()=>overlap()||f.number&&reserved.some(b=>Math.abs(x-b.x)<width+b.width&&Math.abs(y-b.y)<size+2)
 for(let j=0;j<4&&blocked()&&y>top+2*size+4;j++)y-=size+4
 if(f.number&&blocked())continue
 if(f.number)numbers++
 occupied.push({x,y,width})
 c.save();c.globalAlpha=Math.min(1,(1-k)*3)
 label(x,y,msg,f.guard?'#83edff':f.number?'#ffed9f':f.color,size)
 c.restore()
 }
}
