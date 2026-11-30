import { useEffect, useState } from 'react';
import { waterMotion } from '../lib/waterMotion';
import { Logo } from './Logo';

/**
 * Sensor check for the tilting logo water. Shown only at #tilt-test, e.g.
 * https://<site>/#tilt-test — lets a visitor see what their phone reports.
 */

const HASH = '#tilt-test';

const permissionText: Record<string, string> = {
  'not-needed': 'не требуется',
  'not-asked': 'ещё не запрошено — коснитесь кнопки',
  asking: 'запрашивается…',
  granted: 'разрешено',
  denied: 'запрещено',
  error: 'не удалось — коснитесь кнопки ещё раз',
};
const sourceText: Record<string, string> = {
  none: 'нет данных',
  gravity: 'сила тяжести (devicemotion)',
  orientation: 'ориентация (deviceorientation)',
};

export function TiltDebug() {
  const [visible, setVisible] = useState(false);
  const [, setTick] = useState(0);

  useEffect(() => {
    const check = () => setVisible(window.location.hash === HASH);
    check();
    window.addEventListener('hashchange', check);
    return () => window.removeEventListener('hashchange', check);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const off = waterMotion.onDebug(() => setTick((n) => n + 1));
    const id = window.setInterval(() => setTick((n) => n + 1), 500);
    return () => {
      off();
      window.clearInterval(id);
    };
  }, [visible]);

  if (!visible) return null;
  const d = waterMotion.debug;
  const rows: [string, string][] = [
    ['Защищённое соединение', window.isSecureContext ? 'да' : 'нет'],
    ['«Уменьшение движения»', d.reduceMotion ? 'включено (вода без раскачки)' : 'выключено'],
    ['Нужно разрешение (iPhone)', d.needsPermission ? 'да' : 'нет'],
    ['Разрешение', permissionText[d.permission] ?? d.permission],
    ['Событий движения', String(d.motionEvents)],
    ['Событий ориентации', String(d.orientationEvents)],
    ['Источник наклона', sourceText[d.source] ?? d.source],
    ['Гравитация x / y', d.gx == null ? '—' : `${d.gx} / ${d.gy}`],
    ['Наклон gamma / beta', d.gamma == null ? '—' : `${d.gamma}° / ${d.beta}°`],
    ['Цель / угол воды', `${d.target.toFixed(1)}° / ${d.angle.toFixed(1)}°`],
  ];
  if (d.lastError) rows.push(['Ошибка', d.lastError]);

  return (
    <div
      role="dialog"
      aria-label="Проверка датчика наклона"
      className="fixed inset-x-3 bottom-3 z-[80] max-h-[80vh] overflow-auto rounded-2xl border border-line bg-paper p-4 text-ink shadow-[0_18px_60px_-20px_rgba(10,16,25,0.45)] sm:inset-x-auto sm:right-4 sm:w-[380px]"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow text-accent">Проверка наклона</p>
        <button
          type="button"
          onClick={() => {
            history.replaceState(null, '', window.location.pathname + window.location.search);
            setVisible(false);
          }}
          className="text-[0.85rem] text-muted underline underline-offset-4"
        >
          Закрыть
        </button>
      </div>
      <Logo className="mt-4 w-full max-w-[260px]" />
      <button
        type="button"
        onClick={() => waterMotion.requestPermission(true)}
        className="mt-4 w-full rounded-full bg-deep px-4 py-3 text-[0.92rem] font-medium text-on-deep"
      >
        Включить датчик наклона
      </button>
      <dl className="mt-4 grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-x-3 gap-y-1.5 text-[0.82rem]">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-muted">{k}</dt>
            <dd className="num break-words">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-[0.78rem] leading-snug text-muted">Сделайте снимок экрана этой панели, если вода в логотипе не двигается при наклоне.</p>
    </div>
  );
}
