import type { CategoryId } from '../commerce/types';
import { categories } from '../data/categories';
import { ArrowRight, Illustration } from './Illustrations';
import { Reveal, SectionHead } from './ui';

const layout: Record<CategoryId, string> = {
  'racing-suits': 'col-span-2 row-span-2 md:col-span-2 md:row-span-2',
  goggles: 'col-span-2 md:col-span-2',
  caps: '',
  fins: '',
  swimwear: '',
  training: '',
  accessories: '',
  bags: '',
};

export function Collection({ counts, onOpen }: { counts: Partial<Record<CategoryId, number>>; onOpen: (id: CategoryId) => void }) {
  return (
    <section id="collection" aria-labelledby="collection-title" className="gutter py-20 sm:py-28">
      <div className="wrap">
        <SectionHead
          eyebrow="Коллекция · 8 категорий"
          title={<span id="collection-title">The Kit</span>}
          lead="Всё для бассейна в одном месте — от очков и шапочки до стартового костюма и сумки для экипировки."
        />

        <div className="mt-12 grid auto-rows-[minmax(168px,auto)] grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 md:auto-rows-[minmax(210px,auto)]">
          {categories.map((c, i) => {
            const featured = c.id === 'racing-suits';
            const count = counts[c.id] ?? 0;
            return (
              <Reveal key={c.id} delay={(i % 4) * 70} className={`${layout[c.id]} min-w-0`}>
                <button
                  type="button"
                  onClick={() => onOpen(c.id)}
                  className={`group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[22px] p-5 text-left transition-[transform,box-shadow] duration-500 ease-out-expo hover:-translate-y-1 hover:shadow-[var(--shadow)] sm:p-6 ${
                    featured ? 'bg-deep text-on-deep' : 'lane-lines bg-mist text-ink'
                  }`}
                >
                  <div className="relative z-[1] flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className={`display-narrow uppercase leading-tight ${featured ? 'text-[1.6rem] sm:text-[2.2rem]' : 'text-[1rem] sm:text-[1.15rem]'}`}>{c.title}</h3>
                      <p className={`mt-1 text-[0.86rem] ${featured ? 'text-on-deep-muted' : 'text-muted'}`}>{c.ru}</p>
                    </div>
                    <span
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-transform duration-500 ease-out-expo group-hover:translate-x-0.5 group-hover:-rotate-45 ${
                        featured ? 'bg-white text-[#0a2c66]' : 'bg-paper text-ink'
                      }`}
                    >
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>

                  <Illustration
                    name={c.illustration}
                    className={`pointer-events-none absolute transition-transform duration-700 ease-out-expo group-hover:scale-[1.06] ${
                      featured
                        ? 'bottom-[-6%] right-[-4%] h-[78%] text-white/90'
                        : c.id === 'goggles'
                          ? 'bottom-[-14%] right-[2%] h-[118%] text-accent'
                          : 'bottom-[-10%] right-[-8%] h-[72%] text-accent/90'
                    }`}
                  />

                  <div className="relative z-[1] mt-6">
                    {featured ? (
                      <>
                        <p className="max-w-[24ch] text-[0.95rem] text-on-deep-muted">{c.blurb}</p>
                        <p className="eyebrow mt-4 inline-flex rounded-full bg-white/12 px-3 py-1.5 text-on-deep">{count} в каталоге · Size guide</p>
                      </>
                    ) : (
                      <p className="eyebrow inline-flex rounded-full bg-paper/80 px-2.5 py-1 text-[0.68rem] text-muted backdrop-blur">
                        {count ? `${count} в каталоге` : 'Скоро на сайте'}
                      </p>
                    )}
                  </div>
                </button>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
