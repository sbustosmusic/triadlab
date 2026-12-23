import { Link } from 'react-router-dom';
import type { TrainingMode } from '../../types/music';
import { useLanguage } from '../../features/settings/LanguageContext';
import { LanguageMenu } from '../navigation/LanguageMenu';
import { Logo } from '../ui/Logo';

interface TrainingHeaderProps {
  mode: TrainingMode;
  exerciseNumber: number;
  score: number;
}

export function TrainingHeader({ mode, exerciseNumber, score }: TrainingHeaderProps) {
  const isRecognition = mode === 'reconocimiento';
  const { t } = useLanguage();

  return (
    <header className="aero-header border-b border-light-outline-variant backdrop-blur-lg relative z-30">
      <div className="absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 lg:block">
        <LanguageMenu compactUntil="wide" />
      </div>
      <div className="relative max-w-[1240px] mx-auto px-6 md:px-8 min-h-16 py-3 md:py-0 md:h-16 gap-3 flex flex-wrap items-center justify-between sm:grid sm:grid-cols-[1fr_auto_1fr]">
        {/* Left: Clickable Brand Link */}
        <div className="flex items-center gap-4 sm:order-1 sm:justify-self-start">
          <Link
            to="/"
            aria-label={t('header.backHome')}
            className="inline-flex items-center gap-2.5 rounded-md transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <Logo variant="compact" />
            <span className="font-headline text-title-md text-light-on-surface tracking-wide uppercase whitespace-nowrap">
              TRIAD LAB
            </span>
          </Link>
        </div>

        {/* Right: Mode Badge + Session Telemetry */}
        <div className="flex flex-wrap items-center gap-3 sm:contents">
          <div className="flex items-center gap-2 sm:order-3 sm:justify-self-end lg:gap-3">
            <span
              className={`font-mono text-label-sm uppercase ${
                isRecognition ? 'text-light-secondary' : 'text-blueberry'
              }`}
            >
              {isRecognition ? t('header.modeRecognition') : t('header.modeConstruction')}
            </span>
            <span className="hidden sm:block lg:hidden">
              <LanguageMenu compactUntil="lg" />
            </span>
            <span className="hidden h-10 w-[132px] shrink-0 lg:block" aria-hidden="true" />
          </div>
          <div className="aero-pill-idle border border-light-outline-variant rounded-full px-3.5 py-1 flex items-center gap-3 sm:order-2 sm:justify-self-center">
            <span
              id="exercise-counter"
              className="font-mono text-label-sm text-light-on-surface tabular-nums"
            >
              {t('header.exercise', { number: exerciseNumber })}
            </span>
            <span className="w-1 h-1 rounded-full bg-tangerine" aria-hidden="true" />
            <span
              id="score-counter"
              className="font-mono text-label-sm text-light-primary tabular-nums"
            >
              {t('header.score', { score })}
            </span>
          </div>
        </div>

        {/* Mobile: compact language selector in the top-right corner */}
        <div className="absolute right-4 top-3 sm:hidden">
          <LanguageMenu />
        </div>
      </div>
    </header>
  );
}
