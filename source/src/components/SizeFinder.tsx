import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { site, waLink } from '../config/site';
import { brandName } from '../data/brands';
import { gearList } from '../data/gear';
import { gearLabels, getChart, groupLabels, sizeCharts, type ChartGroup, type GearId, type MeasureKey } from '../data/sizeCharts';
import { fmtField, label, lower, outcomeText } from '../lib/describe';
import { scrollToId } from '../lib/hooks';
import { plural } from '../lib/plural';
import { inputMeasures } from '../lib/sizeFinder';
import {
  chartsOf,
  chartTitle,
  gearsAvailable,
  groupByBrand,
  groupsOfGear,
  isAnswered,
  neededMeasures,
  parseValues,
  runAll,
  whatsappAll,
  whatsappNoMeasures,
  whatsappOne,
  whoLabels,
  type Entry,
  type NeededMeasure,
} from '../lib/wizard';
import { AlertIcon, ArrowRight, ChatIcon, CheckIcon, Illustration, InfoIcon, PlusIcon, RulerIcon } from './Illustrations';
import { MeasureFigure, measureHelp, type Measurable } from './MeasureGuide';
import { Reveal, SectionHead } from './ui';

const toneStyles = {
  ok: { chip: 'bg-ok-bg text-ok', icon: CheckIcon },
  warn: { chip: 'bg-warn-bg text-warn', icon: AlertIcon },
  info: { chip: 'bg-info-bg text-info', icon: InfoIcon },
};

/** Bring a step into view only if it is not already comfortably on screen. */
function revealStep(id: string) {
  window.setTimeout(() => {
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    if (top > window.innerHeight * 0.55 || top < 0) scrollToId(id);
  }, 80);
}

/* ───────────────────────────── Step shell ───────────────────────────── */

type StepState = 'todo' | 'active' | 'done';

function Step({
  n,
  id,
  title,
  hint,
  state,
  last,
  children,
}: {
  n: number;
  id: string;
  title: string;
  hint?: ReactNode;
  state: StepState;
  last?: boolean;
  children?: ReactNode;
}) {
  return (
    <li id={id} className="relative grid min-w-0 scroll-mt-24 grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-x-6">
      <div className="flex flex-col items-center">
        <span
          className={`num grid h-10 w-10 shrink-0 place-items-center rounded-full text-[0.95rem] font-semibold transition-colors duration-300 sm:h-12 sm:w-12 ${
            state === 'done' ? 'bg-deep text-on-deep' : state === 'active' ? 'border-2 border-accent text-ink' : 'border border-line text-muted'
          }`}
        >
          {state === 'done' ? <CheckIcon className="h-5 w-5" /> : n}
        </span>
        {!last && <span aria-hidden="true" className="mt-2 w-px flex-1 bg-line" />}
      </div>
      <div className={`min-w-0 ${last ? '' : 'pb-10 sm:pb-12'}`}>
        <h3 className={`display-narrow pt-1.5 text-[1.3rem] leading-tight sm:pt-2.5 sm:text-[1.6rem] ${state === 'todo' ? 'text-muted' : ''}`}>{title}</h3>
        {hint && <p className={`mt-1.5 max-w-[60ch] text-[0.95rem] text-muted ${state === 'todo' ? 'opacity-80' : ''}`}>{hint}</p>}
        {state !== 'todo' && children && <div className="swap-in mt-5">{children}</div>}
      </div>
    </li>
  );
}

/* ───────────────────────────── Measure field ───────────────────────────── */

function Field({ need, total, value, invalid, onChange }: { need: NeededMeasure; total: number; value: string; invalid: boolean; onChange: (v: string) => void }) {
  const k = need.key;
  const help = measureHelp[k as Measurable];
  const isMain = need.primaryIn.length > 0;
  const scope = need.charts.length === total ? 'Нужна для всех таблиц' : `Нужна для ${need.charts.length} из ${total} ${plural(total, 'таблицы', 'таблиц', 'таблиц')}`;
  return (
    <div className="grid grid-cols-[4rem_minmax(0,1fr)] gap-x-4 rounded-[20px] border border-line bg-paper p-4 sm:grid-cols-[5rem_minmax(0,1fr)] sm:p-5">
      <MeasureFigure highlight={k as Measurable} className="h-auto w-full" />
      <div className="min-w-0">
        <label htmlFor={`fs-${k}`} className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[1.02rem] font-semibold leading-tight">
          {label(k)}
          {isMain && <span className="eyebrow rounded-full bg-info-bg px-2 py-0.5 text-[0.62rem] text-info">главная</span>}
        </label>
        {help && <p className="mt-1 text-[0.86rem] leading-snug text-muted">{help.short}</p>}
        <div className="relative mt-3">
          <input
            id={`fs-${k}`}
            name={k}
            inputMode="decimal"
            autoComplete="off"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={invalid ? true : undefined}
            aria-describedby={`fs-${k}-hint`}
            className="field-input field-light"
          />
          <span className="num pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[0.85rem] text-muted">см</span>
        </div>
        <p id={`fs-${k}-hint`} className={`mt-1.5 text-[0.78rem] ${invalid ? 'text-warn' : 'text-muted'}`}>
          {invalid ? 'Введите число, например 92 или 61,5' : scope}
        </p>
        {help && (
          <details className="mt-2">
            <summary className="cursor-pointer list-none text-[0.84rem] text-accent underline decoration-line underline-offset-4 hover:decoration-current [&::-webkit-details-marker]:hidden">
              Как измерить
            </summary>
            <ol className="mt-2 grid gap-1.5 text-[0.88rem]">
              {help.steps.map((s, i) => (
                <li key={s} className="grid grid-cols-[1.4rem_1fr]">
                  <span className="num text-[0.76rem] text-accent">{i + 1}</span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </details>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────────── Result card ───────────────────────────── */

function bigClass(big: string) {
  if (big.length <= 3) return 'text-[2.7rem] sm:text-[3.4rem]';
  if (big.length <= 7) return 'text-[1.8rem] sm:text-[2.3rem]';
  return 'text-[1.25rem] sm:text-[1.6rem]';
}

function ResultCard({ entry, onShowTable }: { entry: Entry; onShowTable: (id: string) => void }) {
  const { chart, result, view } = entry;
  const tone = toneStyles[view.tone];
  const ToneIcon = tone.icon;
  const keys = inputMeasures(chart);
  const noSize = view.big === '—';
  return (
    <article className="min-w-0 rounded-[22px] border border-line bg-paper p-5 shadow-[var(--shadow)] sm:p-6">
      <div className="flex items-start gap-4">
        <p
          className={`display max-w-[45%] shrink-0 break-words leading-none ${bigClass(view.big)} ${noSize ? 'text-line' : view.tone === 'ok' ? 'text-accent' : ''}`}
          aria-label={noSize ? 'Размер не определён' : `Размер ${view.big}`}
        >
          {view.big}
        </p>
        <div className="min-w-0 flex-1">
          <p className="display-narrow text-[1.02rem] uppercase leading-tight">{chart.model}</p>
          <p className="mt-0.5 text-[0.82rem] text-muted">{groupLabels[chart.group].short}</p>
          <span className={`mt-2.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.76rem] font-semibold ${tone.chip}`}>
            <ToneIcon className="h-3.5 w-3.5 shrink-0" /> {view.chip}
          </span>
        </div>
      </div>

      <h5 className="mt-5 text-[1.02rem] font-semibold">{view.title}</h5>
      <ul className="mt-1.5 grid grid-cols-1 gap-1.5 text-[0.92rem] text-muted">
        {view.lines.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>

      <details className="mt-4 rounded-2xl bg-mist px-4 py-0.5 text-[0.88rem]">
        <summary className="cursor-pointer list-none py-3 font-medium [&::-webkit-details-marker]:hidden">Как это посчитано</summary>
        <dl className="pb-1">
          {keys.map((k) => {
            const f = result.fields.find((x) => x.key === k);
            const good = f && result.verdict.status === 'size' && f.outcome.kind === 'match' && f.outcome.sizes.includes(result.verdict.size);
            return (
              <div key={k} className="grid grid-cols-[1fr_auto] items-center gap-3 border-t border-line py-2.5">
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
      </details>

      <div className="mt-5 grid grid-cols-1 gap-2.5">
        <button type="button" className="btn btn-ghost btn-sm w-full" onClick={() => onShowTable(chart.id)}>
          <RulerIcon /> Таблица модели
        </button>
        <a href={waLink(whatsappOne(entry))} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm w-full">
          <ChatIcon /> Уточнить в WhatsApp
        </a>
      </div>
    </article>
  );
}

/* ───────────────────────────── Wizard ───────────────────────────── */

export function SizeFinder({ request, onShowTable }: { request: { chartId: string; n: number }; onShowTable: (id: string) => void }) {
  const [gear, setGear] = useState<GearId | null>(null);
  const [group, setGroup] = useState<ChartGroup | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [help, setHelp] = useState(false);
  const [hw, setHw] = useState({ height: '', weight: '' });

  // A table asked for "find my size": start at the measurements for that gear and group.
  useEffect(() => {
    if (request.n === 0) return;
    const c = getChart(request.chartId);
    if (!c) return;
    setGear(c.gear);
    setGroup(c.group);
    revealStep('wz-step-3');
  }, [request.n, request.chartId]);

  const gears = gearsAvailable();
  const groups = gear ? groupsOfGear(gear) : [];
  const charts = useMemo(() => (gear && group ? chartsOf(gear, group) : []), [gear, group]);
  const needed = useMemo(() => neededMeasures(charts), [charts]);
  const keys = useMemo(() => needed.map((n) => n.key), [needed]);
  const { inputs, invalid } = useMemo(() => parseValues(values, keys), [values, keys]);
  const filled = keys.filter((k) => inputs[k]).length;
  const entries = useMemo(() => runAll(charts, inputs), [charts, inputs]);
  const answered = entries.filter(isAnswered);
  const waiting = entries.filter((e) => !isAnswered(e));
  const byBrand = useMemo(() => groupByBrand(entries.filter(isAnswered)), [entries]);

  const pickGear = (g: GearId) => {
    setGear(g);
    const gs = groupsOfGear(g);
    if (group && gs.includes(group)) {
      revealStep('wz-step-3');
    } else if (gs.length === 1) {
      setGroup(gs[0]);
      revealStep('wz-step-3');
    } else {
      setGroup(null);
      revealStep('wz-step-2');
    }
  };
  const pickGroup = (c: ChartGroup) => {
    setGroup(c);
    revealStep('wz-step-3');
  };

  const step3: StepState = gear && group ? (filled > 0 ? 'done' : 'active') : 'todo';
  const step4: StepState = filled > 0 ? 'active' : 'todo';
  const soon = gearList.filter((g) => !gears.includes(g.id));
  const hasWait = waiting.length > 0 && filled > 0;

  return (
    <section id="find-your-size" aria-labelledby="finder-title" className="gutter py-20 sm:py-28">
      <div className="wrap">
        <SectionHead
          eyebrow="Подбор размера"
          title={<span id="finder-title">Четыре шага к размеру</span>}
          lead="Отвечайте по порядку: что подбираем, для кого, ваши мерки. Сайт сверит их с таблицей каждой модели отдельно и покажет размер — без догадок."
        />

        <Reveal className="mt-12 lg:mt-14">
          <ol className="grid max-w-[60rem] grid-cols-[minmax(0,1fr)]">
            {/* ── 1 · gear ── */}
            <Step n={1} id="wz-step-1" title="Что подбираем?" hint="Выберите снаряжение." state={gear ? 'done' : 'active'}>
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {gears.map((id) => {
                  const info = gearList.find((g) => g.id === id);
                  const brandList = Array.from(new Set(sizeCharts.filter((c) => c.gear === id).map((c) => brandName(c.brand)))).join(' · ');
                  const selected = gear === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => pickGear(id)}
                      className={`group relative flex min-h-[10.5rem] flex-col justify-between overflow-hidden rounded-[22px] border-2 p-4 text-left transition-[transform,box-shadow,border-color,background-color] duration-300 ease-out-expo hover:-translate-y-0.5 sm:min-h-[12rem] sm:p-5 ${
                        selected ? 'border-deep bg-deep text-on-deep shadow-[var(--shadow)]' : 'lane-lines border-line bg-mist hover:border-muted'
                      }`}
                    >
                      <span className="relative z-[1] block">
                        <span className="display-narrow block text-[1.15rem] leading-tight sm:text-[1.4rem]">{info?.ru ?? gearLabels[id].ru}</span>
                      </span>
                      {info && <Illustration name={info.illustration} className={`pointer-events-none absolute bottom-[-6%] right-[-3%] h-[46%] sm:h-[58%] ${selected ? 'text-white/90' : 'text-accent/90'}`} />}
                      <span className={`relative z-[1] mt-6 block max-w-[70%] text-[0.82rem] leading-snug ${selected ? 'text-on-deep-muted' : 'text-muted'}`}>{brandList}</span>
                    </button>
                  );
                })}
              </div>
              {soon.length > 0 && (
                <p className="mt-4 text-[0.86rem] text-muted">
                  Скоро: {soon.map((g) => g.ru.toLowerCase()).join(', ')}. Таблицы добавляются, как только появятся на официальных страницах брендов.
                </p>
              )}
            </Step>

            {/* ── 2 · who ── */}
            <Step n={2} id="wz-step-2" title="Для кого?" hint={gear ? 'Таблицы для мужчин, женщин и детей — разные.' : 'Сначала выберите снаряжение.'} state={!gear ? 'todo' : group ? 'done' : 'active'}>
              <div className="flex flex-wrap gap-2.5">
                {groups.map((g) => (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={group === g}
                    onClick={() => pickGroup(g)}
                    className={`min-h-[52px] rounded-full border-2 px-6 text-[1rem] font-medium transition-colors duration-300 ${
                      group === g ? 'border-deep bg-deep text-on-deep' : 'border-line bg-paper text-ink hover:border-muted'
                    }`}
                  >
                    {whoLabels[g]}
                  </button>
                ))}
              </div>
            </Step>

            {/* ── 3 · measurements ── */}
            <Step
              n={3}
              id="wz-step-3"
              title="Ваши мерки"
              hint={
                gear && group
                  ? 'Все мерки — в сантиметрах. Заполните сколько знаете: чем больше мерок, тем точнее результат. Незнакомое поле можно оставить пустым.'
                  : 'Какие мерки нужны — зависит от снаряжения и таблиц.'
              }
              state={step3}
            >
              {gear && group && (
                <>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[0.88rem] text-muted">
                    <span>
                      Заполнено <span className="num font-semibold text-ink">{filled}</span> из <span className="num">{keys.length}</span>
                    </span>
                    <a href="#how-to-measure" className="inline-flex items-center gap-1.5 text-accent underline decoration-line underline-offset-4 hover:decoration-current">
                      Как снять мерки <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                    {needed.map((n) => (
                      <Field
                        key={n.key}
                        need={n}
                        total={charts.length}
                        value={values[n.key] ?? ''}
                        invalid={!!invalid[n.key]}
                        onChange={(v) => setValues((prev) => ({ ...prev, [n.key]: v }))}
                      />
                    ))}
                  </div>

                  {/* "I don't know my measurements" */}
                  <div className="mt-5 overflow-hidden rounded-[20px] bg-info-bg">
                    <button
                      type="button"
                      aria-expanded={help}
                      aria-controls="no-measures"
                      onClick={() => setHelp((v) => !v)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                    >
                      <span className="min-w-0">
                        <span className="block text-[1.02rem] font-semibold">Не знаю свои мерки</span>
                        <span className="block text-[0.86rem] text-muted">Подскажем, что делать, — или спросите специалиста</span>
                      </span>
                      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-paper transition-transform duration-500 ease-out-expo ${help ? 'rotate-45' : ''}`}>
                        <PlusIcon />
                      </span>
                    </button>
                    <div id="no-measures" className="acc-collapse" data-open={help}>
                      <div>
                        <div className="grid grid-cols-1 gap-4 px-5 pb-5 text-[0.94rem]">
                          <p>
                            <strong className="font-semibold">Только по росту и весу точный размер назвать нельзя.</strong> Таблицы брендов для стартовых костюмов и купальников построены по обхватам тела (талия, бёдра, грудь), а при одинаковом росте и весе обхваты бывают разными. Чтобы вы не ошиблись, сайт размер не угадывает.
                          </p>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="rounded-2xl bg-paper px-4 py-4">
                              <p className="font-semibold">1 · Снимите мерки за 5 минут</p>
                              <p className="mt-1 text-muted">Нужна сантиметровая лента — или нитка и линейка. Есть картинки и пошаговые подсказки.</p>
                              <a href="#how-to-measure" className="mt-3 inline-flex items-center gap-1.5 text-accent underline decoration-line underline-offset-4 hover:decoration-current">
                                Как измерить <ArrowRight className="h-3.5 w-3.5" />
                              </a>
                            </div>
                            <div className="rounded-2xl bg-paper px-4 py-4">
                              <p className="font-semibold">2 · Напишите специалисту</p>
                              <p className="mt-1 text-muted">Укажите рост и вес — специалист подскажет, какие мерки снять и какой размер выбрать.</p>
                              <div className="mt-3 grid grid-cols-2 gap-2">
                                <label className="min-w-0 text-[0.78rem] text-muted">
                                  Рост, см
                                  <input
                                    inputMode="numeric"
                                    autoComplete="off"
                                    value={hw.height}
                                    onChange={(e) => setHw((p) => ({ ...p, height: e.target.value.replace(/[^\d]/g, '').slice(0, 3) }))}
                                    className="field-input field-light mt-1 !min-h-[48px] !pr-3"
                                  />
                                </label>
                                <label className="min-w-0 text-[0.78rem] text-muted">
                                  Вес, кг
                                  <input
                                    inputMode="numeric"
                                    autoComplete="off"
                                    value={hw.weight}
                                    onChange={(e) => setHw((p) => ({ ...p, weight: e.target.value.replace(/[^\d]/g, '').slice(0, 3) }))}
                                    className="field-input field-light mt-1 !min-h-[48px] !pr-3"
                                  />
                                </label>
                              </div>
                              <a href={waLink(whatsappNoMeasures(gear, group, hw))} target="_blank" rel="noopener noreferrer" className="btn btn-solid btn-sm mt-3 w-full">
                                <ChatIcon /> Написать в WhatsApp
                              </a>
                            </div>
                          </div>
                          <p className="text-[0.82rem] text-muted">Рост и вес в этом сообщении сайт в размер не пересчитывает — их увидит специалист. В расчёт рост входит только там, где бренд сам указывает его в таблице.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </Step>

            {/* ── 4 · result ── */}
            <Step n={4} id="wz-step-4" last title="Ваш размер" hint={filled > 0 ? undefined : 'Введите хотя бы одну мерку — здесь появится размер по каждой таблице.'} state={step4}>
              <div aria-live="polite" className="grid grid-cols-1 gap-8">
                <p className="max-w-[62ch] text-[0.95rem] text-muted">
                  Проверено {charts.length} {plural(charts.length, 'таблица', 'таблицы', 'таблиц')}: {gear ? gearLabels[gear].ru.toLowerCase() : ''}, {group ? groupLabels[group].ru.toLowerCase() : ''}. Размеры разных брендов и разных моделей не совпадают — ориентируйтесь на размер именно той модели, которую покупаете.
                </p>

                {byBrand.map((bg) => (
                  <div key={bg.brand}>
                    <h4 className="eyebrow mb-3 flex items-center gap-3 text-accent">
                      <span>{bg.name}</span>
                      <span aria-hidden="true" className="h-px flex-1 bg-line" />
                    </h4>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {bg.entries.map((e) => (
                        <ResultCard key={e.chart.id} entry={e} onShowTable={onShowTable} />
                      ))}
                    </div>
                  </div>
                ))}

                {hasWait && (
                  <div className="rounded-[20px] bg-mist px-5 py-4">
                    <p className="font-semibold">Для этих моделей не хватает мерок</p>
                    <ul className="mt-2 grid gap-1.5 text-[0.92rem] text-muted">
                      {waiting.map((e) => {
                        const v = e.result.verdict;
                        const need: MeasureKey[] = v.status === 'need-primary' ? [v.primary] : e.result.missing;
                        return (
                          <li key={e.chart.id}>
                            <span className="text-ink">{chartTitle(e.chart)}</span> — нужна: {need.map((k) => lower(label(k))).join(', ')}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                <div className="flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <p className="min-w-0 text-[0.84rem] text-muted">
                    Расчёт строго по таблицам брендов, без усреднений. Сомневаетесь — спросите: <span className="num select-all text-ink">{site.whatsappDisplay}</span>
                  </p>
                  {gear && group && (
                    <a href={waLink(whatsappAll(gear, group, inputs, keys, entries))} target="_blank" rel="noopener noreferrer" className="btn btn-solid btn-sm h-auto w-full whitespace-normal py-3 text-center leading-snug sm:w-auto sm:shrink-0">
                      <ChatIcon className="h-4 w-4 shrink-0" /> Отправить результат специалисту
                    </a>
                  )}
                </div>
              </div>
            </Step>
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
