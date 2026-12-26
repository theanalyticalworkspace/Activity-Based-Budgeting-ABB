export interface Driver { id: string; name: string; unit: string }
export interface Part { label: string; amount: number }
/** An activity with its cost pool and cost driver. All amounts are in the display unit; rates are in currency per driver unit. */
export interface Activity { id: string; name: string; driverId: string; department?: string; category?: string; pool: number; parts?: Part[]; baseVolume: number; forecastVolume: number; ratePct: number; reason?: string; custom?: Record<string, string> }
export interface Product { id: string; name: string; units: number; price: number; note?: string }
export interface DirectCost { id: string; name: string; perUnit: number; overrides?: Record<string, number>; note?: string }
export interface FixedLine { id: string; name: string; kind: 'facility' | 'opex'; base: number; adjPct: number; reason?: string; department?: string; category?: string }
export interface Scenario { id: string; name: string; act: Record<string, { forecastVolume?: number; ratePct?: number }>; prod: Record<string, { units?: number; price?: number }>; direct: Record<string, { perUnit?: number }>; fixed: Record<string, { adjPct?: number }>; removedAct: string[]; removedFixed: string[] }
export interface ReportConfig { theme: string; title: string; preparedBy: string; footer: string; sections: Record<string, boolean> }
export interface Project {
  currency: string; unit: string; basePeriod: string; budgetPeriod: string; background?: Record<string, string>;
  drivers: Driver[]; departments?: string[]; fields?: string[]; products: Product[]; direct: DirectCost[]; activities: Activity[]; fixed: FixedLine[];
  consumption: Record<string, Record<string, number>>; // activityId -> productId -> driver units consumed
  scenarios?: Scenario[]; report?: ReportConfig;
}
export interface ActivityResult { id: string; name: string; driver: string; unit: string; department: string; category: string; pool: number; baseVolume: number; forecastVolume: number; baseRate: number; ratePct: number; budgetRate: number; cost: number; volumeEffect: number; rateEffect: number; change: number; changePct: number | null; consumed: number; alloc: Record<string, number> }
export interface ProductResult { id: string; name: string; units: number; price: number; revenue: number; direct: number; overhead: number; overheadPerUnit: number; uniformRate: number; gapPerUnit: number; gapTotal: number; margin: number; marginPct: number | null; byActivity: Record<string, number> }
export interface Line { id: string; label: string; amount: number; base: number | null }
export interface Budget {
  factor: number; totalUnits: number; revenue: number; directLines: Line[]; direct: number; activities: ActivityResult[]; overhead: number; basePool: number; facilityLines: Line[]; facility: number; cogs: number; grossProfit: number;
  opexLines: Line[]; opex: number; operatingProfit: number; products: ProductResult[]; uniformRate: number; unallocated: number;
  metrics: { grossMargin: number | null; operatingMargin: number | null; overheadPctRevenue: number | null; overheadPerUnit: number | null; poolGrowth: number | null; volumeEffect: number; rateEffect: number };
  checks: { name: string; ok: boolean; diff: number }[];
}
