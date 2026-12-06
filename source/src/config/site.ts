export const site = {
  name: 'LIMPOPO SWIM',
  brand: 'LIMPOPO SPORT',
  description:
    'LIMPOPO SWIM — подбор размера для плавания: введите мерки, и сайт сверит их с официальными таблицами размеров брендов — стартовые костюмы, купальники и плавки.',
  /** Public URL of the deployed site (used for canonical/OG tags at build time). */
  url: 'https://limpopo-swim.example',
  whatsapp: '77002284560',
  whatsappDisplay: '+7 700 228 45 60',
} as const;

export const waLink = (text?: string) =>
  `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
