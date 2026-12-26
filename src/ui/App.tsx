import { lazy, Suspense, useMemo, useState } from 'react';
import type { Project } from '../engine/types';
import { buildBudget } from '../engine/calc';
import { primeflow } from '../data/primeflow';
import { f } from './steps';
import { Data } from './Data';
import { Setup } from './Setup';
import { Structure } from './Structure';
import { Background } from './Background';
import { Inputs } from './Inputs';
import { Preparation } from './Preparation';
import { FinalBudget } from './FinalBudget';
import { NAV } from './nav';
import Guide from './Guide';
import { autosave, getCurrentId, setCurrentId, type Saved } from '../store/library';
const Dashboard = lazy(() => import('./Dashboard').then(m => ({ default: m.Dashboard })));
const Scenarios = lazy(() => import('./Scenarios'));
const KEY = 'abb-project';
const blank = (): Project => ({ currency: 'USD', unit: '', basePeriod: 'FY2025', budgetPeriod: 'FY2026', drivers: [], products: [], direct: [], activities: [], fixed: [], consumption: {} });
export default function App() {
  const [p, setP] = useState<Project | null>(() => { try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : null; } catch { return null; } });
  const [tab, setTab] = useState('Background'), [col, setCol] = useState(false), [drawer, setDrawer] = useState(false), [scenSel, setScenSel] = useState(''), [currentId, setCur] = useState(getCurrentId);
  const save = (n: Project, auto = currentId) => { setP(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* ignore */ } if (auto) autosave(auto, n); };
  const attach = (id: string) => { setCurrentId(id); setCur(id); };
  const openSaved = (s: Saved) => { const d = structuredClone(s.data); setP(d); try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* ignore */ } attach(s.id); };
  const b = useMemo(() => (p ? buildBudget(p) : null), [p]);
  const load = () => { if (!p || confirm('Replace the current project with the sample?')) { attach(''); save(structuredClone(primeflow), ''); } };
  const fresh = () => { if (!p || confirm('Start a new blank budget? Current data will be discarded.')) { attach(''); save(blank(), ''); } };
  const top = <div className="top"><button className="menu" onClick={() => setDrawer(!drawer)}>☰</button><button className="btn pri" onClick={load}>Load sample</button><button onClick={fresh}>Create new budget</button></div>;
  const sidebar = (items: typeof NAV, withReset: boolean) => (<aside><div className="brand"><span>Activity-Based Budgeting</span><button className="menu" style={{ display: 'inline-block' }} onClick={() => (window.innerWidth < 800 ? setDrawer(false) : setCol(!col))}>⟨⟩</button></div>
    {items.map(([k, l, ic]) => <button key={k} className={'nv' + (k === tab ? ' on' : '')} onClick={() => { setTab(k); setDrawer(false); }}><span>{ic}</span><span className="lb">{l}</span></button>)}
    {withReset && <button className="nv" onClick={() => { if (confirm('Discard this project?')) { localStorage.removeItem(KEY); attach(''); setP(null); } }}><span>⟲</span><span className="lb">Reset project</span></button>}</aside>);
  if (!p || !b) return (<div className={'shell' + (col ? ' col' : '') + (drawer ? ' open' : '')}>{sidebar(NAV.slice(0, 1), false)}<div className="content">{top}<main><h1>How To Use It</h1><p className="sub">Welcome! Press “Load sample” or “Create new budget” at the top to begin, and follow the guide below.</p><Guide /></main></div></div>);
  const cur = p.currency + (p.unit ? ' ' + p.unit : ''), U = p.budgetPeriod, issues = [
    ...p.activities.flatMap(a => [...(p.drivers.some(d => d.id === a.driverId) ? [] : [`${a.name}: no cost driver selected (cost is still budgeted, but the rate has no unit).`]), ...(a.baseVolume > 0 ? [] : [`${a.name}: ${p.basePeriod} driver volume is 0, so no rate can be calculated.`]), ...(Object.values(p.consumption[a.id] ?? {}).some(v => v > 0) ? [] : [`${a.name}: no product consumes this activity, so its cost is not allocated to any product.`]), ...(Math.abs(a.ratePct) > 0.5 ? [`${a.name}: rate change of ${(a.ratePct * 100).toFixed(1)}% is unusually large.`] : [])]),
    ...(p.products.length ? [] : ['No products / cost objects: overhead cannot be allocated.']), ...p.products.filter(x => x.units <= 0).map(x => `${x.name}: planned units are 0.`)];
  const title = tab === 'Statement' ? `D. Final budget — ${U} (ABB)` : NAV.find(n => n[0] === tab)![1], fb = <p>Loading…</p>;
  return (<div className={'shell' + (col ? ' col' : '') + (drawer ? ' open' : '')}>{sidebar(NAV, true)}
    <div className="content">{top}<main><h1>{title}</h1><p className="sub">{cur} · {p.basePeriod} → {U} · Missing inputs are reported, never replaced silently.</p>
      {tab === 'Guide' && <Guide />}{tab === 'Background' && <Background p={p} onProject={save} />}{tab === 'Setup' && <Setup p={p} onProject={save} />}{tab === 'Structure' && <Structure p={p} onProject={save} />}
      {tab === 'Inputs' && <Inputs p={p} onProject={save} />}{tab === 'Steps' && <Preparation p={p} b={b} />}{tab === 'Statement' && <FinalBudget p={p} b={b} />}
      {tab === 'Dashboard' && <Suspense fallback={fb}><Dashboard p={p} /></Suspense>}{tab === 'What-if' && <Suspense fallback={fb}><Scenarios p={p} onProject={save} sel={scenSel} setSel={setScenSel} /></Suspense>}
      {tab === 'Audit' && <div className="card"><h3>Reconciliation checks</h3>{b.checks.map(c => <p key={c.name}><span className={c.ok ? 'pos' : 'neg'}>{c.ok ? '✓ Pass' : '✗ Fail'}</span> {c.name} (diff {f(c.diff, 6)})</p>)}<h3>Input validation</h3>{issues.length ? issues.map((x, k) => <p key={k} className="neg">⚠ {x}</p>) : <p className="pos">No input issues found.</p>}</div>}
      {tab === 'Data' && <Data p={p} b={b} onProject={save} currentId={currentId} onAttach={attach} onOpen={openSaved} />}</main></div></div>);
}
