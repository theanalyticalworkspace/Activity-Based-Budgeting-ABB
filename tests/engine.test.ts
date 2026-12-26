import { describe, it, expect } from 'vitest';
import { buildBudget, factorOf } from '../src/engine/calc';
import { applyScenario, applyToBudget, newScenario, runScenario } from '../src/engine/scenario';
import { primeflow } from '../src/data/primeflow';
import type { Project } from '../src/engine/types';
const b = buildBudget(primeflow), A = (id: string) => b.activities.find(a => a.id === id)!, P = (id: string) => b.products.find(p => p.id === id)!;
describe('PrimeFlow sample reconciles to the case study', () => {
  it('rates and budgeted activity costs', () => {
    expect(A('a-setup').baseRate).toBeCloseTo(600); expect(A('a-setup').budgetRate).toBeCloseTo(570); expect(A('a-setup').cost).toBeCloseTo(1368);
    expect(A('a-mh').cost).toBeCloseTo(1028.16); expect(A('a-qi').cost).toBeCloseTo(1248); expect(A('a-eco').cost).toBeCloseTo(772.5); expect(A('a-ship').cost).toBeCloseTo(979.2); expect(A('a-run').cost).toBeCloseTo(2600);
    expect(b.overhead).toBeCloseTo(7995.86, 2); expect(b.metrics.poolGrowth!).toBeCloseTo(0.171, 3); expect(A('a-setup').changePct!).toBeCloseTo(0.086, 3);
  });
  it('volume and rate effects', () => { expect(A('a-setup').volumeEffect).toBeCloseTo(180); expect(A('a-setup').rateEffect).toBeCloseTo(-72); expect(A('a-setup').volumeEffect + A('a-setup').rateEffect).toBeCloseTo(108); });
  it('product costing, uniform rate and under-costing', () => {
    expect(P('pa').overhead).toBeCloseTo(4381.1, 1); expect(P('pb').overhead).toBeCloseTo(3614.8, 1); expect(P('pa').overheadPerUnit).toBeCloseTo(10.95, 2); expect(P('pb').overheadPerUnit).toBeCloseTo(36.15, 2);
    expect(b.uniformRate).toBeCloseTo(15.99, 2); expect(P('pb').gapPerUnit).toBeCloseTo(20.16, 2); expect(P('pb').gapTotal).toBeCloseTo(2015.6, 1);
  });
  it('final budget', () => {
    expect(b.revenue).toBeCloseTo(85000); expect(b.direct).toBeCloseTo(62000); expect(b.facility).toBeCloseTo(1545); expect(b.cogs).toBeCloseTo(71540.9, 1); expect(b.grossProfit).toBeCloseTo(13459.1, 1);
    expect(b.opex).toBeCloseTo(6514); expect(b.operatingProfit).toBeCloseTo(6945.1, 1); expect(b.metrics.operatingMargin!).toBeCloseTo(0.0817, 3); expect(b.metrics.grossMargin!).toBeCloseTo(0.1584, 3);
  });
  it('all checks pass', () => expect(b.checks.every(c => c.ok)).toBe(true));
});
describe('flexibility', () => {
  const base: Project = { ...primeflow };
  it('any currency unit changes only the scale factor', () => { expect(factorOf('Millions')).toBe(1e6); const m = buildBudget({ ...base, unit: '' }); expect(m.activities[0].baseRate).toBeCloseTo(1260 / 2100); });
  it('a brand-new structure (custom drivers, 1 product, 1 activity) works and reconciles', () => {
    const p: Project = { currency: 'USD', unit: '', basePeriod: 'Y1', budgetPeriod: 'Y2', drivers: [{ id: 'd', name: 'Tests', unit: 'tests' }], products: [{ id: 'x', name: 'X', units: 100, price: 50 }], direct: [], fixed: [],
      activities: [{ id: 'a', name: 'Testing', driverId: 'd', pool: 1000, baseVolume: 200, forecastVolume: 250, ratePct: 0.1 }], consumption: { a: { x: 250 } } };
    const r = buildBudget(p); expect(r.activities[0].budgetRate).toBeCloseTo(5.5); expect(r.overhead).toBeCloseTo(1375); expect(r.operatingProfit).toBeCloseTo(5000 - 1375); expect(r.checks.every(c => c.ok)).toBe(true);
  });
  it('adding/removing/renaming works and missing inputs are safe', () => {
    const more = { ...base, activities: [...base.activities, { id: 'n', name: 'New', driverId: 'zzz', pool: 100, baseVolume: 0, forecastVolume: 10, ratePct: 0 }] }; const r = buildBudget(more);
    expect(r.activities.at(-1)!.driver).toBe('(no driver)'); expect(r.activities.at(-1)!.cost).toBe(0); expect(r.checks.some(c => !c.ok)).toBe(true);
    expect(buildBudget({ ...base, activities: base.activities.slice(1) }).overhead).toBeCloseTo(7995.86 - 1368, 1);
    expect(() => buildBudget({ ...base, products: [] })).not.toThrow();
  });
  it('multi-part cost pool sums into the pool', () => { const p = { ...base, activities: base.activities.map(a => a.id === 'a-setup' ? { ...a, pool: 0, parts: [{ label: 'Labour', amount: 1000 }, { label: 'Tooling', amount: 260 }] } : a) }; expect(buildBudget(p).activities[0].pool).toBe(1260); });
  it('per-product direct cost override', () => { const p = { ...base, direct: base.direct.map(d => d.id === 'dm' ? { ...d, overrides: { pb: 120 } } : d) }; expect(buildBudget(p).direct).toBeCloseTo(62000 + (100000 * 22) / 1000); });
});
describe('scenarios', () => {
  const s = { ...newScenario('S'), act: { 'a-setup': { forecastVolume: 3000, ratePct: 0 } }, prod: { pb: { units: 120000 } }, fixed: { 'f-ad': { adjPct: 0 } }, removedFixed: ['f-sm'] };
  it('overrides flow through the same engine and stay reconciled', () => { const r = runScenario(primeflow, s); expect(r.activities[0].cost).toBeCloseTo(1800); expect(r.opex).toBeCloseTo(3800); expect(r.checks.every(c => c.ok)).toBe(true); });
  it('never mutates the original until applied', () => { const before = JSON.stringify(primeflow); applyScenario(primeflow, s); runScenario(primeflow, s); expect(JSON.stringify(primeflow)).toBe(before); const after = applyToBudget({ ...primeflow, scenarios: [s] }, s); expect(buildBudget(after).opex).toBeCloseTo(3800); expect(after.scenarios).toHaveLength(0); });
});
