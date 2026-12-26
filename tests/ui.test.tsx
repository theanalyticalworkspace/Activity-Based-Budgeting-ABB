// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import App from '../src/ui/App';
import { NAV } from '../src/ui/nav';
import { loadLib } from '../src/store/library';
class RO { observe() {} unobserve() {} disconnect() {} }
beforeEach(() => { cleanup(); localStorage.clear(); vi.stubGlobal('confirm', () => true); vi.stubGlobal('ResizeObserver', RO); });
const go = (n: string) => fireEvent.click(screen.getAllByText(n)[0]);
const sample = () => { render(<App />); fireEvent.click(screen.getByText('Load sample')); };
describe('ABB application', () => {
  it('sample reconciles in the final budget', () => { sample(); go('D. Final budget'); const t = within(screen.getByLabelText('final-budget')); ['85,000.0', '71,540.9', '13,459.1', '6,945.1'].forEach(x => expect(t.getAllByText(x).length).toBeGreaterThan(0)); expect(screen.getAllByText(/✓/).length).toBeGreaterThanOrEqual(3); });
  it('a blank project starts empty with no sample structure', () => { render(<App />); fireEvent.click(screen.getByText('Create new budget')); go('Drivers & structure'); expect(screen.queryByDisplayValue('Number of setups')).toBeNull(); go('B. Initial financial information'); expect(screen.queryByDisplayValue('Machine setup')).toBeNull(); expect(screen.getByText(/No activities yet/)).toBeTruthy(); });
  it('user builds a structure from scratch and everything recalculates', () => {
    render(<App />); fireEvent.click(screen.getByText('Create new budget')); go('Drivers & structure');
    fireEvent.change(screen.getByLabelText('new-driver-name'), { target: { value: 'Tests run' } }); fireEvent.change(screen.getByLabelText('new-driver-unit'), { target: { value: 'tests' } }); fireEvent.click(screen.getByText('Add driver'));
    go('B. Initial financial information'); fireEvent.click(screen.getByText('+ Add product')); fireEvent.change(screen.getByLabelText('units-New product'), { target: { value: '100' } }); fireEvent.change(screen.getByLabelText('price-New product'), { target: { value: '50' } });
    fireEvent.click(screen.getByText('+ Add activity')); fireEvent.change(screen.getByLabelText('driver-of-New activity'), { target: { value: loadDriver() } });
    fireEvent.change(screen.getByLabelText('pool-New activity'), { target: { value: '1000' } }); fireEvent.change(screen.getByLabelText('base-volume-New activity'), { target: { value: '200' } }); fireEvent.change(screen.getByLabelText('forecast-volume-New activity'), { target: { value: '250' } }); fireEvent.change(screen.getByLabelText('rate-change-New activity'), { target: { value: '10' } });
    fireEvent.change(screen.getByLabelText('cons-New activity-New product'), { target: { value: '250' } });
    go('D. Final budget'); const t = within(screen.getByLabelText('final-budget')); expect(t.getByText('Activity: New activity')).toBeTruthy(); expect(t.getAllByText('1,375.0').length).toBeGreaterThan(0); expect(t.getAllByText('5,000.0').length).toBeGreaterThan(0); expect(t.getAllByText('3,625.0').length).toBeGreaterThan(0);
  });
  it('deleting a product and an activity updates every table', () => { sample(); go('B. Initial financial information'); fireEvent.click(screen.getByLabelText('delete-product-Product B')); expect(screen.queryByText('Product B driver units')).toBeNull(); fireEvent.click(screen.getByLabelText('delete-activity-Machine setup')); go('D. Final budget'); expect(screen.queryByText('Activity: Machine setup')).toBeNull(); expect(screen.getByText('Activity: Quality inspection')).toBeTruthy(); });
  it('deleting a driver is reported by the audit page', () => { sample(); go('Drivers & structure'); fireEvent.click(screen.getByLabelText('delete-driver-Number of setups')); go('Validation & audit'); expect(screen.getByText(/Machine setup: no cost driver selected/)).toBeTruthy(); });
  it('departments rename flows to activities; scenario never changes the budget until applied', () => {
    sample(); go('Drivers & structure'); fireEvent.blur(screen.getByLabelText('dept-name-Logistics'), { target: { value: 'Supply chain' } }); go('B. Initial financial information'); fireEvent.click(screen.getByLabelText('settings-Order processing & shipping')); expect((screen.getByLabelText('dept-Order processing & shipping') as HTMLSelectElement).value).toBe('Supply chain');
    go('What-if scenarios'); return screen.findByText('+ New scenario').then(b => { fireEvent.click(b); fireEvent.change(screen.getByLabelText('sc-rate-Machine setup'), { target: { value: '0' } }); expect(screen.getByLabelText('sc-result-Machine setup').textContent).toContain('1,440.0'); go('D. Final budget'); expect(within(screen.getByLabelText('final-budget')).getAllByText('1,368.0').length).toBeGreaterThan(0); });
  });
  it('projects can be saved, reopened with settings, and deleted', () => {
    sample(); go('Reports & exports'); fireEvent.change(screen.getByLabelText('project-name'), { target: { value: 'Plan' } }); fireEvent.click(screen.getByText('Save as new project')); expect(screen.getByText(/saved automatically/)).toBeTruthy(); fireEvent.click(screen.getByLabelText('theme-executive')); expect(loadLib()[0].data.report?.theme).toBe('executive');
    fireEvent.click(screen.getByText('Create new budget')); expect(loadLib()[0].data.activities.length).toBe(6); fireEvent.click(screen.getByLabelText('open-Plan')); go('D. Final budget'); expect(screen.getAllByText('6,945.1').length).toBeGreaterThan(0);
    go('Reports & exports'); fireEvent.click(screen.getByLabelText('delete-Plan')); expect(loadLib()).toHaveLength(0);
  });
});
const loadDriver = () => { const id = JSON.parse(localStorage.getItem('abb-project')!).drivers[0].id as string; return id; };
describe('How To Use It', () => {
  const heads = () => screen.getAllByRole('button', { name: /^\d+\s*Step \d+/ });
  it('is first in the menu, shown to first-time visitors, and opens with only step 1 expanded', () => { expect(NAV[0][1]).toBe('How To Use It'); render(<App />); expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('How To Use It'); const h = heads(); expect(h.length).toBeGreaterThanOrEqual(15); expect(h[0].getAttribute('aria-expanded')).toBe('true'); h.slice(1).forEach(b => expect(b.getAttribute('aria-expanded')).toBe('false')); });
  it('steps open and close independently; guide covers every menu section and has 16 described images', () => {
    render(<App />); const h = heads(); fireEvent.click(h[3]); expect(h[3].getAttribute('aria-expanded')).toBe('true'); expect(h[0].getAttribute('aria-expanded')).toBe('true'); fireEvent.click(h[3]); expect(h[3].getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(screen.getByText('Expand all')); const text = document.querySelector('.guide')!.textContent!; NAV.slice(1).forEach(([, l]) => expect(text, l).toContain(l)); expect(document.querySelectorAll('.guide img').length).toBe(16);
  });
});
