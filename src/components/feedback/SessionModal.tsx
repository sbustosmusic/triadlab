import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { TrainingMode } from '../../types/music';
import { useLanguage } from '../../features/settings/LanguageContext';

interface SessionModalProps {
  open: boolean;
  mode: TrainingMode;
  attempts: number;
  score: number;
  onClose: () => void;
}

export function SessionModal({ open, mode, attempts, score, onClose }: SessionModalProps) {
  const isRecognition = mode === 'reconocimiento';
  const { t } = useLanguage();

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const accuracy = attempts === 0 ? '—' : `${Math.round((score / attempts) * 100)}%`;

  return (
    <div
      id="session-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-modal-title"
      hidden={!open}
      style={{ display: open ? 'flex' : 'none' }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-on-surface/35 backdrop-blur-sm"
    >
      <div className="bg-white/95 backdrop-blur-xl border border-light-outline rounded-md p-6 sm:p-8 max-w-md w-full shadow-[0_24px_60px_-12px_rgba(19,38,52,0.32)] flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <span
            className={`font-mono text-label-sm uppercase ${
              isRecognition ? 'text-light-secondary' : 'text-blueberry'
            }`}
          >
            {isRecognition ? t('header.modeRecognitionTitle') : t('header.modeConstructionTitle')}
          </span>
          <h2
            id="session-modal-title"
            className="font-headline text-headline-md text-light-on-surface"
          >
            {t('session.title')}
          </h2>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="aero-pill-idle border border-light-outline-variant rounded p-3 flex flex-col gap-0.5 text-center">
            <span className="font-mono text-label-sm text-light-on-surface-variant uppercase">
              {t('session.exercises')}
            </span>
            <span
              id="summary-attempts"
              className="font-headline text-headline-md text-light-on-surface tabular-nums"
            >
              {attempts}
            </span>
          </div>
          <div className="aero-pill-idle border border-light-outline-variant rounded p-3 flex flex-col gap-0.5 text-center">
            <span className="font-mono text-label-sm text-light-primary uppercase">
              {t('session.score')}
            </span>
            <span
              id="summary-score"
              className="font-headline text-headline-md text-light-primary tabular-nums"
            >
              {score}
            </span>
          </div>
          <div className="aero-pill-idle border border-light-outline-variant rounded p-3 flex flex-col gap-0.5 text-center">
            <span className="font-mono text-label-sm text-blueberry uppercase">
              {t('session.accuracy')}
            </span>
            <span
              id="summary-accuracy"
              className="font-headline text-headline-md text-blueberry tabular-nums"
            >
              {accuracy}
            </span>
          </div>
        </div>

        {attempts === 0 && (
          <p
            id="summary-empty-note"
            className="font-body text-body-md text-light-on-surface-variant text-center"
          >
            {t('session.empty')}
          </p>
        )}

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2 border-t border-light-outline-variant">
          <button
            id="btn-continue-session"
            type="button"
            onClick={onClose}
            className="aero-pill-idle inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-light-outline-variant text-light-on-surface font-body text-label-lg hover:border-light-primary transition-all duration-state-change"
          >
            <span>{t('session.continue')}</span>
          </button>
          <Link
            to="/"
            className="aero-gel-primary inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full border border-light-primary text-light-on-primary font-body text-label-lg hover:brightness-105 transition-all duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              home
            </span>
            <span>{t('session.back')}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
