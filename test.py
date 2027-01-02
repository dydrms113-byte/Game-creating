from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,subprocess
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 t=b.new_page(viewport={'width':1440,'height':810})
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.set_content(Path('index.html').read_text())
 t.wait_for_function('ready')
 t.evaluate('startRun()')
 t.evaluate('''()=>{
 if(soles.size!==69*4+D.heroes.length||D.heroes.some(h=>!soles.has("drive"+h.id))||Math.max(...soles.values())>.4)throw Error('missing pose')
 playing=true
 for(let id=0;id<21;id++){
 const u=create(2,id,D.slots[20])
 u.next=time+20;hp=15;count=1;spawn()
 const e=enemies[0];e.max=e.life=10000
 ultimate(u)
 if(u.cd!==21||e.life!==10000)throw Error('cast timing '+id)
 for(let j=0;j<45;j++){
 tick(.025)
 if(j%7===0)draw()
 }
 if(e.life>=10000||id===8&&hp!==17||id===20&&fx.filter(f=>f.pet).length!==5)throw Error('skill '+id)
 units.length=fx.length=enemies.length=0
 }
 playing=false;hp=20;serial=0;time=0;refresh()
 }''')
 t.evaluate('''()=>{
 for(let tab=0;tab<5;tab++){
 gallery(tab)
 if($('#cards').children.length!==[21,18,9,17,21][tab])throw Error('gallery')
 for(let card of $('#cards').children)card.click()
 closeBook()
 }
 for(let i=0;i<17;i++){
 chooseStage(i)
 if(stage!==i||D.slots.some(([x,y])=>x<30||x>1410||y<118||y>610))throw Error('slots '+i)
 for(let p of paths){
 if(p.total<800||p.d.some((x,j)=>j>0&&x<=p.d[j-1]))throw Error('route '+i)
 }
 count=3;serial=2;spawn()
 let e=enemies.pop(),before=gold
 if(e.festival!==(i>=12&&i<=15))throw Error('festival')
 hit(e,10000,'#ff0000')
 if(gold-before!==(i===seasonal?12:6))throw Error('reward')
 gold=before;fx.length=0;draw()
 }
 chooseStage(0);count=0;serial=0
 }''')
 t.evaluate('''()=>{
 for(let h of D.heroes){
 goal=h.id;stock=6;refresh()
 for(let k=0;k<3;k++){
 $('nav').children[k].click()
 canvas.dispatchEvent(new MouseEvent('click',{clientX:D.slots[k][0],clientY:D.slots[k][1]}))
 }
 $('nav').children[3].click()
 if(stock||units.length!==1||selected.h!==h)throw Error(h.name)
 $('#return').click()
 }
 stock=0;refresh()
 }''')
 t.evaluate('''()=>{
 for(let k=0;k<5;k++)$('#hire').click()
 function put(i,j){$('#troops').children[i].click();canvas.dispatchEvent(new MouseEvent('click',{clientX:D.slots[j][0],clientY:D.slots[j][1]}))}
 for(let [g,j] of [[20,20],[0,12],[3,18]]){
 goal=g;refresh()
 for(let [k,e] of D.heroes[g].elites.entries()){
 D.pairs[e].forEach((id,n)=>put(id,k===0&&n===0?j:1+k*2+n));$('nav').children[k].click()
 }
 $('nav').children[3].click()
 }
 put(1,17);put(5,21);$('#go').click()
 for(let i=0;i<265;i++)tick(.025)
 selected=units[0];refresh();$('#skill').click();for(let i=0;i<21;i++)tick(.025);paused=true;draw()
 }''')
 assert t.evaluate('[units.map(u=>u.name),hp,wave,stock]')==[['프랑켄슈타인','이순신','관우','궁수','기술공'],20,1,0]
 if '--video' in sys.argv:
  t.set_viewport_size({'width':1920,'height':1080})
  t.wait_for_function('canvas.width===1920')
  t.evaluate('''()=>{
   while(playing)tick(.025)
   paused=false
   while(wave<5){
    refresh();$('#go').click()
    if(wave<5)while(playing)tick(.025)
   }
   for(let i=0;i<276;i++)tick(.025)
   paused=true
  }''')
  enc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','24','-i','-','-c:v','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart','combat.mp4'],stdin=subprocess.PIPE)
  for i in range(360):
   if i==10:t.evaluate('zoomTo(1,[630,354])')
   if i==82:t.evaluate('zoomTo(2,[630,335])')
   if i==218:t.evaluate('zoomTo(1,[735,360])')
   if i==310:t.evaluate('zoomTo(0,[720,356])')
   if i in (14,141,230):
    t.evaluate('j=>{paused=false;selected=units[j];refresh();$("#skill").click();paused=true}',(14,141,230).index(i))
   t.evaluate('()=>{tick(1/48);tick(1/48);draw()}')
   if i==151:t.screenshot(path='battle.png')
   enc.stdin.write(t.screenshot(type='jpeg',quality=97))
  enc.stdin.close()
  assert enc.wait()==0
  t.set_viewport_size({"width":1440,"height":810})
  t.wait_for_function("canvas.width===1440")
 print(t.evaluate('[units.map(u=>u.name),hp,wave,stock]'))
 print(t.evaluate('''()=>{let out=[];paused=false;refresh();for(let j=0;j<10&&!over;j++){if(!playing){
 if(wave===5||wave===7||wave===8){
 for(let i=0;i<3;i++)$('#hire').click()
 for(let k=0;k<2;k++){
 goal=[1,10,19,5,6,2][units.length-5];refresh()
 for(let m=0;m<3;m++){
 let pos=m===0?D.slots[[5,19,22,13,14,8][units.length-5]]:D.slots[m]
 $('nav').children[m].click();canvas.dispatchEvent(new MouseEvent('click',{clientX:pos[0],clientY:pos[1]}))
 }
 $('nav').children[3].click()
 }
 }
 $('#go').click()
 }for(let i=0;i<3000&&playing&&!over;i++){tick(.025);if(wave>=8&&count===0&&i%16===0){let caster=units.find(u=>u.h&&u.cd<=0);if(caster)ultimate(caster)}}out.push([wave,hp,gold])}return out}'''))
 assert t.evaluate('over&&hp>0&&wave===10')
 assert not errors, errors
 b.close()
