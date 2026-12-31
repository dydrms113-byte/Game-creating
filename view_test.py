from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as playwright:
    browser=playwright.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1920,'height':1080})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(Path('index.html').read_text())
    page.wait_for_function('ready')
    page.evaluate('startRun()')
    page.evaluate("""()=>{
    for(const [id,k] of [[20,20],[0,12],[3,18],[1,17],[16,22]])create(2,id,D.slots[k])
    refresh();$('#go').click();for(let i=0;i<207;i++)tick(.025)
    paused=true;draw()
    }""")
    page.screenshot(path='battle-hd.png')
    page.locator('#zoom').click()
    page.locator('#zoom').click()
    page.evaluate('draw()')
    page.screenshot(path='detail.png')
    page.mouse.move(880,520)
    page.mouse.down()
    page.mouse.move(970,480,steps=4)
    page.mouse.up()
    page.evaluate('paused=false')
    page.mouse.click(*page.evaluate('''()=>[(720+(units[0].pos[0]-camera.x)*camera.zoom)*4/3,(356+(units[0].pos[1]-camera.y)*camera.zoom)*4/3]'''))
    assert page.evaluate('selected===units[0]')
    page.locator('#zoom').click()
    assert page.evaluate('camera.zoom===1 && camera.x===720 && camera.y===356')
    for w in [1280,2560,3840]:
        page.set_viewport_size({'width':w,'height':w*9//16})
        page.wait_for_function('canvas.width==='+str(w))
        print(page.evaluate('[canvas.width,canvas.height,$("header").scrollWidth,$("header").clientWidth]'))
    assert not errors,errors
    browser.close()
