import type { Budget, Project } from '../engine/types';
import type { Saved } from '../store/library';
import { Library } from './Library';
import { TemplateCard } from './TemplateCard';
const save = (name: string, data: BlobPart) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data])); a.download = name; a.click(); };
export function Data({ p, b, onProject, currentId, onAttach, onOpen }: { p: Project; b: Budget; onProject: (n: Project) => void; currentId: string; onAttach: (id: string) => void; onOpen: (s: Saved) => void }) {
  const csv = ['Activity,Driver,Unit,Department,Category,Pool,BaseVolume,ForecastVolume,BaseRate,RateChangePct,BudgetRate,Cost', ...b.activities.map(a => [`"${a.name}"`, `"${a.driver}"`, a.unit, a.department, a.category, a.pool, a.baseVolume, a.forecastVolume, a.baseRate, a.ratePct, a.budgetRate, a.cost].join(','))].join('\n');
  return (<><Library p={p} currentId={currentId} onAttach={onAttach} onOpen={onOpen} /><TemplateCard p={p} onProject={onProject} />
    <div className="card"><h3>Export</h3><button className="btn pri" onClick={async () => save('abb-budget.xlsx', (await import('../io/exporter')).workbookBytes(p))}>Excel workbook</button>{' '}
      <button className="btn pri" onClick={async () => save('abb-budget-report.pdf', (await import('../io/pdf')).buildPdf(p))}>PDF report</button>{' '}
      <button className="btn" onClick={() => save('abb-project.json', JSON.stringify(p, null, 2))}>JSON project</button>{' '}<button className="btn" onClick={() => save('abb-activities.csv', csv)}>CSV</button></div></>);
}
