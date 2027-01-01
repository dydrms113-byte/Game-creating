// Use a smoothed silhouette and low-frequency values for a shallow relief map.
// The relief and the soft projection are cached per pose at display resolution.
function bakeSurface(g,n){
 const original=g.getImageData(0,0,n,n),data=original.data
 const small=document.createElement('canvas'),s=Math.min(38,n)
 small.width=small.height=s
 const b=small.getContext('2d',{willReadFrequently:true})
 b.imageSmoothingQuality='high'
 b.drawImage(g.canvas,0,0,s,s)
 const low=b.getImageData(0,0,s,s).data
 const h=new Float32Array(s*s)
 for(let i=0;i<h.length;i++){
  const p=i*4
  h[i]=low[p+3]/255*(.71+(.25*low[p]+.6*low[p+1]+.15*low[p+2])*.0015)
 }
 const slopes=new Float32Array(h.length)
 for(let j=0;j<h.length;j++){
  const dx=(h[j+1]||0)-(h[j-1]||0),dy=(h[j+s]||0)-(h[j-s]||0)
  // A high key above and to the left, with a blue fill on the shadow side.
  slopes[j]=(.46*dx+.88*dy)/Math.sqrt(.15+dx*dx+dy*dy)
 }
 let mass=0,feet=0,lowest=0
 for(let j=data.length-1;j>0;j-=4)if(data[j]>172){lowest=Math.floor(j/(4*n));break}
 for(let y=0;y<n;y++){
  const v=Math.max(0,Math.min(s-1.01,(y+.5)*s/n-.5)),row=Math.floor(v),fv=v-row
  const side=y/n,base=1.045-.18*side*side
  for(let x=0;x<n;x++){
   const k=4*(y*n+x)
   if(data[k+3]<10)continue
   if(y>lowest-n*.067){feet+=x*data[k+3];mass+=data[k+3]}
   const u=Math.max(0,Math.min(s-1.01,(x+.5)*s/n-.5)),j=row*s+Math.floor(u),fu=u%1
   const shade=(slopes[j]*(1-fu)+slopes[j+1]*fu)*(1-fv)+(slopes[j+s]*(1-fu)+slopes[j+s+1]*fu)*fv
   const light=base+.29*shade
   const reflected=Math.max(0,-shade)*18
   data[k]=data[k]*light+10*Math.max(0,shade)
   data[k+1]=data[k+1]*light+reflected*.48
   data[k+2]=data[k+2]*light+reflected+side*4
  }
 }
 g.putImageData(original,0,0)
 const mask=document.createElement('canvas')
 mask.width=mask.height=64
 const m=mask.getContext('2d')
 m.filter='blur(1.5px)';m.drawImage(small,3,3,58,58)
 m.filter='none';m.globalCompositeOperation='source-in';m.fillStyle='#06091b';m.fillRect(0,0,64,64)
 return {cv:g.canvas,mask,foot:mass?feet/mass/n-.5:0}
}
let lights=[]
const lightBuffer=document.createElement('canvas')
const lightCtx=lightBuffer.getContext('2d')
lightBuffer.width=lightBuffer.height=640
function illuminate(){
 lights=[]
 for(const f of fx){
  const t=time-f.start
  if(t<0||!f.pos)continue
  const k=clamp01(t/f.dur)
  if(f.link||f.finale||f.invoke){
   const peak=f.link?.68:f.dur*.44
   lights.push({p:f.pos,col:f.link?links[f.i].color:f.color,
    power:.33*Math.sin(Math.PI*k)+.67*Math.exp(-(((t-peak)/.178)**2)),reach:f.invoke?196:310})
  }else if(f.style||f.sigil){
   lights.push({p:f.pos,col:f.color,power:(1-k)*.49,reach:137})
  }
 }
 lights.sort((a,b)=>b.power-a.power)
 lights.length=Math.min(6,lights.length)
 c.save();c.globalCompositeOperation='screen'
 for(const {p,col,power,reach} of lights){
  c.save();c.translate(p[0],p[1]+19);c.scale(1,.53)
  c.globalAlpha=power*(lessMotion.matches?.21:.57)
  glow(0,0,reach*.84,col+'ee')
  c.restore()
 }
 c.restore()
}
// Composite on the sprite alpha only, so the light wraps the lit side
// without leaving a glowing rectangular card behind the unit.
function litSurface(u,id,phase,n,surface){
 const cv=surface||sprite(id,phase,n).cv
 const [x,y]=u.pos
 let strength=0,dir=0,colour
 for(const {p,col,power,reach} of lights){
  const dx=p[0]-x,dy=p[1]-y+33
  const intensity=power*(1-Math.hypot(dx,dy)/reach)
  if(intensity>strength){strength=intensity;dir=dx*(u.face||1);colour=col}
 }
 if(u.action&&u.wind<=time&&time<u.fire+.18){
  const pulse=(u.action.power?.85:.47)*clamp01(1-Math.abs(time-u.fire)/.18)
  if(pulse>strength){strength=pulse;dir=1;colour=u.color}
 }
 if(strength<.06)return cv
 if(n>lightBuffer.width)lightBuffer.width=lightBuffer.height=Math.ceil(n/128)*128
 const g=lightCtx
 g.clearRect(0,0,n,n)
 g.drawImage(cv,0,0)
 g.globalCompositeOperation='source-atop'
 g.globalAlpha=strength*(lessMotion.matches?.35:.81)
 const gradient=g.createLinearGradient(dir<0?0:n,0,dir<0?n:0,n*.38)
 gradient.addColorStop(0,'#ffffff')
 gradient.addColorStop(.23,colour+'d9')
 gradient.addColorStop(.54,colour+'26')
 gradient.addColorStop(.83,colour+'00')
 g.fillStyle=gradient;g.fillRect(0,0,n,n)
 g.globalAlpha=1;g.globalCompositeOperation='source-over'
 return lightBuffer
}
