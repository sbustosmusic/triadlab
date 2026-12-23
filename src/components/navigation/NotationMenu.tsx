import { useEffect, useRef, useState } from 'react';
import { useNotation } from '../../features/settings/NotationContext';
import type { Notation } from '../../types/music';

const NOTE_SET_LABELS: Record<Notation, string> = {
  american: 'C · D · E · F · G · A · B',
  latin: 'Do · Re · Mi · Fa · Sol · La · Si',
};

export function NotationMenu() {
  const { notation, setNotation } = useNotation();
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
    <div id="notation-menu-wrapper" ref={wrapperRef} className="relative w-[260px] max-w-full">
      <div className="flex flex-col items-start justify-center h-10 sm:h-16 gap-0.5">
        <button
          id="btn-notation-menu"
          ref={buttonRef}
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls="notation-dropdown"
          onClick={(event) => {
            event.stopPropagation();
            setOpen((current) => !current);
          }}
          className={`inline-flex items-center gap-1.5 border-b-2 font-body text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline-none hover:text-light-on-surface ${
            open ? 'border-accent text-light-primary' : 'border-transparent text-light-on-surface-variant'
          }`}
        >
          <span>Notación</span>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            expand_more
          </span>
        </button>
        <span
          id="notation-notes"
          className="font-mono text-label-sm text-light-on-surface-variant whitespace-nowrap"
        >
          {NOTE_SET_LABELS[notation]}
        </span>
      </div>

      <div
        id="notation-dropdown"
        role="menu"
        aria-labelledby="btn-notation-menu"
        hidden={!open}
        className="bg-white/95 backdrop-blur-xl border border-light-outline rounded-md p-2 shadow-[0_14px_34px_-6px_rgba(43,104,120,0.25)] absolute left-0 sm:left-auto sm:right-0 top-full mt-1.5 w-72 z-50 flex flex-col gap-1.5"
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
          <span className="font-body text-label-lg font-bold">Clave americana</span>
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
          <span className="font-body text-label-lg font-bold">Latina</span>
          <span className={`font-mono text-label-sm ${notation === 'latin' ? 'opacity-90' : 'opacity-85'}`}>
            {NOTE_SET_LABELS.latin}
          </span>
        </button>
      </div>
    </div>
  );
}
