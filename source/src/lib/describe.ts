/**
 * Plain-language wording for a finder result.
 *
 * Pure functions (no React): the wizard, its WhatsApp message and the tests all
 * read the same text. Nothing here computes a size; it only explains what
 * `findSize` reported.
 */
import { brandName } from '../data/brands';
import { measureLabels, type MeasureKey, type SizeChart, type Unit } from '../data/sizeCharts';
import { displayValue, formatNumber } from './ranges';
import { inputMeasures, type FieldOutcome, type FieldResult, type FinderResult } from './sizeFinder';

export const unitSign = (u: Unit) => (u === 'in' ? '″' : 'см');
export const fmtField = (f: FieldResult) => `${formatNumber(f.value)} ${unitSign(f.unit)}`;
export const label = (k: MeasureKey) => measureLabels[k].ru;
export const lower = (s: string) => (s === 'Body Loop' ? s : s.toLowerCase());

export function outcomeText(o: FieldOutcome): string {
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

export interface View {
  tone: 'ok' | 'warn' | 'info';
  chip: string;
  big: string;
  title: string;
  lines: string[];
}

export function describe(chart: SizeChart, r: FinderResult): View {
  const view = describeCore(chart, r);
  const extra: string[] = [];
  const v = r.verdict;
  if (chart.betweenRule && v.status === 'candidates') extra.push(`Правило ${brandName(chart.brand)}: ${chart.betweenRule.ru}`);
  for (const u of r.unreadable) extra.push(`В таблице для размера ${u.size} напечатано «${u.raw}» — это значение не читается и не учитывалось.`);
  return extra.length ? { ...view, lines: [...view.lines, ...extra] } : view;
}

function describeCore(chart: SizeChart, r: FinderResult): View {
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
        lines: [`Для ${chart.model} размер определяется по этой мерке — так указано в таблице ${brandName(chart.brand)}.`],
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
      if (v.reason === 'boundary' && !anchorField) {
        return {
          tone: 'warn',
          chip: 'На границе размеров',
          big,
          title: 'Подходят несколько размеров',
          lines: [`Все ваши мерки попадают в диапазоны размеров ${v.sizes.join(' и ')}.`, 'Таблица не даёт однозначного ответа — проверьте размер вручную или примерьте.'],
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

