// Waist height, hair/plume colour, mantle colour, trailing length.
// Attachments use local coordinates, with the positive x axis facing the enemy.
const regalia=[
 [30,'#cc3644','#a92532',53], [30,null,'#35356c',41],
 [32,'#3e2840','#96314b',56], [28,'#233c39','#1c7556',56],
 [28,null,null,32], [28,null,'#234598',40],
 [28,'#3a2d3a','#f0e7d5',45], [27,null,'#b02033',48],
 [30,'#ae6849','#25468c',52], [30,'#c12a41','#a52432',54],
 [29,'#ece2d9','#b27447',44], [30,'#f3d186','#416aaf',48],
 [29,'#efbf64','#eabc68',52], [30,'#bc4831','#972238',50],
 [28,null,'#20555a',43], [30,'#b96330','#d63035',55],
 [26,'#333644','#dbe3e8',52], [31,'#e7e4f9',null,47],
 [0,'#b7e2ff',null,54], [24,'#dfc9f4','#7847a3',48],
 [30,'#e7b55f','#33293e',53]
]
const floaters=new Set([12,14,17,18])
const rides=new Set([0,3,5,6,7,8,9,10,12,13,14,15,18,19,20])
function stillPose(u){
 const id=u.id,ship=id===0&&u.ascended,mount=u.ascended&&rides.has(id)
 const flying=mount?[5,6,10,12,14,15,18,19].includes(id):floaters.has(id)
 const seed=id*2.39+u.pos[0]*.037+u.pos[1]*.053
 const phase=time*(1.9+(id%5)*.16)+seed
 const pulse=.5-.5*Math.cos(phase)
 // Return smoothly from recovery; no breathing displacement during the strike.
 const settled=u.action?clamp01((time-u.action.end)/.25):1
 const lift=lessMotion.matches?0:settled*pulse*(ship?1.9:flying?4.6:mount?.78:1.35)
 return {seed,ship,mount,flying,lift,join:ship||flying?0:mount?44:regalia[id][0]}
}
// A chain of constant-length links carries the wind down each free edge.
// Near and far edges twist independently. The sprite hides the fixed seam.
function train(baseX,baseY,length,width,colour,phase,wind,tilt,hair){
 const count=12,edge=[],rim=[],spine=[]
 let x=baseX,y=baseY
 for(let j=0;j<=count;j++){
 const t=j/count
 const flutter=Math.sin(phase-t*4.4)+.42*Math.sin(phase*1.71-t*7)
 const angle=tilt+(hair?.34:.26)*flutter*(.12+t)*wind+.24*t
 if(j){x-=length/count*Math.cos(angle);y+=length/count*Math.sin(angle)}
 const w=width*(hair?1-t*t:(.65+.35*Math.sin(2.4*t))*(1-.96*t**5))*(1+.17*Math.sin(phase-5*t))
 const dx=w*Math.sin(angle),dy=w*Math.cos(angle)
 edge.push([x-dx,y-dy]);rim.push([x+dx,y+dy])
 spine.push([x+dx*.23,y+dy*.23])
 }
 const shade=c.createLinearGradient(baseX,baseY,x,y)
 shade.addColorStop(0,'#1f1829');shade.addColorStop(.48,colour)
 shade.addColorStop(.76,'#312137');shade.addColorStop(1,colour)
 line([...edge,...rim.slice().reverse()],.8,'#22162ba8',shade)
 line([...edge,...spine.slice().reverse()],.42,colour,colour+'99')
 line(edge,hair?.39:.56,hair?'#ffe2b648':'#ffdb9760')
 line(spine,.68,'#190f2777')
 if(!hair)line(rim,.64,'#e1ab6890')
}
function drapery(u,state){
 const [,hair,cape,length]=regalia[u.id]
 const {seed,ship,mount,lift}=state
 const gust=.75+.28*Math.sin(time*1.44+u.pos[0]/131)
 const phase=lessMotion.matches?seed:time*4.1+seed
 const kick=!lessMotion.matches&&u.action?Math.max(0,1-Math.abs(time-u.fire-.1)/.34):0
 const wind=lessMotion.matches?0:gust+kick*.82
 const y=-lift
 const root=mount?-5:-7
 if(cape&&!ship&&!(mount&&[5,6,7,13,20].includes(u.id))){
 const height=mount?58:51
 train(root,y-height,length*.91,7.8,cape,phase,wind,.39-kick*.21,false)
 train(root,y-height+1,length*.79,4.8,cape,phase+.65,wind,.51-kick*.18,false)
 }
 if(!hair)return
 const plume=u.id===0||u.id===9
 const height=plume?82:mount?72:66
 for(let i=0;i<3;i++){
 const len=(length-(mount?9:4))*(1-i*.085)
 train(root,y-height+i*2,len,plume?3.1:2.3,hair,phase*1.18+i*.51,wind,
 (plume?-.14:.14)+i*.084-kick*.12,true)
 }
}
function heroBody(u,id,size,pose=null){
 const state=stillPose(u)
 c.save();c.scale(size/100,size/100)
 drapery(u,state)
 c.restore()
 if(pose){drawSprite(u,id,pose.frame,size,0);return}
 const {lift,join,seed,ship}=state
 const n=Math.max(1,Math.round(size*Math.abs(c.getTransform().a)))
 const cv=litSurface(u,id,'s',n)
 const base=-size+size*soles.get('s'+id)
 const dy=lift*size/100
 if(join&&dy>0){
 // Feet remain planted. Overlap at the belt covers the shoulder rise.
 const split=Math.round(n*(-join*size/100-base)/size)
 const h=split*size/n
 c.drawImage(cv,0,split,n,n-split,-size/2,base+h,size,size-h)
 const overlap=Math.ceil(lift*n/100)
 c.drawImage(cv,0,0,n,split+overlap,-size/2,base-dy,size,h+overlap*size/n)
 }else c.drawImage(cv,0,0,n,n,-size/2,base-dy,size,size)
 if(lessMotion.matches)return
 if(ship){
 for(let i=0;i<3;i++){
 const k=(time*.7+i/3)%1
 c.save();c.scale(1,.21);c.globalAlpha=(1-k)*.8
 c.beginPath();c.ellipse(0,0,size*(.32+k*.26),size*(.18+k*.21),0,-.3,3.45)
 c.strokeStyle='#b3faff';c.lineWidth=2;c.stroke();c.restore()
 }
 }else if([1,4,5,10,12,14,16,18,19,20].includes(u.id)){
 const pulse=.5+.5*Math.sin(time*3.1+seed)
 for(let i=0;i<3;i++){
 const t=(time*.42+i/3+seed)%1
 const x=size*(.33+.055*Math.sin(6*t+seed)),y=-size*(.28+.32*t)-dy
 c.save();c.globalAlpha=Math.sin(t*Math.PI)*.87
 glow(x,y,4+pulse*3,u.color+'a1');oval(x,y,1.05,1.05,'#fffadc');c.restore()
 }
 }
}
