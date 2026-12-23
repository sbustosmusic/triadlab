import { useId } from 'react';

export function Logo({
  variant = 'compact',
  className = '',
}: {
  variant?: 'full' | 'compact';
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const glassId = `logo-glass-${uid}`;
  const rootOrbId = `logo-root-orb-${uid}`;

  if (variant === 'full') {
    return (
      <svg
        width="30"
        height="30"
        viewBox="0 0 30 30"
        fill="none"
        aria-hidden="true"
        className={`shrink-0 drop-shadow-sm ${className}`.trim()}
      >
        <defs>
          <linearGradient id={glassId} x1="0" y1="0" x2="0" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#FAFCF6" />
            <stop offset="100%" stopColor="#D8E9DC" />
          </linearGradient>
          <radialGradient id={rootOrbId} cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#E89A72" />
            <stop offset="45%" stopColor="#D77F54" />
            <stop offset="100%" stopColor="#A84B24" />
          </radialGradient>
        </defs>
        <rect
          x="1"
          y="1"
          width="28"
          height="28"
          rx="9"
          stroke="#315E46"
          strokeWidth="1.5"
          fill={`url(#${glassId})`}
        />
        <line x1="7" y1="9" x2="23" y2="9" stroke="#43574B" strokeWidth="1" />
        <line x1="7" y1="15" x2="23" y2="15" stroke="#43574B" strokeWidth="1" />
        <line x1="7" y1="21" x2="23" y2="21" stroke="#43574B" strokeWidth="1" />
        <circle cx="20" cy="21" r="2.8" fill={`url(#${rootOrbId})`} />
        <circle cx="15" cy="15" r="2.5" fill="#2B6878" />
        <circle cx="10" cy="9" r="2.5" fill="#E5B65D" stroke="#192720" strokeWidth="0.6" />
      </svg>
    );
  }

  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 30 30"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`.trim()}
    >
      <rect x="1" y="1" width="28" height="28" rx="9" stroke="#315E46" strokeWidth="1.5" fill="#FAFCF6" />
      <line x1="7" y1="9" x2="23" y2="9" stroke="#43574B" strokeWidth="1" />
      <line x1="7" y1="15" x2="23" y2="15" stroke="#43574B" strokeWidth="1" />
      <line x1="7" y1="21" x2="23" y2="21" stroke="#43574B" strokeWidth="1" />
      <circle cx="20" cy="21" r="2.8" fill="#D77F54" />
      <circle cx="15" cy="15" r="2.5" fill="#2B6878" />
      <circle cx="10" cy="9" r="2.5" fill="#E5B65D" stroke="#192720" strokeWidth="0.6" />
    </svg>
  );
}
