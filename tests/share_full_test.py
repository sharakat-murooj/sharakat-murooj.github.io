"""رابط «اطلاع كامل»: يرى كل شيء للقراءة فقط، لا أسرار، وتصله التحديثات تلقائيًا، وتتجدد جلسته بصمت.
يتطلب ما يتطلبه cloud_test.py (Postgres محلي عليه schema.sql + security_hardening.sql + security_v3.sql وخادم يحاكي PostgREST)."""
import asyncio, json, os, re
import psycopg2
PW = json.load(open(os.environ['SHK_TEST_PW']))
CURL = os.environ.get('SHK_CLOUD_URL', 'http://127.0.0.1:54400'); CKEY = os.environ.get('SHK_CLOUD_KEY', 'sb_publishable_test')
from playwright.async_api import async_playwright
URL = 'file:///home/claude/shots/app.html'
R = []
def ok(n, c, x=''): R.append(bool(c)); print('PASS' if c else 'FAIL', n, x, flush=True)
def sql(q, *a):
    c = psycopg2.connect(host=os.environ['SHK_PG'], port=int(os.environ.get('SHK_PG_PORT', 54329)), user='postgres', dbname='postgres'); c.autocommit = True
    cur = c.cursor(); cur.execute(q, a or None); r = cur.fetchall() if cur.description else None; c.close(); return r
CFG = f"localStorage.setItem('shk_auth_force','1');localStorage.setItem('shk_cloud_force','1');localStorage.setItem('shk_cloud_url','{CURL}');localStorage.setItem('shk_cloud_key','{CKEY}')"
async def main():
    sql('truncate shk_records, shk_files, shk_file_chunks, shk_sessions, shk_login_fails, shk_shares'); sql("delete from shk_accounts where id <> 'sysadmin'")
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium')
        errs = []
        async def device():
            ctx = await b.new_context(viewport={'width': 1366, 'height': 860}); pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(str(e))); return ctx, pg
        ctxA, A = await device()
        await A.goto(URL); await A.evaluate(CFG); await A.reload(); await A.wait_for_selector('#shkLogin #lgPw')
        await A.fill('#lgUser', await A.evaluate("accUser(authAccounts().find(a=>a.id==='admin'))")); await A.fill('#lgPw', PW['admin']); await A.click('#shkLogin .lg-go'); await A.wait_for_timeout(1000)
        if await A.evaluate("!!document.querySelector('.modal [data-ok]')"): await A.click('.modal [data-ok]'); await A.wait_for_timeout(2500)
        # بيانات حساسة يجب ألا تصل: نسخة كلمة مرور محلية في الإعدادات + مستند PDF ونموذج واجتماع (يجب أن تصل في الاطلاع الكامل)
        pid = await A.evaluate("""(async()=>{ D.settings.auth = { admin: 'HASH-SECRET-XYZ' }; await Repo.saveSettings();
          const p = D.partnerships.find(x=>!x.isDraft && x.stage==='signed') || D.partnerships[0];
          p.contactEmail = 'contact@partner.example'; p.meetings = [{ id:'m1', date:'2026-11-01', title:'اجتماع متابعة سري' }];
          p.forms = Object.assign(p.forms||{}, { mou: { data: {}, status:'done', no:'MOU-FULL-1' } });
          const blob = new Blob(['%PDF-1.4 full test'], {type:'application/pdf'}); const id = 'f-full-doc';
          await Store.putFile({ id, name:'العقد.pdf', type:'application/pdf', size: blob.size, blob }); Cloud.queueFile && Cloud.queueFile(id);
          p.attachments = (p.attachments||[]).concat([{ id:'att-full', fileId:id, name:'العقد.pdf', type:'application/pdf', size:blob.size, category:'الاتفاقية' }]);
          await Repo.save('partnerships', p); return p.id; })()""")
        for _ in range(40):
            if await A.evaluate("Cloud.pending()===0"): break
            await A.wait_for_timeout(500)
        await A.evaluate("location.hash='#/settings/share'"); await A.wait_for_timeout(1500)
        ok('full view is the default mode for new links', await A.evaluate("!!document.querySelector('[data-shfull=\"1\"].on') && document.querySelector('.sh-secs').closest('.field').hidden"))
        await A.fill('#shLabel', 'عرض مكتب المعالي'); await A.click('[data-shdur="7"]'); await A.click('[data-shmake]'); await A.wait_for_timeout(1500)
        link = await A.evaluate("(document.querySelector('#shUrl')||{}).value||''"); tok = link.split('?view=')[1] if '?view=' in link else ''
        ok('full link created with sections = [all]', sql("select sections from shk_shares")[0][0] == ['all'])
        # ===== الضيف =====
        ctxG, G = await device()
        await G.goto(URL); await G.evaluate(CFG)
        await G.goto(URL + '?view=' + tok); await G.wait_for_timeout(4000)
        ok('guest enters without login', await G.evaluate("!document.getElementById('shkLogin') && !!document.querySelector('#main .page')"))
        routes = {'#/dashboard': 'dashboard', '#/partnerships': 'partnerships', f'#/partnerships/{pid}': 'partnership', '#/partners': 'partners', '#/reports': 'reports', '#/strategy': 'strategy', '#/calendar': 'calendar', '#/map': 'map', '#/gallery': 'gallery', '#/proposals': 'proposals', '#/process': 'process'}
        bad = []
        for h, nm in routes.items():
            await G.evaluate(f"location.hash='{h}'"); await G.wait_for_timeout(900)
            if not await G.evaluate(f"location.hash.startsWith('{h}') && !document.querySelector('#main .noaccess, #main .no-access') && !/لا تملك صلاحية/.test(document.querySelector('#main').innerText)"): bad.append(nm)
        ok('guest can open every page (dashboard, register, partnership, partners, reports, strategy, calendar, map, gallery, proposals, process)', not bad, bad)
        await G.evaluate("location.hash='#/'"); await G.wait_for_timeout(900)
        nav = await G.evaluate("[...document.querySelectorAll('#topbar a.nav-a[href]')].map(a=>a.getAttribute('href'))")
        want = ['#/', '#/tasks', '#/dashboard', '#/partnerships', '#/partners', '#/reports', '#/stories', '#/media', '#/calendar', '#/map', '#/strategy', '#/tale', '#/live', '#/gallery', '#/process', '#/proposals', '#/settings/audit', '#/forms']
        ok('top menus show every page (tasks, proposals, change log, forms included)', all(w in nav for w in want), [w for w in want if w not in nav])
        ok('edit / configuration menus are not shown (settings, lists, share form, new)', not any(h in nav for h in ['#/settings', '#/settings/lists', '#/share', '#/partnerships/new', '#/content']), [h for h in nav if h in ['#/settings', '#/settings/lists', '#/share', '#/partnerships/new', '#/content']])
        for h, sel in [('#/tasks', '#main'), ('#/settings/audit', '#main'), ('#/forms', '.fl-grid')]:
            await G.evaluate(f"location.hash='{h}'"); await G.wait_for_timeout(1000)
            ok(f'{h} opens read-only', await G.evaluate(f"location.hash==='{h}' && !!document.querySelector('{sel}') && !/لا تملك صلاحية/.test(document.querySelector('#main').innerText)"))
        await G.evaluate("location.hash='#/'"); await G.wait_for_timeout(800)
        ok('live screen icon in the top bar', await G.evaluate("!!document.querySelector('.live-top')"))
        await G.click('.live-top'); await G.wait_for_timeout(2500)
        ok('live screen opens on the share link with data', await G.evaluate("!!document.getElementById('liveScreen') && document.querySelectorAll('#lxNav [data-lx]').length>=5"))
        await G.evaluate("document.querySelector('[data-lxx]').click()"); await G.wait_for_timeout(800)
        ok('tasks list shows open transactions with who holds them', await G.evaluate("wfTasks().length > 0 && wfTasks().every(t=>/لدى/.test(t.sub))"))
        await G.evaluate("location.hash='#/settings/audit'"); await G.wait_for_timeout(1000)
        ok('change log is the only settings tab', await G.evaluate("[...document.querySelectorAll('.set-nav a')].filter(a=>a.getAttribute('href').startsWith('#/settings')).map(a=>a.getAttribute('href')).join()==='#/settings/audit'"))
        for h in ['#/settings', '#/settings/lists', '#/partnerships/new', f'#/partnerships/{pid}/edit', '#/content', '#/share/new']:
            await G.evaluate(f"location.hash='{h}'"); await G.wait_for_timeout(700)
            if await G.evaluate(f"location.hash==='{h}'"): bad.append(h)
        ok('edit / settings / task pages are redirected away', not [x for x in bad if x.startswith('#/')], bad)
        await G.evaluate(f"location.hash='#/partnerships/{pid}'"); await G.wait_for_timeout(1500)
        page = await G.evaluate("document.querySelector('#main').innerText")
        ok('guest sees contact details, meetings, forms and documents', 'contact@partner.example' in page and await G.evaluate(f"(D.partnerships.find(x=>x.id==='{pid}').meetings||[]).length===1 && !!(D.partnerships.find(x=>x.id==='{pid}').forms||{{}}).mou && (D.partnerships.find(x=>x.id==='{pid}').attachments||[]).some(a=>a.fileId==='f-full-doc')"))
        ok('no edit controls on the partnership page', await G.evaluate("!document.querySelector('a[href$=\"/edit\"], [data-edit], [data-wfopen], .wf-go.primary, [data-memopen].btn.primary')"))
        doc = await G.evaluate("Cloud.rpc('shk_file_chunk_get', { p_token: Cloud.token(), p_id: 'f-full-doc', p_n: 0 }).then(r=>!!r).catch(()=>false)") and await G.evaluate("FileCache.url('f-full-doc').then(u=>!!u).catch(()=>false)")
        ok('guest can open the uploaded PDF document', doc)
        # ===== لا أسرار =====
        dump = await G.evaluate("JSON.stringify(D)")
        ok('no password hashes or copies reach the guest', 'HASH-SECRET-XYZ' not in dump and '"auth"' not in json.dumps(await G.evaluate("Object.keys(D.settings)")))
        raw = await G.evaluate("Cloud.rpc('shk_pull', { p_token: Cloud.token(), p_since: 0 }).then(r=>JSON.stringify(r))")
        ok('server response contains no secrets', 'HASH-SECRET-XYZ' not in raw and not re.search(r'\$2[aby]\$\d\d\$', raw))
        html = open('/home/claude/shots/app.html', encoding='utf-8').read()
        secrets = [v for v in PW.values() if isinstance(v, str) and len(v) >= 4]  # من ملف الاختبار الخاص، لا تُكتب في الكود
        ok('page source has no passwords, service keys or JWTs', not any(v in html for v in secrets) and not re.search(r'sb_secret_[A-Za-z0-9]{10}|sk-ant-', html))
        for fn, body in [('shk_push', {'p_rows': [{'col': 'news', 'id': 'x', 'data': {}}]}), ('shk_mail_get', {}), ('shk_share_list', {}), ('shk_invite_list', {}), ('shk_pw_status', {}), ('shk_set_password', {'p_target': 'admin', 'p_new': 'hacked123'}), ('shk_file_put', {'p_id': 'f-x', 'p_meta': {}, 'p_data': 'x'}), ('shk_file_del', {'p_id': 'f-full-doc'})]:
            res = await G.evaluate(f"Cloud.rpc('{fn}', Object.assign({{ p_token: Cloud.token() }}, {json.dumps(body)})).then(r=>'OK:'+JSON.stringify(r)).catch(e=>'ERR:'+(e.code||e.message))")
            if fn == 'shk_file_del': res = 'ERR' if sql("select count(*) from shk_files where id='f-full-doc'")[0][0] == 1 else 'DELETED'
            ok(f'guest cannot use {fn}', res.startswith('ERR'), res[:60])
        # ===== التحديث التلقائي =====
        await A.evaluate(f"(async()=>{{ const p=D.partnerships.find(x=>x.id==='{pid}'); p.title='عنوان محدّث للاختبار'; await Repo.save('partnerships', p); }})()")
        seen = False
        for _ in range(40):
            await G.wait_for_timeout(1000)
            if await G.evaluate(f"(D.partnerships.find(x=>x.id==='{pid}')||{{}}).title==='عنوان محدّث للاختبار'"): seen = True; break
        ok('an edit by partnerships admin reaches the guest automatically (polling)', seen)
        ok('and the open page shows it', await G.evaluate("document.querySelector('#main').innerText.includes('عنوان محدّث للاختبار')"))
        # ===== تجديد الجلسة بصمت (الجلسة 12 ساعة والرابط أطول) =====
        sql("delete from shk_sessions where account_id like 'share:%'")
        await A.evaluate(f"(async()=>{{ const p=D.partnerships.find(x=>x.id==='{pid}'); p.title='بعد تجديد الجلسة'; await Repo.save('partnerships', p); }})()")
        renewed = False
        for _ in range(45):
            await G.wait_for_timeout(1000)
            if await G.evaluate(f"(D.partnerships.find(x=>x.id==='{pid}')||{{}}).title==='بعد تجديد الجلسة'"): renewed = True; break
        ok('expired session renews silently and updates keep arriving', renewed and await G.evaluate("!document.querySelector('.share-screen')"))
        ok('guest still in read-only mode', await G.evaluate("!!App.share && document.documentElement.classList.contains('share-mode')"))
        ok('no page errors', not errs, errs[:3])
        await b.close()
    print(f'SUMMARY {sum(R)} / {len(R)}')
asyncio.run(main())
