export const site = {
  name: 'LIMPOPO SWIM',
  brand: 'LIMPOPO SPORT',
  description:
    'LIMPOPO SWIM — направление LIMPOPO SPORT: экипировка для плавания, стартовые костюмы, таблицы размеров и онлайн-подбор размера.',
  /** Public URL of the deployed site (used for canonical/OG tags at build time). */
  url: 'https://limpopo-swim.example',
  whatsapp: '77002284560',
  whatsappDisplay: '+7 700 228 45 60',
  sizeSource: {
    label: 'Speedo Australia — Racing Size Chart',
    url: 'https://speedo.com.au/size-chart-racing-all.html',
  },
} as const;

export const waLink = (text?: string) =>
  `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
