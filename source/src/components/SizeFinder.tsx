import { useEffect, useMemo, useRef, useState } from 'react';
import { site, waLink } from '../config/site';
import {
  chartHasInches,
  chartsByGroup,
  getChart,
  groupLabels,
  measureLabels,
  type ChartGroup,
  type MeasureKey,
  type SizeChart,
  type Unit,
} from '../data/sizeCharts';
import { displayValue, formatNumber, parseInput } from '../lib/ranges';
import { columnSpan, findSize, inputMeasures, unitsFor, type FieldOutcome, type FieldResult, type FinderResult, type Inputs, type Units } from '../lib/sizeFinder';
import { AlertIcon, ArrowRight, ChatIcon, CheckIcon, InfoIcon, RulerIcon } from './Illustrations';
import { Reveal, SectionHead, Segmented } from './ui';

type Age = 'adult' | 'junior';
type Sex = 'male' | 'female';

const groupOf = (age: Age, sex: Sex): ChartGroup => (age === 'adult' ? (sex === 'male' ? 'men' : 'women') : sex === 'male' ? 'boys' : 'girls');
const ageSexOf = (g: ChartGroup): { age: Age; sex: Sex } => ({
  age: g === 'men' || g === 'women' ? 'adult' : 'junior',
  sex: g === 'men' || g === 'boys' ? 'male' : 'female',
});

const EXAMPLE = { chartId: 'men-lzr-racer-x', values: { waist: '80', hip: '95' } as Record<string, string> };

const unitSign = (u: Unit) => (u === 'in' ? '″' : 'см');
const fmtField = (f: FieldResult) => `${formatNumber(f.value)} ${unitSign(f.unit)}`;
const label = (k: MeasureKey) => measureLabels[k].ru;
const lower = (s: string) => (s === 'Body Loop' ? s : s.toLowerCase());

function outcomeText(o: FieldOutcome): string {
  switch (o.kind) {
    case 'match':
      return o.sizes.length === 1 ? `размер ${o.sizes[0]}` : `размеры ${o.sizes.join(' / ')}`;
    case 'gap':
      return `между ${o.lower.size} и ${o.upper.size}`;
    case 'below':
      return `меньше, чем у размера ${o.first.size}`;
    case 'above':
      return `больше, чем у размера ${o.last.size}`;
  }
}

interface View {
  tone: 'ok' | 'warn' | 'info';
  chip: string;
  big: string;
  title: string;
  lines: string[];
}

function describe(chart: SizeChart, r: FinderResult): View {
  const v = r.verdict;
  const anchorField = r.fields.find((f) => f.key === r.anchor);
  const needList = inputMeasures(chart).map((k) => lower(label(k))).join(', ');
  const missingLine = r.missing.length ? `Не заполнено: ${r.missing.map((k) => lower(label(k))).join(', ')} — результат предварительный.` : '';

  switch (v.status) {
    case 'empty':
      return {
        tone: 'info',
        chip: 'Ожидаем мерки',
        big: '—',
        title: 'Введите мерки',
        lines: [`Для ${chart.model} нужны: ${needList}.`, chart.primary ? `Главная мерка — ${lower(label(chart.primary))}.` : ''].filter(Boolean),
      };
    case 'need-primary':
      return {
        tone: 'info',
        chip: 'Не хватает данных',
        big: '—',
        title: `Нужна мерка: ${lower(label(v.primary))}`,
        lines: [`Для ${chart.model} размер определяется по этой мерке — так указано в таблице Speedo.`],
      };
    case 'size': {
      if (v.exact) {
        return {
          tone: 'ok',
          chip: 'Совпадение по таблице',
          big: v.size,
          title: `Размер ${v.size}`,
          lines: [
            chart.kind === 'point'
              ? `Ваши мерки совпадают со значениями размера ${v.size}.`
              : r.fields.length > 1
                ? `Все мерки попадают в диапазон размера ${v.size}.`
                : `${label(r.fields[0].key)} попадает в диапазон размера ${v.size}.`,
          ],
        };
      }
      return {
        tone: 'warn',
        chip: 'Проверьте вручную',
        big: v.size,
        title: r.anchor ? `Размер ${v.size} — по главной мерке` : `Размер ${v.size}`,
        lines: [
          ...v.conflicts.map((c) => `${label(c.key)} ${fmtField(c)} — ${outcomeText(c.outcome)}.`),
          missingLine,
          'Сверьтесь с таблицей модели и при возможности проверьте посадку на примерке.',
        ].filter(Boolean),
      };
    }
    case 'candidates': {
      const big = v.sizes.length <= 3 ? v.sizes.join(' / ') : `${v.sizes[0]}–${v.sizes[v.sizes.length - 1]}`;
      if (v.reason === 'boundary' && anchorField) {
        const support = r.fields
          .filter((f) => f.key !== r.anchor && f.outcome.kind === 'match' && f.outcome.sizes.length === 1 && v.sizes.includes(f.outcome.sizes[0]))
          .map((f) => `${label(f.key)} указывает на размер ${(f.outcome as { sizes: string[] }).sizes[0]}.`);
        return {
          tone: 'warn',
          chip: 'На границе размеров',
          big,
          title: 'Подходят два размера',
          lines: [
            `${label(anchorField.key)} ${fmtField(anchorField)} входит в диапазоны размеров ${v.sizes.join(' и ')}.`,
            ...support,
            'Таблица не даёт однозначного ответа — проверьте размер вручную или примерьте оба.',
          ],
        };
      }
      if (v.reason === 'between') {
        const o = anchorField?.outcome;
        return {
          tone: 'warn',
          chip: 'Между размерами',
          big,
          title: 'Значение между размерами',
          lines: [
            o && o.kind === 'gap'
              ? `${label(anchorField!.key)} ${fmtField(anchorField!)} — между размерами ${o.lower.size} (${displayValue(o.lower.raw)}) и ${o.upper.size} (${displayValue(o.upper.raw)}).`
              : 'В таблице этой модели для каждого размера указаны точные значения, а ваши мерки находятся между ними.',
            missingLine,
            'Проверьте размер вручную по таблице или на примерке.',
          ].filter(Boolean),
        };
      }
      return {
        tone: 'warn',
        chip: 'Мерки расходятся',
        big,
        title: 'Мерки указывают на разные размеры',
        lines: [missingLine, 'Сравните значения с таблицей модели или обратитесь к консультанту.'].filter(Boolean),
      };
    }
    case 'outside':
      return {
        tone: 'warn',
        chip: 'Вне таблицы',
        big: '—',
        title: v.reason === 'below' ? 'Меньше минимального размера' : 'Больше максимального размера',
        lines: [
          anchorField ? `${label(anchorField.key)} ${fmtField(anchorField)} — ${outcomeText(anchorField.outcome)}.` : '',
          'В этой таблице подходящего размера нет. Посмотрите другую модель или обратитесь к консультанту.',
        ].filter(Boolean),
      };
  }
}

function whatsappText(chart: SizeChart, r: FinderResult, view: View): string {
  const lines = [
    'Здравствуйте! Подбор размера на сайте LIMPOPO SWIM.',
    `Модель: ${chart.model} (${groupLabels[chart.group].short})`,
    ...r.fields.map((f) => `${label(f.key)}: ${fmtField(f)}`),
    `Результат по таблице Speedo: ${view.big !== '—' ? view.big : 'не определён'} — ${view.chip.toLowerCase()}`,
  ];
  return lines.join('\n');
}

const toneStyles = {
  ok: { chip: 'bg-ok-bg text-ok', icon: CheckIcon },
  warn: { chip: 'bg-warn-bg text-warn', icon: AlertIcon },
  info: { chip: 'bg-info-bg text-info', icon: InfoIcon },
};

export function SizeFinder({ request, onShowTable }: { request: { chartId: string; n: number }; onShowTable: (id: string) => void }) {
  const [chartId, setChartId] = useState(EXAMPLE.chartId);
  const chart = getChart(chartId)!;
  const { age, sex } = ageSexOf(chart.group);
  const [values, setValues] = useState<Record<string, string>>(EXAMPLE.values);
  const [unitMode, setUnitMode] = useState<Unit>('cm');
  const [example, setExample] = useState(true);
  const firstBig = useRef<string | null>(null);

  // A product card or table asked for a specific model.
  useEffect(() => {
    if (request.n === 0) return;
    setChartId(request.chartId);
    setValues({});
    setExample(false);
    setUnitMode('cm');
  }, [request.n, request.chartId]);

  const selectGroup = (g: ChartGroup) => {
    if (g === chart.group) return;
    const idx = chartsByGroup(chart.group).findIndex((c) => c.id === chart.id);
    const list = chartsByGroup(g);
    setChartId(list[Math.min(Math.max(idx, 0), list.length - 1)].id);
    if (example || ageSexOf(g).age !== age) setValues({});
    setExample(false);
  };

  const keys = inputMeasures(chart);
  const hasIn = chartHasInches(chart);
  const unitOf = (k: MeasureKey): Unit => (hasIn && unitMode === 'in' && unitsFor(chart, k).includes('in') ? 'in' : 'cm');

  const { inputs, units, invalid } = useMemo(() => {
    const inputs: Inputs = {};
    const units: Units = {};
    const invalid: Partial<Record<MeasureKey, boolean>> = {};
    for (const k of keys) {
      const raw = values[k] ?? '';
      const n = parseInput(raw);
      if (raw.trim() && n == null) invalid[k] = true;
      inputs[k] = n;
      units[k] = unitOf(k);
    }
    return { inputs, units, invalid };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values, chartId, unitMode]);

  const result = useMemo(() => findSize(chart, inputs, units), [chart, inputs, units]);
  const view = describe(chart, result);
  const tone = toneStyles[view.tone];
  const ToneIcon = tone.icon;
  if (firstBig.current === null) firstBig.current = view.big + chart.id;
  const bigKey = view.big + chart.id;

  const setValue = (k: MeasureKey, v: string) => {
    setExample(false);
    setValues((prev) => ({ ...prev, [k]: v }));
  };

  const switchUnit = (u: Unit) => {
    if (u === unitMode) return;
    setUnitMode(u);
    // Values are never converted: fields whose unit changes are cleared.
    setValues((prev) => {
      const next = { ...prev };
      keys.filter((k) => unitsFor(chart, k).includes('in')).forEach((k) => delete next[k]);
      return next;
    });
    setExample(false);
  };

  return (
    <section id="find-your-size" aria-labelledby="finder-title" className="gutter relative overflow-hidden bg-deep py-20 text-on-deep sm:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:repeating-linear-gradient(90deg,transparent_0_119px,#fff_119px_120px)]" />
      <div className="wrap relative">
        <SectionHead
          tone="deep"
          eyebrow="Size finder · по таблицам Speedo"
          title={<span id="finder-title">Find your size</span>}
          lead="Введите мерки — сайт сверит их с таблицей выбранной модели. Если значение на границе размеров, между ними или вне таблицы, вы увидите предупреждение, а не догадку."
        />

        <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
          {/* ── Form ── */}
          <Reveal className="min-w-0">
            <form className="grid gap-9" onSubmit={(e) => e.preventDefault()} noValidate>
              <fieldset className="min-w-0">
                <legend className="eyebrow mb-4 text-on-deep-muted">1 · Пол и возраст</legend>
                <div className="flex flex-wrap gap-3">
                  <Segmented
                    idPrefix="f-age"
                    tone="deep"
                    label="Возрастная категория"
                    value={age}
                    onChange={(a) => selectGroup(groupOf(a, sex))}
                    options={[
                      { value: 'adult', label: 'Взрослый' },
                      { value: 'junior', label: 'Junior' },
                    ]}
                  />
                  <Segmented
                    idPrefix="f-sex"
                    tone="deep"
                    label="Пол"
                    value={sex}
                    onChange={(s) => selectGroup(groupOf(age, s))}
                    options={
                      age === 'adult'
                        ? [
                            { value: 'male', label: 'Мужской' },
                            { value: 'female', label: 'Женский' },
                          ]
                        : [
                            { value: 'male', label: 'Мальчик' },
                            { value: 'female', label: 'Девочка' },
                          ]
                    }
                  />
                </div>
              </fieldset>

              <fieldset className="min-w-0">
                <legend className="eyebrow mb-4 text-on-deep-muted">2 · Модель</legend>
                <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Модель стартового костюма">
                  {chartsByGroup(chart.group).map((c) => {
                    const active = c.id === chart.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => {
                          setChartId(c.id);
                          setExample(false);
                        }}
                        className={`rounded-2xl border-2 px-5 py-4 text-left transition-[border-color,background-color] duration-300 ${
                          active ? 'border-white bg-white/12' : 'border-white/20 hover:border-white/50'
                        }`}
                      >
                        <span className="eyebrow block text-[0.6rem] text-on-deep-muted">{c.primary ? `Главная мерка: ${lower(label(c.primary))}` : c.kind === 'point' ? 'Точные значения' : 'По талии'}</span>
                        <span className="display-narrow mt-1 block text-[1.1rem] uppercase leading-tight">{c.model}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="min-w-0">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <legend className="eyebrow text-on-deep-muted">3 · Мерки</legend>
                  {hasIn && (
                    <Segmented
                      idPrefix="f-unit"
                      tone="deep"
                      size="sm"
                      label="Единицы для талии"
                      value={unitMode}
                      onChange={switchUnit}
                      options={[
                        { value: 'cm', label: 'см' },
                        { value: 'in', label: 'дюймы' },
                      ]}
                    />
                  )}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {keys.map((k) => {
                    const u = unitOf(k);
                    const span = columnSpan(chart, k, u);
                    const isPrimary = chart.primary === k || (!chart.primary && keys.length === 1);
                    return (
                      <div key={k} className="min-w-0">
                        <label htmlFor={`fs-${k}`} className="mb-2 flex items-baseline justify-between gap-2 text-[0.92rem] font-medium">
                          <span>
                            {label(k)}
                            {isPrimary && <span className="eyebrow ml-2 rounded-full bg-white/15 px-2 py-0.5 text-[0.68rem]">главная</span>}
                          </span>
                          <span className="eyebrow text-[0.68rem] text-on-deep-muted">{measureLabels[k].en}</span>
                        </label>
                        <div className="relative">
                          <input
                            id={`fs-${k}`}
                            name={k}
                            inputMode="decimal"
                            autoComplete="off"
                            placeholder={span ? String(Math.round((span.min + span.max) / 2)) : ''}
                            value={values[k] ?? ''}
                            onChange={(e) => setValue(k, e.target.value)}
                            aria-invalid={invalid[k] ? true : undefined}
                            aria-describedby={`fs-${k}-hint`}
                            className="field-input"
                          />
                          <span className="num pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[0.85rem] text-[#5a6573]">{unitSign(u)}</span>
                        </div>
                        <p id={`fs-${k}-hint`} className={`mt-1.5 text-[0.78rem] ${invalid[k] ? 'text-[#ffc47a]' : 'text-on-deep-muted'}`}>
                          {invalid[k]
                            ? 'Введите число, например 92 или 61,5'
                            : span
                              ? `В таблице: ${formatNumber(span.min)}–${formatNumber(span.max)} ${unitSign(u)}${hasIn && u === 'cm' && unitMode === 'in' ? ' · только см в источнике' : ''}`
                              : ''}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </fieldset>
            </form>
          </Reveal>

          {/* ── Result ── */}
          <Reveal className="min-w-0" delay={100}>
            <div className="rounded-[28px] bg-paper p-6 text-ink shadow-[0_30px_60px_-30px_rgba(0,0,0,.6)] sm:p-8 lg:sticky lg:top-24" aria-live="polite">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.78rem] font-semibold ${tone.chip}`}>
                  <ToneIcon className="h-3.5 w-3.5" /> {view.chip}
                </span>
                {example && (
                  <button
                    type="button"
                    onClick={() => {
                      setValues({});
                      setExample(false);
                    }}
                    className="eyebrow rounded-full border border-line px-3 py-1.5 text-[0.6rem] text-muted hover:border-ink hover:text-ink"
                  >
                    Пример · очистить
                  </button>
                )}
              </div>

              <div className="mt-6 flex items-end justify-between gap-4 border-b border-line pb-6">
                <div className="min-w-0">
                  <p className="eyebrow text-[0.68rem] text-muted">Ваш размер</p>
                  <p key={bigKey} className={`display mt-2 text-[clamp(3.2rem,9vw,5.6rem)] leading-none ${bigKey !== firstBig.current ? 'swap-in' : ''} ${view.big === '—' ? 'text-line' : ''}`}>
                    {view.big}
                  </p>
                </div>
                <div className="min-w-0 text-right">
                  <p className="display-narrow text-[1rem] uppercase leading-tight">{chart.model}</p>
                  <p className="text-[0.84rem] text-muted">{groupLabels[chart.group].short}</p>
                </div>
              </div>

              <h3 className="mt-5 text-[1.1rem] font-semibold">{view.title}</h3>
              <ul className="mt-2 grid gap-1.5 text-[0.92rem] text-muted">
                {view.lines.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>

              <dl className="mt-6 grid gap-0 rounded-2xl bg-mist px-4 text-[0.88rem]">
                {keys.map((k) => {
                  const f = result.fields.find((x) => x.key === k);
                  const good = f && result.verdict.status === 'size' && f.outcome.kind === 'match' && f.outcome.sizes.includes(result.verdict.size);
                  return (
                    <div key={k} className="grid grid-cols-[1fr_auto] items-center gap-3 border-b border-line py-3 last:border-b-0">
                      <dt className="min-w-0">
                        {label(k)}
                        {(chart.primary === k || (!chart.primary && keys.length === 1)) && <span className="ml-1 text-info">★</span>}
                        <span className="num ml-2 text-muted">{f ? fmtField(f) : '—'}</span>
                      </dt>
                      <dd className={`num text-right text-[0.82rem] ${f ? (good ? 'text-ok' : 'text-warn') : 'text-muted'}`}>{f ? outcomeText(f.outcome) : 'не заполнено'}</dd>
                    </div>
                  );
                })}
              </dl>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <button type="button" className="btn btn-ghost btn-sm flex-1" onClick={() => onShowTable(chart.id)}>
                  <RulerIcon /> Таблица модели
                </button>
                {result.fields.length > 0 && (
                  <a href={waLink(whatsappText(chart, result, view))} target="_blank" rel="noopener noreferrer" className="btn btn-solid btn-sm flex-1">
                    <ChatIcon /> Спросить специалиста
                  </a>
                )}
              </div>
              <p className="mt-4 text-[0.78rem] leading-relaxed text-muted">
                Расчёт строго по таблице Speedo для выбранной модели, без усреднений. WhatsApp: <span className="num select-all text-ink">{site.whatsappDisplay}</span>
              </p>
            </div>
          </Reveal>
        </div>

        <a href="#how-to-measure" className="mt-10 inline-flex items-center gap-2 text-[0.92rem] text-on-deep-muted underline decoration-white/30 underline-offset-4 hover:text-on-deep">
          Как правильно снять мерки <ArrowRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
