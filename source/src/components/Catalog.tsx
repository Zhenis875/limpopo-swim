import { useEffect, useMemo, useRef } from 'react';
import type { CategoryId, Product } from '../commerce/types';
import { site, waLink } from '../config/site';
import { categories, getCategory } from '../data/categories';
import { staggerIn } from '../lib/hooks';
import { ChatIcon, Illustration } from './Illustrations';
import { ProductCard } from './ProductCard';
import { Reveal, SectionHead, Segmented } from './ui';

export type CatalogFilter = CategoryId | 'all';

export function Catalog({
  products,
  filter,
  onFilter,
  onFit,
  onTable,
}: {
  products: Product[];
  filter: CatalogFilter;
  onFilter: (f: CatalogFilter) => void;
  onFit: (chartId: string) => void;
  onTable: (chartId: string) => void;
}) {
  const gridRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  const visible = useMemo(() => (filter === 'all' ? products : products.filter((p) => p.category === filter)), [products, filter]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    staggerIn(gridRef.current);
  }, [filter]);

  const options = [
    { value: 'all' as CatalogFilter, label: 'Все' },
    ...categories.map((c) => ({ value: c.id as CatalogFilter, label: c.title })),
  ];

  const emptyCategory = filter !== 'all' && visible.length === 0 ? getCategory(filter) : null;
  const showsRacing = filter === 'all' || filter === 'racing-suits';

  return (
    <section id="catalog" aria-labelledby="catalog-title" className="gutter border-t border-line bg-paper py-20 sm:py-28">
      <div className="wrap">
        <SectionHead
          eyebrow="Каталог"
          title={<span id="catalog-title">Catalog</span>}
          lead="Выберите категорию. У стартовых костюмов — таблица размеров и подбор размера в один клик."
        />

        <Reveal className="mt-10">
          <Segmented idPrefix="cat" label="Категории каталога" options={options} value={filter} onChange={onFilter} scrollable size="sm" />
        </Reveal>

        {showsRacing && visible.length > 0 && (
          <p className="mt-6 flex max-w-3xl items-start gap-2 text-[0.9rem] text-muted">
            <span className="mt-[0.45rem] inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
            Карточки моделей построены по размерной сетке Speedo: размеры и главная мерка — из таблиц. Цену и наличие уточняйте у консультанта.
          </p>
        )}

        <div ref={gridRef} className="mt-8">
          {emptyCategory ? (
            <div key={emptyCategory.id} className="swap-in lane-lines grid items-center gap-8 overflow-hidden rounded-[26px] bg-mist p-6 sm:p-10 md:grid-cols-[1fr_auto]">
              <div className="min-w-0 max-w-xl">
                <p className="eyebrow text-accent">{emptyCategory.ru}</p>
                <h3 className="display mt-3 text-[clamp(1.6rem,4.5vw,2.8rem)]">{emptyCategory.title}</h3>
                <p className="mt-4 text-muted">
                  Ассортимент раздела скоро появится на сайте. Наличие, модели и цены уточняйте у консультанта — ответим в WhatsApp.
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <a
                    href={waLink(`Здравствуйте! Интересует раздел «${emptyCategory.title}» (${emptyCategory.ru}). Что есть в наличии?`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-solid"
                  >
                    <ChatIcon /> Спросить в WhatsApp
                  </a>
                  <span className="num select-all text-[0.95rem] text-ink">{site.whatsappDisplay}</span>
                </div>
              </div>
              <Illustration name={emptyCategory.illustration} className="mx-auto h-44 text-accent sm:h-56" />
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {visible.map((p) => (
                <ProductCard key={p.id} product={p} onFit={onFit} onTable={onTable} />
              ))}
            </div>
          )}
        </div>

        {filter === 'all' && (
          <div className="mt-6 flex flex-wrap gap-2">
            {categories
              .filter((c) => !products.some((p) => p.category === c.id))
              .map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onFilter(c.id)}
                  className="rounded-full border border-line px-3.5 py-2 text-[0.84rem] text-muted transition-colors hover:border-ink hover:text-ink"
                >
                  {c.title} · скоро
                </button>
              ))}
          </div>
        )}
      </div>
    </section>
  );
}
