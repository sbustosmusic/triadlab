import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../features/settings/LanguageContext';
import { useNotation } from '../../features/settings/NotationContext';
import type { Alteration } from '../../types/music';

interface AlterationControlProps {
  variant?: 'header' | 'card';
}

const ALTERATION_OPTIONS: ReadonlyArray<{
  value: Alteration;
  symbol: string;
  labelKey: 'alteration.sharp' | 'alteration.flat';
}> = [
  { value: 'sharp', symbol: '♯', labelKey: 'alteration.sharp' },
  { value: 'flat', symbol: '♭', labelKey: 'alteration.flat' },
];

function AlterationLabel({
  label,
  symbol,
  className = '',
}: {
  label: string;
  symbol: string;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-baseline gap-1.5 ${className}`.trim()}>
      <span>{label}</span>
      <span
        className="inline-block w-[0.75em] shrink-0 text-center font-mono leading-none"
        aria-hidden="true"
      >
        {symbol}
      </span>
    </span>
  );
}

export function AlterationControl({ variant = 'header' }: AlterationControlProps) {
  const { alteration, setAlteration } = useNotation();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isCard = variant === 'card';
  const ids = isCard
    ? {
        wrapper: 'alteration-control-card',
        button: 'btn-alteration-menu-card',
        current: 'alteration-current-card',
        dropdown: 'alteration-dropdown-card',
      }
    : {
        wrapper: 'alteration-control',
        button: 'btn-alteration-menu',
        current: 'alteration-current',
        dropdown: 'alteration-dropdown',
      };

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

  const currentOption =
    ALTERATION_OPTIONS.find((option) => option.value === alteration) ?? ALTERATION_OPTIONS[0];

  return (
    <div
      id={ids.wrapper}
      ref={wrapperRef}
      className={isCard ? 'relative w-full' : 'relative w-auto max-w-full'}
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
          aria-label={t('alteration.aria')}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={ids.dropdown}
          onClick={(event) => {
            event.stopPropagation();
            setOpen((current) => !current);
          }}
          className={`inline-flex items-center gap-1.5 font-body text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline-none hover:text-light-on-surface ${
            isCard ? 'w-full justify-between rounded-full border px-4 py-2' : 'border-b-2'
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
          <span>{t('alteration.button')}</span>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            expand_more
          </span>
        </button>
        <span
          id={ids.current}
          className={`font-mono text-label-sm text-light-on-surface-variant whitespace-nowrap ${
            isCard ? '' : 'hidden lg:block'
          }`}
        >
          <AlterationLabel
            label={t(currentOption.labelKey)}
            symbol={currentOption.symbol}
          />
        </span>
      </div>

      <div
        id={ids.dropdown}
        role="menu"
        aria-labelledby={ids.button}
        hidden={!open}
        className={`bg-white/95 backdrop-blur-xl border border-light-outline rounded-md p-2 shadow-[0_14px_34px_-6px_rgba(43,104,120,0.25)] absolute top-full mt-1.5 z-50 flex flex-col gap-1.5 ${
          isCard ? 'left-0 right-0 w-full' : 'left-0 sm:left-auto sm:right-0 w-56'
        }`}
      >
        {ALTERATION_OPTIONS.map((option) => {
          const selected = alteration === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="menuitemradio"
              data-alteration={option.value}
              aria-checked={selected}
              onClick={() => {
                setAlteration(option.value);
                setOpen(false);
              }}
              className={`w-full rounded border px-3.5 py-2.5 flex flex-col items-start gap-0.5 transition-all duration-state-change text-left ${
                selected
                  ? 'aero-pill-active border-light-primary text-light-on-primary'
                  : 'aero-pill-idle border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-on-surface'
              }`}
            >
              <AlterationLabel
                label={t(option.labelKey)}
                symbol={option.symbol}
                className="font-body text-label-lg font-bold"
              />
              <span className={`font-mono text-label-sm ${selected ? 'opacity-90' : 'opacity-85'}`}>
                {option.value === 'sharp'
                  ? 'C# · D# · F# · G# · A#'
                  : 'Db · Eb · Gb · Ab · Bb'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
