// Coordinates in a 90px pose proof, in atlas phase order, then drive.
// The focus can be a tool, a clasp, a shoulder guard or a mount's harness.
const relicPositions={
 4:[[49,55],[44,53],[24,42],[39,44],[39,46]],
 52:[[25,58],[28,55],[22,57],[24,57]],
 5:[[67,36],[58,44],[70,40],[65,63],[71,44]],
 53:[[51,64],[58,14],[76,26],[55,62]],
 6:[[58,44],[58,43],[66,47],[57,69],[70,41]],
 54:[[55,49],[51,39],[68,41],[54,57]],
 12:[[36,39],[31,41],[37,42],[41,46],[43,47]],
 60:[[49,48],[55,49],[45,48],[43,54]],
 14:[[50,54],[50,58],[40,52],[45,52],[50,55]],
 62:[[48,55],[42,52],[41,57],[39,56]],
 15:[[39,40],[45,57],[46,47],[43,53],[43,57]],
 63:[[44,43],[42,46],[43,50],[43,51]],
 16:[[45,55],[47,59],[40,53],[47,59],[47,53]],
 64:[[40,50],[45,46],[38,50],[43,55]],
 17:[[40,38],[40,46],[45,47],[44,45],[43,48]],
 65:[[51,54],[50,54],[44,55],[46,61]],
 18:[[42,48],[36,44],[44,45],[44,53],[42,51]],
 66:[[62,49],[64,47],[55,49],[60,54]],
 19:[[51,52],[47,61],[38,56],[44,63],[43,60]],
 67:[[49,67],[50,68],[38,63],[46,66]],
 1:[null,[41,51],[30,43],[30,50],[44,49]],
 49:[null,[43,51],[35,52],[46,56]],
 3:[null,[39,40],[32,44],[44,50],[40,42]],
 51:[null,[42,37],[38,39],[38,33]],
 20:[null,[36,44],[37,39],[40,52],[43,44]],
 68:[null,[63,52],[38,53],[52,52]]
}
// Equipment coordinates are measured on 240px idle portraits. The same layer
// is baked into the idle mesh, so every ornament follows its underlying cloth.
function insignia(g,id,n,phase){
 g.save()
 g.scale(n/240,n/240)
 g.globalCompositeOperation='source-atop'
 g.lineJoin=g.lineCap='round'
 function path(d,fill,stroke='#451f16',width=1.4){
  const p=new Path2D(d)
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}
 }
 function gold(y,h){
  const m=g.createLinearGradient(0,y,0,y+h)
  ;['#ffef99','#b26421','#fff4ae','#df942a','#6b3417'].forEach((c,i)=>m.addColorStop(i/4,c))
  return m
 }
 const red='#de1836',blue='#2b9dff',green='#19df96'
 function star(x,y,r,col){
  g.save();g.translate(x,y);g.scale(r/10,r/10)
  path('M0 -12 L3 -6 9 -8 7 -2 12 0 6 3 7 8 3 7 0 13 -3 7 -7 8 -6 3 -12 0 -7 -2 -9 -8 -3 -6Z',gold(-11,23))
  path('M0 -7L6 0 0 8 -6 0Z',col,'#512314',2)
  path('M0 -5L0 1 -4 0Z','#fff',null)
  path('M0 1L5 0 0 7Z','#330423aa',null)
  g.restore()
 }
 function laurel(x,y,deg,s){
  g.save();g.translate(x,y);g.rotate(deg*Math.PI/180);g.scale(s,s)
  path('M0 0Q17 -3 32 -20',null,'#fcce61',2)
  for(let i=0;i<5;i++){
   g.save();g.translate(i*6,-i*2-i*i*.47);g.rotate(-.24-i*.15)
   path('M0 0 Q-2 -6 3 -10 Q6 -5 0 0 M1 0 Q8 -1 11 4 Q5 6 1 0',gold(-10,15),'#633113',.8)
   g.restore()
  }
  g.restore()
 }
 function jewel(x,y,r,col){
  g.save();g.translate(x,y);g.scale(r/10,r/10)
  path('M-10 0A10 10 0 1 0 10 0A10 10 0 1 0 -10 0',gold(-10,20))
  const m=g.createRadialGradient(-2,-3,0,0,0,7)
  m.addColorStop(0,'#ffffff');m.addColorStop(.38,col);m.addColorStop(1,'#23122c')
  path('M-7 0A7 7 0 1 0 7 0A7 7 0 1 0 -7 0',m)
  g.restore()
 }
 const anchor=relicPositions[id]?.[phase==='drive'?4:phaseColumn[phase]]
 if(anchor){
  const hero=id%48,asc=id>=48
  const colour=auras[hero+48].ink
  g.scale(8/3,8/3);g.translate(...anchor)
  if(!asc)g.scale(.86,.86)
  const rim=gold(-5,10)
  function spokes(n,shape){
   g.save()
   for(let i=0;i<n;i++){
    path(shape,rim,'#552817',.38)
    g.rotate(2*Math.PI/n)
   }
   g.restore()
  }
  if(hero===4){
   spokes(8,'M-1 -3V-6H1V-3Z')
   jewel(0,0,4.4,colour)
  }else if(hero===5||hero===6){
   spokes(hero===5?4:6,hero===5?'M0 -7L1.4 -2H-1.4Z':'M0 -1 Q-4 -5 0 -6 Q4 -5 0 -1')
   jewel(0,0,2.7,colour)
  }else if(hero===14){
   path('M-6 0Q0 -6 6 0Q0 6 -6 0 M0 3V6L3 3',rim,'#472619',.7)
   jewel(0,0,2.4,colour)
  }else if(hero===16||hero===19){
   path('M0 -6L4 0 0 6 -4 0Z','#532052',rim,1.1)
   path('M0 -4L1 -1 3 0 1 1 0 4 -1 1 -3 0 -1 -1Z',colour,'#fff4ce',.4)
  }else if(hero===18||hero===15||hero===17){
   for(const side of [-1,1]){
    g.scale(side,1)
    path('M0 0L-7 -4 -5 -1 -7 -1 -2 3 0 2Z',rim,'#5a321c',.55)
    g.scale(side,1)
   }
   jewel(0,0,3.2,hero===15?red:colour)
  }else{
   star(0,0,4.6,colour)
  }
  g.restore()
  return
 }
 // Shield rims, pauldrons and hammer heads in the 180px pose proof.
 const guardianFit={
  11:[[62,122,-67,1,99,36],[48,131,-46,.86,85,49],[43,106,-53,.78,81,60],[60,113,-55,.98,120,54],[53,129,-46,.8,82,53]],
  59:[[74,116,-68,.69,100,61],[72,112,-69,.66,87,54],[52,111,-63,.54,98,71],[62,120,-61,.63,100,70]],
  8:[[81,86,-16,1,105,125],[92,91,-41,.87,96,122],[78,95,19,.82,87,116],[86,99,-7,.93,98,122],[86,100,27,.8,96,121]],
  56:[[92,75,-9,.75,143,84],[95,68,-16,.71,148,84],[72,78,10,.61,126,94],[78,67,18,.65,140,85]],
  13:[[150,65,41,1,86,66],[49,25,-42,.85,93,105],[150,132,22,.95,100,76],[145,148,21,.92,103,101],[147,54,33,.82,93,104]],
  61:[[89,89,-10,.8,87,59],[50,14,25,.78,83,56],[151,73,5,.8,85,77],[81,119,44,.76,103,75]]
 }
 if(guardianFit[id]){
  const [x,y,deg,k,bx,by]=guardianFit[id][phase==='drive'?4:phaseColumn[phase]]
  const hero=id%48,asc=id>=48
  g.scale(4/3,4/3)
  g.save();g.translate(x,y);g.rotate(deg*Math.PI/180);g.scale(k,k)
  if(hero===11){
   // Leave the original owl visible inside the double rim.
   g.scale(1,.77)
   for(const side of [-1,1]){
    g.save();g.scale(side,1)
    path('M31 -16 Q44 0 31 16 L29 10 Q36 0 29 -10Z',gold(-15,30))
    jewel(35,0,4.4,asc?'#38ffdc':'#3570f5')
    g.restore()
   }
  }else if(hero===8){
   path('M-13 5Q-11 -13 3 -10L12 1 1 9Z','#224381',gold(-10,19),2)
   path('M0 -9Q5 -6 1 0C6 -9 12 -2 5 1Q6 -3 2 1L4 5 0 3 -4 5 -2 1Q-6 -3 -5 1C-12 -2 -6 -9 -1 0Q-5 -6 0 -9Z',gold(-9,14),'#703615',.65)
  }else{
   path('M-10 -9L0 -13 10 -9 10 9 0 13 -10 9Z','#173956','#b6e7ff',1.4)
   path('M-1 -10V10 M-1 -3L6 -8 M-1 4L-7 -2',null,'#20beff',5)
   path('M-1 -10V10 M-1 -3L6 -8 M-1 4L-7 -2',null,'#f0ffff',1.8)
  }
  g.restore()
  jewel(bx,by,asc?4.7:5.5,hero===11?'#1cdebf':hero===8?'#455bff':'#29ceff')
  g.restore()
  return
 }
 // Local anchors measured in the 180px pose contact sheet. Normal heroes
 // have a separate drive frame. Ascended heroes use four poses.
 const fittings={
  2:[[65,84,18,1,107,107],[74,80,35,.87,77,122],[85,103,20,.8,67,124],[80,102,30,.85,98,134],[87,98,21,.72,77,121]],
  50:[[65,86,10,.96,96,106],[63,79,34,.65,81,109],[69,93,-15,.67,73,119],[71,103,12,.8,94,125]],
  9:[[61,75,9,1,86,25],[86,83,32,.86,92,30],[56,80,12,.8,81,51],[88,85,20,.9,128,46],[78,82,15,.79,106,45]],
  57:[[81,79,10,.8,105,44],[93,74,23,.53,84,33],[78,80,5,.64,99,61],[81,86,9,.76,113,65]],
  10:[[41,96,-7,1,109,101],[51,91,25,.91,96,110],[17,92,-10,.8,67,109],[55,107,-12,.93,96,117],[99,93,17,.93,96,116]],
  58:[[71,87,-4,.68,122,89],[46,48,-23,.63,111,85],[127,75,-9,.6,89,98],[78,94,-31,.62,119,99]]
 }
 if(fittings[id]){
  const [x,y,angle,scale,bx,by]=fittings[id][phase==='drive'?4:phaseColumn[phase]]
  const asc=id>=48,hero=id%48
  g.scale(4/3,4/3)
  g.save();g.translate(x,y);g.rotate(angle*Math.PI/180);g.scale(scale,scale)
  if(hero===2){
   // Black lacquer lames with silk lacing and a crescent crest.
   const trim=asc?gold(-11,22):'#e1b677'
   for(let j=2;j>=0;j--){
    g.save();g.translate(-j*1.4,j*4)
    path('M-14 0 Q-9 -13 8 -9 L14 1 8 -1 Q-2 -5 -14 0Z',j%2?'#443746':'#17162a',trim,1.2)
    path('M-8 -4L-7 -2M7 -5L8 -3',null,asc?'#f596ff':'#ff5c46',1.8)
    g.restore()
   }
   path('M0 -10 C-12 -8 -8 7 4 3 L8 -3 C3 2 -5 -4 0 -10Z',asc?'#fff3b3':'#fff2cc','#503628',.8)
  }else if(hero===9){
   // Frame the painted guardian beast without hiding its face.
   path('M-18 3Q-4 1 11 10L14 5 11 14Q-1 8 -18 8Z','#851f20',gold(2,12),1.6)
   path('M-15 1L-21 -6 -12 -3 -13 -9 -4 -5 -9 -3Z',gold(-10,13))
   path('M-7 5L-1 7 5 5 0 13Z',gold(5,8),'#481511',1)
   jewel(-1,6,4.2,red)
  }else{
   // Cuff with raised Greek key edging and a lightning inlay.
   path('M-13 -6Q0 -11 13 -6L12 6Q0 2 -12 6Z','#193462',gold(-8,15),2)
   path('M-10 1V-3H-6V0H-8 M10 1V-3H6V0H8',null,'#ffda73',1.4)
   path('M1 -8L-6 1H-1L-3 8 6 -2H1L5 -8Z','#fffaac','#a55a12',.9)
  }
  g.restore()
  if(hero===2){
   jewel(bx,by,asc?5.4:4.5,asc?'#ce66ff':red)
   if(phase==='s')laurel(asc?52:60,asc?143:149,12,.62)
  }else if(hero===9){
   jewel(bx,by,asc?3.8:4.5,red)
   if(phase==='s'){
    if(asc)star(152,94,5.6,red)
    else star(106,115,7,red)
   }
  }else{
   jewel(bx,by,asc?6:6.7,blue)
   if(phase==='s'&&!asc)star(116,72,6,blue)
  }
  g.restore()
  return
 }
 if(phase!=='s'){
  const poses={
   7:{charge:[120,101,99,56],strike:[87,116,72,84],recover:[126,114,130,88],drive:[113,99,104,62]},
   0:{charge:[113,117,155,69],strike:[120,143,147,97],recover:[111,139,174,89],drive:[126,127,166,79]},
   55:{charge:[115,91],strike:[94,98],recover:[102,103]},
   48:{charge:[99,102],strike:[119,102],recover:[115,112]}
  }
  const pos=poses[id]?.[phase]
  if(pos){
   const [x,y,ax,ay]=pos
   star(x,y,8,red)
   if(id===7)laurel(ax,ay,0,.86)
   if(id===0)jewel(ax,ay,5,red)
  }
 }else if(id===7){
  laurel(81,48,-7,1.18)
  path('M60 104 Q68 79 100 91 L108 104 Q87 94 60 104Z',gold(87,17))
  path('M61 102 Q78 94 104 100',null,'#fff6a9',2)
  star(85,96,10,red)
  path('M120 103 L133 108 146 104 142 118 135 125 128 118Z',gold(104,22))
  star(134,112,7,blue)
  path('M94 192 L109 195 106 202 98 205 92 199Z M137 193 L153 190 154 197 148 203 139 200Z',gold(191,14))
  jewel(170,163,6,red)
 }else if(id===55){
  star(105,94,9,red);jewel(77,204,8,blue)
  path('M166 150L174 145 183 149 175 155Z',gold(145,10))
  jewel(193,151,6,red)
 }else if(id===0){
  path('M75 105 Q86 73 124 91 L115 116 Q94 104 75 105Z','#342636',gold(80,35),4)
  path('M78 100Q97 95 116 109 M84 92Q103 90 118 101',null,'#c98838',2)
  star(99,97,10,red);jewel(140,51,6,red);jewel(154,126,6,red)
 }else if(id===48){
  jewel(111,50,6,red);star(105,106,7,red)
  for(let i=0;i<4;i++)jewel(47+i*25,172,4,blue)
 }else if(id===3){
  jewel(77,93,9,green);jewel(134,37,6,red);jewel(194,110,5,green)
 }else if(id===51){
  jewel(105,94,8,green);jewel(157,126,7,red)
 }else if(id===1){
  star(130,110,7,blue);jewel(51,134,6,blue);jewel(178,132,6,blue)
  laurel(65,176,8,.75)
 }else if(id===49){
  jewel(82,99,8,blue);jewel(160,99,8,blue);jewel(99,177,8,blue)
 }else if(id===20){
  star(134,104,8,green);star(108,163,6,green)
 }else{
  jewel(62,177,8,green);jewel(193,185,8,green)
 }
 g.restore()
}
// Bounded luminance sharpening, once per cached sprite. Ignore translucent
// neighbours so the edge of a cape does not acquire a white fringe.
function finishGear(g,id,n,phase){
 if(id>=21&&id<48||id<0||id>68)return
 insignia(g,id,n,phase)
 const frame=g.getImageData(0,0,n,n),p=frame.data
 const l=new Uint8Array(n*n)
 for(let k=0;k<l.length;k++){
  const i=k*4
  l[k]=(p[i]*3+p[i+1]*6+p[i+2])*.1
 }
 for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){
  const k=y*n+x,i=k*4
  if(p[i+3]<210||p[i-1]<160||p[i+7]<160||p[i-4*n+3]<160||p[i+4*n+3]<160)continue
  const v=l[k],d=v-(l[k-1]+l[k+1]+l[k-n]+l[k+n])*.25
  const edge=Math.max(-26,Math.min(27,d*(n<150?.86:.66)))
  const metal=p[i]-p[i+2]>46&&p[i+1]-p[i+2]>26&&v>110
  const glint=metal?Math.max(0,Math.min(18,d*.7)):0
  p[i]+=edge+glint;p[i+1]+=edge+glint;p[i+2]+=edge+glint*.42
 }
 g.putImageData(frame,0,0)
}
