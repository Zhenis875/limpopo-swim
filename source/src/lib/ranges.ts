export interface NumRange {
  min: number;
  max: number;
}

/** "71-75cm" → {71,75}; "162cm" → {162,162}; '30"' → {30,30}; null → null. */
export function parseRange(raw: string | null | undefined): NumRange | null {
  if (!raw) return null;
  const cleaned = raw.replace(/cm|"|″/gi, '').trim();
  if (!cleaned) return null;
  const parts = cleaned.split('-').map((s) => Number.parseFloat(s.trim()));
  if (parts.length === 0 || parts.length > 2 || parts.some((n) => Number.isNaN(n))) return null;
  if (parts.length === 2 && parts[0] > parts[1]) return null; // a slip in the source (e.g. "98-10"): not usable
  return parts.length === 1 ? { min: parts[0], max: parts[0] } : { min: parts[0], max: parts[1] };
}

/** Display a source value without its unit suffix; digits are untouched. */
export function displayValue(raw: string | null | undefined): string {
  if (!raw) return '—';
  return raw.replace(/cm|"|″/gi, '').replace('-', '–').trim();
}

/** Parse user input: accepts "61,5" and "61.5"; returns null for empty/invalid/non-positive. */
export function parseInput(text: string): number | null {
  const t = text.replace(',', '.').trim();
  if (!t) return null;
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(t)) return null;
  const n = Number.parseFloat(t);
  return n > 0 ? n : null;
}

export function formatNumber(n: number): string {
  return Number.isInteger(n) ? String(n) : String(n).replace('.', ',');
}
