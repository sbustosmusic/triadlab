import { useEffect, useId, useRef, useState } from 'react';
import { useLanguage } from '../../features/settings/LanguageContext';
import type { Language } from '../../i18n/translations';

const LANGUAGE_OPTIONS: ReadonlyArray<{ value: Language; labelKey: 'language.es' | 'language.en' }> = [
  { value: 'es', labelKey: 'language.es' },
  { value: 'en', labelKey: 'language.en' },
];

interface LanguageMenuProps {
  compactUntilLg?: boolean;
}

export function LanguageMenu({ compactUntilLg = false }: LanguageMenuProps) {
  const { language, setLanguage, t } = useLanguage();
  const fullBreakpoint = compactUntilLg ? 'lg' : 'sm';
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const uid = useId().replace(/:/g, '');
  const buttonId = `btn-language-menu-${uid}`;
  const dropdownId = `language-dropdown-${uid}`;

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

  const choose = (next: Language) => {
    setLanguage(next);
    setOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative">
      <button
        id={buttonId}
        ref={buttonRef}
        type="button"
        aria-label={t('language.aria')}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={dropdownId}
        onClick={(event) => {
          event.stopPropagation();
          setOpen((current) => !current);
        }}
        className={`aero-pill-idle inline-flex h-9 items-center gap-1 rounded-full border px-2 font-body text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline-none ${
          fullBreakpoint === 'lg'
            ? 'lg:h-10 lg:gap-1.5 lg:px-3.5'
            : 'sm:h-10 sm:gap-1.5 sm:px-3.5'
        } ${
          open
            ? 'border-light-primary text-light-primary'
            : 'border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface'
        }`}
      >
        <span
          className={`${fullBreakpoint === 'lg' ? 'hidden lg:inline' : 'hidden sm:inline'} material-symbols-outlined text-[18px]`}
          aria-hidden="true"
        >
          language
        </span>
        <span
          className={`${fullBreakpoint === 'lg' ? 'lg:hidden' : 'sm:hidden'} font-mono text-label-sm font-semibold uppercase`}
        >
          {language}
        </span>
        <span className={fullBreakpoint === 'lg' ? 'hidden lg:inline' : 'hidden sm:inline'}>
          {t(language === 'es' ? 'language.es' : 'language.en')}
        </span>
        <span
          className={`material-symbols-outlined text-[16px] ${fullBreakpoint === 'lg' ? 'lg:text-[18px]' : 'sm:text-[18px]'}`}
          aria-hidden="true"
        >
          expand_more
        </span>
      </button>

      <div
        id={dropdownId}
        role="menu"
        aria-labelledby={buttonId}
        hidden={!open}
        className={`absolute right-0 top-full mt-1.5 z-50 flex flex-col gap-1.5 rounded-md border border-light-outline bg-white/95 p-2 shadow-[0_14px_34px_-6px_rgba(43,104,120,0.25)] backdrop-blur-xl ${
          compactUntilLg ? 'w-36 lg:w-44' : 'w-36 sm:w-44'
        }`}
      >
        {LANGUAGE_OPTIONS.map((option) => {
          const selected = language === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="menuitemradio"
              data-language={option.value}
              aria-checked={selected}
              onClick={() => choose(option.value)}
              className={`w-full rounded border px-3 py-2 text-left font-body text-label-lg transition-all duration-state-change ${
                selected
                  ? 'aero-pill-active border-light-primary text-light-on-primary'
                  : 'aero-pill-idle border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-on-surface'
              }`}
            >
              {t(option.labelKey)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
