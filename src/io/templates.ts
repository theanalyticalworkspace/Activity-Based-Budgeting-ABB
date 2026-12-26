import type { Project, ReportConfig } from '../engine/types';
export interface Theme { id: string; name: string; blurb: string; primary: string; accent: string; light: string; zebra: string }
export const THEMES: Theme[] = [
  { id: 'corporate', name: 'Corporate Blue', blurb: 'Navy headers, teal accents — the default management pack.', primary: '12304F', accent: '2BB39A', light: 'E4ECF5', zebra: 'F5F8FC' },
  { id: 'executive', name: 'Executive Graphite', blurb: 'Graphite and gold — formal board-level look.', primary: '2B2D33', accent: 'C9A227', light: 'ECECEF', zebra: 'F7F7F9' },
  { id: 'forest', name: 'Forest Green', blurb: 'Deep green with soft sage — calm and readable.', primary: '1F5F4A', accent: '5BA97F', light: 'E3F0E9', zebra: 'F4F9F6' },
];
export const SECTIONS: [string, string][] = [['summary', 'Executive summary'], ['assumptions', 'Assumptions'], ['activities', 'Activity rates and budgeted costs'], ['products', 'Product costing (ABB vs uniform rate)'], ['statement', 'Final budget statement'], ['calculations', 'Detailed calculations'],
  ['departments', 'Department & category analysis'], ['charts', 'Dashboard charts'], ['scenarios', 'Scenario comparison'], ['checks', 'Reconciliation checks']];
export const defaultConfig = (): ReportConfig => ({ theme: 'corporate', title: '', preparedBy: '', footer: 'Confidential - prepared for management use', sections: Object.fromEntries(SECTIONS.map(([k]) => [k, true])) });
export const getConfig = (p: Project): ReportConfig => { const d = defaultConfig(); return { ...d, ...(p.report ?? {}), sections: { ...d.sections, ...(p.report?.sections ?? {}) } }; };
export const themeOf = (c: ReportConfig): Theme => THEMES.find(t => t.id === c.theme) ?? THEMES[0];
export const rgb = (h: string): [number, number, number] => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
export const reportTitle = (_p: Project, c: ReportConfig) => c.title.trim() || 'Activity-Based Budget Report';
export const companyOf = (p: Project) => p.background?.['Company name'] || p.background?.['Company & industry']?.split(' — ')[0] || '';
