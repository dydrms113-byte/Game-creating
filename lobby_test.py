"""Serve only the portable build on an isolated local origin to exercise real storage."""
import json
import tempfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

class Build(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path!='/':
            self.send_error(404)
            return
        html=Path('index.html').read_bytes()
        self.send_response(200)
        self.send_header('Content-Type','text/html; charset=utf-8')
        self.send_header('Content-Length',str(len(html)))
        self.end_headers()
        self.wfile.write(html)
    def log_message(self,*args):
        pass

if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),Build) as server, sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
        Thread(target=server.serve_forever,daemon=True).start()
        b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        t=b.new_page(viewport={'width':1440,'height':810})
        t.set_default_timeout(30000)
        errors=[]
        t.on('pageerror',lambda e:(errors.append(str(e)),print(str(e)[:220],flush=True)))
        t.goto('http://127.0.0.1:%s/'%server.server_port)
        click=t.click
        run=t.evaluate
        t.wait_for_selector('#launch')
        t.screenshot(path='lobby.png')
        assert run('profile.map===orbital&&profile.best.length===17')
        assert run('''()=>{
            const old={...profile,version:1,map:0,best:Array(16).fill(3)}
            const migrated=decodeSave(JSON.stringify(old))
            return migrated.version===2&&migrated.map===0&&migrated.best[15]===3&&migrated.best[16]===0
        }''')
        click('#codex')
        click('#form')
        t.screenshot(path='codex.png')
        assert t.locator('#rosterGrid button').count()==21
        click('#backHome')
        click('#deckEdit')
        click('#rosterGrid button:nth-child(2)')
        click('#bind')
        assert run('profile.deck[0]===1 && profile.deck[3]===20')
        click('#rosterGrid button:nth-child(10)')
        click('#bind')
        assert run('profile.deck[0]===9 && new Set(profile.deck).size===8')
        t.screenshot(path='deck.png')
        click('#backHome')
        click('#mapSelect')
        assert t.locator('#mapGrid button').count()==17
        assert run('new Set(stageOrder).size===17&&stageOrder.every(i=>themes[i])')
        assert t.locator('#mapGrid .picked').get_attribute('data-stage')=='16'
        t.screenshot(path='fields.png')
        click('#mapGrid button[data-stage="2"]')
        click('#chooseMap')
        click('#launch')
        assert run('stage===2 && goal===9')
        click('#region')
        assert '죽림 관문' in t.locator('#cards button.active').inner_text()
        click('#cards button:first-child')
        click('aside button')
        assert run('stage===orbital&&profile.run.stage===orbital')
        click('#region')
        t.locator('#cards button',has_text='단풍 산성').click()
        click('aside button')
        assert run('stage===0&&profile.run.stage===0')
        run('chooseStage(2)')
        click('#book')
        click('article .lineup button:nth-child(2)')
        assert run('goal===0')
        click('#hire');click('#hire')
        for i,slot in enumerate([20,18,17]):
            click('nav button:nth-child(%d)'%(i+1))
            t.mouse.click(*run('D.slots[%d]'%slot))
        click('nav button:last-child')
        assert run('units.length===1&&units[0].id===0&&stock===2')
        run('()=>{wave=3;seals=1;ascend(selected);skipCeremony();refresh()}')
        state=run('profile.run')
        assert state['gold']==100 and state['seals']==0 and state['units'][0]['ascended']
        click('#go');click('#home')
        assert run('playing&&inLobby()')
        assert t.locator('#hall .lineup button').count()==8
        click('#hall .lineup button:nth-child(4)')
        assert t.locator('#hall .lineup button.picked').inner_text()=='프랑켄슈타인'
        click('#backHome')
        click('#launch')
        assert run('playing&&!inLobby()')
        t.reload();t.wait_for_selector('#launch')
        assert run('profile.run')==state
        click('#launch')
        assert run('wave===3&&!playing&&stock===2&&goal===0&&units[0].ascended&&units[0].pos===D.slots[20]&&units[0].range===215')
        click('#home');click('#records')
        with t.expect_download() as data:
            click('#exportSave')
        path=Path(tmp)/'save.json'
        data.value.save_as(path)
        record=json.loads(path.read_text())
        assert record['known']==[0] and record['awakened']==[0]
        click('#backHome');click('#another')
        assert run("document.querySelector('#hall').inert")
        t.keyboard.press('Escape')
        assert not run("document.querySelector('#hall').inert")
        assert run('profile.run.wave===3')
        click('#another');click('#accept')
        assert run('wave===0&&profile.run.wave===0')
        click('#home');click('#records')
        t.set_input_files('#saveInput',str(path))
        click('#accept')
        assert run('profile.run')==state
        click('#records')
        bad=Path(tmp)/'bad.json'
        record['run']['units'][0]['slot']=12345
        bad.write_text(json.dumps(record))
        t.set_input_files('#saveInput',str(bad))
        t.wait_for_function("document.querySelector('#fileNote').innerText.includes('유효')")
        assert run('profile.run')==state
        click('#backHome');click('#launch')
        run('()=>{wave=10;refresh()}')
        t.reload();t.wait_for_selector('#launch')
        click('#launch');click('#continue')
        assert run('expedition&&!over&&profile.run.expedition&&wave===10')
        click('#home');click('#another');click('#accept')
        run('()=>{stock=1;create(0,0,D.slots[1]);merge(1,0)}')
        t.mouse.click(*run('D.slots[20]'))
        assert run('profile.run.units[0].slot===20&&units[0].t===1')
        assert not errors,errors
        print('Lobby, deck, maps, synthesis, resume after reload, import/export, invalid save OK')
        b.close()
        server.shutdown()
