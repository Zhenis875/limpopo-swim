import { gearList } from '../data/gear';
import { sizeCharts, type GearId } from '../data/sizeCharts';
import { ArrowRight, Illustration } from './Illustrations';
import { Reveal, SectionHead } from './ui';

const layout: Partial<Record<GearId, string>> = {
  racing: 'col-span-2 row-span-2',
  goggles: 'col-span-2',
  fins: 'col-span-2',
  training: 'col-span-2',
};

/** Kinds of gear → opens the size finder on the first table of that gear. */
export function GearSection({ onOpen }: { onOpen: (gear: GearId) => void }) {
  return (
    <section id="gear" aria-labelledby="gear-title" className="gutter py-20 sm:py-28">
      <div className="wrap">
        <SectionHead
          eyebrow="Что подбираем"
          title={<span id="gear-title">The Kit</span>}
          lead="Выберите, что нужно подобрать. Для каждого типа снаряжения — таблицы размеров брендов и расчёт по вашим меркам."
        />

        <div className="mt-12 grid auto-rows-[minmax(168px,auto)] grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 md:auto-rows-[minmax(190px,auto)]">
          {gearList.map((g, i) => {
            const charts = sizeCharts.filter((c) => c.gear === g.id);
            const brandCount = new Set(charts.map((c) => c.brand)).size;
            const ready = charts.length > 0;
            const featured = g.id === 'racing';
            const body = (
              <>
                <div className="relative z-[1] flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className={`display-narrow uppercase leading-tight ${featured ? 'text-[1.6rem] sm:text-[2.2rem]' : 'text-[1rem] sm:text-[1.15rem]'}`}>{g.title}</h3>
                    <p className={`mt-1 text-[0.86rem] ${featured ? 'text-on-deep-muted' : 'text-muted'}`}>{g.ru}</p>
                  </div>
                  {ready && (
                    <span
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-transform duration-500 ease-out-expo group-hover:translate-x-0.5 group-hover:-rotate-45 ${
                        featured ? 'bg-white text-[#0a2c66]' : 'bg-paper text-ink'
                      }`}
                    >
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  )}
                </div>

                <Illustration
                  name={g.illustration}
                  className={`pointer-events-none absolute transition-transform duration-700 ease-out-expo group-hover:scale-[1.06] ${
                    featured
                      ? 'bottom-[-6%] right-[-4%] h-[78%] text-white/90'
                      : g.id === 'goggles'
                        ? 'bottom-[-14%] right-[2%] h-[118%] text-accent'
                        : 'bottom-[-10%] right-[-8%] h-[72%] text-accent/90'
                  }`}
                />

                <div className="relative z-[1] mt-6">
                  {featured && <p className="max-w-[26ch] text-[0.95rem] text-on-deep-muted">{g.blurb}</p>}
                  <p
                    className={`eyebrow inline-flex rounded-full px-3 py-1.5 text-[0.68rem] ${featured ? 'mt-4 bg-white/12 text-on-deep' : 'bg-paper/80 text-muted backdrop-blur'}`}
                  >
                    {ready ? `${charts.length} ${plural(charts.length, 'таблица', 'таблицы', 'таблиц')} · ${brandCount} ${plural(brandCount, 'бренд', 'бренда', 'брендов')}` : 'Таблицы добавляются'}
                  </p>
                </div>
              </>
            );
            const cls = `${featured ? 'bg-deep text-on-deep' : 'lane-lines bg-mist text-ink'} group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[22px] p-5 text-left sm:p-6`;
            return (
              <Reveal key={g.id} delay={(i % 4) * 70} className={`${layout[g.id] ?? ''} min-w-0`}>
                {ready ? (
                  <button
                    type="button"
                    onClick={() => onOpen(g.id)}
                    className={`${cls} transition-[transform,box-shadow] duration-500 ease-out-expo hover:-translate-y-1 hover:shadow-[var(--shadow)]`}
                    aria-label={`${g.ru}: подобрать размер`}
                  >
                    {body}
                  </button>
                ) : (
                  <div className={cls}>{body}</div>
                )}
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function plural(n: number, one: string, few: string, many: string) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}
