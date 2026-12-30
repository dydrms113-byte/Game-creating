// Optical baselines in the defeat atlas, one row per creature.
const defeatRows=new Map([[22,0],[23,1],[42,2],[43,3]])
const defeatFeet=[[288,285,284,284],[594,593,589,589],[902,897,897,898],[1221,1218,1218,1218]]
function fall(e,color,kind,from){
 const {id,size}=appearance(e)
 const row=defeatRows.get(id)
 const dir=from&&Math.abs(e.pos[0]-from[0])>5?Math.sign(e.pos[0]-from[0]):-(e.face||1)
 const dur=e.boss?1.65:e.elite?1.02:e.fast?.71:.86
 fx.push({fall:true,id,size,row,dir,face:e.face||1,pos:[...e.pos],boss:e.boss,
  element:kind,color,start:time,dur,landed:false})
}
function fallSound(f){
 f.landed=true
 playHit(f.boss?'quake':'fall',f.pos[0],f.boss?.52:.125,f.boss)
}
function drawFall(f){
 const k=clamp01((time-f.start)/f.dur)
 const {row,size:s,element:g,color,dir,face}=f
 const fire=g==='shell'||g==='fire',spark=g==='arc'||g==='bolt'
 const magic=g==='soul'||g==='orb'||g==='light'
 const air=g==='wind'||g==='wave',cut=g==='cut'
 const force=(f.boss?.34:1)*(lessMotion.matches?.24:1)
 const p=clamp01(k/.52),dust=clamp01((k-.52)/.48)
 const slide=dir*force*s*(fire?.6:air?.52:cut?.41:.26)*(1-(1-p)**3)
 const height=(fire?.31:air?.25:spark?.07:.12)*s*4*p*(1-p)*force
 const twitch=spark?Math.sin(91*k)*3*(1-p):0
 const stage=k<.18?0:k<.36?1:k<.52?2:3
 const fade=1-clamp01((k-.63)/.35)
 c.save();c.translate(f.pos[0]+slide,f.pos[1])
 c.save();c.scale(1,.31);c.globalAlpha=fade
 glow(0,0,s*.54,'#10091bd6')
 if(dust>0){
 c.globalAlpha=1-dust
 const r=s*(.23+Math.sqrt(dust)*(f.boss?.77:.38))
 oval(0,0,r,r,'#f4cc831e');c.lineWidth=f.boss?4:2;c.strokeStyle=color+'bd';c.stroke()
 }
 c.restore()
 c.save();c.translate(twitch,-height);c.scale(face,1);c.globalAlpha=fade
 if(row!==undefined){
 const w=s*(row===1?1.06:1)
 const sheet=sheets.defeat
 const x=Math.round(sheet.width/4*stage),y=Math.round(sheet.height/4*row)
 const right=Math.round(sheet.width/4*(stage+1))
 const bottom=defeatFeet[row][stage]+5
 const h=(bottom-y)*w/(right-x)
 c.drawImage(sheet,x,y,right-x,bottom-y,-w/2,-h+w*5/(right-x),w,h)
 }else{
 // Festival spirits leave as motes in their original form.
 c.globalAlpha*=1-p*p
 drawSprite(f,f.id,'recover',s,-p*s*.21)
 }
 c.restore()
 if(k<.34){
 const y=-height-s*.43
 c.save();c.globalAlpha=1-k/.34
 glow(0,y,s*.59,color+'e6')
 if(cut||g==='arrow'){
 const a=s*(.18+1.12*k)*dir,b=a*(cut?-.64:.16)
 line([[-a,y-b],[a,y+b]],5,color);line([[-a,y-b],[a,y+b]],1.6,'#ffffff')
 }
 if(spark)for(let i=-1;i<=1;i++)line([[0,-3],[s*.19*i,y*.46],[-s*.11*i,y*.96],[i*.35*s,y*1.38]],1.6,'#e5faff')
 c.restore()
 }
 if(dust>0){
 c.save()
 const n=f.boss?30:12
 const tint=f.boss?(row===2?'#ff922b':'#68dfff'):fire?'#ffae56':color
 for(let i=0;i<n;i++){
 const a=i*2.4,t=clamp01(dust*1.35-(i%5)*.09)
 const r=s*(.12+(i%7)*.045+Math.sqrt(t)*.27)
 const x=Math.cos(a)*r,y=Math.sin(a)*r*.29-s*(magic?t*t*.87:4*t*(1-t)*(.08+i%5*.047))
 c.globalAlpha=(1-t)*.89
 if(i%3===0)glow(x,y,s*.098,tint+'ad')
 line([[x,y],[x+Math.cos(a)*2.8,y+(magic?6:2)]],i%3===0?2.5:1.4,i%2?tint:'#ffedbf')
 }
 if(magic||f.boss||row===undefined){
 const x=dir*Math.sin(dust*6)*s*.09,y=-s*(.15+dust*dust*1.05)
 c.globalAlpha=Math.sin(dust*Math.PI)
 glow(x,y,s*.23,tint+'dd');oval(x,y,2.8,4,'#edffff')
 }
 c.restore()
 }
 c.restore()
}
// Resolve victory immediately, but keep the board visible until the last fall.
let curtain=0
function endScene(){
 curtain=0
 $('#veil').style.opacity=''
 $('article').style.visibility=''
}
function showLastFall(){
 const end=fx.reduce((t,f)=>f.fall?Math.max(t,f.start+f.dur):t,time)
 if(end<=time)return
 curtain=end
 $('#veil').style.opacity='0'
 $('article').style.visibility='hidden'
}
function updateCurtain(dt){
 time=Math.min(curtain,time+dt)
 combatStep(dt)
 if(time>=curtain)endScene()
}
