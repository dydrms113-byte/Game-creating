// Special matches own their paths and sockets. Never replace campaign slot arrays.
function fieldRoute(points){
 const d=[0]
 for(let i=1;i<points.length;i++)d.push(d[i-1]+dist(points[i-1],points[i]))
 return {points,d,total:d.at(-1)}
}
function matchField(a){
 if(!a.mode){
  a.sites=[[720,510],[567,371],[873,371],[621,263],[819,263],[520,475],[920,475],[413,348],[973,278],[465,259]]
  // The lord circles the seal. Knockback moves it back along the same orbit.
  a.path=fieldRoute(Array.from({length:321},(_,j)=>{
   const t=j*tau/32
   return [720+54*Math.cos(t),372+34*Math.sin(t)]
  }))
  return
 }
 a.sites=[[464,425],[333,318],[554,275],[225,354],[309,500],[418,234],[553,508],[196,477],[595,380]]
 const road=[[685,356],[605,316],[526,321],[449,365],[363,414],[268,424],[178,396],[104,357]]
 a.path=fieldRoute(road)
 a.enemyPath=fieldRoute(road.map(([x,y])=>[1440-x,y]))
 a.gunners=[1,4,7].map((id,i)=>({id,t:1,pos:[1440-a.sites[i][0],a.sites[i][1]],face:-1,color:'#ffae72',wind:-1,fire:-1}))
 a.turn=0
}
function matchGround(){
 c.drawImage(arena.mode?sheets.skybridge:sheets.caldera,0,63,1440,590)
 if(!arena.mode){
  c.save();c.translate(720,370);c.scale(1,.59)
  for(const r of [256,263,352]){
   c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle='#ff9f5259';c.lineWidth=2;c.stroke()
  }
  for(let i=0;i<32;i++){
   c.rotate(tau/32)
   line([[0,256],[6,269],[0,i%4?278:310],[-6,269],[0,256]],1.5,'#e79857a8','#ed692c43')
  }
  c.restore()
  return
 }
 for(const [path,edge] of [[arena.path,'#48f6ff'],[arena.enemyPath,'#ff9077']]){
  const pts=routeTrace(path)
  for(const [width,tint] of [[59,'#492d3977'],[55,'#f9dc94'],[51,'#30344e'],[45,edge],[41,'#44516a'],[34,'#283552']])line(pts,width,tint)
  const mark={path}
  for(let left=60;left<path.total-32;left+=52){
   mark.left=left;pathPosition(mark)
   const [x,y]=mark.pos
   mark.left-=2;pathPosition(mark)
   c.save();c.translate(x,y);c.rotate(Math.atan2(mark.pos[1]-y,mark.pos[0]-x))
   line([[-4,-7],[3,0],[-4,7]],2.5,edge)
   c.restore()
  }
 }
}
function bridgeFoe(life,elite){
 const path=arena.enemyPath
 arena.rivals.push({life,max:life,elite,path,left:path.total,progress:0,face:1,pos:path.points[0]})
}
function rivalFire(a,v){
 const gun=a.gunners[a.turn++%3]
 gun.wind=time-.07;gun.fire=time;gun.face=v.pos[0]>gun.pos[0]?1:-1
 if(!lessMotion.matches){
  a.bolt={start:time,from:center(gun),to:center(v)}
  v.flash=time+.095
 }
}
function matchEffects(){
 const a=arena,t=lessMotion.matches?0:time,skin=goods[profile.market.skin]?.color||'#34ebfb'
 if(a.mode){
  rune(104,357,skin,true);rune(1336,357,'#ff694a',true)
  label(104,410,'내 코어  '+hp);label(1336,410,'AI 코어  '+a.rivalHp)
  c.save();c.translate(720,356)
  oval(0,0,42,22,'#231a42aa')
  glow(0,-30,80,'#7759ff96')
  for(let j=0;j<3;j++){
   c.save();c.translate(0,-34);c.rotate(.24*Math.sin(t+j));c.scale(.64+j*.09,1)
   oval(0,0,45-j*5,49-j*5,'#1a153db0')
   c.strokeStyle=['#fbe6a2','#b699ff','#82f9ff'][j];c.lineWidth=3;c.stroke();c.restore()
  }
  glow(0,-34,22,'#e8cfffdb');c.restore()
  if(a.bolt&&time-a.bolt.start<.13){
   const {from,to}=a.bolt
   line([from,to],6,'#ff661149');line([from,to],2,'#fff2ba');glow(...to,17,'#ff9639cd')
  }
 }else{
  for(let i=0;i<72;i++){
   const x=(i*53%313)+(i%2?1124:0)+14*Math.sin(i+t),y=640-(i*137+t*(26+i%29))%550
   glow(x,y,3+i%6,'#ff6a198c');oval(x,y,1,1+i%2,'#ffd395')
  }
  rune(1090,379,skin,true);label(1090,429,'수호 코어  '+hp)
  const e=a.boss
  if(e?.prep){
   const [x,y]=e.pos
   line([[x,y],[1090,365]],26,'#ff3a2b55')
   line([[x,y],[1090,365]],3,'#ffb067')
   glow(1090,365,66+12*Math.sin(t*12),'#ff3c20a8')
  }
  if(!e){glow(720,365,106,'#fa4a179a');rune(720,376,'#ff752e');label(720,422,'심연 봉인')}
 }
 for(const [x,y] of a.sites){
  const used=units.some(u=>u.pos[0]===x&&u.pos[1]===y)
  if(used){oval(x,y,37,13,'#08102472');continue}
  c.save();c.globalAlpha=playing&&!selected ? .48 : .9
  oval(x,y+3,26,14,'#241828');oval(x,y,25,13,a.mode?'#194a60':'#5e2b21')
  c.strokeStyle=a.mode?'#8cf6ff':'#ffc86c';c.lineWidth=2;c.stroke()
  line([[x-6,y],[x+6,y]],2,'#ffe9bf');line([[x,y-5],[x,y+5]],2,'#ffe9bf')
  c.restore()
 }
}
