// Source rectangles stay independent because a few weapons cross cell borders.
// Fit the new pose between the two FOVs of the existing painted frames.
const driveEdges=[
 [[0,373,730,1079,1448],[5,357]],[[0,358,717,1070,1448],[368,711]],
 [[0,336,715,1078,1448],[722,1078]],
 [[0,365,734,1085,1448],[10,339]],[[0,350,728,1086,1448],[385,689]],
 [[0,358,720,1087,1448],[736,1040]]
]
function driveTile(g,id,x,y,w,h){
 const [edges,[top,bottom]]=driveEdges[Math.floor(id/4)]
 const col=id%4,left=edges[col],width=edges[col+1]-left,height=bottom-top
 const scale=.98/Math.max(362,width,height)
 const a=w*width*scale,b=h*height*scale
 // Neighbouring weapon tips cross the top-left corner of these two cells.
 const spill=id===9||id===10
 if(spill){
  g.save();g.beginPath()
  const cut=h*(id===10?.46:.36)
  g.rect(x+w*.075,y,w*.925,cut)
  g.rect(x,y+cut,w,h-cut)
  g.clip()
 }
 g.drawImage(sheets['drive'+Math.floor(id/12)],left,top,width,height,x+(w-a)/2,y+(h-b)/2,a,b)
 if(spill)g.restore()
}
const driveHands=[
 '48526766','40486059','45566166','38495466','34486356','43457158','45456855',
 '42436952','48476655','44465459','47566954','44458353','42478057','46526956',
 '46487356','43456961','40486253','37485755','42486957','39516660','41466961'
].map(v=>v.match(/../g).map(Number))

// Recoil only moves the painted body. Path distance and status timers stay
// authoritative, even when several projectiles arrive on the same tick.
function reactToHit(e,kind,from,damage,guard){
 const profile=guard?'guard':kind==='bolt'||kind==='arc'?'shock':
  ['wind','wave','shell'].includes(kind)?'launch':
  ['soul','orb'].includes(kind)?'bind':kind==='fire'?'ember':'slash'
 const force=Math.min(1,.21+Math.sqrt(damage/265))*(e.boss?.58:e.elite?.83:1)
 const old=e.reaction
 if(old&&time-old.start<.085&&force<=old.force*1.2)return
 const dx=from?e.pos[0]-from[0]:0
 const dir=Math.abs(dx)>4?Math.sign(dx):-(e.face||1)
 const duration={shock:.24,launch:.33,bind:.28,slash:.23,guard:.17,ember:.13}[profile]
 e.reaction={start:time,dir,force,profile,duration}
}
function recoilAt(e,size){
 const r=e.reaction
 if(!r||lessMotion.matches)return null
 const t=(time-r.start)/r.duration
 if(t<0||t>=1)return null
 const amount=r.force*size,dir=r.dir*(e.face||1)
 const impulse=Math.sin(Math.PI*Math.sqrt(t))*(1-t)
 const settle=Math.sin(2*Math.PI*t)*(1-t)
 let shift=0,lift=0,angle=0
 switch(r.profile){
 case 'launch':
  shift=.31*impulse;lift=.116*4*t*(1-t);angle=.22*settle;break
 case 'shock':
  shift=.049*Math.sin(t*29)*(1-t);angle=.081*Math.sin(t*23)*(1-t);break
 case 'bind':
  shift=-.074*impulse;lift=.048*Math.sin(Math.PI*t);angle=-.13*settle;break
 case 'guard':shift=.046*impulse;angle=.046*settle;break
 case 'ember':lift=.022*impulse;break
 default:
  shift=.15*impulse;angle=.25*settle;lift=.035*impulse
 }
 return {x:dir*shift*amount,y:-lift*amount,angle:dir*angle*r.force}
}
