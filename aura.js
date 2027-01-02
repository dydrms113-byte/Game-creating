// Rear layers only. Reuse the same silhouettes in cards and the fusion scene.
const auras={
 59:{ink:'#48ffe2',light:'#fff6bf',core:'#009985'},
 56:{ink:'#ffd87b',light:'#fff9dd',core:'#6366ea'},
 61:{ink:'#47ceff',light:'#d4feff',core:'#2460f2'},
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
 }else if(id===59){
  // Aegis, with mirrored olive branches framing the owl.
  trace('M0 -56L45 -34 48 3Q41 35 0 53Q-41 35 -48 3L-45 -34Z','#73ffe2',1.7,'#05625e55',4)
  trace('M0 -50L41 -30 43 2Q38 32 0 49Q-38 32 -43 2L-41 -30Z','#fff4ba',.9)
  for(const sign of [-1,1]){
   g.save();g.scale(sign,1)
   trace('M27 37Q62 12 50 -32','#ffea99',1.3)
   for(let j=0;j<6;j++){
    g.save();g.translate(37+15*Math.sin(.45+j*.39),27-j*11);g.rotate(.72-j*.17)
    trace('M0 0Q-3 -7 5 -14Q7 -5 0 0Z','#fff1af',.7,'#44dcb7',1.6)
    g.restore()
   }
   g.restore()
  }
  trace('M0 -61L5 -52 0 -43 -5 -52Z','#fff6cd',1,'#48fee3',3)
 }else if(id===56){
  // Cathedral lancets and a lily finial.
  for(const sign of [-1,1]){
   g.save();g.scale(sign,1)
   for(const [x,y] of [[46,-19],[35,-34],[22,-45]]){
    trace('M'+(x-10)+' 28V'+(y+14)+'L'+x+' '+y+'L'+(x+10)+' '+(y+14)+'V26','#ffe0a2',1.1,'#7283ff55',3)
    trace('M'+x+' '+(y-4)+'v21m-5 -12h10','#fff6cc',1.4,0,3)
   }
   g.restore()
  }
  trace('M0 -62Q9 -56 2 -46C10 -62 21 -48 10 -45Q12 -52 4 -45L7 -40H-7L-4 -45Q-12 -52 -10 -45C-21 -48 -10 -62 -2 -46Q-9 -56 0 -62Z','#fffcd7',1,'#ffc550',3)
 }else if(id===61){
  ring(49,'#89eaff',1.3);ring(38,'#37a1ff',.9)
  for(let i=0;i<12;i++){
   g.save();g.rotate(i*Math.PI/6)
   trace(i%2?'M-3 -47L3 -42 -3 -39V-47':'M0 -48V-40M0 -44L-4 -47M0 -44L4 -47','#cbfaff',1.4,0,2)
   g.restore()
  }
  for(const sign of [-1,1]){
   g.save();g.scale(sign,1)
   const d='M28 -51L49 -31 42 -29 58 -7 49 -11 56 12 42 -7 47 -6 32 -33 39 -32Z'
   trace(d,'#a7faff',1,'#0e8cff',5)
   trace('M37 -44L45 -32 38 -31 52 -11','#f3ffff',1.5)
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
