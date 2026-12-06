import { PoolCanvas } from './PoolCanvas';
import { ArrowRight } from './Illustrations';

const steps = ['Выберите снаряжение', 'Для кого', 'Введите мерки', 'Получите размер'];

export function Hero() {
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden text-on-deep"
      style={{ background: 'radial-gradient(120% 90% at 20% 30%, #0b3a86 0%, #072456 55%, #041638 100%)' }}
    >
      <PoolCanvas className="absolute inset-0 -z-10 h-full w-full" />
      {/* readability veil on the text side */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(3,14,38,.72)_0%,rgba(3,14,38,.38)_45%,rgba(3,14,38,0)_75%)]" />
      <div aria-hidden="true" className="lane-rope absolute inset-x-0 top-0" />
      <div aria-hidden="true" className="lane-rope absolute inset-x-0 bottom-0" />

      <div className="gutter">
        <div className="wrap pb-16 pt-16 sm:pb-24 sm:pt-24 lg:pb-28 lg:pt-28">
          <p className="eyebrow flex items-center gap-3 text-on-deep-muted" style={{ animation: 'menuIn .8s cubic-bezier(.16,1,.3,1) both' }}>
            <span className="inline-block h-px w-8 bg-current" /> Подбор размера для плавания
          </p>
          <h1
            id="hero-title"
            className="display mt-6 text-[clamp(2.15rem,9.4vw,7.6rem)] leading-[0.88]"
            style={{ animation: 'menuIn 1s cubic-bezier(.16,1,.3,1) 80ms both' }}
          >
            Найдите
            <br />
            свой размер
          </h1>
          <p
            className="mt-7 max-w-[34rem] text-[1.06rem] leading-relaxed text-white/85 sm:text-[1.15rem]"
            style={{ animation: 'menuIn 1s cubic-bezier(.16,1,.3,1) 160ms both' }}
          >
            Выберите, что нужно подобрать, введите мерки — сайт сверит их с официальными таблицами брендов. Если таблица не даёт однозначного ответа, вы увидите это, а не догадку.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row" style={{ animation: 'menuIn 1s cubic-bezier(.16,1,.3,1) 240ms both' }}>
            <a href="#find-your-size" className="btn btn-light">
              Подобрать размер <ArrowRight />
            </a>
            <a href="#size-guide" className="btn btn-outline-light">
              Таблицы размеров
            </a>
          </div>

          <ol className="mt-14 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-5 border-t border-white/20 pt-6 sm:mt-20 sm:grid-cols-4" aria-label="Как это работает">
            {steps.map((t, i) => (
              <li key={t} className="min-w-0">
                <span className="num text-[1.5rem] font-medium leading-none sm:text-[1.9rem]">{String(i + 1).padStart(2, '0')}</span>
                <span className="mt-2 block text-[0.86rem] leading-snug text-on-deep-muted sm:text-[0.9rem]">{t}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
