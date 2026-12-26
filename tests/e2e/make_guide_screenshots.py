"""Captures the real application (sample project) and frames the relevant elements for the How To Use It guide."""
from playwright.sync_api import sync_playwright
from PIL import Image
import os
OUT='src/assets/guide'; URL='http://localhost:4174'
FRAME="e=>{e.style.outline='3px solid #ff4d6d';e.style.outlineOffset='2px';e.style.borderRadius='6px'}"
def mark(loc):
    for i in range(loc.count()): loc.nth(i).evaluate(FRAME)
with sync_playwright() as pw:
    b=pw.chromium.launch(); pg=b.new_page(viewport={'width':1180,'height':900}); pg.on('dialog', lambda d: d.accept()); pg.goto(URL)
    mark(pg.locator('.top button.btn')); mark(pg.locator('.top button:text-is("Create new budget")')); pg.locator('.top').screenshot(path=f'{OUT}/start.png')
    pg.click('.top >> text=Load sample'); pg.wait_for_timeout(300); nav=lambda t: (pg.click(f'aside >> text={t}'), pg.wait_for_timeout(450))
    pg.evaluate("const e=document.querySelector('aside button.nv'); e.style.outline='3px solid #ff4d6d'; e.style.outlineOffset='-3px'"); pg.locator('aside').screenshot(path=f'{OUT}/nav.png'); pg.evaluate("document.querySelector('aside button.nv').style.outline=''")
    def card_of(sel): return pg.locator('main .card').filter(has=pg.locator(sel)).first
    nav('A. Business background'); mark(pg.locator('button:text-is("+ Add row")')); pg.locator('main .card').first.screenshot(path=f'{OUT}/background.png')
    nav('Currency & periods'); mark(pg.locator('[aria-label=currency]')); mark(pg.locator('[aria-label=display-unit]')); mark(pg.locator('[aria-label=base-period]')); mark(pg.locator('[aria-label=budget-period]')); pg.locator('main .card').first.screenshot(path=f'{OUT}/setup.png')
    nav('Drivers & structure'); mark(pg.locator('[aria-label=new-driver-name]')); mark(pg.locator('[aria-label=new-driver-unit]')); mark(pg.locator('button:text-is("Add driver")')); card_of('table[aria-label=drivers]').screenshot(path=f'{OUT}/drivers.png')
    pg.set_viewport_size({'width':1500,'height':900}); nav('B. Initial financial information')
    mark(pg.locator('table[aria-label=products] td.hl')); mark(pg.locator('button:text-is("+ Add product")')); card_of('table[aria-label=products]').screenshot(path=f'{OUT}/products.png')
    mark(pg.locator('table[aria-label=activities] td.hl')); mark(pg.locator('button:text-is("+ Add activity")')); card_of('table[aria-label=activities]').screenshot(path=f'{OUT}/activities.png')
    mark(pg.locator('[aria-label^=check-]')); mark(pg.locator('table[aria-label=consumption] td.hl')); card_of('table[aria-label=consumption]').screenshot(path=f'{OUT}/consumption.png')
    pg.click('[aria-label="settings-Machine setup"]'); pg.wait_for_timeout(300); row=pg.locator('table[aria-label=activities] tbody tr').filter(has=pg.locator('button:text-is("+ part")')).last
    mark(row.locator('[aria-label="dept-Machine setup"]')); mark(row.locator('button:text-is("+ part")')); row.screenshot(path=f'{OUT}/detail.png'); pg.click('[aria-label="settings-Machine setup"]')
    nav('C. Step-by-step budget preparation'); mark(pg.locator('table[aria-label=rates] tr.tot')); card_of('table[aria-label=rates]').screenshot(path=f'{OUT}/rates.png')
    mark(pg.locator('table[aria-label=product-costing] td:nth-child(5)')); card_of('table[aria-label=allocation]').screenshot(path=f'{OUT}/allocation.png')
    pg.set_viewport_size({'width':1180,'height':900}); nav('D. Final budget'); mark(pg.locator('main .card p .tag')); pg.locator('main .card').first.screenshot(path=f'{OUT}/final.png')
    nav('Executive dashboard'); pg.wait_for_selector('.recharts-surface'); pg.wait_for_timeout(700); mark(pg.locator('[aria-label=dimension]')); mark(pg.locator('[aria-label=filter-department]'))
    a=pg.locator('main .card').first.bounding_box(); g=pg.locator('main .grid').first.bounding_box(); pg.screenshot(path=f'{OUT}/dashboard.png', clip={'x':a['x'],'y':a['y'],'width':a['width'],'height':g['y']+g['height']-a['y']})
    nav('What-if scenarios'); pg.wait_for_selector('text=+ New scenario'); pg.click('text=+ New scenario'); f=pg.locator('[aria-label="sc-vol-Machine setup"]'); f.click(); pg.keyboard.type('3000'); pg.wait_for_timeout(300)
    mark(f); mark(pg.locator('[aria-label="sc-result-Machine setup"]')); pg.locator('table[aria-label=scenario-activities]').screenshot(path=f'{OUT}/whatif.png')
    nav('Reports & exports'); pg.fill('[aria-label=project-name]','PrimeFlow FY2026 plan'); mark(pg.locator('button:text-is("Save as new project")')); mark(pg.locator('[aria-label=theme-corporate]'))
    a=pg.locator('main .card').nth(0).bounding_box(); z=pg.locator('main .card').nth(1).bounding_box(); pg.screenshot(path=f'{OUT}/reports.png', clip={'x':a['x'],'y':a['y'],'width':a['width'],'height':min(z['y']+z['height']-a['y'],a['height']+z['height']*0.55+14)})
    mark(pg.locator('button:text-is("Excel workbook")')); mark(pg.locator('button:text-is("PDF report")')); pg.locator('main .card').nth(2).screenshot(path=f'{OUT}/export.png'); b.close()
for f in sorted(os.listdir(OUT)):
    im=Image.open(f'{OUT}/{f}').convert('RGB')
    if im.width>1000: im=im.resize((1000,int(im.height*1000/im.width)),Image.LANCZOS)
    im.quantize(colors=128,method=Image.MEDIANCUT).save(f'{OUT}/{f}',optimize=True); print(f, im.size, os.path.getsize(f'{OUT}/{f}')//1024,'KB')
