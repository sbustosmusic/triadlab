import { AlterationControl } from '../navigation/AlterationControl';
import { LanguageMenu } from '../navigation/LanguageMenu';
import { NotationMenu } from '../navigation/NotationMenu';
import { HeaderTriadConstellation } from '../ui/HeaderTriadConstellation';
import { Logo } from '../ui/Logo';
import { useLanguage } from '../../features/settings/LanguageContext';

export function DashboardHeader() {
  const { t } = useLanguage();

  return (
    <header className="aero-header border-b border-light-outline-variant backdrop-blur-lg relative z-30">
      <div className="absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 min-[1340px]:block">
        <LanguageMenu compactUntil="wide" />
      </div>
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 md:px-8 py-3 sm:py-3.5 md:py-4 grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3">
        {/* Mobile: compact brand lockup */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:hidden">
          <div aria-hidden="true" />
          <div className="flex items-center gap-2.5 min-w-0">
            <Logo variant="full" className="w-9 h-9" />
            <div className="flex flex-col items-start min-w-0">
              <span className="font-headline text-title-md font-bold text-light-on-surface tracking-wider uppercase whitespace-nowrap leading-none">
                TRIAD LAB
              </span>
              <span className="font-mono text-label-sm text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap mt-0.5">
                GUITAR TRIAD TRAINER
              </span>
            </div>
          </div>
          <div className="justify-self-end">
            <LanguageMenu />
          </div>
        </div>

        {/* Desktop: left triad constellation */}
        <div className="hidden sm:flex items-center" aria-hidden="true">
          <HeaderTriadConstellation />
        </div>

        {/* Desktop: centered brand lockup */}
        <div className="hidden sm:flex items-center justify-center gap-3.5">
          <Logo variant="full" className="w-11 h-11" />
          <div className="flex flex-col items-start">
            <span className="font-headline text-headline-md font-bold text-light-on-surface tracking-wider uppercase whitespace-nowrap leading-none">
              TRIAD LAB
            </span>
            <span className="font-mono text-label-sm text-light-on-surface-variant uppercase tracking-widest whitespace-nowrap mt-1">
              GUITAR TRIAD TRAINER
            </span>
          </div>
        </div>

        {/* Desktop: right notation navigation */}
        <div className="hidden sm:flex items-center justify-end gap-2">
          <span className="min-[1340px]:hidden">
            <LanguageMenu compactUntil="wide" />
          </span>
          <div className="relative flex items-center">
            <div className="hidden md:flex z-20 mr-2 lg:mr-0 lg:absolute lg:right-0 lg:top-1/2 lg:-translate-y-1/2">
              <AlterationControl />
            </div>
            <nav aria-label={t('nav.main')} className="min-w-0">
              <NotationMenu />
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
