import { brandCharts, brands } from '../data/brands';
import { gearLabels, type GearId } from '../data/sizeCharts';
import { Reveal, SectionHead } from './ui';

const host = (url: string) => new URL(url).hostname.replace(/^www\./, '');

/** Every brand the shop carries for swimming, and what the site has for it. */
export function Brands({ onOpen }: { onOpen: (brandId: string) => void }) {
  return (
    <section id="brands" aria-labelledby="brands-title" className="gutter border-t border-line bg-mist py-20 sm:py-28">
      <div className="wrap">
        <SectionHead
          eyebrow="Бренды магазина"
          title={<span id="brands-title">Brands</span>}
          lead="Таблицы добавляются бренд за брендом — только те, что опубликованы на официальных сайтах. Если у бренда нет таблицы для плавания, мы её не придумываем."
        />

        <ul className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {brands.map((b, i) => {
            const charts = brandCharts(b.id);
            const ready = charts.length > 0;
            const gears = Array.from(new Set(charts.map((c) => c.gear))) as GearId[];
            const sources = Array.from(new Set(charts.map((c) => host(c.source.url))));
            const inner = (
              <>
                <span className="display-narrow block text-[1.25rem] uppercase leading-tight sm:text-[1.5rem]">{b.name}</span>
                {ready ? (
                  <span className="mt-3 block min-w-0 text-[0.84rem] text-muted">
                    <span className="eyebrow mb-1.5 inline-flex rounded-full bg-info-bg px-2.5 py-1 text-[0.68rem] text-info">Таблицы размеров</span>
                    <span className="block">{gears.map((g) => gearLabels[g].ru).join(' · ')}</span>
                    <span className="mt-1 block opacity-80">{sources.join(', ')}</span>
                  </span>
                ) : (
                  <span className="mt-3 block text-[0.84rem] text-muted">Таблицы добавляются</span>
                )}
              </>
            );
            return (
              <Reveal as="li" key={b.id} delay={(i % 4) * 50} className="min-w-0">
                {ready ? (
                  <button
                    type="button"
                    onClick={() => onOpen(b.id)}
                    className="block h-full w-full rounded-[20px] border border-line bg-paper p-5 text-left transition-[transform,box-shadow,border-color] duration-500 ease-out-expo hover:-translate-y-1 hover:border-muted hover:shadow-[var(--shadow)]"
                  >
                    {inner}
                  </button>
                ) : (
                  <div className="h-full rounded-[20px] border border-dashed border-line bg-paper/60 p-5">{inner}</div>
                )}
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
