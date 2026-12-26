/** Single source of truth for the menu: the guide reads its menu names from here so instructions always match the app. */
export const NAV: [string, string, string][] = [['Guide', 'How To Use It', '?'], ['Background', 'A. Business background', 'ⓘ'], ['Setup', 'Currency & periods', '⚙'], ['Structure', 'Drivers & structure', '⌂'], ['Inputs', 'B. Initial financial information', '☰'],
  ['Steps', 'C. Step-by-step budget preparation', '∑'], ['Statement', 'D. Final budget', '▤'], ['Dashboard', 'Executive dashboard', '▦'], ['What-if', 'What-if scenarios', '⚗'], ['Audit', 'Validation & audit', '✔'], ['Data', 'Reports & exports', '⇩']];
export const menuName = (k: string) => NAV.find(n => n[0] === k)![1];
