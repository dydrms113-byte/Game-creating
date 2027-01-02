// Atlas IDs are shared by the codex, formation cards, ceremonies and battlefield.
// Coordinates below are in the original 1774 by 887 sheets, before facing.
const commandArt={
 1:{sheet:'tesla',x:0,y:0,side:887,size:122,ports:[[.265,.828]]},
 49:{sheet:'tesla',x:887,y:0,side:887,size:144,ports:[[.382,.77]]},
 3:{sheet:'guanyu',x:0,y:0,side:887,size:120,ports:[[.401,.968]]},
 51:{sheet:'guanyu',x:887,y:0,side:887,size:150,ports:[[.218,.972]]},
 20:{sheet:'victor',x:0,y:0,side:887,size:117,ports:[[.23,.607]]},
 68:{sheet:'victor',x:826,y:0,side:948,size:152,ports:[[.16,.435]]},
 0:{sheet:'admiral',x:0,y:0,side:887,size:118,ports:[[.471,.849]]},
 7:{sheet:'emperor',x:0,y:0,side:887,size:122,ports:[[.431,.869]]},
 48:{sheet:'admiral',x:850,y:0,side:914,size:152,ports:[[.45,.406],[.23,.194],[.038,.167]]},
 55:{sheet:'emperor',x:887,y:0,side:887,size:148,ports:[[.426,.717],[.411,.879],[-.432,.713],[-.416,.881]]}
}
function commanderTile(g,art,x,y,w,h){
 g.save()
 g.translate(x,y);g.scale(w/art.side,h/art.side)
 if(art.sheet==='emperor'){g.translate(art.side,0);g.scale(-1,1)}
 // A plume of spray crosses the seam only at the waterline.
 if(art.sheet==='admiral'){
  g.beginPath()
  if(art.x)g.rect(36,0,art.side-36,480)
  else g.rect(0,0,art.side,480)
  g.rect(0,480,art.x?art.side:842,407)
  g.clip()
 }
 // The golem's fist extends into the left half. Keep both forms grounded.
 if(art.sheet==='victor'&&!art.x){
  g.beginPath();g.rect(0,0,800,887);g.clip()
 }
 g.drawImage(sheets[art.sheet],art.x,art.y,art.side,887,0,art.sheet==='victor'?art.side-887:0,art.side,887)
 g.restore()
}
function commandPort(u,index=0){
 const {id,size}=appearance(u)
 const [dx,dy]=commandArt[id].ports[index]
 return [u.pos[0]+(u.face||1)*size*dx,u.pos[1]-size*dy]
}
// The salvo converges on one shell's existing impact. No extra damage events.
function imperialVolley(f,k){
 for(let i=1;i<f.battery.length;i++){
  const t=(k-i*.075)/(1-i*.075)
  if(t<0)continue
  const [a,b]=f.battery[i],[x,y]=f.pos
  const point=p=>[a+(x-a)*p,b+(y-b)*p-(22+11*i)*4*p*(1-p)]
  const p=point(t)
  const tail=Array.from({length:7},(_,j)=>point(Math.max(0,t-.035*j)))
  line(tail,5,'#ff8d326c');line(tail,1.6,'#ffe6a7')
  glow(...p,13,'#ffad41d9');oval(...p,3,3,'#fff3bd')
 }
}
