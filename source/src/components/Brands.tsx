import { brandCharts, brands } from '../data/brands';
import { gearLabels, type GearId } from '../data/sizeCharts';
import { plural } from '../lib/plural';
import { Reveal, SectionHead } from './ui';

const host = (url: string) => new URL(url).hostname.replace(/^www\./, '');

/** Every brand the shop carries for swimming, and what the site has for it. */
export function Brands({ onOpen }: { onOpen: (brandId: string) => void }) {
  const ready = brands.filter((b) => brandCharts(b.id).length > 0);
  const pending = brands.filter((b) => brandCharts(b.id).length === 0);
  return (
    <section id="brands" aria-labelledby="brands-title" className="gutter border-t border-line bg-mist py-20 sm:py-28">
      <div className="wrap">
        <SectionHead
          eyebrow="Бренды"
          title={<span id="brands-title">Бренды магазина</span>}
          lead="Таблицы добавляются бренд за брендом — только те, что опубликованы на официальных сайтах. Если у бренда нет таблицы для плавания, мы её не придумываем."
        />

        <ul className="mt-12 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {ready.map((b, i) => {
            const charts = brandCharts(b.id);
            const gears = Array.from(new Set(charts.map((c) => c.gear))) as GearId[];
            const sources = Array.from(new Set(charts.map((c) => host(c.source.url))));
            return (
              <Reveal as="li" key={b.id} delay={(i % 3) * 50} className="min-w-0">
                <button
                  type="button"
                  onClick={() => onOpen(b.id)}
                  className="block h-full w-full rounded-[20px] border border-line bg-paper p-5 text-left transition-[transform,box-shadow,border-color] duration-500 ease-out-expo hover:-translate-y-1 hover:border-muted hover:shadow-[var(--shadow)]"
                >
                  <span className="display-narrow block text-[1.4rem] uppercase leading-tight sm:text-[1.6rem]">{b.name}</span>
                  <span className="mt-3 block min-w-0 text-[0.88rem] text-muted">
                    <span className="eyebrow mb-1.5 inline-flex rounded-full bg-info-bg px-2.5 py-1 text-[0.68rem] text-info">
                      {charts.length} {plural(charts.length, 'таблица', 'таблицы', 'таблиц')}
                    </span>
                    <span className="block">{gears.map((g) => gearLabels[g].ru).join(' · ')}</span>
                    <span className="mt-1 block opacity-80">{sources.join(', ')}</span>
                  </span>
                </button>
              </Reveal>
            );
          })}
        </ul>

        {pending.length > 0 && (
          <Reveal className="mt-10">
            <h3 className="eyebrow text-muted">Таблицы добавляются</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {pending.map((b) => (
                <li key={b.id} className="rounded-full border border-dashed border-line bg-paper/60 px-4 py-2 text-[0.92rem] text-muted">
                  {b.name}
                </li>
              ))}
            </ul>
          </Reveal>
        )}
      </div>
    </section>
  );
}
