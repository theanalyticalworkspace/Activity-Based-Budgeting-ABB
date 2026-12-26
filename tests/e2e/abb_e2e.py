import json, os, subprocess, time
from playwright.sync_api import sync_playwright
import openpyxl
URL='http://localhost:4174'; R=[]
def ok(n,c): R.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n)
def typ(pg,label,text):
    f=pg.locator(f'[aria-label="{label}"]'); f.click(); pg.keyboard.press('Control+a'); pg.keyboard.type(text)
with sync_playwright() as pw:
    b=pw.chromium.launch(); ctx=b.new_context(viewport={'width':1440,'height':900}, accept_downloads=True); pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('dialog', lambda d: d.accept()); pg.goto(URL)
    nav=lambda t: (pg.click(f'aside >> text={t}'), pg.wait_for_timeout(300))
    pg.click('.top >> text=Load sample'); nav('D. Final budget'); t=pg.locator('table[aria-label=final-budget]').inner_text().replace('\t',' ')
    ok('sample final budget matches the case study (85,000 / 71,540.9 / 13,459.1 / 6,945.1 / 15.8% / 8.2%)', all(x in t for x in ['85,000.0','71,540.9','13,459.1','6,945.1','15.8%','8.2%','143.08','13.89']) and pg.locator('.tag.pos').count()>=3)
    nav('C. Step-by-step budget preparation'); c=pg.locator('table[aria-label=calculations]').inner_text(); ok('C2 explains steps (setup rate 600.00, 570.00, volume effect 180.0, uniform 15.99, under-costing 20.16)', all(x in c for x in ['600.00','570.00','180.0','(72.0)','15.99','20.16','36.15']))
    p=pg.locator('table[aria-label=product-costing]').inner_text().replace('\t',' '); ok('C3 product costing shows ABB 10.95 vs 36.15 against uniform 15.99', all(x in p for x in ['10.95','36.15','15.99','20.16']))
    nav('Executive dashboard'); pg.wait_for_selector('.recharts-surface'); pg.wait_for_timeout(800); ok('dashboard renders KPI cards and 5+ charts', pg.locator('.recharts-surface').count()>=5 and pg.locator('.kpi').count()>=9)
    n0=pg.locator('.recharts-bar-rectangle').count(); pg.locator('.recharts-legend-item-text', has_text='FY2026 budget').first.click(); pg.wait_for_timeout(300); ok('legend click hides a series', pg.locator('.recharts-bar-rectangle').count()<n0)
    pg.select_option('[aria-label=filter-department]','Logistics'); pg.wait_for_timeout(300); ok('department filter limits activities (2 rows, 1,807.4 cost)', pg.locator('[aria-label=drilldown]').count()==0 and '2 of 6' in pg.locator('.kpi').last.inner_text())
    pg.select_option('[aria-label=dimension]','driver'); pg.click('table[aria-label=breakdown] >> text=Material lines received'); ok('drill-down opens the activity behind a group', pg.locator('table[aria-label=drilldown] >> text=Material handling').count()==1)
    # What-if
    nav('What-if scenarios'); pg.wait_for_selector('text=+ New scenario'); pg.click('text=+ New scenario')
    typ(pg,'sc-vol-Machine setup','3000'); typ(pg,'sc-rate-Machine setup','0'); typ(pg,'sc-units-Product B','120000'); typ(pg,'sc-fixed-Administration','0')
    ok('scenario shows setup cost 1,800.0 (3,000 x 600) at once', '1,800.0' in pg.locator('[aria-label="sc-result-Machine setup"]').inner_text())
    cmp=pg.locator('table[aria-label=scenario-comparison]').inner_text(); ok('comparison shows changed revenue 88,400 (Product B 120,000 units) and opex 6,400', '88,400' in cmp and '6,400' in cmp and 'ABB overhead per unit: Product B' in cmp)
    pg.click('text=+ New scenario'); typ(pg,'sc-rate-Quality inspection','-10'); ok('second scenario is independent', '1,170.0' in pg.locator('[aria-label="sc-result-Quality inspection"]').inner_text() and pg.locator('table[aria-label=scenario-comparison] thead th').count()==4)
    nav('D. Final budget'); ok('budget unchanged before apply', '85,000.0' in pg.locator('table[aria-label=final-budget]').inner_text())
    nav('What-if scenarios'); pg.click('button:text-is("Apply to budget")'); nav('D. Final budget'); ok('apply + confirm changes the budget and consumes the scenario', 'Activity: Quality inspection' in pg.locator('table[aria-label=final-budget]').inner_text() and '1,170.0' in pg.locator('table[aria-label=final-budget]').inner_text() and pg.evaluate("JSON.parse(localStorage.getItem('abb-project')).scenarios.length")==1)
    # exports (after reload to sample for deterministic figures)
    pg.click('.top >> text=Load sample'); nav('What-if scenarios'); pg.click('text=+ New scenario'); typ(pg,'sc-rate-Machine setup','0'); nav('Reports & exports')
    pg.click('[aria-label=theme-forest]'); pg.fill('[aria-label=report-title]','ABB Board Pack'); pg.fill('[aria-label=prepared-by]','Finance'); pg.fill('[aria-label=report-footer]','Strictly confidential'); pg.uncheck('[aria-label=section-charts]')
    with pg.expect_download() as d: pg.click('button:text-is("PDF report")')
    d.value.save_as('/tmp/abb.pdf'); txt=subprocess.run(['pdftotext','-layout','/tmp/abb.pdf','-'],capture_output=True,text=True).stdout; pages=int([l for l in subprocess.run(['pdfinfo','/tmp/abb.pdf'],capture_output=True,text=True).stdout.splitlines() if l.startswith('Pages')][0].split()[1])
    ok(f'PDF ({pages} pages): template title/footer, sections, charts omitted, figures match', pages>=6 and all(x in txt for x in ['ABB Board Pack','Prepared by Finance','Strictly confidential','Activity rates and budgeted costs','Product costing: ABB vs traditional uniform rate','Scenario comparison','6,945.1','36.15','20.16']) and 'Dashboard charts' not in txt)
    with pg.expect_download() as d: pg.click('button:text-is("Excel workbook")')
    d.value.save_as('/tmp/abb.xlsx'); os.system('cd /tmp && rm -rf rc && mkdir rc && soffice --headless --convert-to xlsx --outdir rc abb.xlsx >/dev/null 2>&1')
    wb=openpyxl.load_workbook('/tmp/rc/abb.xlsx',data_only=True); wf=openpyxl.load_workbook('/tmp/abb.xlsx'); ac=wb['Activities']
    exp=[1368,1028.16,1248,772.5,979.2,2600]; ok('Excel (recalculated) activity costs match engine and formulas are live', all(abs(ac[f'L{3+i}'].value-v)<1e-6 for i,v in enumerate(exp)) and wf['Activities']['L3'].value.startswith('=') and wf['Activities']['K3'].value=='=J3*(1+I3)')
    pcs=wb['Product Costing']; ok('Excel product costing: 10.95 / 36.15 / uniform 15.99', abs(pcs['D3'].value-10.9528)<1e-3 and abs(pcs['D4'].value-36.148)<1e-3 and abs(pcs['E3'].value-15.9917)<1e-3)
    fbv={r[0]:r[1] for r in wb['Final Budget'].iter_rows(values_only=True) if r[0]}; ok('Excel final budget: COGS 71,540.9 / GP 13,459.1 / OP 6,945.1', abs(fbv['Budgeted COGS']-71540.86)<0.1 and abs(fbv['Budgeted operating profit']-6945.14)<0.1)
    ok('Excel checks all OK and 11 sheets incl. Cover', all(r[2]=='OK' for r in wb['Checks'].iter_rows(min_row=3,values_only=True) if r[0]) and wb.sheetnames[0]=='Cover' and len(wb.sheetnames)==11 and wb['Cover']['A1'].value=='ABB Board Pack' and wf['Activities']['A1'].fill.fgColor.rgb.endswith('1F5F4A'))
    ss={r[0]:r[1:] for r in wb['Scenario Analysis'].iter_rows(min_row=3,values_only=True) if r[0]}; ok('Excel scenario sheet carries the scenario (keeping the setup rate flat raises overhead by 72)', abs(ss['Activity overhead'][1]-ss['Activity overhead'][0]-72)<1e-6)
    with pg.expect_download() as d: pg.click('button:text-is("CSV")')
    d.value.save_as('/tmp/abb.csv'); ok('CSV export lists all activities', open('/tmp/abb.csv').read().count('\n')==6)
    # build a new structure by hand
    pg.click('.top >> text=Create new budget'); nav('Drivers & structure'); pg.fill('[aria-label=new-driver-name]','Tests run'); pg.fill('[aria-label=new-driver-unit]','tests'); pg.click('button:text-is("Add driver")')
    pg.fill('[placeholder="New department"]','Lab'); pg.locator('button:text-is("Add")').first.click(); pg.fill('[placeholder="New field"]','Owner'); pg.locator('button:text-is("Add")').last.click()
    nav('B. Initial financial information'); pg.click('text=+ Add product'); typ(pg,'units-New product','100'); typ(pg,'price-New product','50'); pg.click('text=+ Add direct cost'); typ(pg,'direct-New direct cost','5'); pg.click('text=+ Add cost line')
    pg.click('text=+ Add activity'); pg.select_option('[aria-label="driver-of-New activity"]', label='Tests run (tests)'); typ(pg,'pool-New activity','1000'); typ(pg,'base-volume-New activity','200'); typ(pg,'forecast-volume-New activity','250'); typ(pg,'rate-change-New activity','10'); typ(pg,'cons-New activity-New product','250')
    pg.click('[aria-label="settings-New activity"]'); pg.select_option('[aria-label="dept-New activity"]','Lab'); pg.fill('[aria-label="cat-New activity"]','Batch-level'); pg.locator('label:has-text("Owner") input').fill('QA team')
    nav('D. Final budget'); t=pg.locator('table[aria-label=final-budget]').inner_text(); ok('hand-built structure calculates: overhead 1,375.0, revenue 5,000.0, direct 500.0', all(x in t for x in ['1,375.0','5,000.0','500.0']) and pg.locator('.tag.pos').count()>=3)
    nav('Executive dashboard'); pg.wait_for_selector('.recharts-surface'); pg.select_option('[aria-label=filter-department]','Lab'); pg.select_option('[aria-label=dimension]','field:Owner'); ok('new department, category and custom field appear in dashboard filters/breakdowns', pg.locator('table[aria-label=breakdown] >> text=QA team').count()==1 and pg.locator('[aria-label=filter-category] option', has_text='Batch-level').count()==1)
    nav('Drivers & structure'); pg.fill('[aria-label="driver-unit-Tests run"]','runs'); nav('B. Initial financial information'); ok('renaming a driver unit updates the data entry table', pg.locator('text=(runs)').count()>=1)
    nav('Validation & audit'); ok('audit passes for the hand-built budget', pg.locator('text=No input issues found').count()==1)
    ok('no page errors (desktop)', not errs); print(errs); ctx.close()
    # performance with 300 activities
    ctx=b.new_context(viewport={'width':1440,'height':900}); pg=ctx.new_page(); pg.on('dialog', lambda d: d.accept()); pg.goto(URL); pg.click('.top >> text=Load sample'); proj=json.loads(pg.evaluate("localStorage.getItem('abb-project')")); a0=proj['activities'][0]
    for i in range(300): aid=f'x{i}'; proj['activities'].append({**a0,'id':aid,'name':f'Activity {i}','pool':100+i,'department':['Production','Quality','Logistics'][i%3]}); proj['consumption'][aid]={'pa':1000,'pb':1400}; proj['activities'][-1]['forecastVolume']=2400
    pg.evaluate("p=>localStorage.setItem('abb-project',p)", json.dumps(proj)); pg.reload(); pg.click('aside >> text=B. Initial financial information')
    t0=time.time(); typ(pg,'rate-change-Activity 150','7'); lat=time.time()-t0; ok(f'306-activity input table responsive ({lat*1000:.0f} ms)', lat<1.5)
    t0=time.time(); pg.click('aside >> text=Executive dashboard'); pg.wait_for_selector('.recharts-surface'); d1=time.time()-t0; ok(f'dashboard with 306 activities renders ({d1*1000:.0f} ms)', d1<5)
    t0=time.time(); pg.click('aside >> text=D. Final budget'); pg.wait_for_selector('table[aria-label=final-budget]'); ok(f'final budget with 306 activities ({(time.time()-t0)*1000:.0f} ms)', time.time()-t0<2); ctx.close()
    # responsive
    for name,(w,h) in {'laptop':(1280,720),'tablet':(820,1180),'mobile':(390,844),'small phone':(360,640)}.items():
        q=b.new_context(viewport={'width':w,'height':h}).new_page(); q.on('dialog', lambda d: d.accept()); q.goto(URL); q.click('.top >> text=Load sample'); bad=[]
        for t in ['How To Use It','A. Business background','Currency & periods','Drivers & structure','B. Initial financial information','C. Step-by-step budget preparation','D. Final budget','Executive dashboard','What-if scenarios','Validation & audit','Reports & exports']:
            if w<800 and q.locator('.shell.open').count()==0: q.click('.top .menu'); q.wait_for_timeout(350)
            q.click(f'aside >> text={t}'); q.wait_for_timeout(350)
            if t=='How To Use It': q.click('text=Expand all'); q.wait_for_timeout(400)
            if t=='What-if scenarios': q.click('text=+ New scenario'); q.wait_for_timeout(300)
            if q.evaluate('document.documentElement.scrollWidth')>w+1: bad.append(t)
        ok(f'{name} {w}px: no horizontal page overflow on all 11 pages'+(f' {bad}' if bad else ''), not bad); q.close()
    b.close()
print('SUMMARY',sum(R),'/',len(R))
