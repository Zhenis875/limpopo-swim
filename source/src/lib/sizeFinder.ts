/**
 * Size matching against a single model's source chart.
 *
 * The finder never interpolates or invents a size: it reports exact range
 * matches, boundaries/overlaps, gaps between ranges and values outside the
 * table, and leaves the decision to the shopper whenever the chart does not
 * give one clear answer.
 */
import type { MeasureKey, SizeChart, Unit } from '../data/sizeCharts';
import { parseRange, type NumRange } from './ranges';

export type Inputs = Partial<Record<MeasureKey, number | null>>;
export type Units = Partial<Record<MeasureKey, Unit>>;

export interface SizeRef {
  size: string;
  raw: string;
}

export type FieldOutcome =
  | { kind: 'match'; sizes: string[] }
  | { kind: 'gap'; lower: SizeRef; upper: SizeRef }
  | { kind: 'below'; first: SizeRef }
  | { kind: 'above'; last: SizeRef };

export interface FieldResult {
  key: MeasureKey;
  value: number;
  unit: Unit;
  outcome: FieldOutcome;
  isPrimary: boolean;
}

export type Verdict =
  | { status: 'empty' }
  | { status: 'need-primary'; primary: MeasureKey }
  | { status: 'size'; size: string; exact: boolean; conflicts: FieldResult[] }
  | { status: 'candidates'; sizes: string[]; reason: 'boundary' | 'between' | 'disagree' }
  | { status: 'outside'; reason: 'below' | 'above' };

export interface FinderResult {
  verdict: Verdict;
  fields: FieldResult[];
  missing: MeasureKey[];
  anchor?: MeasureKey;
  /** Sizes whose table cell could not be read as numbers (left out of the match). */
  unreadable: { size: string; raw: string }[];
}

/** Measurements a shopper can enter for this chart. */
export function inputMeasures(chart: SizeChart): MeasureKey[] {
  return chart.measurements.filter((m) => m.input).map((m) => m.key);
}

/** Units available for a measurement in this chart (as published). */
export function unitsFor(chart: SizeChart, key: MeasureKey): Unit[] {
  const m = chart.measurements.find((x) => x.key === key);
  if (!m) return [];
  return (Object.keys(m.values) as Unit[]).filter((u) => !!m.values[u]);
}

/** Overall span of a measurement column (for input hints). */
export function columnSpan(chart: SizeChart, key: MeasureKey, unit: Unit): NumRange | null {
  const col = chart.measurements.find((m) => m.key === key)?.values[unit];
  if (!col) return null;
  const ranges = col.map(parseRange).filter((r): r is NumRange => !!r);
  if (!ranges.length) return null;
  return { min: Math.min(...ranges.map((r) => r.min)), max: Math.max(...ranges.map((r) => r.max)) };
}

export function evaluateField(chart: SizeChart, key: MeasureKey, value: number, unit: Unit): FieldOutcome | null {
  const col = chart.measurements.find((m) => m.key === key)?.values[unit];
  if (!col) return null;
  const cells = col
    .map((raw, i) => ({ size: chart.sizes[i], raw: raw ?? '', range: parseRange(raw) }))
    .filter((c): c is { size: string; raw: string; range: NumRange } => !!c.range);
  if (!cells.length) return null;

  const matches = cells.filter((c) => value >= c.range.min && value <= c.range.max).map((c) => c.size);
  if (matches.length) return { kind: 'match', sizes: matches };

  const minCell = cells.reduce((a, b) => (b.range.min < a.range.min ? b : a));
  const maxCell = cells.reduce((a, b) => (b.range.max > a.range.max ? b : a));
  if (value < minCell.range.min) return { kind: 'below', first: { size: minCell.size, raw: minCell.raw } };
  if (value > maxCell.range.max) return { kind: 'above', last: { size: maxCell.size, raw: maxCell.raw } };

  const lowers = cells.filter((c) => c.range.max < value);
  const uppers = cells.filter((c) => c.range.min > value);
  const lower = lowers.reduce((a, b) => (b.range.max > a.range.max ? b : a));
  const upper = uppers.reduce((a, b) => (b.range.min < a.range.min ? b : a));
  return { kind: 'gap', lower: { size: lower.size, raw: lower.raw }, upper: { size: upper.size, raw: upper.raw } };
}

function orderBy(chart: SizeChart, sizes: Iterable<string>): string[] {
  const set = new Set(sizes);
  return chart.sizes.filter((s) => set.has(s));
}

function candidatesOf(o: FieldOutcome): string[] {
  switch (o.kind) {
    case 'match':
      return o.sizes;
    case 'gap':
      return [o.lower.size, o.upper.size];
    case 'below':
      return [o.first.size];
    case 'above':
      return [o.last.size];
  }
}

function unreadableCells(chart: SizeChart, fields: FieldResult[]): { size: string; raw: string }[] {
  const out: { size: string; raw: string }[] = [];
  for (const f of fields) {
    const col = chart.measurements.find((m) => m.key === f.key)?.values[f.unit];
    col?.forEach((raw, i) => {
      if (raw && !parseRange(raw) && !out.some((o) => o.size === chart.sizes[i] && o.raw === raw)) out.push({ size: chart.sizes[i], raw });
    });
  }
  return out;
}

export function findSize(chart: SizeChart, inputs: Inputs, units: Units = {}): FinderResult {
  const r = findSizeCore(chart, inputs, units);
  return { ...r, unreadable: unreadableCells(chart, r.fields) };
}

function findSizeCore(chart: SizeChart, inputs: Inputs, units: Units): Omit<FinderResult, 'unreadable'> {
  const measures = inputMeasures(chart);
  const anchor: MeasureKey | undefined = chart.primary ?? (measures.length === 1 ? measures[0] : undefined);

  const fields: FieldResult[] = [];
  for (const key of measures) {
    const value = inputs[key];
    if (value == null || !(value > 0)) continue;
    const available = unitsFor(chart, key);
    const unit: Unit = units[key] && available.includes(units[key]!) ? units[key]! : 'cm';
    const outcome = evaluateField(chart, key, value, unit);
    if (outcome) fields.push({ key, value, unit, outcome, isPrimary: key === anchor });
  }
  const missing = measures.filter((k) => !fields.some((f) => f.key === k));

  if (!fields.length) return { verdict: { status: 'empty' }, fields, missing, anchor };

  // Charts with a stated (or single) key measurement: that measurement decides.
  if (anchor) {
    const a = fields.find((f) => f.key === anchor);
    if (!a) return { verdict: { status: 'need-primary', primary: anchor }, fields, missing, anchor };
    const o = a.outcome;
    if (o.kind === 'below' || o.kind === 'above') {
      return { verdict: { status: 'outside', reason: o.kind }, fields, missing, anchor };
    }
    if (o.kind === 'gap') {
      return { verdict: { status: 'candidates', sizes: [o.lower.size, o.upper.size], reason: 'between' }, fields, missing, anchor };
    }
    if (o.sizes.length > 1) {
      return { verdict: { status: 'candidates', sizes: orderBy(chart, o.sizes), reason: 'boundary' }, fields, missing, anchor };
    }
    const size = o.sizes[0];
    const conflicts = fields.filter(
      (f) => f.key !== anchor && !(f.outcome.kind === 'match' && f.outcome.sizes.includes(size)),
    );
    return {
      verdict: { status: 'size', size, exact: conflicts.length === 0 && missing.length === 0, conflicts },
      fields,
      missing,
      anchor,
    };
  }

  // No key measurement in the source: the size must fit EVERY entered measurement.
  if (fields.every((f) => f.outcome.kind === 'match')) {
    const lists = fields.map((f) => (f.outcome as { sizes: string[] }).sizes);
    const common = orderBy(chart, lists.reduce((acc, l) => acc.filter((x) => l.includes(x))));
    if (common.length === 1) return { verdict: { status: 'size', size: common[0], exact: missing.length === 0, conflicts: [] }, fields, missing };
    if (common.length > 1) return { verdict: { status: 'candidates', sizes: common, reason: 'boundary' }, fields, missing };
  }
  if (fields.every((f) => f.outcome.kind === 'below')) return { verdict: { status: 'outside', reason: 'below' }, fields, missing };
  if (fields.every((f) => f.outcome.kind === 'above')) return { verdict: { status: 'outside', reason: 'above' }, fields, missing };

  const union = orderBy(chart, fields.flatMap((f) => candidatesOf(f.outcome)));
  const anyGap = fields.some((f) => f.outcome.kind === 'gap');
  const reason = union.length <= 2 && anyGap ? 'between' : 'disagree';
  return { verdict: { status: 'candidates', sizes: union, reason }, fields, missing };
}
