import * as XLSX from 'xlsx-js-style';
import type { Project } from '../engine/types';
import { buildBudget, poolOf } from '../engine/calc';
import { runScenario } from '../engine/scenario';
import { companyOf, getConfig, reportTitle, themeOf, type Theme } from './templates';
type Cell = XLSX.CellObject | string | number | null;
const col = XLSX.utils.encode_col, Z = '#,##0.00', Z1 = '#,##0.0', PZ = '0.00%';
const fm = (f: string, z = Z1): XLSX.CellObject => ({ t: 'n', f, z });
interface Opt { title?: boolean; head?: number[]; total?: number[]; sub?: number[]; label?: boolean }
let TH: Theme;
const thin = { style: 'thin', color: { rgb: 'D5DCE5' } }, box = { top: thin, bottom: thin, left: thin, right: thin };
const mk = (rows: Cell[][], widths: number[], o: Opt = {}): XLSX.WorkSheet => {
  const ws: XLSX.WorkSheet = {}; let mc = widths.length - 1; rows.forEach(r => { mc = Math.max(mc, r.length - 1); });
  rows.forEach((r, i) => { for (let j = 0; j <= mc; j++) { const c = r[j] ?? null, isHead = o.head?.includes(i), isTot = o.total?.includes(i), isSub = o.sub?.includes(i), isTitle = o.title && i === 0;
    let cell: XLSX.CellObject | null = c === null || c === '' ? null : typeof c === 'string' ? { t: 's', v: c } : typeof c === 'number' ? { t: 'n', v: c, z: Z } : { ...c };
    if (isTitle) { cell = cell ?? { t: 's', v: '' }; cell.s = { font: { bold: true, sz: 15, color: { rgb: 'FFFFFF' } }, fill: { fgColor: { rgb: TH.primary } }, alignment: { vertical: 'center' } }; }
    else if (isHead) { cell = cell ?? { t: 's', v: '' }; cell.s = { font: { bold: true, color: { rgb: 'FFFFFF' } }, fill: { fgColor: { rgb: TH.primary } }, alignment: { horizontal: j === 0 ? 'left' : 'center', vertical: 'center', wrapText: true }, border: box }; }
    else if (isSub) { cell = cell ?? { t: 's', v: '' }; cell.s = { font: { bold: true, sz: 12, color: { rgb: TH.primary } }, border: { bottom: { style: 'medium', color: { rgb: TH.accent } } } }; }
    else if (cell) { const tot = isTot, zebra = !tot && i % 2 === 1; cell.s = { font: { bold: tot || (o.label && j === 0), color: { rgb: '1A2433' } }, fill: tot ? { fgColor: { rgb: TH.light } } : zebra ? { fgColor: { rgb: TH.zebra } } : undefined, border: tot ? { ...box, top: { style: 'medium', color: { rgb: TH.primary } } } : box, alignment: { vertical: 'center', horizontal: j > 0 && (cell.t === 'n' || cell.v === 'n/a') ? 'right' : undefined } }; }
    if (cell) ws[XLSX.utils.encode_cell({ r: i, c: j })] = cell; } });
  ws['!ref'] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: Math.max(rows.length - 1, 0), c: mc } }); ws['!cols'] = Array.from({ length: mc + 1 }, (_, k) => ({ wch: widths[k] ?? 14 }));
  if (o.title) { ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: Math.max(mc, 1) } }]; ws['!rows'] = [{ hpx: 30 }]; } return ws; };
const q = (s: string) => `'${s}'`, AS = q('Assumptions'), SD = q('Sales & Direct'), CL = q('Cost Lines'), AC = q('Activities'), AL = q('Allocation'), PC = q('Product Costing'), FB = q('Final Budget');
export function buildWorkbook(p: Project) {
  const b = buildBudget(p), wb = XLSX.utils.book_new(), cfg = getConfig(p); TH = themeOf(cfg); const co = companyOf(p), cur = p.currency + (p.unit ? ' ' + p.unit : ''), np = p.products.length, na = p.activities.length, nf = p.fixed.length, nd = p.direct.length, F = `${AS}!$B$5`;
  const add = (ws: XLSX.WorkSheet, n: string) => XLSX.utils.book_append_sheet(wb, ws, n);
  const names = ['Assumptions', 'Sales & Direct', 'Cost Lines', 'Activities', 'Allocation', 'Product Costing', 'Final Budget', 'Dept Analysis', 'Scenario Analysis', 'Checks'];
  const cv = mk([[reportTitle(p, cfg)], [co || 'Budget project'], [], ['Actual period', p.basePeriod], ['Budget period', p.budgetPeriod], ['Currency / unit', cur], ['Prepared by', cfg.preparedBy || ''], ['Date', new Date().toISOString().slice(0, 10)], [], ['Contents'], ...names.map(x => [x]), [], [cfg.footer]], [26, 40, 20, 20], { title: true, sub: [9] });
  names.forEach((x, k) => { const c = cv[XLSX.utils.encode_cell({ r: 10 + k, c: 0 })]; if (c) { c.l = { Target: `#'${x}'!A1`, Tooltip: 'Go to ' + x }; c.s = { font: { color: { rgb: '0563C1' }, underline: true } }; } }); cv['A2'].s = { font: { bold: true, sz: 12, color: { rgb: TH.primary } } }; add(cv, 'Cover');
  add(mk([['Assumptions'], ['Item', 'Value'], ['Currency', p.currency], ['Display unit', p.unit || 'Units'], ['Unit factor (amounts are in this many currency units)', b.factor], ['Historical (base) period', p.basePeriod], ['Budget period', p.budgetPeriod], ['Departments', (p.departments ?? []).join(', ')], ['Cost drivers', p.drivers.map(d => `${d.name} (${d.unit})`).join('; ')], ['Custom fields', (p.fields ?? []).join(', ')], [], ['Business background'], ...Object.entries(p.background ?? {}).filter(([, v]) => v).map(([k, v]) => [k, v])], [48, 90], { title: true, head: [1], sub: [11], label: true }), names[0]);
  // Sales & direct costs
  const sd: Cell[][] = [['Sales plan and direct costs'], ['Product', 'Planned units', `Price (${p.currency}/unit)`, `Revenue (${cur})`], ...p.products.map((x, j) => [x.name, x.units, x.price, fm(`B${3 + j}*C${3 + j}/${F}`)]), ['Total', fm(`SUM(B3:B${2 + np})`, '#,##0'), '', fm(`SUM(D3:D${2 + np})`)], [], ['Direct cost', `Default ${p.currency}/unit`, ...p.products.map(x => `${x.name} override`), `Total cost (${cur})`]];
  const dr0 = 6 + np, uref = (j: number) => `$B$${3 + j}`;
  p.direct.forEach((d, i) => { const r = dr0 + i; sd.push([d.name, d.perUnit, ...p.products.map(x => d.overrides?.[x.id] ?? null), fm(p.products.length ? p.products.map((_, j) => `${uref(j)}*IF(ISNUMBER(${col(2 + j)}${r}),${col(2 + j)}${r},$B${r})`).join('+') + `)/${F}`.replace(/^/, '') : '0')]); });
  // fix the formula parenthesis (sum then divide)
  p.direct.forEach((_, i) => { const r = dr0 + i, c = sd[4 + np + 1 + i][2 + np] as XLSX.CellObject; c.f = `(${p.products.map((_x, j) => `${uref(j)}*IF(ISNUMBER(${col(2 + j)}${r}),${col(2 + j)}${r},$B${r})`).join('+') || '0'})/${F}`; });
  if (nd) sd.push(['Total direct costs', '', ...p.products.map(() => ''), fm(`SUM(${col(2 + np)}${dr0}:${col(2 + np)}${dr0 + nd - 1})`)]);
  add(mk(sd, [30, 16, 16, 16, ...p.products.map(() => 16)], { title: true, head: [1, 4 + np], total: [2 + np, ...(nd ? [5 + np + nd] : [])], label: true }), names[1]);
  add(mk([['Non-activity costs and operating expenses'], ['Cost line', 'Type', `${p.basePeriod} actual (${cur})`, 'Adjustment %', `${p.budgetPeriod} budget (${cur})`, 'Department', 'Basis'], ...p.fixed.map((x, i) => [x.name, x.kind === 'facility' ? 'Facility-sustaining' : 'Operating expense', x.base, { t: 'n', v: x.adjPct, z: PZ } as XLSX.CellObject, fm(`C${3 + i}*(1+D${3 + i})`), x.department ?? '', x.reason ?? ''])], [34, 22, 18, 14, 18, 18, 60], { title: true, head: [1], label: true }), names[2]);
  // Activities (inputs + formulas)
  const ac: Cell[][] = [['Activity rates and budgeted costs'], ['Activity', 'Cost driver', 'Driver unit', 'Department', 'Category', `${p.basePeriod} cost pool (${cur})`, `${p.basePeriod} driver volume`, `${p.budgetPeriod} forecast volume`, 'Rate change %', `${p.basePeriod} rate`, `${p.budgetPeriod} budget rate`, `Budgeted cost (${cur})`, 'Volume effect', 'Rate effect', 'Change vs pool', 'Change %']];
  p.activities.forEach((a, i) => { const r = 3 + i; ac.push([a.name, b.activities[i].driver, b.activities[i].unit, b.activities[i].department, b.activities[i].category, poolOf(a), a.baseVolume, a.forecastVolume, { t: 'n', v: a.ratePct, z: PZ } as XLSX.CellObject,
    fm(`IF(G${r}=0,0,F${r}*${F}/G${r})`, Z), fm(`J${r}*(1+I${r})`, Z), fm(`K${r}*H${r}/${F}`), fm(`(H${r}-G${r})*J${r}/${F}`), fm(`(K${r}-J${r})*H${r}/${F}`), fm(`L${r}-F${r}`), fm(`IF(F${r}=0,"n/a",L${r}/F${r}-1)`, PZ)]); });
  const ta = 3 + na, sm = (c: string) => fm(`SUM(${c}3:${c}${2 + na})`); if (na) ac.push(['Total activity-based overhead', '', '', '', '', sm('F'), '', '', '', '', '', sm('L'), sm('M'), sm('N'), sm('O'), fm(`IF(F${ta}=0,"n/a",L${ta}/F${ta}-1)`, PZ)]);
  add(mk(ac, [34, 26, 12, 16, 16, 16, 14, 16, 12, 12, 14, 16, 14, 14, 14, 11], { title: true, head: [1], total: na ? [2 + na] : [], label: true }), names[3]);
  // Allocation (consumption inputs + allocated overhead)
  const lastU = col(np), chkC = col(1 + np), allocC = (j: number) => col(2 + np + j), totC = col(2 + 2 * np);
  const al: Cell[][] = [['Product costing: driver consumption and allocated overhead'], ['Activity', ...p.products.map(x => `${x.name} driver units`), 'Check: sum − forecast (must be 0)', ...p.products.map(x => `Overhead allocated to ${x.name} (${cur})`), `Total (${cur})`]];
  p.activities.forEach((a, i) => { const r = 3 + i; al.push([a.name, ...p.products.map(x => p.consumption[a.id]?.[x.id] ?? 0), fm(`SUM(B${r}:${lastU}${r})-${AC}!H${r}`, Z), ...p.products.map((_, j) => fm(`IF(SUM($B${r}:$${lastU}${r})=0,0,${AC}!$L${r}*${col(1 + j)}${r}/SUM($B${r}:$${lastU}${r}))`)), fm(`SUM(${allocC(0)}${r}:${allocC(np - 1)}${r})`)]); });
  if (na && np) al.push(['Total', ...p.products.map(() => ''), '', ...p.products.map((_, j) => fm(`SUM(${allocC(j)}3:${allocC(j)}${2 + na})`)), fm(`SUM(${totC}3:${totC}${2 + na})`)]);
  add(mk(al, [34, ...p.products.map(() => 16), 18, ...p.products.map(() => 18), 16], { title: true, head: [1], total: na && np ? [2 + na] : [], label: true }), names[4]);
  // Product costing
  const tu = `${SD}!$B$${3 + np}`, ptr = 3 + na, pcRows: Cell[][] = [['Product costing: ABB vs traditional uniform rate'], ['Product', 'Units', `ABB overhead (${cur})`, `ABB overhead per unit (${p.currency})`, `Uniform rate (${p.currency})`, 'Under(+)/over(−) costing per unit', `Total gap (${cur})`, `Revenue (${cur})`, `Direct costs (${cur})`, `Margin (${cur})`, 'Margin %']];
  p.products.forEach((x, j) => { const r = 3 + j, perU = p.direct.map((_, i) => `IF(ISNUMBER(${SD}!${col(2 + j)}${dr0 + i}),${SD}!${col(2 + j)}${dr0 + i},${SD}!$B${dr0 + i})`).join('+') || '0';
    pcRows.push([x.name, fm(`${SD}!B${r}`, '#,##0'), fm(`${AL}!${allocC(j)}${ptr}`), fm(`IF(B${r}=0,0,C${r}*${F}/B${r})`, Z), fm(`IF(${tu}=0,0,${AL}!${totC}${ptr}*${F}/${tu})`, Z), fm(`D${r}-E${r}`, Z), fm(`F${r}*B${r}/${F}`), fm(`${SD}!D${r}`), fm(`B${r}*(${perU})/${F}`), fm(`H${r}-I${r}-C${r}`), fm(`IF(H${r}=0,"n/a",J${r}/H${r})`, PZ)]); });
  add(mk(pcRows, [26, 12, 16, 18, 16, 20, 16, 16, 16, 16, 12], { title: true, head: [1], label: true }), names[5]);
  // Final budget
  const fr: Cell[][] = [[`Final Budget — ${p.budgetPeriod} (ABB) (${cur})`], ['Line', `${p.budgetPeriod} ABB budget`, '% of revenue', `${p.currency} per unit`, `${p.basePeriod} pool / actual`, 'Change %']], bold: number[] = [], R = () => fr.length + 1;
  const line = (l: string, f: string, base?: string, isB = false) => { const x = R(); if (isB) bold.push(fr.length); fr.push([l, fm(f), fm(`IF($B$3=0,"n/a",B${x}/$B$3)`, PZ), fm(`IF(${tu}=0,"n/a",B${x}*${F}/${tu})`, Z), base ? fm(base) : '', base ? fm(`IF(E${x}=0,"n/a",B${x}/E${x}-1)`, PZ) : '']); return x; };
  line('Budgeted revenue', `${SD}!D${3 + np}`, undefined, true); const dl = p.direct.map((d, i) => line(d.name, `${SD}!${col(2 + np)}${dr0 + i}`)), al0 = p.activities.map((a, i) => line(`Activity: ${a.name}`, `${AC}!L${3 + i}`, `${AC}!F${3 + i}`));
  const fac = p.fixed.map((x, i) => (x.kind === 'facility' ? line(x.name + ' (non-activity)', `${CL}!E${3 + i}`, `${CL}!C${3 + i}`) : 0)).filter(Boolean), cg = line('Budgeted COGS', [...dl, ...al0, ...fac].map(x => `B${x}`).join('+') || '0', undefined, true), gp = line('Budgeted gross profit', `B3-B${cg}`, undefined, true);
  const ox = p.fixed.map((x, i) => (x.kind === 'opex' ? line(x.name, `${CL}!E${3 + i}`, `${CL}!C${3 + i}`) : 0)).filter(Boolean), to = line('Total operating expenses', ox.map(x => `B${x}`).join('+') || '0', undefined, true), op = line('Budgeted operating profit', `B${gp}-B${to}`, undefined, true);
  add(mk(fr, [44, 18, 14, 14, 18, 12], { title: true, head: [1], total: bold, label: false }), names[6]);
  // Department analysis
  const dr: Cell[][] = [['Department, category and driver analysis (live formulas)']], heads: number[] = [], subs: number[] = [];
  const block = (title: string, c: string, keys: string[]) => { if (!na) return; dr.push([]); subs.push(dr.length); dr.push([title]); heads.push(dr.length); dr.push(['Group', 'Activities', `${p.basePeriod} pool`, 'Budgeted cost', 'Volume effect', 'Rate effect', 'Change %']);
    keys.forEach(k => { const x = dr.length + 1, sf = (v: string) => `SUMIFS(${AC}!$${v}:$${v},${AC}!$${c}:$${c},$A${x})`; dr.push([k, fm(`COUNTIF(${AC}!$${c}:$${c},$A${x})`, '0'), fm(sf('F')), fm(sf('L')), fm(sf('M')), fm(sf('N')), fm(`IF(C${x}=0,"n/a",D${x}/C${x}-1)`, PZ)]); }); };
  const uq = (f: (a: (typeof b.activities)[number]) => string) => [...new Set(b.activities.map(f))]; block('By department', 'D', uq(a => a.department)); block('By category', 'E', uq(a => a.category)); block('By cost driver', 'B', uq(a => a.driver));
  add(mk(dr, [38, 12, 16, 16, 14, 14, 12], { title: true, head: heads, sub: subs, label: true }), names[7]);
  // Scenarios (engine values)
  const sc = p.scenarios ?? [], runs = [b, ...sc.map(s => runScenario(p, s))], mt: [string, (x: typeof b) => number | null, string][] = [['Revenue', x => x.revenue, Z1], ['Direct costs', x => x.direct, Z1], ['Activity overhead', x => x.overhead, Z1], ['Facility-sustaining', x => x.facility, Z1], ['COGS', x => x.cogs, Z1], ['Gross profit', x => x.grossProfit, Z1], ['Operating expenses', x => x.opex, Z1], ['Operating profit', x => x.operatingProfit, Z1], ['Gross margin', x => x.metrics.grossMargin, PZ], ['Operating margin', x => x.metrics.operatingMargin, PZ], ['Uniform overhead rate per unit', x => x.uniformRate, Z], ...p.products.map((x): [string, (y: typeof b) => number | null, string] => [`ABB overhead per unit: ${x.name}`, y => y.products.find(z => z.id === x.id)?.overheadPerUnit ?? null, Z])];
  add(mk([['Scenario Analysis (values from the calculation engine)'], ['Metric', 'Original', ...sc.map(s => s.name)], ...mt.map(([l, g, z]) => [l, ...runs.map(r => { const v = g(r); return v === null ? 'n/a' : { t: 'n', v, z } as XLSX.CellObject; })]), ...(sc.length ? [] : [[], ['No scenarios defined.']])], [38, 16, ...sc.map(() => 16)], { title: true, head: [1], label: true }), names[8]);
  // Checks
  const ck: Cell[][] = [['Financial Checks'], ['Check', 'Difference', 'Status']], chk = (l: string, fx: string) => { const x = ck.length + 1; ck.push([l, fm(fx, '0.000000'), fm(`IF(ABS(B${x})<0.000001,"OK","FAIL")`, '@')]); };
  if (na && np) { chk('Overhead allocated to products = total activity cost', `${AL}!${totC}${ptr}-${AC}!L${ta}`); chk('Driver consumption equals forecast volume for every activity', `SUMPRODUCT(ABS(${AL}!${chkC}3:${chkC}${2 + na}))`); }
  chk('Revenue − COGS = Gross profit', `B3-B${cg}-B${gp}`.replace(/B/g, FB + '!B')); chk('Gross profit − Operating expenses = Operating profit', `B${gp}-B${to}-B${op}`.replace(/B(\d)/g, FB + '!B$1'));
  chk('Operating profit: workbook vs application engine', `${FB}!B${op}-${b.operatingProfit}`); chk('Total activity cost: workbook vs application engine', `${na ? `${AC}!L${ta}` : '0'}-${b.overhead}`);
  add(mk(ck, [60, 16, 12], { title: true, head: [1], label: true }), names[9]);
  wb.Workbook = { CalcPr: { fullCalcOnLoad: true } } as unknown as XLSX.WBProps; return wb;
}
export const workbookBytes = (p: Project) => XLSX.write(buildWorkbook(p), { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;
