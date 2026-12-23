import { NotationMenu } from '../navigation/NotationMenu';
import { Logo } from '../ui/Logo';

export function DashboardHeader() {
  return (
    <header className="aero-header border-b border-light-outline-variant backdrop-blur-lg relative z-30">
      <div className="max-w-[1240px] mx-auto px-6 md:px-8 min-h-16 py-3 md:py-0 md:h-16 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-6">
        {/* Brand Wordmark + Subtitle */}
        <div className="flex items-center gap-3">
          <Logo variant="full" />
          <div className="flex items-baseline gap-3">
            <span className="font-headline text-title-md text-light-on-surface tracking-wide uppercase whitespace-nowrap">
              TRIAD LAB
            </span>
            <span className="font-mono text-label-sm text-light-on-surface-variant uppercase whitespace-nowrap">
              GUITAR TRIAD TRAINER
            </span>
          </div>
        </div>

        {/* Minimal Navigation (desktop only; on mobile notation lives in Configuración) */}
        <nav aria-label="Navegación principal" className="hidden sm:block min-w-0">
          <div className="flex items-center">
            <NotationMenu />
          </div>
        </nav>
      </div>
    </header>
  );
}
