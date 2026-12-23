import type { ReactNode } from 'react';

export function AppBackdrop({
  variant = 'training',
  children,
}: {
  variant?: 'dashboard' | 'training';
  children: ReactNode;
}) {
  return (
    <div className="aero-backdrop min-h-[1024px] flex flex-col relative overflow-x-clip">
      {/* Subtle iMac G3 Translucent Acrylic Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
        <div className="aero-sphere w-44 h-44 rounded-full absolute -top-10 -right-10 opacity-60" />
        <div className="aero-sphere-tangerine w-20 h-20 rounded-full absolute top-28 right-12 opacity-50 hidden xl:block" />
        <div className="aero-sphere w-56 h-56 rounded-full absolute -bottom-20 -left-16 opacity-50" />
        {variant === 'dashboard' && (
          <div className="aero-sphere-tangerine w-16 h-16 rounded-full absolute bottom-24 left-12 opacity-40 hidden xl:block" />
        )}
      </div>
      {children}
    </div>
  );
}
