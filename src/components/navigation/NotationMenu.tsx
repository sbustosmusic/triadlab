import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../features/settings/LanguageContext';
import { useNotation } from '../../features/settings/NotationContext';
import type { Notation } from '../../types/music';

const NOTE_SET_LABELS: Record<Notation, string> = {
  american: 'C · D · E · F · G · A · B',
  latin: 'Do · Re · Mi · Fa · Sol · La · Si',
};

interface NotationMenuProps {
  variant?: 'header' | 'card';
}

export function NotationMenu({ variant = 'header' }: NotationMenuProps) {
  const isCard = variant === 'card';
  const ids = isCard
    ? {
        wrapper: 'notation-menu-wrapper-card',
        button: 'btn-notation-menu-card',
        notes: 'notation-notes-card',
        dropdown: 'notation-dropdown-card',
      }
    : {
        wrapper: 'notation-menu-wrapper',
        button: 'btn-notation-menu',
        notes: 'notation-notes',
        dropdown: 'notation-dropdown',
      };
  const { notation, setNotation } = useNotation();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return undefined;

    const handleDocumentClick = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener('click', handleDocumentClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleDocumentClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const choose = (next: Notation) => {
    setNotation(next);
    setOpen(false);
  };

  return (
    <div
      id={ids.wrapper}
      ref={wrapperRef}
      className={isCard ? 'relative w-full' : 'relative w-auto lg:w-[260px] max-w-full'}
    >
      <div
        className={
          isCard
            ? 'flex flex-col items-start justify-center gap-1.5'
            : 'flex flex-col items-start justify-center h-10 sm:h-16 gap-0.5'
        }
      >
        <button
          id={ids.button}
          ref={buttonRef}
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={ids.dropdown}
          onClick={(event) => {
            event.stopPropagation();
            setOpen((current) => !current);
          }}
          className={`inline-flex items-center gap-1.5 font-body text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline-none hover:text-light-on-surface ${
            isCard
              ? 'w-full justify-between rounded-full border px-4 py-2'
              : 'border-b-2'
          } ${
            open
              ? isCard
                ? 'border-light-primary text-light-primary'
                : 'border-accent text-light-primary'
              : isCard
                ? 'border-light-outline-variant text-light-on-surface-variant'
                : 'border-transparent text-light-on-surface-variant'
          }`}
        >
          <span>
            {isCard
              ? t(notation === 'american' ? 'notation.american' : 'notation.latin')
              : t('notation.button')}
          </span>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            expand_more
          </span>
        </button>
        <span
          id={ids.notes}
          className={`font-mono text-label-sm text-light-on-surface-variant whitespace-nowrap ${
            isCard ? '' : 'hidden lg:block'
          }`}
        >
          {NOTE_SET_LABELS[notation]}
        </span>
      </div>

      <div
        id={ids.dropdown}
        role="menu"
        aria-labelledby={ids.button}
        hidden={!open}
        className={`bg-white/95 backdrop-blur-xl border border-light-outline rounded-md p-2 shadow-[0_14px_34px_-6px_rgba(43,104,120,0.25)] absolute top-full mt-1.5 z-50 flex flex-col gap-1.5 ${
          isCard ? 'left-0 right-0 w-full' : 'left-0 sm:left-auto sm:right-0 w-72'
        }`}
      >
        <button
          type="button"
          role="menuitemradio"
          data-notation="american"
          aria-checked={notation === 'american'}
          onClick={() => choose('american')}
          className={`notation-chip w-full px-3.5 py-2.5 rounded border flex flex-col items-start gap-0.5 transition-all duration-state-change text-left ${
            notation === 'american'
              ? 'aero-pill-active border-light-primary text-light-on-primary'
              : 'aero-pill-idle border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-on-surface'
          }`}
        >
          <span className="font-body text-label-lg font-bold">{t('notation.american')}</span>
          <span className={`font-mono text-label-sm ${notation === 'american' ? 'opacity-90' : 'opacity-85'}`}>
            {NOTE_SET_LABELS.american}
          </span>
        </button>

        <button
          type="button"
          role="menuitemradio"
          data-notation="latin"
          aria-checked={notation === 'latin'}
          onClick={() => choose('latin')}
          className={`notation-chip w-full px-3.5 py-2.5 rounded border flex flex-col items-start gap-0.5 transition-all duration-state-change text-left ${
            notation === 'latin'
              ? 'aero-pill-active border-light-primary text-light-on-primary'
              : 'aero-pill-idle border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-on-surface'
          }`}
        >
          <span className="font-body text-label-lg font-bold">{t('notation.latin')}</span>
          <span className={`font-mono text-label-sm ${notation === 'latin' ? 'opacity-90' : 'opacity-85'}`}>
            {NOTE_SET_LABELS.latin}
          </span>
        </button>
      </div>
    </div>
  );
}
