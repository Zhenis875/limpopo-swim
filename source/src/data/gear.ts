import type { GearId } from './sizeCharts';

export type IllustrationKey = 'goggles' | 'racing' | 'cap' | 'swimwear' | 'training' | 'fins' | 'accessories' | 'bag';

export interface GearInfo {
  id: GearId;
  title: string;
  ru: string;
  blurb: string;
  illustration: IllustrationKey;
}

/** Kinds of swimming gear the site helps to size. */
export const gearList: GearInfo[] = [
  { id: 'racing', title: 'Racing Suits', ru: 'Стартовые костюмы', blurb: 'Размер определяют обхваты тела; у каждой модели своя таблица.', illustration: 'racing' },
  { id: 'swimwear', title: 'Swimwear', ru: 'Купальники и плавки', blurb: 'Купальники, плавки и шорты по таблицам брендов.', illustration: 'swimwear' },
  { id: 'caps', title: 'Swim Caps', ru: 'Шапочки', blurb: 'Шапочки по таблицам брендов.', illustration: 'cap' },
  { id: 'goggles', title: 'Goggles', ru: 'Очки', blurb: 'Очки: рекомендации брендов по посадке.', illustration: 'goggles' },
  { id: 'fins', title: 'Fins', ru: 'Ласты', blurb: 'Ласты по таблицам брендов.', illustration: 'fins' },
  { id: 'training', title: 'Training Gear', ru: 'Тренировочный инвентарь', blurb: 'Инвентарь, который выбирают по размеру.', illustration: 'training' },
];
