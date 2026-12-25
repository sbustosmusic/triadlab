import { useLanguage } from '../../features/settings/LanguageContext';
import { useNotation } from '../../features/settings/NotationContext';
import type { Notation } from '../../types/music';

const NOTATION_OPTIONS: ReadonlyArray<{
  value: Notation;
  labelKey: 'notation.american' | 'notation.latin';
  notes: string;
}> = [
  {
    value: 'american',
    labelKey: 'notation.american',
    notes: 'C · D · E · F · G · A · B',
  },
  {
    value: 'latin',
    labelKey: 'notation.latin',
    notes: 'Do · Re · Mi · Fa · Sol · La · Si',
  },
];

export function NotationMenu() {
  const { notation, setNotation } = useNotation();
  const { t } = useLanguage();

  return (
    <div
      id="notation-options"
      className="grid grid-cols-1 sm:grid-cols-2 gap-2"
      role="group"
      aria-label={t('notation.button')}
    >
      {NOTATION_OPTIONS.map((option) => {
        const selected = notation === option.value;
        return (
          <button
            key={option.value}
            id={`btn-notation-${option.value}`}
            type="button"
            data-notation={option.value}
            aria-pressed={selected}
            onClick={() => setNotation(option.value)}
            className={`w-full px-3 py-2.5 rounded border flex flex-col items-start gap-0.5 transition-all duration-state-change text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
              selected
                ? 'aero-pill-tangerine-deep border-tangerine-deep text-light-on-tertiary'
                : 'aero-pill-idle border-light-outline-variant text-light-on-surface-variant hover:border-tangerine-deep hover:text-light-on-surface'
            }`}
          >
            <span className="font-body text-label-lg font-bold">{t(option.labelKey)}</span>
            <span className={`font-mono text-label-sm ${selected ? 'opacity-90' : 'opacity-85'}`}>
              {option.notes}
            </span>
          </button>
        );
      })}
    </div>
  );
}
