import { discountPercent, formatMoney, type Product } from '../commerce/types';
import { ArrowRight, RulerIcon, SuitIllustration } from './Illustrations';

export function ProductCard({
  product,
  onFit,
  onTable,
}: {
  product: Product;
  onFit?: (chartId: string) => void;
  onTable?: (chartId: string) => void;
}) {
  const discount = discountPercent(product.price);
  const photo = product.images[0];

  return (
    <article data-stagger className="group flex min-w-0 flex-col overflow-hidden rounded-[22px] border border-line bg-paper transition-[transform,box-shadow,border-color] duration-500 ease-out-expo hover:-translate-y-1 hover:border-transparent hover:shadow-[var(--shadow)]">
      {/* Image plate */}
      <div className="lane-lines relative aspect-[4/4.2] max-w-full overflow-hidden bg-mist">
        {photo ? (
          <img src={photo} alt={product.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]" />
        ) : (
          product.illustration && (
            <SuitIllustration
              kind={product.illustration}
              className="absolute left-1/2 top-[8%] h-[80%] -translate-x-1/2 text-accent transition-transform duration-700 ease-out-expo group-hover:scale-[1.05]"
            />
          )
        )}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3.5">
          {product.badge && <span className="eyebrow rounded-full bg-paper/85 px-2.5 py-1 text-[0.6rem] text-muted backdrop-blur">{product.badge}</span>}
          {discount != null && <span className="num rounded-full bg-deep px-2.5 py-1 text-[0.75rem] font-semibold text-on-deep">−{discount}%</span>}
        </div>
        {product.plateFigure && (
          <div className="absolute bottom-3.5 left-3.5">
            <span className="eyebrow block text-[0.68rem] text-muted">Размеры</span>
            <span className="num text-[1.35rem] font-semibold leading-none text-ink">{product.plateFigure}</span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <p className="eyebrow text-accent">{product.eyebrow}</p>
        <h3 className="display-narrow mt-1.5 text-[1.3rem] uppercase leading-tight">{product.name}</h3>

        <dl className="mt-4 grid gap-2 border-t border-line pt-4 text-[0.86rem]">
          {product.specs.map((s) => (
            <div key={s.label} className="grid grid-cols-[7.5rem_1fr] gap-3">
              <dt className="text-muted">{s.label}</dt>
              <dd className="min-w-0 font-medium">{s.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-auto pt-5">
          <div className="mb-4 flex items-baseline gap-3">
            {product.price ? (
              <>
                <span className="num text-[1.2rem] font-semibold">{formatMoney(product.price.current)}</span>
                {product.price.compareAt && discount != null && (
                  <span className="num text-[0.9rem] text-muted line-through">{formatMoney(product.price.compareAt)}</span>
                )}
              </>
            ) : (
              <span className="text-[0.95rem] font-medium text-muted">Цена по запросу</span>
            )}
          </div>
          {product.sizeChartId && (
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn btn-solid btn-sm flex-1" onClick={() => onFit?.(product.sizeChartId!)}>
                Подобрать размер <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => onTable?.(product.sizeChartId!)} aria-label={`Таблица размеров ${product.name}, ${product.eyebrow}`}>
                <RulerIcon /> Таблица
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
