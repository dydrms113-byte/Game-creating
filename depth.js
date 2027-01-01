// World axes are lateral, towards camera, and vertical. Split each strip at
// the actor plane and depth sort both halves before compositing the sprites.
function spellVolume(f,k){
 const wave=f.kind==='wave',blade=f.kind==='cut',soul=f.kind==='soul'
 const storm=f.kind==='bolt',sky=['arrow','light','shell'].includes(f.kind)
 const col=f.color,dir=f.face||1
 const [cx,cy]=f.pos,alpha=Math.min(1,k*6,(1-k)*2.8)
 const parts=[],lift=Math.sin(Math.PI*clamp01(k/.94))
 function project(x,z,h){
 const q=(f.invoke?.53:1)*670/(670-z*.88-h*.475)
 return [cx+dir*x*q,cy+(.475*z-.88*h)*q,z*.88+h*.475,q]
 }
 function panel(a,b,d,e,fill,edge,opacity){
 parts.push({z:(a[2]+b[2]+d[2]+e[2])/4,a,b,d,e,fill,edge,opacity})
 }
 // Tapered trails and crest surfaces with independent roll and height.
 function strip(i,t){
 const arc=blade?3.95:tau
 const a=(blade?9:4)*k+i*tau/3-arc*t
 const r=(blade?122:86)*(1+i*.085)*(.39+.61*lift)
 const w=Math.sin(t*Math.PI)**.75
 function point(side){
 const radius=r-side*w*(blade?24:13)
 const x=radius*Math.cos(a),z=radius*Math.sin(a)
 if(wave){
 const crest=(.47+.53*Math.sin(t*Math.PI))*(65+13*Math.sin(t*22+k*7)+6*Math.cos(t*59-i))
 const high=(1-side)*lift*crest
 return project((k-.41)*205+36*Math.cos(t*5+i)+high*.38-40*i-side*46, (t-.5)*198,high)
 }
 const tilt=blade?(i===0?.58:-.55):.16
 const h=blade?48+tilt*x+z*.16:(1-t)*118*lift+9
 return project(x,z,h-side*w*9)
 }
 return [point(0),point(1)]
 }
 for(let i=0;i<(wave||blade?2:3);i++){
 let [a,d]=strip(i,0)
 for(let j=1;j<=40;j++){
 const [b,e]=strip(i,j/40)
 const light=.5+.5*Math.cos(j*.15+k*9)
 panel(a,b,d,e,wave?'#087cb3':col,j%5===0||light>.45?'#f5ffff':col,
 (wave?.34:blade?.62:.29)*Math.sin(j*Math.PI/41)**.55)
 a=b;d=e
 }
 }
 // Erupting tomb shards, falling lances, or branching electrical arcs.
 if(!wave&&!blade){
 for(let i=0;i<9;i++){
 const theta=i*2.4+(sky?0:k*.85),r=46+i%3*19
 const x=r*Math.cos(theta),z=r*Math.sin(theta),height=37+(i*31)%68
 const t=clamp01((k-.04*(i%4))/.42)
 const y=sky?165*(1-t*t):0
 const top=sky?height*(1-clamp01((k-.53)*4)):height*Math.sin(t*1.57)*lift*(soul?.77:1)
 if(storm){
 let p=project(x,z,0)
 for(let j=1;j<=8;j++){
 const q=project(x*(1-j/8)+9*Math.sin(i+15*j+Math.floor(k*20)),z,top*j/6)
 panel(p,q,p,q,col,'#ffffff',.72);p=q
 }
 }else{
 const width=soul?7:sky?4:6
 const base=project(x,z,y),tip=project(x*(sky?1.42:1.18),z,top+y)
 const a=project(x-width,z,y+top*.26),b=project(x+width,z,y+top*.26)
 const mid=project(x,z+width,y+top*.34)
 panel(tip,a,mid,base,soul?'#0d2833':col,col,.86)
 panel(tip,b,mid,base,col,'#fbffff',.68)
 }
 }
 }
 // Ballistic spray and fragments. All frames use the same launch parameters.
 for(let i=0;i<94;i++){
 const t=(k-.21-(i%11)*.024)*1.78
 if(t<0||t>1)continue
 const a=i*2.4,r=48+i*71%131
 function fly(u){
 const s=r*(.17+u*.94)
 return project(s*Math.cos(a)+(wave?u*82:0),s*Math.sin(a),4*u*(1-u)*(19+(i*41)%101))
 }
 const p=fly(t),q=fly(Math.max(0,t-(wave?.018:.044)))
 parts.push({z:p[2],a:p,b:q,edge:i%3?col:'#ffffff',opacity:1-t})
 }
 parts.sort((a,b)=>a.z-b.z)
 const core=project((k-.44)*(wave||blade?200:34),-48+98*k,soul?lift*65:sky?44+100*(1-clamp01(k/.46)):30+lift*24)
 return front=>{
 c.save()
 if(!front){
 c.save();c.translate(cx,cy);c.scale(1,.47)
 c.globalAlpha=alpha
 if(f.invoke)c.scale(.53,.53)
 glow(0,0,151,'#050820ef');glow(0,0,110,col+'ae')
 if(k>.44){
 const u=(k-.44)/.56
 c.globalAlpha*=1-u
 for(let i=0;i<2;i++){
 oval(0,0,(170-i*20)*Math.sqrt(u), (170-i*20)*Math.sqrt(u),'#ffffff09')
 c.strokeStyle=i?col:'#eaffff';c.lineWidth=3-i;c.stroke()
 }
 }
 c.restore()
 const row=f.finale?finisherRows[f.id]:spellRows[f.kind]
 const size=(f.invoke?131:245)*(1+.1*lift)
 const phase=k<.44?k*.5/.44:.5+(k-.44)*.5/.56
 sequence(row,cx,cy-size*(blade?.10:.23),size,phase,lessMotion.matches?.38:.88,dir)
 }
 let drawn=false
 function spirit(){
 if(drawn||(core[2]>0)!==front)return
 drawn=true
 c.globalAlpha=1
 stamp(f.art,core[0],core[1],(wave?177:145)*(.67+.38*lift)*core[3],alpha*.81,blade?.38*(k-.44):0,dir)
 }
 for(const p of parts){
 if((p.z>0)!==front)continue
 if(p.z>=core[2])spirit()
 c.globalAlpha=alpha*p.opacity*(front?.64:.82)
 const {a,b,d,e}=p
 if(d){
 c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(e[0],e[1]);c.lineTo(d[0],d[1])
 c.fillStyle=p.fill;c.fill()
 }
 c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])
 c.lineCap='round'
 c.strokeStyle=col+'57';c.lineWidth=5*a[3];c.stroke()
 c.strokeStyle=p.edge;c.lineWidth=(d?1.65:1.3)*a[3];c.stroke()
 }
 spirit()
 c.restore()
 }
}
