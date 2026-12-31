from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page()
    page.set_content(Path('index.html').read_text())
    page.wait_for_function('ready')
    page.evaluate("""()=>{
        over=true
        document.body.replaceChildren()
        const names=[...D.heroes.map(h=>h.name), ...enemyNames.slice(0,3), ...D.units, ...D.elite, ...enemyNames.slice(3)]
        const cover=document.createElement('section')
        cover.className='cover'
        cover.innerHTML='<header>RIFTWATCH　 /　 리프트 워치<span>지구 궤도　·　연합 지휘소</span></header>'
        sheets.orbit.className=''
        cover.append(sheets.orbit,sheets.land16)
        document.body.append(cover)
        for(let n=0;n<12;n++){
            const map=n>=8, body=document.createElement('section')
            body.innerHTML='<header>RIFTWATCH　 /　 '+(map?'세계 전장':'캐릭터 원화')+'<span>'+String(n+1).padStart(2,'0')+'　/　12</span></header>'
            for(let j=0;j<(map?4:6);j++){
                const id=map?(n-8)*4+j:n*6+j
                const slot=document.createElement('div')
                const cv=portrait(id,map)
                if(map){cv.width=780;cv.height=439;tile(cv.getContext('2d'),id,0,0,780,439,true)}
                const tag=map?themes[id].slice(1,3).join('　·　'):id<21?titles[id]+'　·　'+themes[homes[id]][0]:id===21?'소환수':id<24||id>=42?'마물':id<32?'일반 병사':'고급 병사'
                slot.innerHTML='<b>'+(map?themes[id][0]:names[id])+'</b><p>'+tag+'</p>'
                slot.prepend(cv);body.append(slot)
            }
            document.body.append(body)
        }
    }""")
    page.add_style_tag(content="""
    @page{size:1200px 1000px;margin:0}
    body{display:block;margin:0;color:#aff7ff;font:20px system-ui}
    section{width:1200px;height:1000px;padding:34px 54px;display:flex;flex-wrap:wrap;justify-content:space-around;background:radial-gradient(ellipse at 48% 28%,#23404b,#091527);break-after:page}
    header{position:static;display:flex;width:100%;justify-content:space-between;height:55px;background:none;border:0;border-bottom:1px solid #499bcb;box-shadow:none}
    section div{text-align:center}canvas{width:auto;height:326px;margin:auto}
    section:nth-of-type(n+10) canvas{height:284px;margin:18px auto}
    .cover img{width:100%;height:370px;object-fit:cover}
    .cover img:first-of-type{height:448px;object-position:center 45%}
    b{display:block;font-size:24px;margin-top:8px}p{margin:0;font-size:16px;color:#ddd}
    """)
    page.pdf(path='Artbook.pdf',print_background=True,prefer_css_page_size=True)
    browser.close()
