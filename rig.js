// Bind points in each 100 x 100 atlas cell. Each 8-digit group is
// shoulder x/y and gripping hand x/y, for rest, preparation, release, return.
// Keeping separate landmarks stops a rider's elbow from dragging the mount.
const grips=[
 '40474366 45465061 50676676 48603374','41482954 44494659 46566660 46553175',
 '39463261 47423827 50665474 47693577','36483768 41512435 41655168 45663574',
 '53387458 47576562 41567157 45653075','41475557 41485762 45566257 46625277',
 '43495655 45485855 42606357 49636579','41444955 44412726 42466752 41614577',
 '46485959 45433027 44495658 49616277','33473765 44342530 43455756 44653771',
 '56458134 42504957 44567749 52647978','45467054 49398148 42557249 44605472',
 '42454446 45448446 46567554 46605478','41485763 43503824 47666869 46675379',
 '39483568 39302929 45575858 52696875','46464962 48364518 50646769 49676781',
 '46517046 42435757 46627755 48665978','44456056 41442318 50656462 49665576',
 '41534165 46505354 49567454 51636770','54497955 46343328 44436952 46636574',
 '51477747 38555860 44567252 44665678',
 // Ascended poses
 '42434550 42415738 45435947 47455265','40452950 50396631 43577349 43613870',
 '42453257 42272028 47625466 47553971','46454557 44455447 42536351 43464558',
 '40412965 41463759 41546157 45483062','43455151 51446326 45487036 46565159',
 '46465754 46443427 44596952 43556262','46454658 40332827 42495754 41503860',
 '45433657 48333527 46505347 42453255','47464554 46343536 48495556 45534862',
 '51448053 45322721 42567945 45454156','46454258 45453442 42456154 42504459',
 '46455450 51446239 50477043 47435561','45374353 44362720 47445647 45403451',
 '43464654 47333125 45455346 45484457','49444263 47353726 48476147 47494665',
 '46465964 46373122 43485854 48586369','45454655 43444033 50566256 47454668',
 '41455155 41433228 47536942 47494561','49506550 42432523 43455949 43457256',
 '42434954 43445149 43496962 44484556'
].map(row=>row.split(' ').map(key=>key.match(/../g).map(Number)))
const stanceHeight=[58,67,69,71,69,72,72,70,70,68,68,66,68,67,68,69,69,67,66,69,67]
const seatHeight=[59,0,0,62,0,60,64,62,60,62,61,0,64,60,62,62,0,0,63,65,56]
const rigCache=new Map()
const cells=16,vertices=cells+1
function bindRig(id,frame){
 const key=id+frame
 if(rigCache.has(key))return rigCache.get(key)
 const asc=id>=48,i=asc?id-48:id,phase=phaseColumn[frame]
 const [x,y,hx,hy]=frame==='drive'?driveHands[i]:grips[i+(asc?21:0)][phase]
 const seat=asc&&seatHeight[i],strike=phase===2||phase===3
 const py=seat||Math.min(77,(asc?66:stanceHeight[i])+(strike?4:0))
 const px=strike?43:50
 const points=[],parents=[]
 function bone(parent,x,y){points.push([x,y]);parents.push(parent)}
 bone(-1,px,py) // pelvis
 bone(0,px,py-6) // spine
 bone(1,Math.min(63,x+8),y-4) // neck
 bone(1,x,y) // near arm, elbow and wrist
 const dir=hx>x?1:-1
 bone(3,(x+hx)*.5-dir*3,(y+hy)*.5+5)
 bone(4,hx,hy)
 bone(1,x+14,y+1) // far shoulder
 bone(6,hx<px?71:34,y+17)
 bone(1,px-9,Math.min(y+2,py-8)) // mantle
 const footY=seat?py+15:(1-floorAt(frame,id))*100-3
 for(const side of [-1,1]){
  const j=points.length
  const foot=px+side*(strike?29:19)
  bone(0,px+side*7,py)
  bone(j,(foot+px+side*7)*.5+5,(footY+py)*.5)
  bone(j+1,foot,footY)
 }
 // Influence map computed once in bind space, with rigid head and base.
 const weights=[]
 for(let v=0;v<vertices;v++)for(let u=0;u<vertices;u++){
  const X=100*u/cells,Y=100*v/cells
  const below=clamp01((Y-py+6)/13),w=[]
  function add(j,weight){if(weight>.001)w.push([j,weight])}
  if(seat)add(-1,below)
  else{
   const leg=X<px?9:12
   const phase=clamp01((Y-py)/(footY-py))
   add(leg,below*clamp01(1-2*phase))
   add(leg+1,below*(1-Math.abs(2*phase-1)))
   add(leg+2,below*clamp01(2*phase-1))
  }
  const head=clamp01((y-Y+9)/15)*clamp01((27-Math.abs(X-points[2][0]))/9)
  const sleeve=clamp01((px-X-9)/19)*clamp01((Y-y+18)/23)
  const torso=1-below
  add(2,torso*head)
  add(8,torso*(1-head)*sleeve)
  const upper=torso*(1-head)*(1-sleeve)
  const coeff=[]
  for(const j of [1,3,4,5,6,7]){
   const [a,b]=points[j]
   const r=j===1?15:j===5?14:10
   coeff.push((j===5?2.4:1)/(1+((X-a)**2+(Y-b)**2)/(r*r))**2)
  }
  const sum=coeff.reduce((a,b)=>a+b,0)
  ;[1,3,4,5,6,7].forEach((j,k)=>add(j,upper*coeff[k]/sum))
  weights.push(w)
 }
 const rig={points,parents,weights,seat}
 rigCache.set(key,rig)
 return rig
}
function solveRig(rig,u,state,pose){
 const {points,parents,seat}=rig
 const phase=time*(1.9+u.id%5*.16)+state.seed
 const rest=Math.sin(phase),t=pose?.t||0
 const m=choreography[u.id],g=m[10]
 const heavy=['glaive','hammer','staff','cross','lance','judgment'].includes(g)
 const recoil=['broadside','mortar','dynamo','sunbow'].includes(g)
 const swing=heavy?1.26:recoil?-.69:.84
 const power=pose&&u.action.power?1.23:1
 const charge=t<0?pose.w:0
 const snap=pose&&t>=0?Math.sin(Math.PI*clamp01(t/m[6])):0
 const follow=pose&&t>=0?Math.sin(Math.PI*clamp01((t-m[6])/(m[7]*1.12))):0
 const settle=pose?Math.sin(Math.PI*clamp01((t-m[7])/(m[7]*1.12))):0
 // Advance the grip while the elbow still trails. Riders use the raised
 // weapon cel through this key so their mount does not change underneath.
 const reach=pose?.reach||0
 const drive=power*(-.72*charge+reach*(u.ascended?1.21:.86)+.87*snap+.37*follow-.25*settle)
 const idle=pose?0:rest
 const lean=(recoil?-.068:.072)*drive+.012*idle
 const turn=[0,lean,-lean*.74+.018*idle,
   .118*swing*drive+.034*idle,.092*swing*drive+.042*idle,-.046*drive-.093*swing*reach,
   -.085*drive-.037*idle,-.074*drive,.078*Math.sin(phase*1.67)-.14*drive,
   0,0,0,0,0,0]
 const drop=seat||state.flying?0:1.55*charge+.94*follow
 const lift=pose?0:state.lift
 const joints=[]
 function joint(j,angle){
  const [x,y]=points[j],p=parents[j]
  let X=x+drive*.74,Y=y-lift+drop
  if(p>=0){
   const a=joints[p],dx=x-points[p][0],dy=y-points[p][1]
   X=a.x+a.c*dx-a.s*dy;Y=a.y+a.s*dx+a.c*dy
   angle+=a.angle
  }
  joints.push({x:X,y:Y,angle,c:Math.cos(angle),s:Math.sin(angle)})
 }
 for(let j=0;j<9;j++)joint(j,turn[j])
 // Two-link inverse kinematics, with the ankle pinned unless the unit floats.
 for(const j of [9,12]){
  const hip=points[j],knee=points[j+1],ankle=points[j+2]
  const dx=ankle[0]-hip[0]-drive*.74,dy=ankle[1]-hip[1]-drop+(state.flying?0:lift)
  const a=dist(hip,knee),b=dist(knee,ankle),d=Math.max(.01,Math.hypot(dx,dy))
  const theta=Math.atan2(dy,dx)-Math.acos(Math.min(1,Math.max(-1,(a*a+d*d-b*b)/(2*a*d))))
  joint(j,theta-Math.atan2(knee[1]-hip[1],knee[0]-hip[0]))
  const k=joints[j]
  const shin=Math.atan2(dy-a*Math.sin(theta),dx-a*Math.cos(theta))
  joint(j+1,shin-Math.atan2(ankle[1]-knee[1],ankle[0]-knee[0])-k.angle)
  joint(j+2,-joints[j+1].angle)
  joints[j+2].x=ankle[0];joints[j+2].y=ankle[1]-(state.flying?lift:0)
 }
 return joints
}

// Inverse skinning on a small grid. Interpolate UVs within grid cells so that
// adjacent bones share one continuous texture without cut edges or seams.
const skinCanvas=document.createElement('canvas'),skinCtx=skinCanvas.getContext('2d')
const uv=new Float32Array(vertices*vertices*2)
skinCanvas.width=skinCanvas.height=640
const skinFrame=skinCtx.createImageData(640,640)
function skinMesh(src,n,pad,rig,joints){
 const span=n+2*pad,scale=n/100
 for(let j=0;j<rig.weights.length;j++){
  const x=j%vertices*100/cells,y=Math.floor(j/vertices)*100/cells
  let dx=0,dy=0
  for(const [index,w] of rig.weights[j]){
   if(index<0)continue
   const a=joints[index],p=rig.points[index],rx=x-a.x,ry=y-a.y
   dx+=w*(p[0]+rx*a.c+ry*a.s-x)
   dy+=w*(p[1]+ry*a.c-rx*a.s-y)
  }
  uv[2*j]=dx*scale;uv[2*j+1]=dy*scale
 }
 const dst=skinFrame.data,step=cells/n
 for(let y=-pad;y<n+pad;y++){
  const v=Math.max(0,Math.min(cells-.001,y*step)),row=v|0,t=v-row
  let pos=(y+pad)*640*4
  for(let col=0;col<cells;col++){
   const start=col?Math.ceil(col/step):-pad,end=col===cells-1?n+pad:Math.ceil((col+1)/step)
   const j=2*(row*vertices+col),b=j+2*vertices
   const left=uv[j]+t*(uv[b]-uv[j]),top=uv[j+1]+t*(uv[b+1]-uv[j+1])
   const du=uv[j+2]+t*(uv[b+2]-uv[j+2])-left,dv=uv[j+3]+t*(uv[b+3]-uv[j+3])-top
   for(let x=start;x<end;x++,pos+=4){
    const k=Math.min(1,Math.max(0,x*step-col))
    const sx=x+left+du*k,sy=y+top+dv*k
    if(sx<0||sy<0||sx>=n-1||sy>=n-1){dst[pos+3]=0;continue}
    const ix=sx|0,iy=sy|0,p=(iy*n+ix)*4,q=p+4*n
    const u=sx-ix,v=sy-iy
    const a=(1-u)*(1-v)*src[p+3],b=u*(1-v)*src[p+7],d=(1-u)*v*src[q+3],e=u*v*src[q+7]
    const alpha=a+b+d+e
    dst[pos+3]=alpha
    if(alpha<.5)continue
    for(let ch=0;ch<3;ch++)dst[pos+ch]=(a*src[p+ch]+b*src[p+4+ch]+d*src[q+ch]+e*src[q+4+ch])/alpha
   }
  }
 }
 skinCtx.putImageData(skinFrame,0,0,0,0,span,span)
 return skinCanvas
}
function riggedPose(u,id,size,state,pose){
 const phase=pose?.frame||'s'
 if(lessMotion.matches)return drawSprite(u,id,phase,size,0)
 const rig=bindRig(id,phase),bones=solveRig(rig,u,state,pose)
 const n=Math.max(8,Math.min(512,Math.round(size*Math.abs(c.getTransform().a))))
 const pad=Math.ceil(n*.095),span=n+pad*2
 const cell=sprite(id,phase,n)
 if(!cell.pixels)cell.pixels=cell.cv.getContext('2d').getImageData(0,0,n,n).data
 const mesh=skinMesh(cell.pixels,n,pad,rig,bones)
 const cv=litSurface(u,id,phase,span,mesh)
 // The mesh is already filtered. At native size blit it exactly once
 // on the device pixel grid, including when the character faces left.
 const m=c.getTransform()
 if(!m.b&&!m.c&&Math.abs(size*m.a)<=512&&m.d>0){
  const sign=Math.sign(m.a)
  const x=Math.round(m.e-sign*span/2)
  const y=Math.round(m.f-n*(1-floorAt(phase,id))-pad)
  c.save();c.setTransform(sign,0,0,1,x,y)
  c.drawImage(cv,0,0,span,span,0,0,span,span)
  c.restore()
  return
 }
 const side=span*size/n
 c.drawImage(cv,0,0,span,span,-side/2,-size*(1-floorAt(phase,id))-size*pad/n,side,side)
}
