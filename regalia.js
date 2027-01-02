// Equipment coordinates are measured on 240px idle portraits. The same layer
// is baked into the idle mesh, so every ornament follows its underlying cloth.
function insignia(g,id,n,phase){
 if(![0,1,3,7,20,48,49,51,55,68].includes(id))return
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
