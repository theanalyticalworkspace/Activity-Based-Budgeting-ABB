import type { Activity, ActivityResult, Budget, Line, Project } from './types';
export const factorOf = (unit: string) => (unit === "'000" ? 1e3 : unit === 'Millions' ? 1e6 : unit === 'Billions' ? 1e9 : 1);
export const poolOf = (a: Activity) => (a.parts && a.parts.length ? a.parts.reduce((s, x) => s + x.amount, 0) : a.pool);
const div = (a: number, b: number) => (b === 0 ? null : a / b);
/** Activity-Based Budgeting: rate = pool ÷ driver volume; budget rate = rate × (1 + rate change); cost = budget rate × forecast volume; cost is traced to products by driver consumption. */
export function buildBudget(p: Project): Budget {
  const F = factorOf(p.unit), totalUnits = p.products.reduce((s, x) => s + x.units, 0), driverOf = (id: string) => p.drivers.find(d => d.id === id);
  const activities: ActivityResult[] = p.activities.map(a => {
    const pool = poolOf(a), baseRate = a.baseVolume ? (pool * F) / a.baseVolume : 0, budgetRate = baseRate * (1 + a.ratePct), cost = (budgetRate * a.forecastVolume) / F;
    const cons = p.consumption[a.id] ?? {}, consumed = p.products.reduce((s, x) => s + (cons[x.id] ?? 0), 0), alloc: Record<string, number> = {};
    p.products.forEach(x => { alloc[x.id] = consumed > 0 ? (cost * (cons[x.id] ?? 0)) / consumed : 0; });
    return { id: a.id, name: a.name, driver: driverOf(a.driverId)?.name ?? '(no driver)', unit: driverOf(a.driverId)?.unit ?? '', department: a.department || '(unassigned)', category: a.category || '(unassigned)', pool, baseVolume: a.baseVolume, forecastVolume: a.forecastVolume, baseRate, ratePct: a.ratePct, budgetRate, cost,
      volumeEffect: ((a.forecastVolume - a.baseVolume) * baseRate) / F, rateEffect: ((budgetRate - baseRate) * a.forecastVolume) / F, change: cost - pool, changePct: div(cost, pool) === null ? null : cost / pool - 1, consumed, alloc };
  });
  const overhead = activities.reduce((s, a) => s + a.cost, 0), basePool = activities.reduce((s, a) => s + a.pool, 0), allocated = activities.reduce((s, a) => s + Object.values(a.alloc).reduce((x, y) => x + y, 0), 0);
  const directLines: Line[] = p.direct.map(d => ({ id: d.id, label: d.name, amount: p.products.reduce((s, x) => s + (x.units * (d.overrides?.[x.id] ?? d.perUnit)) / F, 0), base: null }));
  const fixedLine = (k: 'facility' | 'opex'): Line[] => p.fixed.filter(x => x.kind === k).map(x => ({ id: x.id, label: x.name, amount: x.base * (1 + x.adjPct), base: x.base }));
  const facilityLines = fixedLine('facility'), opexLines = fixedLine('opex'), sum = (l: Line[]) => l.reduce((s, x) => s + x.amount, 0);
  const revenue = p.products.reduce((s, x) => s + (x.units * x.price) / F, 0), direct = sum(directLines), facility = sum(facilityLines), cogs = direct + overhead + facility, grossProfit = revenue - cogs, opex = sum(opexLines), operatingProfit = grossProfit - opex;
  const uniformRate = totalUnits ? (overhead * F) / totalUnits : 0;
  const products = p.products.map(x => { const byActivity: Record<string, number> = {}; activities.forEach(a => { byActivity[a.id] = a.alloc[x.id] ?? 0; }); const oh = Object.values(byActivity).reduce((s, v) => s + v, 0), rev = (x.units * x.price) / F;
    const dir = p.direct.reduce((s, d) => s + (x.units * (d.overrides?.[x.id] ?? d.perUnit)) / F, 0), ohu = x.units ? (oh * F) / x.units : 0, gap = ohu - uniformRate;
    return { id: x.id, name: x.name, units: x.units, price: x.price, revenue: rev, direct: dir, overhead: oh, overheadPerUnit: ohu, uniformRate, gapPerUnit: gap, gapTotal: (gap * x.units) / F, margin: rev - dir - oh, marginPct: div(rev - dir - oh, rev), byActivity }; });
  const eps = 1e-6, checks: Budget['checks'] = [];
  const chk = (name: string, diff: number) => checks.push({ name, ok: Math.abs(diff) < eps, diff });
  chk('Activity costs allocated to products = total activity cost', overhead - allocated);
  chk('Revenue - COGS = Gross profit', revenue - cogs - grossProfit); chk('Gross profit - Operating expenses = Operating profit', grossProfit - opex - operatingProfit);
  chk('Volume effect + rate effect = change in every cost pool', Math.max(0, ...activities.map(a => Math.abs(a.volumeEffect + a.rateEffect - a.change))));
  activities.forEach(a => chk(`Driver consumption = forecast volume: ${a.name}`, a.consumed - a.forecastVolume));
  return { factor: F, totalUnits, revenue, directLines, direct, activities, overhead, basePool, facilityLines, facility, cogs, grossProfit, opexLines, opex, operatingProfit, products, uniformRate, unallocated: overhead - allocated,
    metrics: { grossMargin: div(grossProfit, revenue), operatingMargin: div(operatingProfit, revenue), overheadPctRevenue: div(overhead, revenue), overheadPerUnit: totalUnits ? (overhead * F) / totalUnits : null, poolGrowth: div(overhead, basePool) === null ? null : overhead / basePool - 1,
      volumeEffect: activities.reduce((s, a) => s + a.volumeEffect, 0), rateEffect: activities.reduce((s, a) => s + a.rateEffect, 0) }, checks };
}
export const perUnit = (b: Budget, amount: number) => (b.totalUnits ? (amount * b.factor) / b.totalUnits : null);
