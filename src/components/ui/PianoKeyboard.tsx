import type { Notation } from '../../types/music';
import { NOTE_NAMES, getSimpleNoteName } from '../../engine/notes';

const WHITE_KEY_PCS = [0, 2, 4, 5, 7, 9, 11] as const;

const BLACK_KEYS = [
  { pc: 1, left: '14.2857%' },
  { pc: 3, left: '28.5714%' },
  { pc: 6, left: '57.1429%' },
  { pc: 8, left: '71.4286%' },
  { pc: 10, left: '85.7143%' },
] as const;

interface PianoKeyboardProps {
  notation: Notation;
  selectedPcs: readonly number[];
  onSelect: (pc: number) => void;
  /** When provided, pitch classes not listed here are greyed out and disabled. */
  enabledPcs?: readonly number[];
}

/**
 * Chromatic 12-note keyboard with enharmonic black keys.
 * Structure and classes match the Stitch component exactly.
 */
export function PianoKeyboard({
  notation,
  selectedPcs,
  onSelect,
  enabledPcs,
}: PianoKeyboardProps) {
  const table = NOTE_NAMES[notation];

  return (
    <div className="relative w-full h-32 sm:h-36 select-none">
      {/* White Keys (7 natural notes) */}
      <div className="grid grid-cols-7 gap-1 sm:gap-1.5 h-full">
        {WHITE_KEY_PCS.map((pc) => {
          const selected = selectedPcs.includes(pc);
          const enabled = !enabledPcs || enabledPcs.includes(pc);
          const label = getSimpleNoteName(pc, notation, false);
          return (
            <button
              key={pc}
              type="button"
              data-pc={pc}
              data-key-type="white"
              disabled={!enabled}
              aria-disabled={!enabled}
              aria-pressed={selected}
              aria-label={label}
              onClick={() => onSelect(pc)}
              className={`root-chip h-full pb-2.5 rounded-t-sm rounded-b border font-mono text-title-md sm:text-headline-md font-semibold tabular-nums flex flex-col items-center justify-end transition-all duration-state-change ${
                !enabled
                  ? 'aero-pill-idle opacity-35 saturate-50 cursor-not-allowed border-light-outline-variant text-light-on-surface-variant'
                  : selected
                    ? 'aero-pill-tangerine text-light-on-tertiary border-tangerine'
                    : 'aero-pill-idle text-light-on-surface-variant border-light-outline-variant hover:border-tangerine hover:text-light-on-surface'
              }`}
            >
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Black Keys (5 sharps/flats) */}
      {BLACK_KEYS.map(({ pc, left }) => {
        const selected = selectedPcs.includes(pc);
        const enabled = !enabledPcs || enabledPcs.includes(pc);
        const sharpLabel = table.sharp[pc];
        const flatLabel = table.flat[pc];
        return (
          <button
            key={pc}
            type="button"
            data-pc={pc}
            data-key-type="black"
            disabled={!enabled}
            aria-disabled={!enabled}
            aria-pressed={selected}
            aria-label={`${sharpLabel} / ${flatLabel}`}
            onClick={() => onSelect(pc)}
            style={{ left }}
            className={`root-chip absolute top-0 -translate-x-1/2 z-10 w-[10.5%] sm:w-[9%] h-20 sm:h-24 pb-2 rounded-t-sm rounded-b border font-mono text-label-sm sm:text-mono-md font-semibold tabular-nums flex flex-col items-center justify-end gap-1 transition-all duration-state-change ${
              !enabled
                ? 'piano-black-idle opacity-30 saturate-50 cursor-not-allowed text-light-on-primary border-light-outline-variant'
                : selected
                  ? 'aero-pill-tangerine text-light-on-primary border-tangerine'
                  : 'piano-black-idle text-light-on-primary border-light-on-surface hover:border-tangerine'
            }`}
          >
            <span className="leading-tight">{sharpLabel}</span>
            <span className="leading-tight opacity-85">{flatLabel}</span>
          </button>
        );
      })}
    </div>
  );
}
