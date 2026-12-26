import re, os
from playwright.sync_api import sync_playwright
URL='http://localhost:4174'; R=[]
def ok(n,c): R.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n)
def typ(pg,label,text):
    f=pg.locator(f'[aria-label="{label}"]'); f.click(); pg.keyboard.press('Control+a'); pg.keyboard.type(text)
with sync_playwright() as pw:
    b=pw.chromium.launch(); ctx=b.new_context(viewport={'width':1440,'height':900}, accept_downloads=True); pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('dialog', lambda d: d.accept()); pg.goto(URL)
    ok('first visit shows the guide; How To Use It is the first menu item', pg.locator('h1').inner_text()=='How To Use It' and 'How To Use It' in pg.locator('aside button.nv').first.inner_text())
    heads=pg.locator('.acc h2 button'); n=heads.count(); st=lambda k: heads.nth(k).get_attribute('aria-expanded'); hh=lambda k: pg.locator(f'#acc-p-{k}').bounding_box()['height']
    ok(f'{n} steps; only step 1 expanded; collapsed panels take no space', n>=15 and st(0)=='true' and all(st(k)=='false' for k in range(1,n)) and hh(1)<2 and hh(0)>100)
    heads.nth(4).click(); pg.wait_for_timeout(450); ok('opening step 5 keeps step 1 open', st(4)=='true' and st(0)=='true' and hh(4)>100)
    heads.nth(4).click(); pg.wait_for_timeout(450); ok('clicking again closes it (smooth height transition)', st(4)=='false' and hh(4)<2 and pg.eval_on_selector('.acc-panel','e=>getComputedStyle(e).transitionDuration')!='0s')
    heads.nth(1).focus(); pg.keyboard.press('Enter'); pg.wait_for_timeout(400); ok('keyboard Enter toggles a step', st(1)=='true')
    pg.click('text=Expand all'); pg.wait_for_timeout(600); broken=pg.evaluate("Array.from(document.querySelectorAll('.guide img')).filter(i=>!i.complete||i.naturalWidth<20).length"); ok('all 16 screenshots load', pg.locator('.guide img').count()==16 and broken==0)
    quoted=sorted({t.strip('“”').lstrip('+ ').strip() for t in pg.eval_on_selector_all('.guide b.ui','els=>els.map(e=>e.textContent)')}); seen=''
    def grab():
        global seen; seen+=pg.evaluate("document.body.innerText+' '+Array.from(document.querySelectorAll('[placeholder],[aria-label]')).map(e=>(e.placeholder||'')+' '+(e.getAttribute('aria-label')||'')).join(' ')")+' '
    nav=lambda t: (pg.click(f'aside >> text={t}'), pg.wait_for_timeout(250))
    pg.click('.top >> text=Create new budget'); nav('A. Business background'); grab()
    pg.click('.top >> text=Load sample'); [ (nav(t), grab()) for t in ['A. Business background','Currency & periods','Drivers & structure','B. Initial financial information'] ]
    pg.click('[aria-label="settings-Machine setup"]'); grab(); nav('C. Step-by-step budget preparation'); grab(); nav('D. Final budget'); grab(); nav('Executive dashboard'); pg.wait_for_selector('.recharts-surface'); grab()
    nav('What-if scenarios'); pg.wait_for_selector('text=+ New scenario'); pg.click('text=+ New scenario'); grab(); nav('Validation & audit'); grab(); nav('Reports & exports'); pg.fill('[aria-label=project-name]','X'); pg.click('button:text-is("Save as new project")'); grab(); nav('How To Use It'); grab(); seen=seen.lower()
    missing=[q for q in quoted if q.lower() not in seen]; ok(f'all {len(quoted)} button/menu names quoted in the guide exist in the app'+(f' MISSING {missing}' if missing else ''), not missing); ctx.close()
    # follow the guide literally on a brand-new project
    ctx=b.new_context(viewport={'width':1440,'height':900}, accept_downloads=True); pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('dialog', lambda d: d.accept()); pg.goto(URL)
    nav=lambda t: (pg.click(f'aside >> text={t}'), pg.wait_for_timeout(250))
    pg.click('.top >> text=Create new budget')                                                                                         # step 1
    ok('after step 1 all sections appear and the guide stays first', pg.locator('aside button.nv').count()==12 and 'How To Use It' in pg.locator('aside button.nv').first.inner_text())
    nav('A. Business background'); pg.click('text=+ Company size'); pg.locator('textarea').first.fill('12 staff')                      # step 3
    nav('Currency & periods'); typ(pg,'currency','USD'); pg.select_option('[aria-label=display-unit]','Millions'); typ(pg,'base-period','Y1'); typ(pg,'budget-period','Y2')     # step 4
    nav('Drivers & structure'); pg.fill('[aria-label=new-driver-name]','Tests run'); pg.fill('[aria-label=new-driver-unit]','tests'); pg.click('button:text-is("Add driver")')     # step 5
    pg.fill('[placeholder="New department"]','Lab'); pg.locator('button:text-is("Add")').first.click()                               # step 6
    nav('B. Initial financial information'); pg.click('text=+ Add product'); typ(pg,'units-New product','2000000'); typ(pg,'price-New product','50')     # step 7
    pg.click('text=+ Add direct cost'); typ(pg,'direct-New direct cost','10'); pg.click('text=+ Add cost line'); typ(pg,'fixed-base-New cost line','8'); typ(pg,'fixed-adj-New cost line','5')
    pg.click('text=+ Add activity'); pg.select_option('[aria-label="driver-of-New activity"]', label='Tests run (tests)'); typ(pg,'pool-New activity','10'); typ(pg,'base-volume-New activity','2000'); typ(pg,'forecast-volume-New activity','2500'); typ(pg,'rate-change-New activity','-10')   # step 8
    pg.click('[aria-label="settings-New activity"]'); pg.select_option('[aria-label="dept-New activity"]','Lab'); typ(pg,'cons-New activity-New product','2500')           # steps 8-9
    ok('step 9: consumption check shows 0.00', pg.locator('[aria-label="check-New activity"]').inner_text().strip()=='0.00')
    nav('C. Step-by-step budget preparation'); w=pg.locator('table[aria-label=rates]').inner_text().replace('\t',' ')
    ok('step 10: rate 5,000.00 -> 4,500.00, cost 11.3 (4,500 x 2,500 / 1,000,000)', '5,000.00' in w and '4,500.00' in w and '11.3' in w)
    nav('D. Final budget'); d=pg.locator('table[aria-label=final-budget]').inner_text().replace('\t',' ')
    ok('step 12: revenue 100.0, direct 20.0, overhead 11.3, facility/opex line 8.4, operating profit', all(x in d for x in ['100.0','20.0','11.3','8.4']) and pg.locator('.tag.pos').count()>=3 and 'USD Millions' in pg.locator('table[aria-label=final-budget] th').first.inner_text())
    nav('Executive dashboard'); pg.wait_for_selector('.recharts-surface'); ok('step 13: dashboard renders for the new structure', pg.locator('.recharts-surface').count()>=4)
    nav('What-if scenarios'); pg.wait_for_selector('text=+ New scenario'); pg.click('text=+ New scenario'); typ(pg,'sc-vol-New activity','3000'); ok('step 14: scenario shows 13.5 and the budget is unchanged', '13.5' in pg.locator('[aria-label="sc-result-New activity"]').inner_text() and '11.3' in pg.locator('table[aria-label=scenario-activities]').inner_text())
    nav('Validation & audit'); ok('step 15: audit shows passes and no issues', pg.locator('text=No input issues found').count()==1 and pg.locator('.pos', has_text='Pass').count()>=3)
    nav('Reports & exports'); pg.fill('[aria-label=project-name]','Guide test'); pg.click('button:text-is("Save as new project")'); ok('step 16: project saved and listed', pg.locator('table[aria-label=saved-projects]').count()==1 and pg.locator('text=saved automatically').count()==1)
    with pg.expect_download() as dl: pg.click('button:text-is("PDF report")')
    dl.value.save_as('/tmp/g.pdf')
    with pg.expect_download() as dl: pg.click('button:text-is("Excel workbook")')
    dl.value.save_as('/tmp/g.xlsx'); ok('step 16: files downloaded', os.path.getsize('/tmp/g.pdf')>3000 and os.path.getsize('/tmp/g.xlsx')>3000); ok('no page errors', not errs); ctx.close()
    for name,(w,h) in {'tablet':(820,1180),'mobile':(390,844),'small phone':(360,640)}.items():
        q=b.new_context(viewport={'width':w,'height':h}).new_page(); q.on('dialog', lambda d: d.accept()); q.goto(URL); q.click('.top >> text=Load sample')
        if w<800: q.click('.top .menu'); q.wait_for_timeout(350)
        q.click('aside >> text=How To Use It'); q.wait_for_timeout(300); hs=q.locator('.acc h2 button'); q.click('text=Expand all'); q.wait_for_timeout(700)
        over=q.evaluate('document.documentElement.scrollWidth')>w+1; imgw=q.evaluate("Math.max(...Array.from(document.querySelectorAll('.guide img')).map(i=>i.getBoundingClientRect().right))")
        ok(f'{name} {w}px: guide fully expanded without overflow; images fit ({imgw:.0f}px)', not over and imgw<=w+1)
        q.click('text=Collapse all'); q.wait_for_timeout(500); hs.nth(5).click(); q.wait_for_timeout(500); ok(f'{name}: tapping a step opens only that step', hs.nth(5).get_attribute('aria-expanded')=='true' and hs.nth(0).get_attribute('aria-expanded')=='false' and q.locator('#acc-p-5').bounding_box()['height']>80)
        if name=='mobile': q.screenshot(path='/mnt/user-data/outputs/abb_guide_mobile.png')
        q.close()
    b.close()
print('SUMMARY',sum(R),'/',len(R))
