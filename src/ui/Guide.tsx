import { useState, type ReactNode } from 'react';
import { menuName as M } from './nav';
import imgStart from '../assets/guide/start.png';
import imgNav from '../assets/guide/nav.png';
import imgBackground from '../assets/guide/background.png';
import imgSetup from '../assets/guide/setup.png';
import imgDrivers from '../assets/guide/drivers.png';
import imgProducts from '../assets/guide/products.png';
import imgActivities from '../assets/guide/activities.png';
import imgDetail from '../assets/guide/detail.png';
import imgConsumption from '../assets/guide/consumption.png';
import imgRates from '../assets/guide/rates.png';
import imgAllocation from '../assets/guide/allocation.png';
import imgFinal from '../assets/guide/final.png';
import imgDashboard from '../assets/guide/dashboard.png';
import imgWhatif from '../assets/guide/whatif.png';
import imgReports from '../assets/guide/reports.png';
import imgExport from '../assets/guide/export.png';
const Q = ({ t }: { t: string }) => <b className="ui">“{t}”</b>;
const Shot = ({ src, alt, cap }: { src: string; alt: string; cap: string }) => <figure className="shot"><img src={src} alt={alt} loading="lazy" /><figcaption>{cap} The red frame marks what to look at.</figcaption></figure>;
const Where = ({ children }: { children: ReactNode }) => <p className="g-where"><b>Where:</b> {children}</p>;
const Result = ({ children }: { children: ReactNode }) => <p className="g-result"><b>Result:</b> {children}</p>;
const Next = ({ children }: { children: ReactNode }) => <p className="g-next"><b>Next:</b> {children}</p>;
const Note = ({ children, warn }: { children: ReactNode; warn?: boolean }) => <div className={'g-note' + (warn ? ' warn' : '')}>{warn ? '⚠ ' : '💡 '}{children}</div>;
const FLOW: [string, string][] = [['1', 'Start'], ['A', 'Background'], ['⚙', 'Currency'], ['⌂', 'Drivers'], ['B', 'Enter data'], ['C', 'Check workings'], ['D', 'Final budget'], ['▦', 'Dashboard'], ['⚗', 'What-if'], ['⇩', 'Save & export']];
const Flow = () => <div className="flow" aria-label="workflow">{FLOW.map(([i, l], k) => <span key={l} className="flow-item"><span className="flow-chip"><b>{i}</b> {l}</span>{k < FLOW.length - 1 && <span className="flow-arrow">→</span>}</span>)}</div>;
const STEPS: { title: string; body: ReactNode }[] = [
  { title: 'Choose how to start', body: <>
    <p>Every page has two buttons at the top. Pick one to open your first project.</p><Where>The top of any page.</Where>
    <ul><li>Click <Q t="Load sample" /> to open a ready-made example (PrimeFlow Electronics, two products and six activities). It is the quickest way to see how Activity-Based Budgeting works.</li><li>Click <Q t="Create new budget" /> to start with an empty project and enter your own activities and drivers.</li></ul>
    <Shot src={imgStart} alt="Top bar with the Load sample and Create new budget buttons" cap="The two start buttons." />
    <Result>The menu on the left opens all the sections.</Result><Note warn>Both buttons replace the project you are working on. The app asks you to confirm first.</Note><Next>Step 2 shows how the menu is organised.</Next></> },
  { title: 'Learn the menu', body: <>
    <p>The menu on the left follows the order you should work in. Start at the top and move down.</p><Flow />
    <Shot src={imgNav} alt="The left menu with all sections" cap="The left menu, from “How To Use It” down to “Reports & exports”." />
    <ul><li>On a computer, click the small <b>⟨⟩</b> button next to the app name to make the menu narrow or wide again.</li><li>On a phone, tap the <b>☰</b> button at the top left to open the menu. It closes by itself when you choose a page.</li></ul>
    <Result>You know where each section is.</Result><Next>Step 3 (optional) or skip to Step 4.</Next></> },
  { title: 'Describe your business (optional)', body: <>
    <p>Write a few notes about the company. This part is optional.</p><Where>Menu → <Q t={M('Background')} />.</Where>
    <ol><li>Click <Q t="+ Add row" />, or a suggestion such as <Q t="+ Company size" />.</li><li>Type your text in the big box. Edit the title on the left if you want another name.</li><li>Click <b>✕</b> to remove a row.</li></ol>
    <Shot src={imgBackground} alt="Business background rows with the Add row button" cap="Business background (sample project)." />
    <Result>Your notes are saved with the project and appear on the cover of the PDF and Excel reports.</Result><Next>Step 4: set the currency and periods.</Next></> },
  { title: 'Set the currency, unit and period names', body: <>
    <p>Tell the app which currency and size of numbers you use, and name your two periods.</p><Where>Menu → <Q t={M('Setup')} />.</Where>
    <ol><li>Type your <b>Currency</b>, for example RM or USD.</li><li>Choose a <b>Display unit</b>: Units, '000, Millions or Billions.</li><li>Type the <b>Historical (base) period</b> (the year your cost pools come from) and the <b>Budget period</b>, for example FY2025 and FY2026.</li></ol>
    <Shot src={imgSetup} alt="Currency, display unit and period fields" cap="Currency, unit and period names." />
    <Result>Every table and report shows your currency, unit and period names.</Result>
    <Note>The unit is a label and a scale. Type cost pools and fixed costs already in that unit (for example 1,260 for RM 1.26 million when the unit is '000). Rates stay in whole currency per driver unit.</Note><Next>Step 5: define your cost drivers.</Next></> },
  { title: 'Define your cost drivers', body: <>
    <p>A cost driver is what makes an activity cost money, such as the number of setups or inspection hours. You create the drivers and choose their units.</p><Where>Menu → <Q t={M('Structure')} /> → <b>Cost drivers</b>.</Where>
    <ol><li>Type the driver name (for example Number of setups) and its unit (for example setups).</li><li>Click <Q t="Add driver" />.</li><li>To change a name or unit later, type over it. Click <b>✕</b> to delete a driver.</li></ol>
    <Shot src={imgDrivers} alt="Cost drivers table with the add driver fields" cap="Cost drivers and their units." />
    <Result>The driver appears in the activity table in Step 8. The table also shows how many activities use each driver.</Result>
    <Note warn>If you delete a driver, its activities are left without a driver. The audit page will remind you to choose a new one.</Note><Next>Step 6 (optional) or go straight to Step 7.</Next></> },
  { title: 'Add departments, categories and fields (optional)', body: <>
    <p>On the same page you can organise your activities so you can analyse them later.</p><Where>Menu → <Q t={M('Structure')} />.</Where>
    <ul><li><b>Departments:</b> type a name in <Q t="New department" /> and click <Q t="Add" />. Edit a name and click outside the box to rename it. <b>✕</b> removes it.</li><li><b>Activity categories:</b> rename here. New ones are typed in an activity’s options (Step 8).</li><li><b>Custom fields:</b> add any extra label you want on each activity (for example Owner or Site).</li></ul>
    <Result>Departments, categories and fields appear as filters and breakdowns on the dashboard and in the reports.</Result><Next>Step 7: enter your sales plan.</Next></> },
  { title: 'Enter products, direct costs and other cost lines', body: <>
    <p>First describe what you sell and the costs that are easy to trace to products.</p><Where>Menu → <Q t={M('Inputs')} /> → <b>B1</b> and <b>B1b</b>.</Where>
    <ol><li>Click <Q t="+ Add product" /> For each product type its <b>Planned units</b> and <b>Selling price</b>. A product can be a product family, a customer or a service.</li><li>Click <Q t="+ Add direct cost" /> (for example Direct materials) and type the cost <b>per unit</b>. If one product costs more, type a different value in its <b>override</b> box.</li><li>Click <Q t="+ Add cost line" /> for costs that are <i>not</i> driven by activities. Choose <i>Facility-sustaining</i> (counted in COGS) or <i>Operating expense</i> (below gross profit), type last period’s amount and an <b>Adjustment %</b>.</li></ol>
    <Shot src={imgProducts} alt="Sales plan and direct costs tables" cap="Products and direct costs (sample project)." />
    <Result>Revenue, direct costs and the non-activity lines are calculated at once.</Result><Next>Step 8: add the activities.</Next></> },
  { title: 'Enter your activities and cost pools', body: <>
    <p>This is the heart of Activity-Based Budgeting. Each activity has a cost pool, a driver and a volume.</p><Where><Q t={M('Inputs')} /> → <b>B2. Activities, cost pools and driver volumes</b>.</Where>
    <ol><li>Click <Q t="+ Add activity" /> and type a name.</li><li>Choose its <b>Cost driver</b>.</li><li>Type the <b>cost pool</b> of the historical period and its <b>driver volume</b> (how many driver units were used).</li><li>Type the <b>forecast volume</b> for the budget period.</li><li>Type the <b>Expected rate change %</b> in the yellow cell, and a short reason. Use a minus sign for an improvement, for example -5.</li></ol>
    <Shot src={imgActivities} alt="Activities table with yellow rate change cells" cap="The activities table (sample project)." />
    <p><b>Example:</b> Machine setup has a pool of 1,260 and 2,100 setups, so each setup costs 1,260 × 1,000 ÷ 2,100 = 600. A rate change of -5% gives a budget rate of 570. With 2,400 setups planned the cost is 570 × 2,400 ÷ 1,000 = 1,368.</p>
    <p>Click <b>⚙</b> on a row for more options, and use <b>↑ ↓</b> to move, <b>⧉</b> to copy and <b>✕</b> to delete.</p>
    <Shot src={imgDetail} alt="Options panel of one activity" cap="The ⚙ panel: department, category, custom fields and cost-pool parts." />
    <ul><li><b>Classification:</b> department, category and your custom fields.</li><li><b>Cost pool made of parts:</b> click <Q t="+ part" /> to build the pool from resources such as labour and tooling. When parts exist the pool is their total.</li></ul>
    <Result>Section C calculates the rates and budgeted costs at once.</Result><Next>Step 9: say which product uses each activity.</Next></> },
  { title: 'Say who consumes each activity', body: <>
    <p>ABB charges each activity to the products that use it. Tell the app how many driver units each product uses.</p><Where><Q t={M('Inputs')} /> → <b>B3. Driver consumption by product</b>.</Where>
    <ol><li>In each yellow cell type the driver units used by that product (for example 1,200 setups for Product A).</li><li>Look at the last column. It must show 0, which means the units add up to the forecast volume from Step 8.</li></ol>
    <Shot src={imgConsumption} alt="Driver consumption table with the check column" cap="Driver units by product and the check column." />
    <Result>The overhead is split between the products in the same proportion as their driver units.</Result>
    <Note warn>If the check is not 0 the budget still calculates, but the audit page and the final budget show a warning. Fix the units or the forecast volume.</Note><Next>Step 10: check the workings.</Next></> },
  { title: 'Check the rates and calculations', body: <>
    <p>This page shows how every number was calculated. You only read it; there is nothing to type.</p><Where>Menu → <Q t={M('Steps')} />.</Where>
    <ul><li><b>C1</b> lists each activity: old rate, rate change, new rate, volume, budgeted cost, and how much of the change comes from volume and how much from the rate.</li><li><b>C2</b> explains every step with its formula, the values used, the result and what it means in simple words.</li></ul>
    <Shot src={imgRates} alt="Activity rates and budgeted costs table" cap="C1: activity rates and budgeted costs." />
    <Result>You can explain exactly where each cost comes from.</Result><Next>Step 11: see how products are costed.</Next></> },
  { title: 'See what each product really costs', body: <>
    <p>The same page shows the main benefit of ABB.</p><Where><Q t={M('Steps')} /> → <b>C3. Product costing</b>.</Where>
    <ul><li>The first table shows the overhead each product receives from each activity.</li><li>The second table compares the <b>ABB overhead per unit</b> with the <b>uniform rate</b> that a traditional system would use for every product.</li><li>A positive <b>gap</b> means the uniform rate would under-cost that product.</li></ul>
    <Shot src={imgAllocation} alt="Product costing and ABB versus uniform rate" cap="C3: product costing." />
    <Result>You can see which products need a higher price or a better design.</Result><Next>Step 12: read the final budget.</Next></> },
  { title: 'Read the final budget', body: <>
    <p>This is your finished budget statement.</p><Where>Menu → <Q t={M('Statement')} />.</Where>
    <ul><li>Each line shows the budget, its share of revenue and its cost per unit.</li><li>Activity and cost lines also show the historical amount and the change.</li><li>Bold rows are COGS, gross profit, total operating expenses and operating profit.</li><li>Green ticks under the table mean the totals add up.</li></ul>
    <Shot src={imgFinal} alt="Final budget statement with checks" cap="The final ABB budget." />
    <Result>You have a complete budget. If you change any input, this table changes by itself.</Result><Note warn>A red ✗ means something does not add up. Open <Q t={M('Audit')} /> to see why.</Note><Next>Step 13: look at the dashboard.</Next></> },
  { title: 'Explore the dashboard', body: <>
    <p>The dashboard turns the budget into cards, charts and short findings.</p><Where>Menu → <Q t={M('Dashboard')} />.</Where>
    <ol><li>Use <b>Department</b>, <b>Category</b> and <b>Cost driver</b> to look at only some activities.</li><li>Use <b>Break down by</b> to group the table by department, category, driver or a custom field.</li><li>Click a bar or a table row to see the activities inside. Click the row again to close.</li><li>Click a name in a chart legend to hide or show it.</li><li>Tick <b>Show change %</b> to see percentage changes.</li></ol>
    <Shot src={imgDashboard} alt="Dashboard filters and KPI cards" cap="Dashboard filters and KPI cards." />
    <Result>The charts show volume versus rate effects, ABB versus uniform overhead per unit, and who consumes each activity. <b>Management insights</b> lists findings calculated from your data.</Result><Next>Step 14: test other possibilities.</Next></> },
  { title: 'Try what-if scenarios', body: <>
    <p>Test “what if” ideas without touching your real budget.</p><Where>Menu → <Q t={M('What-if')} />.</Where>
    <ol><li>Click <Q t="+ New scenario" />. Rename it in the name box.</li><li>Type new values in the yellow cells: activity volume or rate change, product units or price, direct cost per unit, or the adjustment of a cost line. Leave a cell empty to keep the original.</li><li>Tick <b>Remove</b> to drop an activity or a cost line.</li><li>Read the results in the comparison tables and the chart below.</li></ol>
    <Shot src={imgWhatif} alt="Scenario editor with a changed volume" cap="A scenario with a changed activity volume." />
    <p>Use <Q t="Duplicate" /> to copy a scenario and <Q t="Delete" /> to remove it.</p><Result>You see the original and each scenario side by side. Changed values are highlighted.</Result>
    <Note warn>Scenarios never change your budget by themselves. Only <Q t="Apply to budget" /> does, after you confirm. It writes the scenario into your budget and removes it from the list.</Note><Next>Step 15: check for problems.</Next></> },
  { title: 'Check for problems', body: <>
    <p>Do a final check before you share your budget.</p><Where>Menu → <Q t={M('Audit')} />.</Where>
    <ul><li><b>Reconciliation checks</b> should all say “Pass”.</li><li><b>Input validation</b> lists activities with no driver, no volume or no consumer, products with no units, and unusually large rate changes.</li></ul>
    <Result>You see “No input issues found”, or a short list of what to fix. Correct it in <Q t={M('Inputs')} /> and come back.</Result><Next>Step 16: save and export.</Next></> },
  { title: 'Save, choose a template and export', body: <>
    <p>Save the project and create professional reports.</p><Where>Menu → <Q t={M('Data')} />.</Where>
    <ol><li>In <b>My projects</b>, type a name and click <Q t="Save as new project" />. After that every change is saved automatically.</li><li>To come back later, click <Q t="Open" /> next to the project. You can rename a project by editing its name, or remove it with <Q t="Delete" /> after you confirm.</li><li>In <b>Report template</b>, choose a colour theme, a title, who prepared it and a footer note, and tick the PDF sections you want.</li><li>In <b>Export</b>, click <Q t="Excel workbook" /> or <Q t="PDF report" />.</li></ol>
    <Shot src={imgReports} alt="My projects and report template" cap="My projects and the report template." />
    <Shot src={imgExport} alt="Export buttons" cap="The export buttons." />
    <ul><li><b>Excel workbook:</b> a cover sheet and ten sheets with live formulas for rates, costs, allocation, product costing and the final budget.</li><li><b>PDF report:</b> a formatted management report with tables and charts.</li><li><b>JSON project</b> and <b>CSV</b> download your data. The app cannot open them again, so use <b>My projects</b> to continue later.</li></ul>
    <Result>Both reports use the same template and your own activities, drivers and scenarios.</Result>
    <Note warn>Saved projects stay in this browser on this device. Clearing your browser data removes them, so download a report when you finish.</Note></> },
  { title: 'Good to know', body: <>
    <ul><li>Everything stays on your device. Nothing is sent to a server.</li><li>Changes calculate immediately. There is no “calculate” button.</li><li>Missing inputs are reported, never filled in silently.</li><li>The app does not import Excel or CSV files. Type your data in <Q t={M('Inputs')} />.</li><li>To start over, use <Q t="Reset project" /> at the bottom of the menu.</li><li>You can come back to this guide at any time from <Q t={M('Guide')} />.</li></ul></> },
];
export default function Guide() {
  const [open, setOpen] = useState<Set<number>>(new Set([0])), tog = (k: number) => setOpen(s => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  return (<div className="guide"><div className="card"><p>Follow these steps from top to bottom. Click a step to open it, and click it again to close it. The pictures are real screenshots of this app using the sample project.</p>
    <p className="g-actions"><button className="btn" onClick={() => setOpen(new Set(STEPS.map((_, k) => k)))}>Expand all</button> <button className="btn" onClick={() => setOpen(new Set())}>Collapse all</button></p></div>
    {STEPS.map((s, k) => { const o = open.has(k); return (<section key={k} className={'acc' + (o ? ' is-open' : '')}>
      <h2><button id={`acc-h-${k}`} aria-expanded={o} aria-controls={`acc-p-${k}`} onClick={() => tog(k)}><span className="num">{k + 1}</span><span className="ttl">Step {k + 1} — {s.title}</span><span className="chev" aria-hidden>▾</span></button></h2>
      <div id={`acc-p-${k}`} role="region" aria-labelledby={`acc-h-${k}`} aria-hidden={!o} className={'acc-panel' + (o ? ' open' : '')}><div className="acc-clip"><div className="acc-body">{s.body}</div></div></div></section>); })}</div>);
}
