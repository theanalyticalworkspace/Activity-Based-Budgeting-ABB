import type { Project } from '../engine/types';
const D = { setup: 'd-setup', lines: 'd-lines', hours: 'd-hours', eco: 'd-eco', ship: 'd-ship', mach: 'd-mach' };
const act = (id: string, name: string, driverId: string, department: string, category: string, pool: number, baseVolume: number, forecastVolume: number, ratePct: number, reason: string) => ({ id, name, driverId, department, category, pool, baseVolume, forecastVolume, ratePct, reason });
/** Sample case study — ordinary editable data, not a fixed structure. */
export const primeflow: Project = {
  currency: 'RM', unit: "'000", basePeriod: 'FY2025', budgetPeriod: 'FY2026',
  background: {
    'Company & industry': 'PrimeFlow Electronics Assembly Sdn Bhd — contract manufacturer of assembled printed-circuit-board modules for consumer-electronics brands (Johor).',
    'Company size': '310 employees; FY2026 planned revenue RM85.0 million; two product families: Product A (standard modules, high volume) and Product B (complex, low-volume modules).',
    'Business activities': 'Surface-mount assembly, testing and packing. Direct costs (materials, labour) are easy to trace; manufacturing overhead (RM8.0m) is driven by activities such as machine setups, inspection and engineering changes.',
    'Budgeting challenge': 'The finance team used to budget overhead as a % of direct labour. Customers on Product B (complex, many setups and engineering changes) are being quoted too low, while Product A subsidises them. Management wants overhead budgets that follow the activities that really consume resources.' },
  drivers: [{ id: D.setup, name: 'Number of setups', unit: 'setups' }, { id: D.lines, name: 'Material lines received', unit: 'lines' }, { id: D.hours, name: 'Inspection hours', unit: 'hours' }, { id: D.eco, name: 'Number of ECOs', unit: 'ECOs' }, { id: D.ship, name: 'Number of shipments', unit: 'shipments' }, { id: D.mach, name: 'Machine hours', unit: 'hours' }],
  departments: ['Production', 'Quality', 'Engineering', 'Logistics'], fields: [],
  products: [{ id: 'pa', name: 'Product A', units: 400000, price: 170, note: 'Volume plan.' }, { id: 'pb', name: 'Product B', units: 100000, price: 170, note: 'Volume plan.' }],
  direct: [{ id: 'dm', name: 'Direct materials', perUnit: 98, note: 'Bill of materials, standard cost; assumed identical for A and B to isolate the overhead effect.' }, { id: 'dl', name: 'Direct labour', perUnit: 26, note: 'Standard labour minutes × wage rate; assumed identical for A and B.' }],
  activities: [
    act('a-setup', 'Machine setup', D.setup, 'Production', 'Batch-level', 1260, 2100, 2400, -0.05, 'SMED improvement project cuts setup cost 5%.'),
    act('a-mh', 'Material handling & receiving', D.lines, 'Logistics', 'Batch-level', 840, 28000, 33600, 0.02, 'Wage inflation 2% (no productivity change).'),
    act('a-qi', 'Quality inspection', D.hours, 'Quality', 'Product-level', 1150, 23000, 26000, -0.04, 'New automated optical inspection lowers hourly cost 4%.'),
    act('a-eco', 'Engineering change orders', D.eco, 'Engineering', 'Product-level', 600, 120, 150, 0.03, 'Engineer salary inflation 3%.'),
    act('a-ship', 'Order processing & shipping', D.ship, 'Logistics', 'Customer-level', 780, 6500, 8000, 0.02, 'Freight handling cost +2%.'),
    act('a-run', 'Machine running (power & maintenance)', D.mach, 'Production', 'Unit-level', 2200, 44000, 50000, 0.04, 'Electricity tariff and spares +4%.')],
  fixed: [{ id: 'f-fac', name: 'Facility-sustaining cost', kind: 'facility', base: 1500, adjPct: 0.03, reason: 'Factory rent, insurance, plant management — not driven by any activity. Contractual rent escalation.', department: 'Production' },
    { id: 'f-sm', name: 'Sales & marketing', kind: 'opex', base: 2500, adjPct: 0.04, reason: 'Budgeted conventionally (incrementally). Growth in key-account activity.' }, { id: 'f-ad', name: 'Administration', kind: 'opex', base: 3800, adjPct: 0.03, reason: 'Budgeted conventionally (incrementally). General inflation.' }],
  consumption: { 'a-setup': { pa: 1200, pb: 1200 }, 'a-mh': { pa: 18600, pb: 15000 }, 'a-qi': { pa: 12000, pb: 14000 }, 'a-eco': { pa: 50, pb: 100 }, 'a-ship': { pa: 6000, pb: 2000 }, 'a-run': { pa: 30000, pb: 20000 } },
};
