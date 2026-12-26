import { useState } from 'react';
/** Numeric input that never fights the user's typing ("-", "2." and blank are allowed while editing). */
export function Num({ value, onCommit, label, placeholder, width = 90 }: { value: number | null; onCommit: (v: number | null) => void; label?: string; placeholder?: string; width?: number }) {
  const [d, setD] = useState<string | null>(null);
  return <input type="text" inputMode="decimal" aria-label={label} placeholder={placeholder} style={{ width }} value={d ?? (value === null ? '' : String(value))}
    onChange={e => { const t = e.target.value, s = t.trim(); setD(t); if (s === '') onCommit(null); else if (/^-?\d*\.?\d+$/.test(s)) onCommit(Number(s)); }} onBlur={() => setD(null)} />;
}
