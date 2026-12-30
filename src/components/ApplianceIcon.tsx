import type { ReactNode } from 'react';

const common = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.9,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

const ICONS: Record<string, ReactNode> = {
  stove: (
    <>
      <rect x="7" y="7" width="34" height="34" rx="8" {...common} />
      <circle cx="17.5" cy="17.5" r="4" {...common} />
      <circle cx="30.5" cy="17.5" r="4" {...common} />
      <circle cx="17.5" cy="30.5" r="4" {...common} />
      <circle cx="30.5" cy="30.5" r="4" {...common} />
    </>
  ),
  oven: (
    <>
      <rect x="8" y="5" width="32" height="38" rx="7" {...common} />
      <path d="M8 16h32" {...common} />
      <circle cx="15" cy="10.5" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="22" cy="10.5" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="31" cy="10.5" r="1.4" fill="currentColor" stroke="none" />
      <rect x="13.5" y="22" width="21" height="15" rx="3.5" {...common} />
      <path d="M18 19.2h12" {...common} />
    </>
  ),
  microwave: (
    <>
      <rect x="4" y="13" width="40" height="23" rx="6" {...common} />
      <rect x="9.5" y="18" width="23" height="13" rx="3" {...common} />
      <circle cx="38" cy="21" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="38" cy="27.5" r="1.4" fill="currentColor" stroke="none" />
      <path d="M10 36v2.5M38 36v2.5" {...common} />
    </>
  ),
  multicooker: (
    <>
      <path d="M9 20h30v10.5a9 9 0 0 1-9 9H18a9 9 0 0 1-9-9V20Z" {...common} />
      <path d="M7 20h34" {...common} />
      <path d="M18 16.5c0-4 2.7-6.5 6-6.5s6 2.5 6 6.5" {...common} />
      <rect x="20" y="26" width="8" height="5.5" rx="1.8" {...common} />
      <path d="M4.5 23.5h4.5M39 23.5h4.5" {...common} />
    </>
  ),
  blender: (
    <>
      <rect x="14" y="35" width="20" height="8" rx="3" {...common} />
      <path d="M16.5 12h15l-1.8 20h-11.4l-1.8-20Z" {...common} />
      <path d="M16 8.5h16" {...common} />
      <path d="M31.5 15.5c4 0 4.5 8 0 9.5" {...common} />
      <path d="M18.5 32v3M29.5 32v3" {...common} />
      <circle cx="24" cy="39" r="1.5" {...common} />
    </>
  ),
  airfryer: (
    <>
      <rect x="12" y="6" width="24" height="37" rx="9" {...common} />
      <path d="M12 27h24" {...common} />
      <rect x="19" y="17" width="10" height="4" rx="2" {...common} />
      <rect x="19" y="31" width="10" height="4" rx="2" {...common} />
      <path d="M18 43v2M30 43v2" {...common} />
    </>
  ),
};

export function ApplianceIcon({ id, size = 38 }: { id: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="appliance-svg">
      {ICONS[id] ?? ICONS.stove}
    </svg>
  );
}
