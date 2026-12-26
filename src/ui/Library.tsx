import { useState } from 'react';
import type { Project } from '../engine/types';
import { loadLib, removeSaved, renameSaved, saveNew, type Saved } from '../store/library';
import { companyOf } from '../io/templates';
export function Library({ p, currentId, onAttach, onOpen }: { p: Project; currentId: string; onAttach: (id: string) => void; onOpen: (s: Saved) => void }) {
  const [name, setName] = useState(''), [, tick] = useState(0), lib = loadLib().sort((a, b) => b.updatedAt - a.updatedAt), cur = lib.find(s => s.id === currentId);
  const save = () => { const s = saveNew(name || companyOf(p) || 'My budget project', p); onAttach(s.id); setName(''); };
  return (<div className="card tw"><h3>My projects <small>(saved in this browser with all settings: structure, assumptions, scenarios, report template)</small></h3>
    <p>{cur ? <><span className="tag pos">✓ Working on “{cur.name}” — every change is saved automatically</span></> : <span className="tag">Current project is not saved yet</span>}</p>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}><input aria-label="project-name" placeholder={companyOf(p) || 'Project name'} value={name} onChange={e => setName(e.target.value)} />
      <button className="btn pri" onClick={save}>{cur ? 'Save a copy as new project' : 'Save as new project'}</button></div>
    {lib.length ? <table aria-label="saved-projects"><thead><tr><th>Project</th><th className="n">Activities</th><th className="n">Scenarios</th><th>Last saved</th><th /></tr></thead><tbody>
      {lib.map(s => <tr key={s.id} style={s.id === currentId ? { background: 'rgba(43,179,154,.1)' } : {}}>
        <td><input aria-label={'rename-' + s.name} defaultValue={s.name} onBlur={e => { renameSaved(s.id, e.target.value); tick(x => x + 1); }} /></td><td className="n">{s.data.activities.length}</td><td className="n">{s.data.scenarios?.length ?? 0}</td><td>{new Date(s.updatedAt).toLocaleString()}</td>
        <td style={{ whiteSpace: 'nowrap' }}><button className="btn" aria-label={'open-' + s.name} disabled={s.id === currentId} onClick={() => { if (currentId || !(p.activities.length || p.products.length) || confirm('Opening replaces the current unsaved project. Continue?')) onOpen(s); }}>{s.id === currentId ? 'Open (current)' : 'Open'}</button>{' '}
          <button className="btn" aria-label={'delete-' + s.name} onClick={() => { if (confirm(`Delete project "${s.name}" permanently?`)) { removeSaved(s.id); if (s.id === currentId) onAttach(''); tick(x => x + 1); } }}>Delete</button></td></tr>)}</tbody></table>
      : <small>No saved projects yet. Save the current project to come back to it later.</small>}</div>);
}
