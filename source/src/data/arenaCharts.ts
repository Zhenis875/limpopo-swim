/**
 * Arena size charts.
 *
 * Source: Arena official size guides
 *   men:   https://www.arenasport.com/en_uk/size-guide/men
 *   women: https://www.arenasport.com/en_no/size-guide/women
 *
 * Values are copied verbatim from the pages (cm, as labelled there). Only
 * swimming tables are included; Arena's sportswear, underwear and bra tables
 * are not part of this site. A cell the page prints with an obvious slip is
 * kept as printed and flagged in the chart notes.
 */
import type { SizeChart } from './sizeCharts';

const MEN_SOURCE = { label: 'Arena — Size guide · Men', url: 'https://www.arenasport.com/en_uk/size-guide/men' };
const WOMEN_SOURCE = { label: 'Arena — Size guide · Women', url: 'https://www.arenasport.com/en_no/size-guide/women' };

const BETWEEN_NOTE = {
  source: 'For a more comfortable fit or if you are in between two sizes, we suggest you to go up to the larger size.',
  ru: 'Для более комфортной посадки или если вы между двумя размерами, Arena советует взять больший размер.',
};

/** Other size systems printed under the main size row. */
const ref = (sourceLabel: string, cells: string[]) => ({ key: 'ref' as const, sourceLabel, input: false, values: { cm: cells } });

export const arenaCharts: SizeChart[] = [
  // ───────────────────────── MEN ─────────────────────────
  {
    id: 'arena-men-race-suits',
    brand: 'arena',
    gear: 'racing',
    group: 'men',
    model: 'Race suits',
    sourceTitle: 'RACE SUITS',
    sizeLabel: 'INTERNATIONAL SIZE',
    kind: 'range',
    sizes: ['55', '60', '65', '70', '75', '80', '85'],
    measurements: [
      { key: 'waist', sourceLabel: 'WAIST (cm)', input: true, values: { cm: ['65-70', '70-75', '75-80', '80-85', '85-90', '90-95', '95-100'] } },
      { key: 'hip', sourceLabel: 'HIPS (cm)', input: true, values: { cm: ['80-85', '85-90', '90-95', '95-100', '100-105', '105-110', '110-115'] } },
      ref('FRANCE', ['55', '60', '65', '70', '75', '80', '85']),
      ref('ITALY', ['36', '38', '40', '42', '44', '46', '48']),
      ref('GERMANY', ['00', '0', '1', '2', '3', '4', '5']),
      ref('UK', ['22', '24', '26', '28', '30', '32', '34']),
      ref('US', ['22', '24', '26', '28', '30', '32', '34']),
      ref('AUSTRALIA', ['4', '6', '8', '10', '12', '14', '16']),
    ],
    notes: [],
    source: MEN_SOURCE,
  },
  {
    id: 'arena-men-swimwear-elasticated',
    brand: 'arena',
    gear: 'swimwear',
    group: 'men',
    model: 'Swimwear and beachwear (elasticated)',
    sourceTitle: 'SWIMWEAR AND BEACHWEAR (ELASTICATED)',
    sizeLabel: 'INTERNATIONAL SIZE',
    kind: 'point',
    sizes: ['65', '70', '75', '80', '85', '90', '95', '100', '105', '110'],
    measurements: [
      { key: 'height', sourceLabel: 'HEIGHT (cm)', input: true, values: { cm: ['165', '166', '168', '172', '178', '180', '182', '184', '186', '188'] } },
      { key: 'chest', sourceLabel: 'CHEST (cm)', input: true, values: { cm: ['84', '88', '90', '95', '100', '105', '110', '115', '120', '125'] } },
      { key: 'waist', sourceLabel: 'WAIST (cm)', input: true, values: { cm: ['69', '73', '75', '80', '85', '90', '95', '100', '105', '110'] } },
      { key: 'hip', sourceLabel: 'HIPS (cm)', input: true, values: { cm: ['84', '88', '90', '95', '100', '105', '110', '115', '120', '125'] } },
      ref('FRANCE', ['65', '70', '75', '80', '85', '90', '95', '100', '105', '110']),
      ref('ITALY', ['40', '42', '44', '46', '48', '50', '52', '54', '56', '58']),
      ref('GERMANY', ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']),
      ref('UK', ['26', '28', '30', '32', '34', '36', '38', '40', '42', '44']),
      ref('US', ['26', '28', '30', '32', '34', '36', '38', '40', '42', '44']),
      ref('AUSTRALIA', ['8', '10', '12', '14', '16', '18', '20', '22', '24', '26']),
    ],
    notes: [],
    source: MEN_SOURCE,
  },
  {
    id: 'arena-men-beachwear-non-elasticated',
    brand: 'arena',
    gear: 'swimwear',
    group: 'men',
    model: 'Beachwear (non elasticated)',
    sourceTitle: 'BEACHWEAR (NON ELASTICATED)',
    sizeLabel: 'INTERNATIONAL SIZE',
    kind: 'point',
    sizes: ['S', 'M', 'L', 'XL', 'XXL', '3XL'],
    measurements: [
      { key: 'height', sourceLabel: 'HEIGHT (cm)', input: true, values: { cm: ['172', '178', '180', '182', '184', '186'] } },
      { key: 'chest', sourceLabel: 'CHEST (cm)', input: true, values: { cm: ['95', '100', '105', '110', '115', '120'] } },
      { key: 'waist', sourceLabel: 'WAIST (cm)', input: true, values: { cm: ['80', '85', '90', '95', '100', '105'] } },
      { key: 'hip', sourceLabel: 'HIPS (cm)', input: true, values: { cm: ['95', '100', '105', '110', '115', '120'] } },
      ref('FRANCE', ['S', 'M', 'L', 'XL', 'XXL', '3XL']),
      ref('ITALY', ['S', 'M', 'L', 'XL', 'XXL', '3XL']),
      ref('GERMANY', ['S', 'M', 'L', 'XL', 'XXL', '3XL']),
      ref('UK', ['S', 'M', 'L', 'XL', 'XXL', '3XL']),
      ref('US', ['XS', 'S', 'M', 'L', 'XL', 'XXL']),
      ref('AUSTRALIA', ['S', 'M', 'L', 'XL', 'XXL', '3XL']),
    ],
    notes: [],
    source: MEN_SOURCE,
  },

  // ───────────────────────── WOMEN ─────────────────────────
  {
    id: 'arena-women-race-suits',
    brand: 'arena',
    gear: 'racing',
    group: 'women',
    model: 'Race suits',
    sourceTitle: 'RACE SUITS',
    sizeLabel: 'INTERNATIONAL SIZE',
    kind: 'range',
    sizes: ['28', '30', '32', '34', '36', '38', '40'],
    measurements: [
      { key: 'chest', sourceLabel: 'FULL BUST (cm)', input: true, values: { cm: ['78-84', '84-89', '89-94', '94-98', '98-102', '102-106', '106-108'] } },
      { key: 'waist', sourceLabel: 'WAIST (cm)', input: true, values: { cm: ['62-66', '66-70', '70-74', '74-78', '78-82', '82-86', '86-88'] } },
      { key: 'hip', sourceLabel: 'HIPS (cm)', input: true, values: { cm: ['80-85', '85-90', '90-95', '95-100', '100-105', '105-110', '110-115'] } },
      { key: 'bodyLoop', sourceLabel: 'TORSO LOOP (cm)', input: true, values: { cm: ['136-143', '146-153', '156-163', '166-173', '171-178', '176-183', '181-186'] } },
      ref('FRANCE', ['28', '30', '32', '34', '36', '38', '40']),
      ref('ITALY', ['32', '34', '36', '38', '40', '42', '44']),
      ref('GERMANY', ['26', '28', '30', '32', '34', '36', '38']),
      ref('UK', ['22', '24', '26', '28', '30', '32', '34']),
      ref('US', ['22', '24', '26', '28', '30', '32', '34']),
      ref('AUSTRALIA', ['0', '2', '4', '6', '8', '10', '12']),
    ],
    notes: [BETWEEN_NOTE],
    betweenRule: BETWEEN_NOTE,
    source: WOMEN_SOURCE,
  },
  {
    id: 'arena-women-powerskin-primo',
    brand: 'arena',
    gear: 'racing',
    group: 'women',
    model: 'Powerskin Primo',
    sourceTitle: 'POWERSKIN PRIMO SIZE CHART',
    sizeLabel: 'INTERNATIONAL SIZE',
    kind: 'range',
    sizes: ['28', '30', '30LT', '32', '32LT', '34', '34LT', '36', '38', '40'],
    measurements: [
      { key: 'chest', sourceLabel: 'FULL BUST (cm)', input: true, values: { cm: ['78-84', '84-89', '84-89', '89-94', '89-94', '94-98', '94-98', '98-102', '102-106', '106-110'] } },
      { key: 'waist', sourceLabel: 'WAIST (cm)', input: true, values: { cm: ['62-66', '66-70', '66-70', '70-74', '70-74', '74-78', '74-78', '78-82', '82-86', '86-90'] } },
      { key: 'hip', sourceLabel: 'HIPS (cm)', input: true, values: { cm: ['80-85', '85-90', '85-90', '90-95', '90-95', '95-100', '95-100', '100-105', '105-110', '110-115'] } },
      { key: 'bodyLoop', sourceLabel: 'TORSO LOOP (cm)', input: true, values: { cm: ['136-143', '143-148', '149-154', '154-159', '160-165', '165-170', '171-176', '171-178', '176-183', '181-188'] } },
      ref('FRANCE', ['28', '30', '30LT', '32', '32LT', '34', '34LT', '36', '38', '40']),
      ref('ITALY', ['32', '34', '34LT', '36', '36LT', '38', '38LT', '40', '42', '44']),
      ref('GERMANY', ['26', '28', '28LT', '30', '30LT', '32', '32LT', '34', '36', '38']),
      ref('UK', ['22', '24', '24LT', '26', '26LT', '28', '28LT', '30', '32', '34']),
      ref('US', ['22', '24', '24LT', '26', '26LT', '28', '28LT', '30', '32', '34']),
      ref('AUSTRALIA', ['0', '2', '2LT', '4', '4LT', '6', '6LT', '8', '10', '12']),
    ],
    notes: [BETWEEN_NOTE],
    betweenRule: BETWEEN_NOTE,
    source: WOMEN_SOURCE,
  },
  {
    id: 'arena-women-swimwear',
    brand: 'arena',
    gear: 'swimwear',
    group: 'women',
    model: 'Swimwear, beachwear and shaping swimwear',
    sourceTitle: 'SWIMWEAR, BEACHWEAR AND SHAPING SWIMWEAR',
    sizeLabel: 'INTERNATIONAL SIZE',
    kind: 'point',
    sizes: ['32', '34', '36', '38', '40', '42', '44', '46', '48', '50', '52', '54'],
    measurements: [
      { key: 'height', sourceLabel: 'HEIGHT (cm)', input: true, values: { cm: ['163', '165', '166', '168', '170', '172', '174', '176', '178', '178', '178', '180'] } },
      { key: 'highBust', sourceLabel: 'HIGH BUST (cm)', input: true, values: { cm: ['70', '75', '80', '85', '90', '95', '100', '105', '110', '115', '120', '125'] } },
      { key: 'chest', sourceLabel: 'FULL BUST (cm)', input: true, values: { cm: ['75', '80', '85', '90', '95', '100', '105', '110', '115', '120', '125', '130'] } },
      { key: 'waist', sourceLabel: 'WAIST (cm)', input: true, values: { cm: ['58', '63', '65', '70', '75', '80', '85', '90', '95', '100', '105', '110'] } },
      { key: 'hip', sourceLabel: 'HIPS (cm)', input: true, values: { cm: ['87', '88', '90', '95', '100', '105', '110', '115', '120', '125', '130', '135'] } },
      ref('FRANCE', ['32', '34', '36', '38', '40', '42', '44', '46', '48', '50', '52', '54']),
      ref('ITALY', ['36', '38', '40', '42', '44', '46', '48', '50', '52', '54', '56', '58']),
      ref('GERMANY', ['30', '32', '34', '36', '38', '40', '42', '44', '46', '48', '50', '52']),
      ref('UK', ['26', '28', '30', '32', '34', '36', '38', '40', '42', '44', '46', '48']),
      ref('US', ['26', '28', '30', '32', '34', '36', '38', '40', '42', '44', '46', '48']),
      ref('AUSTRALIA', ['12-13*', '14-15*', '6', '8', '10', '12', '14', '16', '18', '20', '22', '24']),
    ],
    notes: [
      BETWEEN_NOTE,
      { source: '', ru: 'Звёздочки в строке Australia напечатаны на странице Arena без пояснения — значения показаны как опубликованы.' },
    ],
    betweenRule: BETWEEN_NOTE,
    source: WOMEN_SOURCE,
  },
  {
    id: 'arena-women-rule-breaker-bikini',
    brand: 'arena',
    gear: 'swimwear',
    group: 'women',
    model: 'Rule Breaker bikini',
    sourceTitle: 'RULE BREAKER BIKINI',
    sizeLabel: 'INTERNATIONAL SIZE',
    kind: 'range',
    sizes: ['XXS', 'XS', 'S', 'M', 'L', 'XL'],
    measurements: [
      { key: 'chest', sourceLabel: 'FULL BUST (cm)', input: true, values: { cm: ['73-77', '78-82', '83-87', '88-92', '93-97', '98-10'] } },
      { key: 'hip', sourceLabel: 'HIPS (cm)', input: true, values: { cm: ['83-87', '88-92', '93-97', '98-102', '103-107', '108-112'] } },
    ],
    notes: [
      BETWEEN_NOTE,
      {
        source: '',
        ru: 'В исходной таблице для размера XL обхват груди напечатан как «98-10» — похоже на опечатку. Значение показано как на странице Arena и в расчёте не используется.',
      },
    ],
    betweenRule: BETWEEN_NOTE,
    source: WOMEN_SOURCE,
  },
  {
    id: 'arena-women-plus-size',
    brand: 'arena',
    gear: 'swimwear',
    group: 'women',
    model: 'Plus size',
    sourceTitle: 'PLUS SIZE',
    sizeLabel: 'INTERNATIONAL SIZE',
    kind: 'range',
    sizes: ['1X', '2X', '3X'],
    measurements: [
      { key: 'chest', sourceLabel: 'FULL BUST (cm)', input: true, values: { cm: ['115-125', '125-135', '135-145'] } },
      { key: 'waist', sourceLabel: 'WAIST (cm)', input: true, values: { cm: ['100-110', '110-120', '120-130'] } },
      { key: 'hip', sourceLabel: 'HIPS (cm)', input: true, values: { cm: ['120-130', '130-140', '140-150'] } },
      ref('FRANCE', ['50-52', '54-56', '58-60']),
      ref('ITALY', ['54-56', '58-60', '62-64']),
      ref('GERMANY', ['48-50', '52-54', '56-58']),
      ref('UK', ['44-46', '48-50', '52-54']),
      ref('US', ['16W-18W', '20W-22W', '24W-26W']),
      ref('AUSTRALIA', ['20-22', '24-26', '28-30']),
    ],
    notes: [BETWEEN_NOTE],
    betweenRule: BETWEEN_NOTE,
    source: WOMEN_SOURCE,
  },
];
