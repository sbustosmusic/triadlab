import { Link } from 'react-router-dom';
import type { TrainingMode } from '../../types/music';
import { Logo } from '../ui/Logo';

interface TrainingHeaderProps {
  mode: TrainingMode;
  exerciseNumber: number;
  score: number;
}

export function TrainingHeader({ mode, exerciseNumber, score }: TrainingHeaderProps) {
  const isRecognition = mode === 'reconocimiento';

  return (
    <header className="aero-header border-b border-light-outline-variant backdrop-blur-lg relative z-10">
      <div className="max-w-[1240px] mx-auto px-6 md:px-8 min-h-16 py-3 md:py-0 md:h-16 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Back Button + Brand */}
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="aero-pill-idle inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-light-outline-variant text-light-on-surface font-body text-body-sm hover:border-light-secondary transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Configuración</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <Logo variant="compact" />
            <span className="font-headline text-title-md text-light-on-surface tracking-wide uppercase whitespace-nowrap">
              TRIAD LAB
            </span>
          </div>
        </div>

        {/* Right: Mode Badge + Session Telemetry */}
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`font-mono text-label-sm uppercase ${
              isRecognition ? 'text-light-secondary' : 'text-blueberry'
            }`}
          >
            {isRecognition ? 'MODO 01 — RECONOCIMIENTO' : 'MODO 02 — CONSTRUCCIÓN'}
          </span>
          <div className="aero-pill-idle border border-light-outline-variant rounded-full px-3.5 py-1 flex items-center gap-3">
            <span
              id="exercise-counter"
              className="font-mono text-label-sm text-light-on-surface tabular-nums"
            >
              {`EJERCICIO #${exerciseNumber}`}
            </span>
            <span className="w-1 h-1 rounded-full bg-tangerine" aria-hidden="true" />
            <span
              id="score-counter"
              className="font-mono text-label-sm text-light-primary tabular-nums"
            >
              {`ACIERTOS: ${score}`}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
