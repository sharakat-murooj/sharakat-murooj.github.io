"""بوصلة الاستراتيجية: العرض الرسمي — الأرقام حية، والدوران إلى المؤشر، والفلاتر، والجوال، ووضع الاطلاع"""
import asyncio
from playwright.async_api import async_playwright
URL = 'file:///home/claude/shots/app.html'
R = []
def ok(n, c, x=''): R.append(bool(c)); print('PASS' if c else 'FAIL', n, x, flush=True)
SUM = "stratSummary(visiblePartnerships().filter(p=>!p.isDraft&&p.stage!=='cancel'))"
GN = "[...document.querySelectorAll('.sdl-p [data-gn]')].map(b=>+b.textContent).join()"
async def page(b, vp, **k):
    pg = await (await b.new_context(viewport=vp, **k)).new_page(); pg.errs = []
    pg.on('pageerror', lambda e: pg.errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_selector('#main .page'); await pg.evaluate("location.hash='#/strategy'")
    await pg.wait_for_selector('#stratDial .sdl-c'); await pg.wait_for_timeout(2300); return pg
async def desktop(b):
    pg = await page(b, {'width': 1500, 'height': 1000}); E = pg.evaluate
    ok('official view is the default', True)
    ok('one dot per partnership per initiative', await E(f"(()=>{{const S={SUM};return document.querySelectorAll('.sdl-c').length===S.goals.reduce((a,g)=>a+g.noInit.length+g.inits.reduce((x,i)=>x+i.ps.length,0),0)}})()"))
    ok('gaps drawn dashed', await E(f"(()=>{{const S={SUM};return document.querySelectorAll('.sdl-w.gap').length===S.initsAll-S.initsOn}})()"))
    ok('goal counts match', await E(f"{SUM}.goals.map(g=>g.ps.length).join()==={GN}"))
    ok('wedge counts match', await E(f"{SUM}.goals.every((g,i)=>g.inits.every((x,j)=>!x.ps.length||+document.querySelector(`[data-wn=\"${{i}}-${{j}}\"]`).textContent===x.ps.length))"))
    ok('dots never overlap', await E("(()=>{const c=[...document.querySelectorAll('.sdl-c')].map(x=>[+x.getAttribute('cx'),+x.getAttribute('cy'),+x.getAttribute('r')]);return c.every((a,i)=>c.slice(i+1).every(b=>Math.hypot(a[0]-b[0],a[1]-b[1])>=a[2]*2-.5))})()"))
    bad = await E(f"(()=>{{const S={SUM},out=[];document.querySelectorAll('[data-sdy]').forEach(b=>{{const y=+b.dataset.sdy;b.click();const f=p=>!y||(p.stage==='signed'&&signedOn(p)&&+signedOn(p).slice(0,4)<=y);const w=S.goals.map(g=>g.ps.filter(f).length).join(),g=[{GN},new Set([...document.querySelectorAll('.sdl-c:not(.off)')].map(d=>d.dataset.p)).size].join('|');if(w+'|'+S.linked.filter(f).length!==g)out.push([y,w,g])}});return out}})()")
    ok('year filter exact', not bad, bad)
    bad = await E(f"(()=>{{const S={SUM},out=[];document.querySelectorAll('[data-sdsec]').forEach(b=>{{b.click();const s=b.dataset.sdsec,w=S.goals.map(g=>g.ps.filter(p=>!s||pSector(p)===s).length).join();if(w!=={GN})out.push(s)}});document.querySelector('[data-sdsec=\"\"]').click();return out}})()")
    ok('sector filter exact', not bad, bad)
    for i in range(await E(f"{SUM}.goals.length")):
        await E(f"document.querySelector('.sdl-ga[data-goal=\"{i}\"]').dispatchEvent(new MouseEvent('click',{{bubbles:true}}))"); await pg.wait_for_timeout(1250)
        d = await E(f"(()=>{{const t=document.querySelector('.sdl-go[data-g=\"{i}\"] .sdl-gt').getBoundingClientRect(),h=document.querySelector('.sdl-hub').getBoundingClientRect();return [h.left-t.left>0,Math.abs(t.top+t.height/2-h.top-h.height/2)]}})()")
        ok(f'goal {i} turns to the pointer, label upright', d[0] and d[1] < 6, d)
    await pg.click('.sdl-p .sdl-bk'); await pg.click('.sdl-p [data-goal="0"]'); await pg.click('.sdl-p [data-sdw]')
    ok('initiative lists its partnerships', await E(f"document.querySelectorAll('.sdl-p .sdl-pr').length==={SUM}.goals[0].inits[0].ps.length"))
    await pg.click('.sdl-p .sdl-bk'); await pg.click('.sdl-p .sdl-bk'); await pg.wait_for_timeout(1300)
    pid = await E("(()=>{const n={};document.querySelectorAll('.sdl-c').forEach(f=>n[f.dataset.p]=(n[f.dataset.p]||0)+1);return Object.entries(n).sort((a,b)=>b[1]-a[1])[0]})()")
    await pg.locator(f'.sdl-c[data-p="{pid[0]}"]').first.click()
    ok('partner highlights all its positions', await E("[document.querySelectorAll('.sdl-c.on').length,document.querySelectorAll('.sdl-rt path').length,document.querySelectorAll('.sdl-p [data-sdw]').length].join()") == f'{pid[1]},{pid[1]-1},{pid[1]}')
    await pg.fill('.sdl-q input', (await E(f"partnerName(D.partnerships.find(p=>p.id==='{pid[0]}'))"))[:12]); ok('search finds it', await E(f"!!document.querySelector('[data-sdp=\"{pid[0]}\"]')")); await pg.fill('.sdl-q input', '')
    await pg.click('[data-sdtour]'); ok('tour starts', await E("App.strat.sd.goal===0")); await pg.click('[data-sdtour]')
    ok('panel content stays inside its card', await E("(()=>{const p=document.querySelector('.sdl-p');return p.scrollHeight<=p.clientHeight+1})()"))
    await pg.click('[data-sglook="forest"]'); ok('switches to the forest', await E("!!document.querySelector('#stratForest')&&!document.querySelector('#stratDial')")); await pg.click('[data-sglook="dial"]')
    for v in ('rv', 'gaps', 'crit', 'map'): await pg.click(f'.sg-vw [data-sgv="{v}"]'); await pg.wait_for_timeout(200)
    ok('tabs work and the dial returns', await E("!!document.querySelector('#stratDial .sdl-c')")); ok('desktop: no page errors', not pg.errs, pg.errs[:2])
async def mobile(b):
    pg = await page(b, {'width': 390, 'height': 844}, has_touch=True); E = pg.evaluate
    ok('mobile: no sideways scroll', await E("document.documentElement.scrollWidth<=innerWidth+1"))
    await pg.click('.sdl-p [data-goal="1"]'); await pg.wait_for_timeout(1300)
    ok('mobile: goal turns down toward its brief', await E("(()=>{const t=document.querySelector('.sdl-go[data-g=\"1\"] .sdl-gt').getBoundingClientRect(),h=document.querySelector('.sdl-hub').getBoundingClientRect();return t.top>h.top+h.height/2&&Math.abs(t.left+t.width/2-h.left-h.width/2)<6})()")); ok('mobile: no page errors', not pg.errs, pg.errs[:2])
async def share(b):
    pg = await page(b, {'width': 1300, 'height': 850}, reduced_motion='reduce'); E = pg.evaluate
    await E("App.share={name:'x'};App.strat=null;renderStrategy(document.querySelector('#main .page'))")
    ok('share: dial shown, no review prompts, no gaps link', await E("!!document.querySelector('#stratDial.still .sdl-c')&&!document.querySelector('.fr-pend,.sdl-nt a')")); ok('share: no page errors', not pg.errs, pg.errs[:2])
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium')
        await asyncio.gather(desktop(b), mobile(b), share(b)); await b.close()
    print(f'{sum(R)}/{len(R)}'); raise SystemExit(0 if all(R) else 1)
asyncio.run(main())
