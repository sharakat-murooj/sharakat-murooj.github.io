"""غابة الأثر: العرض التفاعلي للارتباط الاستراتيجي — الأرقام حية، والتفاعل، والجوال، ووضع الاطلاع"""
import asyncio
from playwright.async_api import async_playwright
URL = 'file:///home/claude/shots/app.html'
R = []
def ok(n, c, x=''): R.append(bool(c)); print('PASS' if c else 'FAIL', n, x, flush=True)
SUM = "stratSummary(visiblePartnerships().filter(p=>!p.isDraft&&p.stage!=='cancel'))"
async def page(b, vp, **k):
    pg = await (await b.new_context(viewport=vp, **k)).new_page(); pg.errs = []
    pg.on('pageerror', lambda e: pg.errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_selector('#main .page'); await pg.evaluate("localStorage.setItem('shk_strat_look','forest');location.hash='#/strategy'")
    await pg.wait_for_selector('#stratForest .fr-f'); await pg.wait_for_timeout(800); return pg
async def desktop(b):
    pg = await page(b, {'width': 1500, 'height': 950}); E = pg.evaluate
    ok('a fruit for every partnership on every branch', await E(f"(()=>{{const S={SUM};return document.querySelectorAll('.fr-f').length===S.goals.reduce((a,g)=>a+g.noInit.length+g.inits.reduce((x,i)=>x+i.ps.length,0),0)}})()"))
    ok('a seed for every gap', await E(f"(()=>{{const S={SUM};return document.querySelectorAll('.fr-seed').length===S.initsAll-S.initsOn}})()"))
    ok('goal counters match the summary', await E(f"{SUM}.goals.every((g,i)=>+document.querySelector(`[data-gn=\"${{i}}\"]`).textContent===g.ps.length)"))
    ok('headline is the live total', await E(f"(()=>{{const S={SUM};return document.querySelector('[data-frh]').textContent.startsWith(S.linked.length+' من '+S.total)}})()"))
    ok('detailed goals still below', await E("document.querySelectorAll('.sgv-g').length") == await E(f"{SUM}.goals.length"))
    ok('whole forest fits the stage', await E("(()=>{const s=document.querySelector('.fr-st').getBoundingClientRect();return [...document.querySelectorAll('.fr-f,.fr-seed,.fr-sg')].every(f=>{const r=f.getBoundingClientRect();return r.left>=s.left-2&&r.right<=s.right+2&&r.top>=s.top})})()"))
    bad = await E(f"""(()=>{{const S={SUM},out=[];document.querySelectorAll('[data-fry]').forEach(b=>{{const y=+b.dataset.fry;b.click();
      const want=S.linked.filter(p=>!y||(p.stage==='signed'&&signedOn(p)&&+signedOn(p).slice(0,4)<=y)).length,got=new Set([...document.querySelectorAll('.fr-f:not(.off)')].map(f=>f.dataset.p)).size;if(want!==got)out.push([y,want,got])}});return out}})()""")
    ok('each year shows exactly the partnerships signed by then', not bad, bad)
    bad = await E(f"(()=>{{const S={SUM},out=[];document.querySelectorAll('[data-frsec]').forEach(b=>{{b.click();const g=S.goals.map(g=>g.ps.filter(p=>pSector(p)===b.dataset.frsec).length),t=S.goals.map((_,i)=>+document.querySelector(`[data-gn=\"${{i}}\"]`).textContent);if(g.join()!==t.join())out.push([b.dataset.frsec,g,t]);b.click()}});return out}})()")
    ok('sector filter recounts every goal', not bad, bad)
    await pg.wait_for_timeout(3800)
    await pg.click('[data-goal="0"]'); await pg.wait_for_timeout(1400)
    ok('goal opens with its panel', await E("document.querySelector('#stratForest').classList.contains('open')&&document.querySelectorAll('.fr-pn [data-ini]').length>0"))
    ok('labels inside the stage and clear of the panel', await E("(()=>{const s=document.querySelector('.fr-st').getBoundingClientRect(),p=document.querySelector('.fr-pn').getBoundingClientRect();return [...document.querySelectorAll('.fr-lb[data-g=\"0\"]')].every(l=>{const r=l.getBoundingClientRect();return r.left>=p.right-2&&r.right<=s.right+2&&r.bottom<=s.bottom})})()"))
    await pg.click('.fr-pn [data-ini]'); await pg.wait_for_timeout(300)
    ok('initiative lists its partnerships as links', await E(f"document.querySelectorAll('.fr-pn .fr-r[href^=\"#/partnerships/\"]').length==={SUM}.goals[0].inits[0].ps.length"))
    await pg.click('.fr-pn .fr-bk'); await pg.click('.fr-pn .fr-bk'); await pg.wait_for_timeout(1400)
    pid = await E("(()=>{const n={};document.querySelectorAll('.fr-f').forEach(f=>n[f.dataset.p]=(n[f.dataset.p]||0)+1);return Object.entries(n).sort((a,b)=>b[1]-a[1])[0]})()")
    await pg.locator(f'.fr-f[data-p="{pid[0]}"]').first.click(); await pg.wait_for_timeout(500)
    ok('picking a partner lights all its branches and threads them', await E("[document.querySelectorAll('.fr-f.on').length,document.querySelectorAll('.fr-arcs path').length].join()") == f'{pid[1]},{pid[1] - 1}', pid)
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
    ok('Esc returns to the forest', not await E("document.querySelector('#stratForest').classList.contains('open')"))
    name = await E(f"partnerName(D.partnerships.find(p=>p.id==='{pid[0]}'))"); await pg.fill('.fr-q input', name[:12])
    ok('search finds the partner', await E(f"!!document.querySelector('[data-frp=\"{pid[0]}\"]')"))
    await pg.fill('.fr-q input', '')
    await pg.click('[data-frplay]'); await pg.wait_for_timeout(400); y0 = await E("document.querySelector('[data-fry].on').dataset.fry"); await pg.wait_for_timeout(1700); y1 = await E("document.querySelector('[data-fry].on').dataset.fry")
    ok('growth plays forward', y0 != y1, (y0, y1)); await pg.click('[data-fry="0"]')
    await pg.click('[data-frtour]'); await pg.wait_for_timeout(300); ok('tour starts at the first goal', await E("App.strat.fr.goal===0")); await pg.click('[data-frtour]')
    for v in ('rv', 'gaps', 'crit', 'map'): await pg.click(f'.sg-vw [data-sgv="{v}"]'); await pg.wait_for_timeout(250)
    ok('other tabs work and the forest returns', await E("!!document.querySelector('#stratForest .fr-f')"))
    ok('print pages intact', await E(f"stratPrintHTML({SUM}).includes('sgp-pg')")); ok('desktop: no page errors', not pg.errs, pg.errs[:2])
async def mobile(b):
    pg = await page(b, {'width': 390, 'height': 844}, has_touch=True); E = pg.evaluate; await pg.wait_for_timeout(3600)
    ok('mobile: no sideways scroll', await E("document.documentElement.scrollWidth<=innerWidth+1"))
    ok('mobile: signs clear of the toolbar', await E("(()=>{const b=document.querySelector('.fr-bar').getBoundingClientRect().top;return [...document.querySelectorAll('.fr-sg')].every(s=>s.getBoundingClientRect().bottom<=b+12)})()"))
    x0 = await E("document.querySelector('.fr-w').getBoundingClientRect().left"); r = await E("(()=>{const r=document.querySelector('.fr-st').getBoundingClientRect();return [r.left+60,r.top+130]})()")
    await pg.mouse.move(*r); await pg.mouse.down(); await pg.mouse.move(r[0] + 150, r[1], steps=5); await pg.mouse.up()
    ok('mobile: drag moves the forest', abs(await E("document.querySelector('.fr-w').getBoundingClientRect().left") - x0) > 60)
    await E("document.querySelector('[data-goal=\"0\"]').click()"); await pg.wait_for_timeout(1300)
    ok('mobile: panel sits under the stage', await E("document.querySelector('.fr-pn').getBoundingClientRect().top>=document.querySelector('.fr-st').getBoundingClientRect().bottom-1")); ok('mobile: no page errors', not pg.errs, pg.errs[:2])
async def still(b):
    pg = await page(b, {'width': 1300, 'height': 850}, reduced_motion='reduce'); E = pg.evaluate
    ok('reduced motion: everything visible at once', await E("document.querySelector('#stratForest').classList.contains('still')&&getComputedStyle(document.querySelector('.fr-f')).animationName==='none'"))
    await E("App.share={name:'x'};App.strat=null;renderStrategy(document.querySelector('#main .page'))"); await pg.wait_for_timeout(300)
    ok('share view: forest shown without review prompts', await E("!!document.querySelector('#stratForest .fr-f')&&!document.querySelector('.fr-pend')")); ok('still: no page errors', not pg.errs, pg.errs[:2])
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium')
        await asyncio.gather(desktop(b), mobile(b), still(b)); await b.close()
    print(f'{sum(R)}/{len(R)}'); raise SystemExit(0 if all(R) else 1)
asyncio.run(main())
