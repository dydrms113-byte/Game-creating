// Four hand-staged phases per row. Fade the atlas margins to black before
// screen compositing, so the next cell never leaks into a bright effect.
const effectTiles=[]
function effectTile(row,col){
 const index=row*4+col
 if(effectTiles[index])return effectTiles[index]
 const im=sheets['surge'+Math.floor(row/4)]
 const w=im.width/4,h=im.height/4
 const cv=document.createElement('canvas')
 cv.width=w;cv.height=h
 const g=cv.getContext('2d')
 g.drawImage(im,col*w,(row%4)*h,w,h,0,0,w,h)
 g.globalCompositeOperation='destination-in'
 for(let i=0;i<2;i++){
  const mask=g.createLinearGradient(0,0,i?w:0,i?0:h)
  for(const [at,alpha] of [[0,0],[.035,0],[.104,1],[.9,1],[.962,0],[1,0]])mask.addColorStop(at,'rgba(0,0,0,'+alpha+')')
  g.fillStyle=mask;g.fillRect(0,0,w,h)
 }
 effectTiles[index]=cv
 return cv
}
function sequence(row,x,y,size,progress,opacity,side=1){
 if(progress<0||progress>=1||opacity<=0)return
 const phase=progress<=.5?progress*4:2+Math.min(1,(progress-.5)*2.9)
 const cell=Math.floor(phase),mix=ritualEase(phase-cell)
 c.save()
 c.translate(x,y);c.scale(side,1)
 c.globalCompositeOperation='screen'
 const alpha=c.globalAlpha*opacity*Math.min(1,progress*9,(1-progress)*5)
 for(let j=0;j<2;j++){
  const a=alpha*(j?mix:1-mix)
  if(a<.007)continue
  c.globalAlpha=a
  c.drawImage(effectTile(row,cell+j),-size*.5,-size*.5,size,size)
 }
 c.restore()
}
const spellRows={wave:0,bolt:1,arc:1,soul:2,orb:2,cut:3,light:7,shell:5,wind:6,arrow:7}
// Aligned with finishers in arsenal.js. The element supports the hero's
// own apparition (e.g. healing light, a sunburst or a descending lance).
const finisherRows=[0,1,3,0,5,7,6,5,4,3,1,4,5,1,2,3,6,7,0,6,2]
function fork(a,b,seed,energy,colour,branch=true){
 const pts=[a],dx=b[0]-a[0],dy=b[1]-a[1]
 const L=Math.hypot(dx,dy)||1
 for(let j=1;j<14;j++){
  const t=j/14
  const s=Math.sin(t*Math.PI)*Math.sin(j*15.17+seed)*Math.min(L*.16,21)
  pts.push([a[0]+dx*t-s*dy/L,a[1]+dy*t+s*dx/L])
 }
 pts.push(b)
 line(pts,10*energy,colour+'4d');line(pts,3.5*energy,colour);line(pts,energy*1.25,'#ebfdff')
 if(branch)for(const j of [4,9]){
  const [x,y]=pts[j]
  fork([x,y],[x+dx*.23+(j===4?1:-1)*dy*.33,y+dy*.25],seed+j,energy*.48,colour,false)
 }
}
// Draw the back and front halves separately around the actors. The attack
// travels in world coordinates, so zoom and pan do not move the impact site.
function linkField(f){
 const t=time-f.start,k=clamp01(t/.68),release=clamp01((t-.68)/.64)
 const col=links[f.i].color,[x,y]=f.pos,r=f.radius
 const fade=Math.min(1,t*6,(1-release)*1.65)
 c.save()
 c.translate(x,y+17)
 c.save();c.scale(1,.57)
 c.globalAlpha=fade
 glow(0,0,r*1.42,'#080a22d7')
 glow(0,0,r*.93,col+'91')
 for(let j=0;j<8;j++){
  c.rotate(tau/8)
  c.beginPath();c.arc(0,0,r,.06,.69)
  c.lineWidth=1.5;c.strokeStyle=col+'bd';c.stroke()
  line([[r-2,0],[r-10,-4],[r-10,4],[r-2,0]],1,col,col)
 }
 if(release>0){
  const q=r*Math.sqrt(release)
  c.globalAlpha*=1-release
  oval(0,0,q,q,col+'33');c.strokeStyle=col;c.lineWidth=5*(1-release);c.stroke()
  for(let j=0;j<12;j++){
   c.rotate(tau/12)
   const len=r*(.4+.57*Math.sin(j*17)**2)*clamp01(release*5)
   const path=[[0,0],[len*.41,5],[len*.58,-4],[len*.72,1],[len,6]]
   line(path,5,'#060924ba');line(path,1.5,col)
  }
 }
 c.restore()
 if(!lessMotion.matches&&k<1){
  for(const [a,b] of f.sources){
   const trail=[]
   for(let j=0;j<=15;j++){
    const v=clamp01(k*1.55-.48*j/15)
    trail.push([(a-x)*(1-v),(b-y-17)*(1-v)-Math.sin(v*Math.PI)*48])
   }
   c.globalAlpha=Math.sin(k*Math.PI)
   line(trail,7,col+'65');line(trail,1.6,'#efffff')
   glow(...trail[0],17,col+'ed')
  }
 }
 c.restore()
}
function eruption(f,front){
 const elapsed=time-f.start,k=clamp01(elapsed/.68),u=clamp01((elapsed-.68)/.64)
 const [x,y]=f.pos,index=f.i,col=links[index].color,r=f.radius
 const stageTime=k<1?k*.5:.5+u*.5
 const peak=Math.sin(stageTime*Math.PI)
 // Keep the crest below the HUD when zoomed in on an upper lane.
 const room=y+13-camera.y+282/camera.zoom
 const base=Math.min(r*(f.full?1.53:1.62),Math.max(142,room*1.29))
 const sign=f.sources[0][0]>x?-1:1
 c.save();c.translate(x,y+13)
 if(lessMotion.matches){
  if(!front)sequence(index,0,-base*.25,base*.72,stageTime,.56,sign)
  c.restore();return
 }
 // Each skill has an independent silhouette, vertical profile and timing.
 if(!front){
  c.globalAlpha=.92
  if(index===0){
   const surge=sign*r*(stageTime-.51)*1.74
   sequence(0,surge,-base*.24,base*1.13,stageTime,1,sign)
   for(let j=1;j<=2;j++)sequence(0,surge-sign*j*55,-28,base*.61,stageTime-j*.08,.6,sign)
  }else if(index===1){
   sequence(1,0,-base*.30,base*1.1,stageTime,1)
   if(k>.55&&u<.47){
    const seed=Math.floor(elapsed*22)
    for(let j=-1;j<=1;j++){
     const a=[j*88,-base*(j?.51:.76)],b=[j*72,1-j*j*12]
     fork(a,b,seed+j*2,j?.64:1.32,col)
     glow(...b,36,'#d6f6ffdd')
    }
   }
  }else if(index===2){
   sequence(2,0,-base*.25,base*1.06,stageTime,1,sign)
  }else if(index===3){
   sequence(3,0,-base*.14,base*1.24,stageTime,1,sign)
   for(let j=-1;j<=1;j+=2){
    const v=clamp01((elapsed-.33-(j+1)*.1)*3.7)
    if(v>0&&v<1){
     c.save();c.rotate(.53*j)
     c.globalAlpha=Math.sin(Math.PI*v)
     const slash=(v-.5)*r*2
     line([[slash-125,9],[slash,0],[slash+99,-3]],17,'#ff443588')
     line([[slash-125,9],[slash,0],[slash+99,-3]],4,'#fff5c9')
     c.restore()
    }
   }
  }else if(index===4){
   sequence(4,0,-base*.24,base*1.2,stageTime,1)
   for(const p of f.sources)sequence(4,p[0]-x,p[1]-y-16,92,stageTime,.77)
  }else if(index===5){
   sequence(5,0,-base*.24,base*1.22,stageTime,1)
   for(let j=0;j<5;j++){
    const v=clamp01((elapsed-.21-.041*j)*2.65)
    if(v>0&&v<1)stamp(23,(1-v)*155+(j-2)*46,-245*(1-v*v),100,Math.sin(v*Math.PI))
   }
  }else{
   sequence(6,0,-base*.25,base*1.16,stageTime,1)
  }
 }
 // Orbital wisps, shards and counter-rotating wind ribbons pass on both
 // sides of the character plane according to their depth, not draw order.
 if(index===2||index===4||index===6){
  const n=index===2?5:index===4?12:7
  for(let j=0;j<n;j++){
   const a=tau*j/n+elapsed*(index===4?1.35:index===6?7:3.6)
   const radius=r*(index===2?1.12-.78*k:index===4?.75+.48*u:.38+.093*j)
   const z=radius*Math.sin(a)
   if((z>0)!==front)continue
   const h=index===6?20+j*19:index===2?31+85*k:27+54*Math.sin(Math.PI*u)
   const dx=radius*Math.cos(a),dy=.47*z-h
   c.globalAlpha=peak*(front?.78:.92)
   if(index===2)stamp(4,dx,dy,73+z*.2,1,a+Math.PI/2)
   if(index===4){
    const hex=Array.from({length:7},(_,i)=>[dx+18*Math.cos(i*tau/6),dy+24*Math.sin(i*tau/6)])
    line(hex,1.4,'#d1ffcc','#5bffb638')
   }
   if(index===6){
    const pts=Array.from({length:18},(_,p)=>{
     const v=p/17,b=a-v*1.94
     return [radius*Math.cos(b),radius*.47*Math.sin(b)-h+v*34]
    })
    line(pts,6,col+'84');line(pts,1.4,'#fcf6ff')
   }
  }
 }
 if(front&&u>0){
  c.globalAlpha=1-u
  for(let j=0;j<38;j++){
   const a=j*2.4,s=(.25+.88*((j*13)%37)/37)*r
   const point=v=>[Math.cos(a)*s*Math.sqrt(v),Math.sin(a)*s*.48*Math.sqrt(v)-4*v*(1-v)*(25+j*71%104)+19*v*v]
   const p=point(u),q=point(Math.max(0,u-.047))
   line([p,q],j%3?1.65:3.4,j%3?col:'#fff4d2')
   if(j%5===0)glow(...p,8,col+'ce')
  }
 }
 c.restore()
}
function drawLink(f){
 const k=(time-f.start)/f.dur
 const [x,y]=linkAnchor(f)
 const g=links[f.i],s=1/Math.sqrt(camera.zoom)
 c.save();c.translate(x,y);c.scale(s,s)
 c.globalAlpha=Math.min(1,k*7,(1-k)*4)
 c.fillStyle=grad(-16,32,'#15284bf0','#070f24ee')
 c.beginPath();c.roundRect(-78,-16,156,32,7);c.fill()
 line([[-66,16],[66,16]],1.6,g.color)
 relic(c,f.i,-59,0,32)
 label(16,6,(f.full?'✦ ':'')+g.name,g.color,16)
 c.restore()
}
