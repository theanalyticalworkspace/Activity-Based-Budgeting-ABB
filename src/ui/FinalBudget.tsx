import type { Budget, Project } from '../engine/types';
import { fa, pa, perUnit } from './steps';
type Row = { l: string; a: number; base: number | null; bold?: boolean };
export function FinalBudget({ p, b }: { p: Project; b: Budget }) {
  const cur = p.currency + (p.unit ? ' ' + p.unit : ''), U = p.budgetPeriod, rows: Row[] = [];
  rows.push({ l: 'Budgeted revenue', a: b.revenue, base: null, bold: true }); b.directLines.forEach(l => rows.push({ l: l.label, a: l.amount, base: null })); b.activities.forEach(a => rows.push({ l: `Activity: ${a.name}`, a: a.cost, base: a.pool }));
  b.facilityLines.forEach(l => rows.push({ l: l.label + ' (non-activity)', a: l.amount, base: l.base })); rows.push({ l: 'Budgeted COGS', a: b.cogs, base: null, bold: true }, { l: 'Budgeted gross profit', a: b.grossProfit, base: null, bold: true });
  b.opexLines.forEach(l => rows.push({ l: l.label, a: l.amount, base: l.base })); rows.push({ l: 'Total operating expenses', a: b.opex, base: null, bold: true }, { l: 'Budgeted operating profit', a: b.operatingProfit, base: null, bold: true });
  return (<div className="card tw"><table aria-label="final-budget"><thead><tr><th>{cur}</th><th className="n">{U} ABB Budget</th><th className="n">% of revenue</th><th className="n">{p.currency} per unit</th><th className="n">{p.basePeriod} pool / actual</th><th className="n">Change %</th></tr></thead><tbody>
    {rows.map((r, k) => { const u = perUnit(b, r.a); return <tr key={k} className={r.bold ? 'tot' : ''}><td>{r.l}</td><td className="n">{fa(r.a, 1)}</td><td className="n">{b.revenue ? pa(r.a / b.revenue) : 'n/a'}</td><td className="n">{u === null ? 'n/a' : u.toFixed(2)}</td><td className="n">{r.base === null ? '—' : fa(r.base, 1)}</td><td className="n">{r.base ? pa(r.a / r.base - 1) : '—'}</td></tr>; })}</tbody></table>
    <p>{b.checks.filter(c => !c.name.startsWith('Driver')).map(c => <span key={c.name} className={'tag ' + (c.ok ? 'pos' : 'neg')}>{c.ok ? '✓' : '✗'} {c.name} </span>)}{b.checks.some(c => c.name.startsWith('Driver') && !c.ok) && <span className="tag neg">✗ Driver consumption differs from forecast volume — see Validation &amp; audit</span>}</p></div>);
}
