// Hero order matches D.heroes. Local x points towards the target.
// [wind-up x/y, contact x/y, follow-through x/y, time to contact,
//  recovery starts, release socket x/y as percent of sprite, gesture].
const choreography=[
 [-3,0,-9,-1,2,0,.068,.235,39,32,'broadside'],
 [-6,-2,8,-5,2,-2,.056,.219,32,51,'coil'],
 [-9,2,25,-5,15,1,.058,.144,29,31,'cross'],
 [-8,0,22,-6,12,0,.086,.192,39,37,'glaive'],
 [-2,0,-5,0,1,0,.034,.101,38,43,'dynamo'],
 [-4,-3,3,-4,-3,-1,.038,.106,30,51,'orrery'],
 [-3,-5,8,-10,4,-4,.11,.248,33,44,'fan'],
 [-2,0,-13,-3,3,0,.077,.231,43,32,'mortar'],
 [-4,1,10,-2,3,0,.048,.118,38,40,'lily'],
 [-10,2,27,-4,10,1,.065,.17,44,39,'lance'],
 [-4,-9,6,-14,1,-6,.092,.265,26,66,'thunder'],
 [-5,1,13,0,7,0,.047,.163,27,43,'aegis'],
 [-6,-3,-1,-5,2,-1,.044,.123,36,56,'sunbow'],
 [-5,-9,14,1,7,0,.083,.189,32,25,'hammer'],
 [-2,-1,4,-6,0,-2,.055,.132,29,47,'scale'],
 [-6,-5,21,-10,9,-2,.065,.182,40,40,'staff'],
 [-4,-2,9,-8,0,-6,.094,.25,32,43,'talismans'],
 [-5,-9,19,-2,6,-4,.077,.174,39,29,'judgment'],
 [-4,-3,8,-6,2,-3,.049,.113,29,45,'tide'],
 [-2,-6,5,-12,1,-5,.096,.271,30,58,'runes'],
 [-5,1,11,-2,3,0,.068,.143,34,42,'revive']
]
const lessMotion=matchMedia('(prefers-reduced-motion: reduce)')
function startMotion(u,power,ultimate=false){
 const track=choreography[u.id]
 const interval=ultimate?.51:u.rate*(time<u.haste?.62:1)
 const duration=Math.min(Math.max(.13,interval-(u.fire-u.wind)-.012),track[7]*2.12)
 const entryLift=stillPose(u).lift*appearance(u).size/100
 u.action={track,power,ultimate,entryLift,end:u.fire+duration,duration,scale:duration/(track[7]*2.12),side:u.shots%2?1:-1}
}
function motionAt(u,at=time){
 const a=u.action
 if(!a||at<u.wind||at>=u.fire+a.duration)return null
 const m=a.track,t=(at-u.fire)/a.scale
 const w=clamp01((at-u.wind)/(u.fire-u.wind))
 let p,i,frame
 if(t<0){p=w;i=0;frame=!u.ascended&&!lessMotion.matches&&w>=.57?'drive':'charge'}
 else if(t<m[6]){p=t/m[6];i=2;frame='strike'}
 else if(t<m[7]){p=(t-m[6])/(m[7]-m[6]);i=4;frame='strike'}
 else{p=(t-m[7])/(m[7]*1.12);i=6;frame='recover'}
 p=i===2?1-(1-p)**3:p*p*(3-2*p)
 const amp=lessMotion.matches?.3:a.ultimate?1.32:a.power?1.16:1
 const coord=j=>amp*((i?m[i-2+j]:0)*(1-p)+(i===6?0:m[i+j])*p)
 let x=coord(0),y=coord(1)-a.entryLift*(1-w)
 if(u.ascended&&u.id===0&&t>0){
 for(const delay of [.095,.19])x-=amp*4.5*Math.sin(Math.PI*clamp01((t-delay)/.125))
 }
 // Uncoil the shoulders before the release, without moving the socket clock.
 const reach=lessMotion.matches?0:ritualEase((w-.48)/.52)*(1-clamp01(t/m[6]))**3
 x+=reach*(m[2]-m[0])*.24*amp
 y+=reach*(m[3]-m[1])*.18*amp
 return {x,y,frame,w,t,reach,progress:clamp01(t/m[7]),gesture:m[10]}
}
function heroSocket(u){
 if(u.ascended&&u.id===10){
  const {size}=appearance(u),[x,y]=stormTracks.strike[0]
  const pose=motionAt(u,u.fire)
  return [u.pos[0]+u.face*((pose?.x||0)+size*(x/180-.5)),
          u.pos[1]+(pose?.y||0)+size*(y/180-1+floorAt('strike',58))]
 }
 const m=choreography[u.id],s=appearance(u).size/100
 return [u.pos[0]+u.face*(m[0]+s*m[8]),u.pos[1]+m[1]-s*m[9]]
}
function animateHero(u,id,size,pose){
 const {x,y,t,w,progress:p,frame,gesture:g}=pose
 const {track:m,power,side}=u.action
 const col=u.color
 if(!lessMotion.matches&&t>0&&t<m[7]&&['cross','staff','judgment','lance'].includes(g)){
 for(const gap of [.075,.038]){
 const past=motionAt(u,time-gap)
 if(!past)continue
 c.save();c.translate(past.x-(g==='staff'?14:0),past.y)
 c.globalAlpha=(g==='staff'?.46:.19)*(1-p)
 drawSprite(u,id,past.frame,size,0);c.restore()
 }
 }
 c.translate(x,y)
 heroBody(u,id,size,pose)
 if(frame==='recover')return
 const palm=id===58?stormTracks[frame][0]:null
 const sx=palm?(palm[0]/180-.5)*size:m[8]*size/100
 const sy=palm?(palm[1]/180-1+floorAt(frame,id))*size:-m[9]*size/100
 const force=power?1.25:1,bright=t<0?w:1-p
 c.save();c.translate(sx,sy)
 c.globalAlpha=bright
 glow(0,0,(12+bright*8)*force,col+'cc')
 // Local weapon-space trail. Width and apparent depth vary along the sweep.
 function slash(a,b,r,thick){
 if(t<0)return
 const path=[],edge=[]
 for(let j=0;j<=18;j++){
 const v=j/18,angle=a+(b-a)*clamp01(p*1.7-.66*(1-v))
 const h=Math.sin(v*Math.PI)*thick*force
 const point=d=>[Math.cos(angle)*d-sx*.61,Math.sin(angle)*d*.8]
 path.push(point(r));edge.unshift(point(r-h))
 }
 line([...path,...edge],.6,col,col+'b6');line(path,1.65,'#fffbe6')
 }
 function orbit(n,r,h,rate,shape){
 for(let j=0;j<n;j++){
 const a=t*rate+j*tau/n,dx=r*Math.cos(a),dy=h*Math.sin(a)
 c.save();c.translate(dx,dy);c.rotate(a)
 if(shape==='paper'){
 c.fillStyle='#ffe394';c.fillRect(-3,-6,6,12)
 line([[-1,-4],[1,-2],[-1,1],[1,3]],1,'#bc4018')
 }else if(shape==='star'){
 line([[0,-5],[1,-1],[4,0],[1,1],[0,5],[-1,1],[-4,0],[-1,-1]],1,col,'#fffce0')
 }else{glow(0,0,7,col+'dd');oval(0,0,2.3,2.3,'#f8ffff')}
 c.restore()
 }
 }
 function current(n,r){
 for(let i=0;i<n;i++){
 const a=i*tau/n+Math.floor(t*32)*.37
 const path=[[0,0],[r*.35*Math.cos(a+.45),r*.35*Math.sin(a+.45)],[r*.65*Math.cos(a-.22),r*.65*Math.sin(a-.22)],[r*Math.cos(a),r*Math.sin(a)]]
 line(path,3,col+'9a');line(path,1,'#f4ffff')
 }
 }
 function rings(n,rad,tilt){
 c.save();c.rotate(tilt)
 for(let j=0;j<n;j++){
 const r=rad*(.45+.55*((t*3+j/n+3)%1))
 c.beginPath();c.ellipse(0,0,r,r*.45,0,0,tau);c.strokeStyle=col;c.lineWidth=1.5;c.stroke()
 }
 c.restore()
 }
 switch(g){
 case 'broadside':
 if(t>=0)for(let i=0;i<(u.ascended?3:1);i++){
 const k=(t-.095*i)/.19
 if(k<0||k>1)continue
 c.globalAlpha=1-k;glow(22*k,8*i-15*k,12+12*k,'#fff2c6af')
 line([[-sx-16-21*k,-sy-i*5],[-sx-40-19*k,-sy-2-i*6]],1.5,'#a9faff')
 }
 break
 case 'coil':current(5,17+12*bright);break
 case 'cross':slash(-1.7*side,1.1*side,50,9);slash(1.5*side,-1.25*side,38,6);break
 case 'glaive':slash(-1.85,1.28,58,15);break
 case 'dynamo':rings(3,21,Math.PI/2);break
 case 'orrery':rings(2,21,-.5);orbit(3,19,9,14,'star');break
 case 'fan':for(let i=0;i<3;i++)slash(-1.5,1,31+i*11,4);break
 case 'mortar':if(t>=0)for(let j=0;j<5;j++)glow(8+p*31,-p*(10+j*7)+j*3,10+p*10,'#ffcf8d74');break
 case 'lily':orbit(4,16*bright,16*bright,9,'star');break
 case 'lance':line([[-38,4],[53*p,-4]],6,col+'aa');line([[-26,3],[53*p,-4]],2,'#fff8c8');break
 case 'thunder':current(3,25);if(t<0)line([[0,0],[-11,-15],[3,-21],[-4,-45]],2,col);break
 case 'aegis':rings(3,34,.5*Math.PI);break
 case 'sunbow':if(t<0)line([[1,-24],[-25*w,0],[1,24]],1.3,'#ffde94');else orbit(5,29*p,24*p,4,'star');break
 case 'hammer':slash(-2.1,.54,39,13);if(t>=0)current(6,39*p);break
 case 'scale':orbit(2,23,10,10);rings(1,22,-.23);break
 case 'staff':slash(-.6*side,1.07*side,54,7);break
 case 'talismans':orbit(4,18+12*p,19,8,'paper');break
 case 'judgment':slash(-2,.83,50,12);orbit(3,23*p,30*p,6,'star');break
 case 'tide':rings(3,23,-.58);orbit(5,21,10,13);break
 case 'runes':rings(2,26,t*4);orbit(6,21,21,-8,'star');break
 case 'revive':orbit(3,25*bright,17*bright,-12);if(t>=0)current(4,21*p);break
 }
 c.restore()
}

// Follow the moving target. The leading edge reaches its center at impact.
function meleeTrail(f,k,reach,weight){
 const g=choreography[f.caster.id][10],col=f.color
 const x=reach*k
 if(g==='lance'||g==='staff'){
 const w=g==='lance'?7:4
 line([[0,0],[x,0]],weight*w,col+'94')
 line([[0,0],[x,0]],weight*1.9,'#ffffce')
 if(g==='lance')line([[x-15,-4],[x,0],[x-15,4]],1,col,'#fffad9')
 return
 }
 const r=(g==='cross'?22:38)*weight
 const bends=g==='cross'?[.67,-.67]:[.58-k*1.05]
 for(const tilt of bends){
 c.save();c.translate(x,0);c.rotate(tilt)
 const rim=[],inner=[]
 for(let j=-10;j<=10;j++){
 const t=j/10,h=1-t*t
 const a=-r*.58*t*t
 rim.push([a,t*r]);inner.unshift([a-r*.21*h,t*r])
 }
 line([...rim,...inner],.7,col,col+'bd')
 line(rim,2,'#edfff8')
 c.restore()
 }
}
