import { useState } from 'react';
import type { Project } from '../engine/types';
export function Structure({ p, onProject }: { p: Project; onProject: (n: Project) => void }) {
  const [d, setD] = useState(''), [fld, setFld] = useState(''), [dn, setDn] = useState(''), [du, setDu] = useState('');
  const deps = p.departments ?? [], fields = p.fields ?? [], cats = [...new Set(p.activities.map(a => a.category).filter(Boolean) as string[])];
  const renameDept = (o: string, n: string) => onProject({ ...p, departments: deps.map(x => x === o ? n : x), activities: p.activities.map(a => a.department === o ? { ...a, department: n } : a), fixed: p.fixed.map(x => x.department === o ? { ...x, department: n } : x) });
  const delDept = (o: string) => onProject({ ...p, departments: deps.filter(x => x !== o), activities: p.activities.map(a => a.department === o ? { ...a, department: undefined } : a), fixed: p.fixed.map(x => x.department === o ? { ...x, department: undefined } : x) });
  const setDriver = (id: string, patch: object) => onProject({ ...p, drivers: p.drivers.map(x => x.id === id ? { ...x, ...patch } : x) });
  return (<>
    <div className="card tw"><h3>Cost drivers <small>(what causes an activity's cost — you define the name and the unit)</small></h3>
      <table aria-label="drivers"><thead><tr><th>Driver name</th><th>Driver unit</th><th>Used by</th><th /></tr></thead><tbody>{p.drivers.map(x => { const n = p.activities.filter(a => a.driverId === x.id).length; return <tr key={x.id}>
        <td><input aria-label={'driver-name-' + x.name} value={x.name} onChange={e => setDriver(x.id, { name: e.target.value })} /></td><td><input aria-label={'driver-unit-' + x.name} value={x.unit} onChange={e => setDriver(x.id, { unit: e.target.value })} /></td>
        <td>{n} activit{n === 1 ? 'y' : 'ies'}</td><td><button aria-label={'delete-driver-' + x.name} title="Delete driver" onClick={() => onProject({ ...p, drivers: p.drivers.filter(y => y.id !== x.id) })}>✕</button></td></tr>; })}</tbody></table>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}><input aria-label="new-driver-name" placeholder="New driver (e.g. Number of setups)" value={dn} onChange={e => setDn(e.target.value)} /><input aria-label="new-driver-unit" placeholder="Unit (e.g. setups)" value={du} onChange={e => setDu(e.target.value)} />
        <button className="btn pri" onClick={() => { if (dn.trim()) { onProject({ ...p, drivers: [...p.drivers, { id: crypto.randomUUID(), name: dn.trim(), unit: du.trim() || 'units' }] }); setDn(''); setDu(''); } }}>Add driver</button></div>
      <small>Deleting a driver leaves its activities without a driver; the audit page will point them out.</small></div>
    <div className="card"><h3>Departments / business units / cost centres</h3>
      {deps.map(x => <div key={x} style={{ marginBottom: 6 }}><input aria-label={'dept-name-' + x} defaultValue={x} onBlur={e => e.target.value.trim() && e.target.value !== x && renameDept(x, e.target.value.trim())} /> <small>{p.activities.filter(a => a.department === x).length} activities</small> <button aria-label={'delete-dept-' + x} onClick={() => delDept(x)}>✕</button></div>)}
      <input placeholder="New department" value={d} onChange={e => setD(e.target.value)} /> <button className="btn pri" onClick={() => { if (d.trim() && !deps.includes(d.trim())) { onProject({ ...p, departments: [...deps, d.trim()] }); setD(''); } }}>Add</button></div>
    <div className="card"><h3>Activity categories <small>(rename applies to all activities; new ones are typed in the activity options)</small></h3>
      {cats.length ? cats.map(c => <div key={c} style={{ marginBottom: 6 }}><input defaultValue={c} onBlur={e => e.target.value.trim() && e.target.value !== c && onProject({ ...p, activities: p.activities.map(a => a.category === c ? { ...a, category: e.target.value.trim() } : a) })} /></div>) : <small>Categories appear as you give activities a category (for example Unit-level, Batch-level).</small>}</div>
    <div className="card"><h3>Custom fields</h3><small>Extra attributes on every activity (for example Owner, Site or Resource). They become dashboard dimensions automatically.</small>
      {fields.map(x => <div key={x} style={{ margin: '6px 0' }}>{x} <button onClick={() => onProject({ ...p, fields: fields.filter(y => y !== x) })}>✕</button></div>)}
      <div><input placeholder="New field" value={fld} onChange={e => setFld(e.target.value)} /> <button className="btn pri" onClick={() => { if (fld.trim() && !fields.includes(fld.trim())) { onProject({ ...p, fields: [...fields, fld.trim()] }); setFld(''); } }}>Add</button></div></div></>);
}
