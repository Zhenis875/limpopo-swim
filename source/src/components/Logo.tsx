import { useEffect, useId, useRef, type CSSProperties } from 'react';
import logoUrl from '../assets/limpopo-logo.webp';
import { waterMotion } from '../lib/waterMotion';

/**
 * LIMPOPO logo, swim edition.
 *
 * The letter shapes come straight from the supplied logo file, used as a
 * mask (its alpha channel), so the outline is exactly the original. Only the
 * fill changes: graphite letters with pool water inside. The water rises when
 * the page loads, its surface moves, it rises higher on hover, and it sloshes
 * when the logo is tapped (see lib/waterMotion.ts).
 *
 * `variant="original"` shows the supplied logo untouched.
 */

const W = 576; // logo pixels: 960 × 235 scaled by 0.6 (ratio kept)
const H = 141;
const WAVELENGTH = 96; // 6 waves per logo width → seamless loop
const AMP = 5;

function wavePath(): string {
  // Wide enough to stay covered while the surface tilts and scrolls.
  const x0 = -3 * WAVELENGTH;
  const x1 = W * 2 + 3 * WAVELENGTH;
  let d = `M${x0} 0`;
  for (let x = x0; x < x1; x += WAVELENGTH) {
    const q = WAVELENGTH / 4;
    d += ` Q${x + q} ${-AMP} ${x + 2 * q} 0 Q${x + 3 * q} ${AMP} ${x + 4 * q} 0`;
  }
  return `${d} L${x1} 600 L${x0} 600 Z`;
}
const WAVE = wavePath();

export function Logo({
  className = '',
  tone = 'auto',
  variant = 'swim',
}: {
  className?: string;
  /** auto = follows the page theme; on-dark = for dark backgrounds in any theme */
  tone?: 'auto' | 'on-dark';
  variant?: 'swim' | 'original';
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const tiltRef = useRef<SVGGElement>(null);
  const boxRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (variant !== 'swim') return;
    const g = tiltRef.current;
    const box = boxRef.current;
    if (!g || !box) return;

    const unsubscribe = waterMotion.subscribe(({ angle, heave, energy }) => {
      const s = 1 + energy * 1.4; // choppier waves while the water moves
      g.setAttribute('transform', `translate(0 ${heave.toFixed(2)}) rotate(${angle.toFixed(2)} ${W / 2} 0) scale(1 ${s.toFixed(3)})`);
    });

    // Cursor across the logo pushes the water; a tap makes it slosh.
    let lastX: number | null = null;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (lastX != null) waterMotion.impulse(Math.max(-1.2, Math.min(1.2, (e.clientX - lastX) * -0.05)));
      lastX = e.clientX;
    };
    const onLeave = () => {
      lastX = null;
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return;
      const r = box.getBoundingClientRect();
      const side = (e.clientX - r.left) / r.width - 0.5; // −0.5 … 0.5
      waterMotion.impulse(side * -5, 3);
    };
    box.addEventListener('pointermove', onMove);
    box.addEventListener('pointerleave', onLeave);
    box.addEventListener('pointerdown', onDown);
    return () => {
      unsubscribe();
      box.removeEventListener('pointermove', onMove);
      box.removeEventListener('pointerleave', onLeave);
      box.removeEventListener('pointerdown', onDown);
    };
  }, [variant]);

  if (variant === 'original') {
    return <img src={logoUrl} alt="LIMPOPO" width={W} height={H} className={`block h-auto ${className}`} decoding="async" />;
  }

  return (
    <span
      ref={boxRef}
      role="img"
      aria-label="LIMPOPO"
      className={`swim-logo ${tone === 'on-dark' ? 'swim-logo--on-dark' : ''} ${className}`}
      style={{ '--logo-mask': `url("${logoUrl}")` } as CSSProperties}
    >
      <svg className="swim-logo__water" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`water-${uid}`} x1="0" y1="-6" x2="0" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="var(--logo-water)" />
            <stop offset="1" stopColor="var(--logo-water-deep)" />
          </linearGradient>
        </defs>
        <g className="swim-logo__level">
          <g ref={tiltRef}>
            <g className="swim-logo__bob">
              <path className="swim-logo__wave swim-logo__wave--back" d={WAVE} fill="var(--logo-back)" />
              <path className="swim-logo__wave swim-logo__wave--front" d={WAVE} fill={`url(#water-${uid})`} />
            </g>
          </g>
        </g>
      </svg>
    </span>
  );
}
