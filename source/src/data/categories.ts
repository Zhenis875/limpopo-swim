import type { CategoryId } from '../commerce/types';

export type IllustrationKey =
  | 'goggles'
  | 'racing'
  | 'cap'
  | 'swimwear'
  | 'training'
  | 'fins'
  | 'accessories'
  | 'bag';

export interface Category {
  id: CategoryId;
  title: string;
  ru: string;
  blurb: string;
  illustration: IllustrationKey;
}

export const categories: Category[] = [
  {
    id: 'racing-suits',
    title: 'Racing Swimsuits',
    ru: 'Стартовые костюмы',
    blurb: 'Модели LZR Racer X, LZR Racer Elite 2 и Junior — с таблицами размеров и подбором онлайн.',
    illustration: 'racing',
  },
  {
    id: 'goggles',
    title: 'Swimming Goggles',
    ru: 'Очки для плавания',
    blurb: 'Очки для тренировок в бассейне и стартов.',
    illustration: 'goggles',
  },
  { id: 'caps', title: 'Swim Caps', ru: 'Шапочки', blurb: 'Шапочки для тренировок и соревнований.', illustration: 'cap' },
  { id: 'fins', title: 'Fins', ru: 'Ласты', blurb: 'Тренировочные ласты для техники и скорости.', illustration: 'fins' },
  { id: 'swimwear', title: 'Swimwear', ru: 'Купальники и плавки', blurb: 'Купальники и плавки для регулярных тренировок.', illustration: 'swimwear' },
  {
    id: 'training',
    title: 'Training Equipment',
    ru: 'Тренировочный инвентарь',
    blurb: 'Доски, колобашки и инвентарь для работы над техникой.',
    illustration: 'training',
  },
  {
    id: 'accessories',
    title: 'Swimming Accessories',
    ru: 'Аксессуары',
    blurb: 'Зажимы для носа, беруши и мелочи для бассейна.',
    illustration: 'accessories',
  },
  { id: 'bags', title: 'Bags', ru: 'Сумки и рюкзаки', blurb: 'Сумки и рюкзаки для экипировки.', illustration: 'bag' },
];

export const getCategory = (id: CategoryId) => categories.find((c) => c.id === id)!;
