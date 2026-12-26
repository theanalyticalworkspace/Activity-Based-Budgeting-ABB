import type { Budget, Project } from '../engine/types';
/** Groups activities by department, category, driver or a custom field. */
export function groupBy(p: Project, b: Budget, dim: string) {
  const val = (k: number) => { const a = b.activities[k]; return dim === 'department' ? a.department : dim === 'category' ? a.category : dim === 'driver' ? a.driver : p.activities[k].custom?.[dim.replace('field:', '')] || '(unassigned)'; };
  const m = new Map<string, { key: string; count: number; pool: number; cost: number; vol: number; rate: number }>();
  b.activities.forEach((a, k) => { const key = val(k), g = m.get(key) ?? { key, count: 0, pool: 0, cost: 0, vol: 0, rate: 0 }; g.count++; g.pool += a.pool; g.cost += a.cost; g.vol += a.volumeEffect; g.rate += a.rateEffect; m.set(key, g); });
  return [...m.values()];
}
