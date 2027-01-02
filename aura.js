// Rear layers only. Reuse the same silhouettes in cards and the fusion scene.
const auras={
 50:{ink:'#bc62ff',light:'#f6daff',core:'#6a15fd'},
 57:{ink:'#ff4b20',light:'#fff394',core:'#c6120d'},
 58:{ink:'#46caff',light:'#fff8c4',core:'#255cff'}
}
function auraLayer(id){
 const theme=auras[id]
 if(theme.layer)return theme.layer
 const layer=document.createElement('canvas')
 layer.width=layer.height=560
 const g=layer.getContext('2d')
 g.translate(280,280);g.scale(4,4)
 const wash=g.createRadialGradient(0,0,9,0,0,63)
 wash.addColorStop(0,theme.ink+'ef')
 wash.addColorStop(.52,theme.core+'9a')
 wash.addColorStop(1,theme.core+'00')
 g.fillStyle=wash;g.fillRect(-66,-66,132,132)
 g.lineJoin=g.lineCap='round'
 function trace(d,col,w,fill,blur=0){
  const p=new Path2D(d)
  g.shadowColor=theme.ink;g.shadowBlur=blur*4
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(w){g.strokeStyle=col;g.lineWidth=w;g.stroke(p)}
  g.shadowBlur=0
 }
 function ring(r,col,w){
  g.beginPath();g.arc(0,0,r,0,Math.PI*2)
  g.lineWidth=w;g.strokeStyle=col;g.stroke()
 }
 if(id===50){
  // A broken moon and four blades forged from the same violet light.
  trace('M29 -43A51 51 0 1 0 47 21A46 46 0 1 1 29 -43Z','#fbe4ff',1.1,'#c678ff',5)
  for(const angle of [-.94,-.5,.5,.94]){
   g.save();g.rotate(angle)
   const h=Math.abs(angle)<.7?61:54
   g.translate(0,-h)
   trace('M0 0L3 10 1 34 7 35 0 39 -7 35 -1 34 -3 10Z','#e9acff',1,'#7b39df',4)
   trace('M0 0L0 34 -2 10Z',null,0,'#fffaff')
   trace('M0 34V45','#f6d4ff',1.5)
   g.restore()
  }
 }else if(id===57){
  // Two swept fire plumes with dark red vanes inside the flame.
  for(const side of [-1,1]){
   g.save();g.scale(side,1)
   const heat=g.createLinearGradient(0,-53,0,32)
   heat.addColorStop(0,'#ff2c0a88');heat.addColorStop(.46,'#ff6d13');heat.addColorStop(1,'#9a030733')
   trace('M4 28 Q42 14 50 -8 L42 -4 Q54 -17 53 -28 Q50 -18 42 -14 C43 -24 59 -38 47 -54 Q49 -40 36 -34 L39 -44 Q14 -33 10 -9Z','#ff783c',1,heat,5)
   trace('M8 16 Q46 -8 48 -31 Q35 -16 28 -18 L32 -28 Q11 -16 8 16Z','#ffdd5a',1.3,'#b80916',3)
   trace('M10 15 Q30 -1 38 -23 Q26 -18 21 -11 L25 -22 Q14 -17 10 15Z','#fff9ae',.8,'#ff9816',3)
   trace('M30 -23Q45 -39 46 -43L42 -29 38 -25 39 -31Z',null,0,'#ffcc39')
   trace('M31 9Q49 0 50 -13L44 -6 44 -10Z',null,0,'#ffe565')
   trace('M18 -18Q29 -40 23 -50Q36 -36 18 -18Z',null,0,'#ff8431',3)
   trace('M50 -30Q58 -42 56 -48Q61 -42 50 -30Z',null,0,'#ff7223',2)
   trace('M24 23 Q53 4 57 -9 Q41 4 36 1Z','#ffba39',1,'#ff330a',3)
   g.restore()
  }
 }else{
  ring(45,'#0077ff',2);ring(45,'#fff9c6',1.2);ring(41,'#ffe37f',.75)
  for(let i=0;i<16;i++){
   g.save();g.rotate(i*Math.PI/8)
   trace('M0 -'+(i%2?50:58)+'L2 -45 0 -41 -2 -45Z','#ffcf52',.7,'#fff3a8',2)
   g.restore()
  }
  for(const side of [-1,1]){
   g.save();g.scale(side,1)
   const bolt='M24 -46L32 -34 39 -30 34 -28 46 -20 47 -16 54 -10 44 -9 53 5 50 4 56 13 41 2 45 15 37 14 28 23'
   trace(bolt,'#168bff',3,null,6);trace(bolt,'#e6ffff',1.3)
   trace('M36 -26L43 -27 48 -22 52 -25 M45 -8L54 -4 59 -10 M44 14L50 23 49 29 55 34','#afffff',.9)
   g.restore()
  }
 }
 return theme.layer=layer
}
function drawAura(g,id,size,clock=0,power=0){
 const a=auras[id]
 if(!a)return
 const pulse=Math.sin(clock*2.4)
 g.save()
 g.scale(size/100,size/100)
 g.globalAlpha*=.89+.055*pulse+.05*power
 const radius=70+pulse+4*power
 g.drawImage(auraLayer(id),-radius,-radius,2*radius,2*radius)
 for(let i=0;i<12;i++){
  const t=(i*.38197+clock*.39)%1
  const x=(i%2?1:-1)*(26+21*Math.sin(i*7.4)**2+6*Math.sin(t*4+i))
  const y=52-t*111,r=(i%3?1:1.8)*Math.sin(t*Math.PI)
  g.fillStyle=i%2?a.light:a.ink
  g.beginPath();g.moveTo(x,y-2*r);g.lineTo(x+r,y);g.lineTo(x,y+2*r);g.lineTo(x-r,y);g.fill()
 }
 g.restore()
}
function battleAura(u){
 const {id,size}=appearance(u)
 if(!auras[id])return
 const t=lessMotion.matches?0:time+u.pos[0]*.013
 const power=lessMotion.matches||u.fire==null?0:Math.max(0,1-Math.abs(time-u.fire)/.25)
 c.save();c.translate(u.pos[0],u.pos[1]-size*.594)
 drawAura(c,id,size*.89,t,power)
 c.restore()
}

// Zeus's current flows from the storm cloud through the belt and both arms.
// Landmarks are in 180px atlas space. Keep the upper face and beard clear.
const stormTracks={
 s:[[151,93],[[78,99,60,91,77,80,73,69,90,64,98,74,111,78,123,90,137,85,151,93],
 [79,97,96,94,91,87,105,83,121,90,113,105,88,111,77,125,64,128,87,146,115,141,132,126,124,110,141,101,151,93],
 [76,70,52,76,44,88,61,85,53,106,69,116],[123,89,136,76,151,78,163,93,157,105]]],
 charge:[[48,27],[[145,88,126,91,112,81,96,82,85,72,69,70,75,60,52,55,48,27],
 [46,27,34,39,44,56,54,51,66,71,83,84,109,87,97,101,76,106,62,128,83,144,112,138,128,112,119,106,145,88],
 [28,65,36,53,24,43,48,27,56,16,72,11],[86,72,98,80,92,91,111,86]]],
 strike:[[148,68],[[50,93,64,88,59,75,73,72,80,85,98,93,112,87,119,79,131,81,148,68],
 [48,93,54,107,71,98,89,99,77,112,54,116,39,132,65,145,92,138,108,121,98,113,116,93,136,90,148,68],
 [49,94,37,85,46,72,65,63],[123,72,139,63,148,68,159,52,174,56]]],
 recover:[[89,106],[[145,101,134,104,120,99,106,94,94,88,86,76,72,85,75,100,89,106],
 [89,106,100,111,116,98,106,116,74,121,60,131,77,146,113,140,133,125,125,113,145,101],
 [84,76,65,80,66,91,57,102,79,113],[91,106,101,97,113,98]]]
}
function stormBody(g,phase,size,clock=0,meshSize=0){
 const [hand,tracks]=stormTracks[phase]
 g.save();g.scale(size/180,size/180)
 // Sample the inverse displacement grid immediately after skinMesh.
 function point(x,y){
  if(!meshSize)return [x,y]
  const u=x*cells/180,v=y*cells/180,i=Math.floor(u),j=Math.floor(v)
  const k=2*(j*vertices+i),w=u-i,h=v-j,b=k+2*vertices
  const shift=d=>((1-h)*((1-w)*uv[k+d]+w*uv[k+d+2])+h*((1-w)*uv[b+d]+w*uv[b+d+2]))*180/meshSize
  return [x-shift(0),y-shift(1)]
 }
 const surge=phase==='strike'||phase==='charge'
 g.lineJoin='round';g.lineCap='round'
 for(const [j,path] of tracks.entries()){
  const weight=[.82,.64,.43,.46][j]
  g.beginPath()
  for(let i=0;i<path.length;i+=2){
   const [x,y]=point(path[i],path[i+1])
   if(!i){g.moveTo(x,y);continue}
   const [a,b]=point(path[i-2],path[i-1])
   // A cloud bank hides the return path, breaking the loop into forks.
   if(j===1&&i===16){g.moveTo(x,y);continue}
   const offset=Math.sin(clock*15+i*4+j)*.29
   const kx=a*.68+x*.32+(b-y)*offset,ky=b*.68+y*.32+(x-a)*offset
   g.lineTo(kx,ky)
   if(i%6===2){
    g.moveTo(kx,ky)
    g.lineTo(kx+(y-b)*.39,ky+(a-x)*.39)
    g.lineTo(kx+(y-b)*.62+(x-a)*.22,ky+(a-x)*.62+(y-b)*.22)
    g.moveTo(kx,ky)
   }
   g.lineTo(a*.33+x*.67-(b-y)*offset*.42,b*.33+y*.67-(x-a)*offset*.42)
   g.lineTo(x,y)
  }
  function stroke(width,colour){
   g.lineWidth=width*weight;g.strokeStyle=colour;g.stroke()
  }
  stroke(12,'#136aff32');stroke(5,'#007cff85');stroke(2.25,'#36dcff');stroke(1.15,'#f6ffff')
  if(clock){
   g.setLineDash([10,45]);g.lineDashOffset=-clock*(surge?130:64)
   stroke(1.65,'#ffffff');g.setLineDash([])
  }
 }
 for(const [x,y,r] of [hand.concat(surge?19:10),[tracks[0][0],tracks[0][1],11]]){
  const [a,b]=point(x,y)
  const light=g.createRadialGradient(a,b,0,a,b,r)
  light.addColorStop(0,surge?'#ffffff':'#fffbd4')
  light.addColorStop(.26,surge?'#a1faffee':'#78eaff88')
  light.addColorStop(1,'#007fff00')
  g.fillStyle=light;g.fillRect(a-r,b-r,2*r,2*r)
 }
 g.restore()
}
