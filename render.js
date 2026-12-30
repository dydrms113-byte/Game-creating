// Logical coordinates stay at 1440 x 810. Only the world camera zooms.
const camera={zoom:1,x:720,y:356}
const levels=[1,1.5,2.5]
let drag=null,skipClick=false
const sprites=new Map()
function fitView(){
 const width=Math.min(3840,Math.max(1,Math.round(canvas.getBoundingClientRect().width*devicePixelRatio)))
 if(width===canvas.width)return
 canvas.width=width
 canvas.height=Math.round(width*9/16)
 sprites.clear()
}
function localPoint(event){
 const r=canvas.getBoundingClientRect()
 return [(event.clientX-r.left)*1440/r.width,(event.clientY-r.top)*810/r.height]
}
function worldPoint(event){
 const [x,y]=localPoint(event)
 return [camera.x+(x-720)/camera.zoom,camera.y+(y-356)/camera.zoom]
}
function pan(x,y){
 const w=720/camera.zoom,h=292/camera.zoom
 camera.x=Math.max(w,Math.min(1440-w,x))
 camera.y=Math.max(64+h,Math.min(648-h,y))
}
function zoomTo(level,focus){
 const z=levels[level]
 if(!z||camera.zoom===z)return
 camera.zoom=z
 document.querySelector("main").classList.toggle("zoomed",z>1)
 pan(...focus)
 sprites.clear()
 $('#zoom').textContent='확대 '+z+'×'
 canvas.style.cursor=z===1?'pointer':'grab'
}
function setupCamera(){
 fitView()
 new ResizeObserver(fitView).observe(canvas)
 window.addEventListener('resize',fitView)
 $('#zoom').onclick=()=>{
 const [x,y]=selected?.pos||[camera.x,camera.zoom===1?335:camera.y]
 zoomTo((levels.indexOf(camera.zoom)+1)%levels.length,[x,y-(selected?.ascended?58:selected?30:0)])
 }
 canvas.onwheel=e=>{
 e.preventDefault()
 const [x,y]=worldPoint(e),[a,b]=localPoint(e)
 const index=levels.indexOf(camera.zoom)-Math.sign(e.deltaY),z=levels[index]
 if(z)zoomTo(index,[x-(a-720)/z,y-(b-356)/z])
 }
 canvas.onpointerdown=e=>{
 if(!e.isPrimary)return
 skipClick=false
 if(camera.zoom===1)return
 canvas.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,at:localPoint(e),x:camera.x,y:camera.y}
 }
 canvas.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 const p=localPoint(e)
 if(!skipClick&&dist(p,drag.at)<5)return
 skipClick=true
 pan(drag.x+(drag.at[0]-p[0])/camera.zoom,drag.y+(drag.at[1]-p[1])/camera.zoom)
 }
 canvas.onlostpointercapture=e=>{if(e.pointerId===drag?.id)drag=null}
}
function startScene(){
 const sx=canvas.width/1440,sy=canvas.height/810
 c.save()
 c.setTransform(sx,0,0,sy,0,0)
 c.beginPath();c.rect(0,63,1440,586);c.clip()
 c.translate(720,356);c.scale(camera.zoom,camera.zoom);c.translate(-camera.x,-camera.y)
}
// Cache at actual display size to avoid repeated, fractional texture filtering.
function sprite(id,phase,n){
 const key=phase+':'+id+':'+n
 if(sprites.has(key))return sprites.get(key)
 const cv=document.createElement('canvas')
 cv.width=cv.height=n
 const g=cv.getContext('2d',{willReadFrequently:true})
 g.imageSmoothingQuality='high'
 tile(g,id,0,0,n,n,false,phase)
 const image=g.getImageData(0,0,n,n),out=image.data,src=out.slice()
 // Alpha-aware local contrast. Avoid pulling black from transparent texels.
 const step=n*4
 for(let y=1;y<n-1;y++){
 const light=1.095-y/n*.145
 for(let x=1;x<n-1;x++){
 const i=y*step+x*4,a=i+3
 if(src[a]<10)continue
 const edge=1-(src[a-step]+src[a-4])/510
 const weight=.16*Math.min(src[a-step],src[a+step],src[a-4],src[a+4])/255
 for(let j=i;j<i+3;j++){
 const detail=4*src[j]-src[j-4]-src[j+4]-src[j-step]-src[j+step]
 out[j]=src[j]*light+detail*weight+edge*(j===i+2?35:54)
 }
 }
 }
 g.putImageData(image,0,0)
 const mask=document.createElement('canvas')
 mask.width=mask.height=n
 const m=mask.getContext('2d')
 m.drawImage(cv,0,0);m.globalCompositeOperation='source-in';m.fillStyle='#110d25';m.fillRect(0,0,n,n)
 const result={cv,mask}
 sprites.set(key,result)
 return result
}
function drawSprite(u,id,phase,size,offset){
 const transform=c.getTransform()
 const n=Math.max(1,Math.round(size*Math.abs(transform.a)))
 const {cv,mask}=sprite(id,phase,n)
 const left=-Math.floor(n/2),base=Math.round(n*soles.get(phase+id))
 c.save()
 c.setTransform(Math.sign(transform.a),0,0,1,Math.round(transform.e),Math.round(transform.f))
 c.drawImage(cv,left,-n+base+Math.round(offset*transform.d))
 c.restore()
}
function silhouette(u){
 const {size,id}=appearance(u)
 const phase=poseFrame(u)
 const {mask}=sprite(id,phase,Math.max(1,Math.round(size*canvas.width/1440*camera.zoom)))
 c.save()
 c.translate(...u.pos)
 const pose=u.h&&motionAt(u)
 if(pose)c.translate(pose.x*(u.face||1),0)
 c.save()
 c.transform(u.face||1,0,-.43,-.26,0,0)
 c.globalAlpha=.37
 c.drawImage(mask,-size/2,-size+size*soles.get(phase+id),size,size)
 c.restore()
 c.scale(1,.32)
 glow(0,1,size*.49,'#0b081adc')
 c.restore()
}
function visible(u){
 const [x,y]=u.pos
 return Math.abs(x-camera.x)<720/camera.zoom+100 &&
 Math.abs(y-camera.y-45)<292/camera.zoom+105
}
