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

export function AlterationControl({ variant = 'header' }: AlterationControlProps) {
  const { alteration, setAlteration } = useNotation();
  const { t } = useLanguage();
  const isCard = variant === 'card';

  return (
    <div
      id={isCard ? 'alteration-control-card' : 'alteration-control'}
      className={
        isCard
          ? 'w-full flex flex-col gap-2'
          : 'flex flex-col items-start justify-center h-10 sm:h-16 gap-0.5'
      }
    >
      <span
        className={
          isCard
            ? 'font-title text-title-md text-light-on-surface'
            : 'font-mono text-label-sm text-light-on-surface-variant uppercase'
        }
      >
        {t('alteration.button')}
      </span>
      <div
        role="group"
        aria-label={t('alteration.aria')}
        className={isCard ? 'grid grid-cols-2 gap-2' : 'inline-flex items-center gap-1'}
      >
        {ALTERATION_OPTIONS.map((option) => {
          const selected = alteration === option.value;
          const label = t(option.labelKey);
          return (
            <button
              key={option.value}
              type="button"
              data-alteration={option.value}
              aria-pressed={selected}
              aria-label={label}
              title={label}
              onClick={() => setAlteration(option.value)}
              className={`inline-flex items-center justify-center gap-1 rounded-full border font-mono text-label-sm transition-all duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                isCard ? 'px-3 py-2' : 'h-7 px-2.5'
              } ${
                selected
                  ? 'aero-pill-active border-light-primary text-light-on-primary'
                  : 'aero-pill-idle border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-on-surface'
              }`}
            >
              <span className="text-[16px] leading-none" aria-hidden="true">
                {option.symbol}
              </span>
              <span className={isCard ? '' : 'sr-only'}>{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
