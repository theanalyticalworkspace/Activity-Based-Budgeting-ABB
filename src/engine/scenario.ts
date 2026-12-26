import type { Project, Scenario } from './types';
import { buildBudget } from './calc';
/** Pure: returns a modified deep copy; the budget itself is never mutated. Changing an activity's forecast volume rescales driver consumption so the allocation still reconciles. */
export function applyScenario(p: Project, s: Scenario): Project {
  const c = structuredClone(p); c.scenarios = undefined;
  c.activities = c.activities.filter(a => !s.removedAct.includes(a.id)).map(a => { const o = s.act[a.id]; if (!o) return a; const n = { ...a };
    if (o.ratePct !== undefined) n.ratePct = o.ratePct;
    if (o.forecastVolume !== undefined) { const cons = c.consumption[a.id] ?? {}, tot = Object.values(cons).reduce((x, y) => x + y, 0); if (tot > 0) c.consumption[a.id] = Object.fromEntries(Object.entries(cons).map(([k, v]) => [k, (v * o.forecastVolume!) / tot])); n.forecastVolume = o.forecastVolume; } return n; });
  c.products = c.products.map(x => ({ ...x, ...(s.prod[x.id] ?? {}) })); c.direct = c.direct.map(d => (s.direct[d.id]?.perUnit !== undefined ? { ...d, perUnit: s.direct[d.id].perUnit!, overrides: undefined } : d));
  c.fixed = c.fixed.filter(x => !s.removedFixed.includes(x.id)).map(x => (s.fixed[x.id]?.adjPct !== undefined ? { ...x, adjPct: s.fixed[x.id].adjPct! } : x)); return c;
}
export const runScenario = (p: Project, s: Scenario) => buildBudget(applyScenario(p, s));
export const applyToBudget = (p: Project, s: Scenario): Project => ({ ...applyScenario(p, s), scenarios: (p.scenarios ?? []).filter(x => x.id !== s.id), report: p.report });
export const newScenario = (name: string): Scenario => ({ id: crypto.randomUUID(), name, act: {}, prod: {}, direct: {}, fixed: {}, removedAct: [], removedFixed: [] });
