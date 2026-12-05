/**
 * Size charts of all brands, in one shape.
 *
 * Every value is copied verbatim from the brand's own page (including the unit
 * suffix when the page prints one). Nothing is converted, rounded or filled in:
 * inches exist only where the brand publishes them, and an empty source cell is
 * kept as `null`. Each table is its own chart — tables are never merged.
 *
 * Speedo racing suits live in this file; other brands have their own file
 * (arenaCharts.ts, ...) and are added to `sizeCharts` at the bottom.
 */
import { arenaCharts } from './arenaCharts';

export type Unit = 'cm' | 'in';
export type MeasureKey = 'chest' | 'highBust' | 'underBust' | 'waist' | 'hip' | 'bodyLoop' | 'height' | 'swimwearSize' | 'ref';
export type ChartGroup = 'men' | 'women' | 'boys' | 'girls' | 'kids' | 'unisex';
export type ChartKind = 'range' | 'point';
export type GearId = 'racing' | 'swimwear' | 'wetsuit' | 'caps' | 'goggles' | 'fins' | 'training' | 'accessories';

export interface Measurement {
  key: MeasureKey;
  /** Row label exactly as on the source page. */
  sourceLabel: string;
  /** Values per unit, one per size, verbatim. `null` = empty cell in the source. */
  values: Partial<Record<Unit, (string | null)[]>>;
  /** false for reference rows that are not body measurements (e.g. other size systems). */
  input: boolean;
}

export interface ChartNote {
  /** Original wording from the source page. */
  source: string;
  /** Russian rendering for the site. */
  ru: string;
}

export interface ChartSource {
  label: string;
  url: string;
}

export interface SizeChart {
  id: string;
  /** Brand id, see data/brands.ts. */
  brand: string;
  gear: GearId;
  group: ChartGroup;
  /** Model / line name exactly as published. */
  model: string;
  /** Table heading exactly as on the source page. */
  sourceTitle: string;
  /** Label of the size row as printed (e.g. "INTERNATIONAL SIZE"). */
  sizeLabel?: string;
  sizes: string[];
  measurements: Measurement[];
  /** Most important measurement, only where the source states one. */
  primary?: MeasureKey;
  /** range = each size covers a min–max span; point = single reference values. */
  kind: ChartKind;
  notes: ChartNote[];
  /** The brand's own rule for shoppers between two sizes, where the page states one. */
  betweenRule?: ChartNote;
  source: ChartSource;
}

const HIP_NOTE: ChartNote = {
  source: 'Note: Hip is the most important measurement for the LZR Racer X suit.',
  ru: 'Обхват бёдер — самое важное измерение для LZR Racer X.',
};

const MEASURE_YOURSELF: ChartNote = {
  source:
    'Rather than making a selection based on your size in previous racing suits, Speedo recommends that you measure yourself as above and select the correct size according to the charts below.',
  ru: 'Speedo рекомендует не ориентироваться на размер прошлых стартовых костюмов, а снять мерки и выбрать размер по таблице.',
};

type BaseChart = Omit<SizeChart, 'brand' | 'gear' | 'source'>;

const speedoBase: BaseChart[] = [
  // ───────────────────────── MALE RACING SUITS ─────────────────────────
  {
    id: 'men-lzr-racer-x',
    group: 'men',
    model: 'LZR Racer X',
    sourceTitle: 'LZR RACER X',
    kind: 'range',
    primary: 'hip',
    sizes: ['21', '22', '23', '24', '25', '26', '27', '28'],
    measurements: [
      {
        key: 'waist',
        sourceLabel: 'WAIST',
        input: true,
        values: {
          cm: ['71-75cm', '75-78cm', '78-81cm', '81-84cm', '84-87cm', '87-90cm', '90-93cm', '93-96cm'],
          in: ['28-30"', '30-31"', '31-32"', '32-33"', '33-34"', '34-35"', '35-36"', '36-38"'],
        },
      },
      {
        key: 'hip',
        sourceLabel: 'HIP',
        input: true,
        values: {
          cm: ['87-90cm', '90-93cm', '93-96cm', '96-99cm', '99-102cm', '102-105cm', '105-108cm', '108-111cm'],
        },
      },
    ],
    notes: [HIP_NOTE],
  },
  {
    id: 'men-lzr-racer-elite-2',
    group: 'men',
    model: 'LZR Racer Elite 2',
    sourceTitle: 'LZR RACER ELITE 2',
    kind: 'range',
    sizes: ['20', '22', '24', '26', '27', '28', '30', '32'],
    measurements: [
      {
        key: 'waist',
        sourceLabel: 'WAIST',
        input: true,
        values: {
          cm: ['66-70cm', '71-75cm', '76-78cm', '79-80cm', '81-85cm', '86-89cm', '91-93cm', '94-97cm'],
          in: ['26-27"', '28-29"', '30"', '31"', '32-33"', '34-35"', '36-37"', '38-39"'],
        },
      },
    ],
    notes: [
      {
        source: 'High Waisted Jammer = 1.5cm higher',
        ru: 'High Waisted Jammer — на 1,5 см выше.',
      },
    ],
  },

  // ──────────────────────── FEMALE RACING SUITS ────────────────────────
  {
    id: 'women-lzr-racer-x',
    group: 'women',
    model: 'LZR Racer X',
    sourceTitle: 'LZR RACER X',
    kind: 'range',
    primary: 'hip',
    sizes: ['20', '21', '22', '23', '24', '25', '26', '27', '28'],
    measurements: [
      {
        key: 'bodyLoop',
        sourceLabel: 'BODY LOOP',
        input: true,
        values: {
          cm: ['142-147cm', '145-150cm', '148-153cm', '151-156cm', '154-158cm', '157-162cm', '160-165cm', '165-168cm', '166-171cm'],
        },
      },
      {
        key: 'chest',
        sourceLabel: 'CHEST',
        input: true,
        values: {
          cm: ['78-81cm', '81-84cm', '84-87cm', '87-90cm', '90-93cm', '93-96cm', '96-99cm', '99-102cm', '102-105cm'],
        },
      },
      {
        key: 'waist',
        sourceLabel: 'WAIST',
        input: true,
        values: {
          cm: ['61.5-64cm', '64-66.5cm', '66.5-69cm', '69-71.5cm', '71.5-74cm', '74-76.5cm', '76.5-79cm', '79-81.5cm', '81.5-84cm'],
        },
      },
      {
        key: 'hip',
        sourceLabel: 'HIP',
        input: true,
        values: {
          cm: ['81-84cm', '84-87cm', '87-90cm', '90-93cm', '93-96cm', '96-99cm', '99-102cm', '102-105cm', '105-108cm'],
        },
      },
    ],
    notes: [HIP_NOTE],
  },
  {
    id: 'women-lzr-racer-elite-2',
    group: 'women',
    model: 'LZR Racer Elite 2',
    sourceTitle: 'LZR RACER ELITE 2',
    kind: 'range',
    primary: 'bodyLoop',
    sizes: ['16', '18', '20', '22', '23', '24', '25', '25L', '26', '26L', '27', '27L', '28', '28L', '29'],
    measurements: [
      {
        key: 'bodyLoop',
        sourceLabel: 'BODY LOOP',
        input: true,
        values: {
          cm: [
            '128-131cm', '132-135cm', '136-139cm', '140-143cm', '144-152cm', '153-157cm', '158-161cm', '162cm',
            '163-166cm', '167cm', '168-171cm', '172cm', '173-175cm', '176cm', '177-180cm',
          ],
        },
      },
      {
        key: 'chest',
        sourceLabel: 'CHEST',
        input: true,
        values: {
          cm: [
            '75-76cm', '77-78cm', '79-80cm', '81-84cm', '85-89cm', '90-92cm', '93-95cm', '93-95cm',
            '96-98cm', '96-98cm', '99-101cm', '99-101cm', '102-104cm', '102-104cm', '105-107cm',
          ],
        },
      },
      {
        key: 'waist',
        sourceLabel: 'WAIST',
        input: true,
        values: {
          cm: [
            '59-60cm', '61-62cm', '63-64cm', '65-66cm', '67-69cm', '70-71cm', '72-73cm', '72-73cm',
            '74-75cm', '74-75cm', '76-77cm', '76-77cm', '78-79cm', '78-79cm', '80-81cm',
          ],
        },
      },
    ],
    notes: [
      {
        source: 'L = 1cm longer, allowing for swimmers with longer torso’s.',
        ru: 'L — на 1 см длиннее: для пловчих с более длинным торсом.',
      },
      {
        source: 'Note: Body Loop is the most important measurement for the LZR Racer Elite 2 suit.',
        ru: 'Body Loop — самое важное измерение для LZR Racer Elite 2.',
      },
    ],
  },

  // ────────────────────── JUNIOR BOYS RACING SUITS ─────────────────────
  {
    id: 'boys-junior-lzr-racer-x',
    group: 'boys',
    model: 'Junior LZR Racer X',
    sourceTitle: 'JUNIOR LZR RACER X',
    kind: 'range',
    primary: 'hip',
    sizes: ['24', '26', '28', '30', '32', '34'],
    measurements: [
      {
        key: 'waist',
        sourceLabel: 'WAIST',
        input: true,
        values: { cm: ['59-62cm', '63-66cm', '67-70cm', '71-74cm', '75-78cm', '79-83cm'] },
      },
      {
        key: 'hip',
        sourceLabel: 'HIP',
        input: true,
        values: { cm: ['70-73cm', '74-77cm', '78-81cm', '82-85cm', '86-89cm', '90-93cm'] },
      },
    ],
    notes: [HIP_NOTE],
  },
  {
    id: 'boys-junior-fastskin-endurance-plus',
    group: 'boys',
    model: 'Junior Fastskin Endurance+',
    sourceTitle: 'JUNIOR FASTSKIN ENDURANCE+',
    kind: 'point',
    sizes: ['24', '26', '28', '30', '32'],
    measurements: [
      { key: 'swimwearSize', sourceLabel: 'SWIMWEAR SIZE', input: false, values: { cm: ['6', '8', '10', '12', '14'] } },
      { key: 'height', sourceLabel: 'HEIGHT', input: true, values: { cm: ['120cm', '130cm', '140cm', '150cm', '160cm'] } },
      { key: 'chest', sourceLabel: 'CHEST', input: true, values: { cm: ['64cm', '68cm', '72cm', '76cm', '80cm'] } },
      { key: 'waist', sourceLabel: 'WAIST', input: true, values: { cm: ['58cm', '60cm', '64cm', '68cm', '72cm'] } },
    ],
    notes: [],
  },

  // ───────────────────── JUNIOR GIRLS RACING SUITS ─────────────────────
  {
    id: 'girls-junior-lzr-racer-x',
    group: 'girls',
    model: 'Junior LZR Racer X',
    sourceTitle: 'JUNIOR LZR RACER X',
    kind: 'range',
    primary: 'hip',
    sizes: ['24', '26', '28', '30', '32', '34'],
    measurements: [
      {
        key: 'bodyLoop',
        sourceLabel: 'BODY LOOP',
        input: true,
        values: { cm: ['125-129cm', '130-134cm', '135-139cm', '140-144cm', '145-149cm', '150-154cm'] },
      },
      {
        key: 'chest',
        sourceLabel: 'CHEST',
        input: true,
        values: { cm: ['65-69cm', '70-74cm', '75-79cm', '80-84cm', '85-89cm', '90-93cm'] },
      },
      {
        key: 'waist',
        sourceLabel: 'WAIST',
        input: true,
        values: { cm: ['52-55cm', '56-59cm', '60-63cm', '64-68cm', '69-73cm', '74-77cm'] },
      },
      {
        key: 'hip',
        sourceLabel: 'HIP',
        input: true,
        values: { cm: ['71-75cm', '76-79cm', '80-83cm', '84-88cm', '89-93cm', '94-97cm'] },
      },
    ],
    notes: [HIP_NOTE],
  },
  {
    id: 'girls-junior-fastskin-endurance-plus',
    group: 'girls',
    model: 'Junior Fastskin Endurance+',
    sourceTitle: 'JUNIOR FASTSKIN ENDURANCE+',
    kind: 'point',
    // As published: the size row lists 24, 26, 28, 30, 32, 36 and the
    // first column (24) has no values.
    sizes: ['24', '26', '28', '30', '32', '36'],
    measurements: [
      { key: 'swimwearSize', sourceLabel: 'SWIMWEAR SIZE', input: false, values: { cm: [null, '6', '8', '10', '12', '14'] } },
      { key: 'height', sourceLabel: 'HEIGHT', input: true, values: { cm: [null, '120cm', '130cm', '140cm', '150cm', '160cm'] } },
      { key: 'chest', sourceLabel: 'CHEST', input: true, values: { cm: [null, '64cm', '68cm', '72cm', '76cm', '80cm'] } },
      { key: 'waist', sourceLabel: 'WAIST', input: true, values: { cm: [null, '58cm', '60cm', '64cm', '68cm', '72cm'] } },
    ],
    notes: [
      {
        source: '',
        ru: 'Для размера 24 значения в исходной таблице не указаны — таблица приведена так, как опубликована.',
      },
    ],
  },
];

export const SPEEDO_SOURCE: ChartSource = {
  label: 'Speedo Australia — Racing Size Chart',
  url: 'https://speedo.com.au/size-chart-racing-all.html',
};

const speedoCharts: SizeChart[] = speedoBase.map((c) => ({ ...c, brand: 'speedo', gear: 'racing', source: SPEEDO_SOURCE }));

export const sizeCharts: SizeChart[] = [...speedoCharts, ...arenaCharts];

export const measureYourselfNote = MEASURE_YOURSELF;

export const groupLabels: Record<ChartGroup, { ru: string; short: string }> = {
  men: { ru: 'Мужские', short: 'Мужской' },
  women: { ru: 'Женские', short: 'Женский' },
  boys: { ru: 'Мальчики', short: 'Мальчики' },
  girls: { ru: 'Девочки', short: 'Девочки' },
  kids: { ru: 'Детские', short: 'Детский' },
  unisex: { ru: 'Унисекс', short: 'Унисекс' },
};

export const gearLabels: Record<GearId, { ru: string; en: string }> = {
  racing: { ru: 'Стартовые костюмы', en: 'Racing suits' },
  swimwear: { ru: 'Купальники и плавки', en: 'Swimwear' },
  wetsuit: { ru: 'Гидрокостюмы', en: 'Wetsuits' },
  caps: { ru: 'Шапочки', en: 'Caps' },
  goggles: { ru: 'Очки', en: 'Goggles' },
  fins: { ru: 'Ласты', en: 'Fins' },
  training: { ru: 'Тренировочный инвентарь', en: 'Training gear' },
  accessories: { ru: 'Аксессуары', en: 'Accessories' },
};

export const measureLabels: Record<MeasureKey, { ru: string; short: string; en: string }> = {
  chest: { ru: 'Обхват груди', short: 'Грудь', en: 'Chest' },
  highBust: { ru: 'Обхват под подмышками', short: 'Верх груди', en: 'High bust' },
  underBust: { ru: 'Обхват под грудью', short: 'Под грудью', en: 'Under bust' },
  waist: { ru: 'Талия', short: 'Талия', en: 'Waist' },
  hip: { ru: 'Обхват бёдер', short: 'Бёдра', en: 'Hip' },
  bodyLoop: { ru: 'Body Loop', short: 'Body Loop', en: 'Body Loop' },
  height: { ru: 'Рост', short: 'Рост', en: 'Height' },
  swimwearSize: { ru: 'Размер купальника', short: 'Swimwear', en: 'Swimwear size' },
  ref: { ru: 'Другая система размеров', short: '', en: 'Size system' },
};

export const getChart = (id: string) => sizeCharts.find((c) => c.id === id);
export const chartHasInches = (chart: SizeChart) => chart.measurements.some((m) => !!m.values.in);
