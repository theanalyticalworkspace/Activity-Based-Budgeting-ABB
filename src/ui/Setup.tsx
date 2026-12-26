import type { Project } from '../engine/types';
const UNITS = ['', "'000", 'Millions', 'Billions'];
export function Setup({ p, onProject }: { p: Project; onProject: (n: Project) => void }) {
  return (<div className="card"><h3>Currency, display unit and periods</h3><div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
    <label>Currency<br /><input aria-label="currency" value={p.currency} size={6} onChange={e => onProject({ ...p, currency: e.target.value })} /></label>
    <label>Display unit<br /><select aria-label="display-unit" value={UNITS.includes(p.unit) ? p.unit : ''} onChange={e => onProject({ ...p, unit: e.target.value })}>{UNITS.map(u => <option key={u} value={u}>{u || 'Units'}</option>)}</select></label>
    <label>Historical (base) period<br /><input aria-label="base-period" value={p.basePeriod} size={10} onChange={e => onProject({ ...p, basePeriod: e.target.value })} /></label>
    <label>Budget period<br /><input aria-label="budget-period" value={p.budgetPeriod} size={10} onChange={e => onProject({ ...p, budgetPeriod: e.target.value })} /></label></div>
    <p><small>Cost pools and fixed lines are entered in the display unit (for example RM'000). Rates are shown in {p.currency || 'currency'} per driver unit. The unit is a label and scale only — type amounts already in that unit.</small></p></div>);
}
