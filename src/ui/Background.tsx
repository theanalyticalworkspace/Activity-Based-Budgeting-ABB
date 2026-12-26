import type { Project } from '../engine/types';
const SUGGEST = ['Company & industry', 'Company size', 'Business activities', 'Budgeting objectives', 'Budgeting challenge', 'Notes'];
export function Background({ p, onProject }: { p: Project; onProject: (n: Project) => void }) {
  const e = Object.entries(p.background ?? {}), set = (x: [string, string][]) => onProject({ ...p, background: Object.fromEntries(x) });
  const add = (label?: string) => { let l = label ?? 'New field', n = 2; while (e.some(([k]) => k === l)) l = `${label ?? 'New field'} ${n++}`; set([...e, [l, '']]); };
  return (<div className="card"><h3>Business background <small>(optional — every row is editable, renamable and removable)</small></h3>
    {e.length > 0 && <div className="tw"><table className="bg"><tbody>{e.map(([k, v], i) => <tr key={k}>
      <th style={{ width: 190 }}><input aria-label={'bg-label-' + k} defaultValue={k} style={{ width: '100%', fontWeight: 600 }} onBlur={x => { const n = x.target.value.trim(); if (n && n !== k && !e.some(([q]) => q === n)) set(e.map(r => r[0] === k ? [n, r[1]] : r)); }} /></th>
      <td><textarea aria-label={'bg-text-' + k} rows={2} value={v} style={{ width: '100%' }} onChange={x => set(e.map((r, j) => j === i ? [r[0], x.target.value] : r))} /></td>
      <td><button aria-label={'bg-del-' + k} onClick={() => set(e.filter((_, j) => j !== i))}>✕</button></td></tr>)}</tbody></table></div>}
    <p><button className="btn pri" onClick={() => add()}>+ Add row</button> {SUGGEST.filter(s => !e.some(([k]) => k === s)).map(s => <button key={s} className="btn" style={{ marginRight: 6 }} onClick={() => add(s)}>+ {s}</button>)}</p></div>);
}
