import type { ReactElement } from 'react';
import type { IllustrationKey } from '../data/categories';

/* Line-art equipment drawings. Stroke inherits currentColor. */

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

function Goggles() {
  return (
    <g {...base}>
      <path d="M20 59 C12 59 7 62 3 67" />
      <path d="M100 59 C108 59 113 62 117 67" />
      <rect x="19" y="45" width="36" height="27" rx="13.5" />
      <rect x="65" y="45" width="36" height="27" rx="13.5" />
      <rect x="23" y="49" width="28" height="19" rx="9.5" opacity="0.45" />
      <rect x="69" y="49" width="28" height="19" rx="9.5" opacity="0.45" />
      <path d="M55 57 C58 53 62 53 65 57" />
      <path d="M28 54 C31 52 34 51 38 51" opacity="0.8" />
      <path d="M74 54 C77 52 80 51 84 51" opacity="0.8" />
    </g>
  );
}

function Cap() {
  return (
    <g {...base}>
      <path d="M18 80 C18 46 38 30 60 30 C82 30 102 46 102 80" />
      <path d="M18 80 C40 88 80 88 102 80" />
      <path d="M22 72 C44 79 76 79 98 72" opacity="0.45" />
      <path d="M60 30 C54 44 52 62 54 84" opacity="0.45" />
      <path d="M42 52 C48 48 56 47 62 49" opacity="0.8" />
    </g>
  );
}

function Fins() {
  return (
    <g {...base}>
      <path d="M48 16 C54 12 66 12 72 16 L76 50 C88 74 96 100 98 124 C82 132 70 134 60 134 C50 134 38 132 22 124 C24 100 32 74 44 50 Z" />
      <ellipse cx="60" cy="20" rx="10" ry="4" opacity="0.6" />
      <path d="M50 58 L40 122" opacity="0.5" />
      <path d="M70 58 L80 122" opacity="0.5" />
      <path d="M60 60 L60 128" opacity="0.3" />
      <path d="M45 50 C55 54 65 54 75 50" />
    </g>
  );
}

function Swimwear() {
  return (
    <g {...base}>
      <path d="M44 16 C50 38 70 38 76 16" />
      <path d="M44 16 L40 50 C38 64 40 76 44 86 C48 94 52 100 56 102 Q60 104 64 102 C68 100 72 94 76 86 C80 76 82 64 80 50 L76 16" />
      <path d="M44 86 C50 84 54 88 56 102" opacity="0.5" />
      <path d="M76 86 C70 84 66 88 64 102" opacity="0.5" />
      <path d="M42 60 C54 64 66 64 78 60" opacity="0.4" />
    </g>
  );
}

function Training() {
  return (
    <g {...base}>
      <path d="M26 34 C26 24 32 20 40 20 L80 20 C88 20 94 24 94 34 L94 104 C94 114 86 120 76 120 L44 120 C34 120 26 114 26 104 Z" />
      <rect x="38" y="30" width="14" height="22" rx="7" opacity="0.7" />
      <rect x="68" y="30" width="14" height="22" rx="7" opacity="0.7" />
      <path d="M34 92 C50 98 70 98 86 92" opacity="0.4" />
      <path d="M34 104 C50 110 70 110 86 104" opacity="0.4" />
    </g>
  );
}

function Accessories() {
  return (
    <g {...base}>
      <path d="M22 70 C26 40 50 34 60 52 C66 62 64 72 58 74" />
      <ellipse cx="24" cy="74" rx="7" ry="9" />
      <ellipse cx="56" cy="76" rx="7" ry="9" />
      <path d="M78 50 C78 42 90 42 90 50 C90 56 86 58 84 62 L84 72" />
      <circle cx="84" cy="78" r="6" />
      <path d="M94 74 C94 66 106 66 106 74 C106 80 102 82 100 86 L100 96" />
      <circle cx="100" cy="102" r="6" />
    </g>
  );
}

function Bag() {
  return (
    <g {...base}>
      <path d="M42 52 C42 34 50 26 60 26 C70 26 78 34 78 52" />
      <path d="M18 62 C18 56 22 52 28 52 L92 52 C98 52 102 56 102 62 L102 102 C102 108 98 112 92 112 L28 112 C22 112 18 108 18 102 Z" />
      <path d="M26 64 L94 64" opacity="0.5" />
      <path d="M50 64 L50 112" opacity="0.3" />
      <path d="M70 64 L70 112" opacity="0.3" />
      <rect x="54" y="78" width="12" height="8" rx="2" />
    </g>
  );
}

export function Kneeskin() {
  return (
    <g {...base}>
      <path d="M46 10 C51 30 69 30 74 10" />
      <path d="M46 10 L42 40 C38 56 39 70 43 82 L36 140 L55 140 L60 106 L65 140 L84 140 L77 82 C81 70 82 56 78 40 L74 10" />
      <path d="M42 80 C54 85 66 85 78 80" opacity="0.45" />
      <path d="M45 46 C55 50 65 50 75 46" opacity="0.35" />
      <path d="M38 124 L55 124" opacity="0.4" />
      <path d="M65 124 L82 124" opacity="0.4" />
      <path d="M60 30 L60 104" opacity="0.25" />
    </g>
  );
}

export function Jammer() {
  return (
    <g {...base}>
      <path d="M34 40 C50 37 70 37 86 40 L90 132 L64 132 L60 84 L56 132 L30 132 Z" />
      <path d="M34 50 C50 47 70 47 86 50" opacity="0.5" />
      <path d="M56 44 L58 56 M64 44 L62 56" opacity="0.7" />
      <path d="M31 116 L56 116" opacity="0.4" />
      <path d="M64 116 L89 116" opacity="0.4" />
      <path d="M60 50 L60 84" opacity="0.25" />
    </g>
  );
}

function Racing() {
  return (
    <g transform="translate(0 -12) scale(1 1)">
      <Kneeskin />
    </g>
  );
}

const map: Record<IllustrationKey, { view: string; node: () => ReactElement }> = {
  goggles: { view: '0 0 120 120', node: Goggles },
  racing: { view: '0 0 120 140', node: Racing },
  cap: { view: '0 0 120 120', node: Cap },
  swimwear: { view: '0 0 120 120', node: Swimwear },
  training: { view: '0 0 120 140', node: Training },
  fins: { view: '0 0 120 146', node: Fins },
  accessories: { view: '0 0 120 120', node: Accessories },
  bag: { view: '0 0 120 130', node: Bag },
};

export function Illustration({ name, className = '' }: { name: IllustrationKey; className?: string }) {
  const { view, node: Node } = map[name];
  return (
    <svg viewBox={view} className={className} aria-hidden="true" focusable="false">
      <Node />
    </svg>
  );
}

export function SuitIllustration({ kind, className = '' }: { kind: 'jammer' | 'kneeskin'; className?: string }) {
  return (
    <svg viewBox="0 0 120 150" className={className} aria-hidden="true" focusable="false">
      {kind === 'jammer' ? <Jammer /> : <Kneeskin />}
    </svg>
  );
}

/* ───────────────────────────── Icons ───────────────────────────── */

type IconProps = { className?: string };
const icon = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export const ArrowRight = ({ className = 'h-4 w-4' }: IconProps) => (
  <svg viewBox="0 0 24 24" className={`arrow ${className}`} aria-hidden="true" {...icon}>
    <path d="M4 12h15M13 6l6 6-6 6" />
  </svg>
);
export const ArrowDown = ({ className = 'h-4 w-4' }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...icon}>
    <path d="M12 4v15M6 13l6 6 6-6" />
  </svg>
);
export const MenuIcon = ({ className = 'h-6 w-6' }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...icon}>
    <path d="M4 8h16M4 16h16" />
  </svg>
);
export const CloseIcon = ({ className = 'h-6 w-6' }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...icon}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);
export const ChatIcon = ({ className = 'h-4 w-4' }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...icon}>
    <path d="M4 18.5V6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H8l-4 3.5z" />
    <path d="M8.5 9.5h7M8.5 12.5h4.5" />
  </svg>
);
export const CheckIcon = ({ className = 'h-4 w-4' }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...icon}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
export const AlertIcon = ({ className = 'h-4 w-4' }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...icon}>
    <path d="M12 4l9 16H3z" />
    <path d="M12 10v4.5M12 17.5v.01" />
  </svg>
);
export const InfoIcon = ({ className = 'h-4 w-4' }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...icon}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 11v5.5M12 7.8v.01" />
  </svg>
);
export const PlusIcon = ({ className = 'h-4 w-4' }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...icon}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
export const RulerIcon = ({ className = 'h-4 w-4' }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...icon}>
    <rect x="3" y="8" width="18" height="8" rx="1.5" />
    <path d="M7 8v3M11 8v4M15 8v3M19 8v2" />
  </svg>
);
export const CopyIcon = ({ className = 'h-4 w-4' }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...icon}>
    <rect x="8" y="8" width="12" height="12" rx="2" />
    <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
  </svg>
);
