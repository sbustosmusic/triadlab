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
  const centerTelemetry = !isRecognition;

  return (
    <header className="aero-header border-b border-light-outline-variant backdrop-blur-lg relative z-10">
      <div
        className={`max-w-[1240px] mx-auto px-6 md:px-8 min-h-16 py-3 md:py-0 md:h-16 gap-3 ${
          centerTelemetry
            ? 'flex flex-wrap items-center justify-between sm:grid sm:grid-cols-[1fr_auto_1fr]'
            : 'flex flex-wrap items-center justify-between'
        }`}
      >
        {/* Left: Clickable Brand Link */}
        <div className={`flex items-center gap-4 ${centerTelemetry ? 'sm:order-1 sm:justify-self-start' : ''}`}>
          <Link
            to="/"
            aria-label="Volver a la página de configuración"
            className="inline-flex items-center gap-2.5 rounded-md transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <Logo variant="compact" />
            <span className="font-headline text-title-md text-light-on-surface tracking-wide uppercase whitespace-nowrap">
              TRIAD LAB
            </span>
          </Link>
        </div>

        {/* Right: Mode Badge + Session Telemetry */}
        <div
          className={`flex flex-wrap items-center gap-3 ${
            centerTelemetry ? 'sm:contents' : ''
          }`}
        >
          <span
            className={`font-mono text-label-sm uppercase ${
              isRecognition ? 'text-light-secondary' : 'text-blueberry'
            } ${centerTelemetry ? 'sm:order-3 sm:justify-self-end' : ''}`}
          >
            {isRecognition ? 'MODO 01 — RECONOCIMIENTO' : 'MODO 02 — CONSTRUCCIÓN'}
          </span>
          <div
            className={`aero-pill-idle border border-light-outline-variant rounded-full px-3.5 py-1 flex items-center gap-3 ${
              centerTelemetry ? 'sm:order-2 sm:justify-self-center' : ''
            }`}
          >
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
