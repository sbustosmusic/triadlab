import type { ReactNode } from 'react';
import type {
  Alteration,
  Exercise,
  Notation,
  PlacedFrets,
  StringNumber,
} from '../../types/music';
import { createTriadSpelling } from '../../engine/chords';
import {
  DEFAULT_MAX_FRET,
  STRING_SETS,
  getPcAt,
  getStringLegendLabel,
  indexToStringNumber,
} from '../../engine/fretboard';
import { getSimpleNoteName, localizeAlteredNoteName } from '../../engine/notes';
import { useLanguage } from '../../features/settings/LanguageContext';

const WIDTH = 920;
const HEIGHT = 250;
const LEFT_PAD = 68;
const RIGHT_PAD = 24;
const TOP_PAD = 26;
const BOTTOM_PAD = 36;
const NUM_FRETS = 12;
const OPEN_COL_WIDTH = 38;
const FRET_WIDTH = (WIDTH - LEFT_PAD - OPEN_COL_WIDTH - RIGHT_PAD) / NUM_FRETS;
const STRING_GAP = (HEIGHT - TOP_PAD - BOTTOM_PAD) / 5;
const NUT_X = LEFT_PAD + OPEN_COL_WIDTH;
const INLAY_FRETS = [3, 5, 7, 9, 12, 15, 17, 19, 21, 24];
const DOUBLE_DOT_INLAYS = [12, 24];
const MAX_WINDOW_START = DEFAULT_MAX_FRET - NUM_FRETS + 1;

interface BuilderFretboardProps {
  exercise: Exercise;
  placed: PlacedFrets;
  showSolution: boolean;
  notation: Notation;
  alteration: Alteration;
  startFret: number;
  onTogglePlace: (stringNumber: StringNumber, fret: number) => void;
}

export function BuilderFretboard({
  exercise,
  placed,
  showSolution,
  notation,
  alteration,
  startFret,
  onTogglePlace,
}: BuilderFretboardProps) {
  const { t } = useLanguage();
  const windowStart = Math.min(Math.max(1, Math.trunc(startFret)), MAX_WINDOW_START);
  const windowEnd = windowStart + NUM_FRETS - 1;
  const isFretVisible = (fret: number): boolean =>
    fret === 0 || (fret >= windowStart && fret <= windowEnd);
  const fretCenterX = (fret: number): number =>
    fret === 0
      ? LEFT_PAD + OPEN_COL_WIDTH / 2
      : NUT_X + (fret - windowStart + 0.5) * FRET_WIDTH;
  const activeIndices = STRING_SETS[exercise.stringSet].indices;
  const activeStrings = STRING_SETS[exercise.stringSet].stringNumbers;
  const spelling = createTriadSpelling(exercise.rootPc, exercise.quality);
  const chordToneNames = new Map<number, string>(
    spelling.notes.map((note) => [
      note.pc,
      localizeAlteredNoteName(note.name, notation, alteration),
    ]),
  );
  const solutionTones = new Map(exercise.voicing.notes.map((note) => [note.pc, note]));
  const solutionFill = (note: (typeof exercise.voicing.notes)[number]): string => {
    if (note.isRoot) return 'url(#solRootOrb)';
    if (note.degree === 2) return 'url(#solFifthOrb)';
    return 'url(#solThirdOrb)';
  };

  const nameForPc = (pc: number): string =>
    chordToneNames.get(pc) ?? getSimpleNoteName(pc, notation, alteration === 'flat');

  const elements: ReactNode[] = [];

  elements.push(
    <defs key="defs">
      <radialGradient id="solRootOrb" cx="35%" cy="28%" r="68%">
        <stop offset="0%" stopColor="#E89A72" />
        <stop offset="38%" stopColor="#C45D31" />
        <stop offset="100%" stopColor="#9A3F1A" />
      </radialGradient>
      <radialGradient id="solThirdOrb" cx="35%" cy="28%" r="68%">
        <stop offset="0%" stopColor="#83B9C7" />
        <stop offset="42%" stopColor="#2B6878" />
        <stop offset="100%" stopColor="#1A4754" />
      </radialGradient>
      <radialGradient id="solFifthOrb" cx="35%" cy="28%" r="68%">
        <stop offset="0%" stopColor="#78A66A" />
        <stop offset="38%" stopColor="#315E46" />
        <stop offset="100%" stopColor="#1E3D2D" />
      </radialGradient>
      <radialGradient id="userOrb" cx="35%" cy="28%" r="68%">
        <stop offset="0%" stopColor="#E5B65D" />
        <stop offset="45%" stopColor="#9A6818" />
        <stop offset="100%" stopColor="#6E480D" />
      </radialGradient>
    </defs>,
  );

  // Fretboard Bed (visible 12-fret window)
  elements.push(
    <rect
      key="bed"
      x={NUT_X}
      y={TOP_PAD - 10}
      width={WIDTH - NUT_X - RIGHT_PAD}
      height={HEIGHT - TOP_PAD - BOTTOM_PAD + 20}
      rx="6"
      fill="#FFFFFF"
      stroke="#7A9484"
      strokeWidth="1.4"
    />,
  );

  // Nut (only when the window starts at fret 1); otherwise draw the left fret boundary.
  if (windowStart === 1) {
    elements.push(
      <line
        key="nut"
        x1={NUT_X}
        y1={TOP_PAD - 10}
        x2={NUT_X}
        y2={HEIGHT - BOTTOM_PAD + 10}
        stroke="#192720"
        strokeWidth="4"
      />,
    );
  } else {
    elements.push(
      <line
        key="window-left-fret"
        x1={NUT_X}
        y1={TOP_PAD - 10}
        x2={NUT_X}
        y2={HEIGHT - BOTTOM_PAD + 10}
        stroke="#DCE6DA"
        strokeWidth="1.6"
      />,
    );
  }

  elements.push(
    <text
      key="open-fret-label"
      x={LEFT_PAD + OPEN_COL_WIDTH / 2}
      y={HEIGHT - 10}
      textAnchor="middle"
      fill="#43574B"
      fontFamily="Spline Sans Mono, monospace"
      fontSize="11"
      fontWeight="500"
    >
      0
    </text>,
  );

  // Visible frets + Inlays
  for (let offset = 0; offset < NUM_FRETS; offset += 1) {
    const fret = windowStart + offset;
    const x = NUT_X + (offset + 1) * FRET_WIDTH;
    elements.push(
      <line
        key={`fret-line-${fret}`}
        x1={x}
        y1={TOP_PAD - 10}
        x2={x}
        y2={HEIGHT - BOTTOM_PAD + 10}
        stroke="#DCE6DA"
        strokeWidth="1.6"
      />,
    );

    const centerX = x - FRET_WIDTH / 2;
    if (INLAY_FRETS.includes(fret)) {
      if (DOUBLE_DOT_INLAYS.includes(fret)) {
        elements.push(
          <circle
            key={`inlay-${fret}-a`}
            cx={centerX}
            cy={TOP_PAD + 1.5 * STRING_GAP}
            r="4"
            fill="#C9DACD"
          />,
          <circle
            key={`inlay-${fret}-b`}
            cx={centerX}
            cy={TOP_PAD + 3.5 * STRING_GAP}
            r="4"
            fill="#C9DACD"
          />,
        );
      } else {
        elements.push(
          <circle
            key={`inlay-${fret}`}
            cx={centerX}
            cy={TOP_PAD + 2.5 * STRING_GAP}
            r="4"
            fill="#C9DACD"
          />,
        );
      }
    }

    elements.push(
      <text
        key={`fret-number-${fret}`}
        x={centerX}
        y={HEIGHT - 10}
        textAnchor="middle"
        fill="#43574B"
        fontFamily="Spline Sans Mono, monospace"
        fontSize="11"
        fontWeight="500"
      >
        {fret}
      </text>,
    );
  }

  // Strings + Interactive Hit Zones
  for (let row = 0; row < 6; row += 1) {
    const stringIndex = 5 - row;
    const y = TOP_PAD + row * STRING_GAP;
    const strokeWidth = 1 + (5 - stringIndex) * 0.22;
    const isActive = activeIndices.includes(stringIndex);
    const strokeColor = isActive ? '#2B6878' : '#C9DACD';
    const stringNumber = indexToStringNumber(stringIndex);

    elements.push(
      <line
        key={`string-${stringIndex}`}
        x1={NUT_X}
        y1={y}
        x2={WIDTH - RIGHT_PAD}
        y2={y}
        stroke={strokeColor}
        strokeWidth={strokeWidth.toFixed(2)}
      />,
      <text
        key={`string-label-${stringIndex}`}
        x={LEFT_PAD - 10}
        y={y + 4}
        textAnchor="end"
        fill={isActive ? '#192720' : '#43574B'}
        fontFamily="Spline Sans Mono, monospace"
        fontSize="11"
        fontWeight="500"
      >
        {getStringLegendLabel(stringNumber, notation)}
      </text>,
    );

    if (isActive) {
      const makeHitZone = (fret: number, x: number, width: number) => (
        <rect
          key={`hit-${stringIndex}-${fret}`}
          x={x}
          y={y - STRING_GAP / 2}
          width={width}
          height={STRING_GAP}
          rx="4"
          fill="transparent"
          className="fret-hit"
          data-str={stringIndex}
          data-fret={fret}
          role="button"
          tabIndex={0}
          aria-label={`Cuerda ${stringNumber}, traste ${fret}`}
          onClick={() => onTogglePlace(stringNumber, fret)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              onTogglePlace(stringNumber, fret);
            }
          }}
        />
      );

      // Open string hit zone (fret 0)
      elements.push(makeHitZone(0, LEFT_PAD, OPEN_COL_WIDTH));

      for (let offset = 0; offset < NUM_FRETS; offset += 1) {
        const fret = windowStart + offset;
        const x = NUT_X + offset * FRET_WIDTH;
        elements.push(makeHitZone(fret, x, FRET_WIDTH));
      }
    }
  }

  // User-placed markers
  for (const stringNumber of activeStrings) {
    const fret = placed[stringNumber];
    if (fret === undefined || !isFretVisible(fret)) continue;

    const stringIndex = 6 - stringNumber;
    const row = 5 - stringIndex;
    const y = TOP_PAD + row * STRING_GAP;
    const x = fretCenterX(fret);
    const pc = getPcAt(stringNumber, fret);
    const noteText = nameForPc(pc);
    const matchingTone = showSolution ? solutionTones.get(pc) : undefined;
    const isCorrectTone = matchingTone !== undefined;

    elements.push(
      <g key={`user-note-${stringNumber}`}>
        <circle
          cx={x}
          cy={y}
          r={isCorrectTone ? 13 : 12}
          fill={matchingTone ? solutionFill(matchingTone) : 'url(#userOrb)'}
          stroke="#FFFFFF"
          strokeWidth="1.8"
          className="pointer-events-none"
        />
        <text
          x={x}
          y={y + 4}
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="Spline Sans Mono, monospace"
          fontSize="11"
          fontWeight="600"
          className="pointer-events-none"
        >
          {noteText}
        </text>
      </g>,
    );
  }

  // Solution markers
  if (showSolution) {
    for (const note of exercise.voicing.notes) {
      if (!isFretVisible(note.fret)) continue;
      if (placed[note.stringNumber] === note.fret) continue;
      const row = 5 - note.stringIndex;
      const y = TOP_PAD + row * STRING_GAP;
      const x = fretCenterX(note.fret);
      const fill = solutionFill(note);
      const noteText = nameForPc(note.pc);

      elements.push(
        <g key={`solution-note-${note.stringNumber}-${note.fret}`}>
          <circle
            cx={x}
            cy={y}
            r="13"
            fill={fill}
            stroke="#FFFFFF"
            strokeWidth="1.8"
            className="pointer-events-none"
          />
          <text
            x={x}
            y={y + 4}
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Spline Sans Mono, monospace"
            fontSize="11"
            fontWeight="600"
            className="pointer-events-none"
          >
            {noteText}
          </text>
        </g>,
      );
    }
  }

  return (
    <svg
      id="builder-fretboard-svg"
      viewBox="0 0 920 250"
      className="w-full h-auto min-w-[700px] touch-pan-x"
      role="img"
      aria-label={t('construction.fretboardAria', { start: windowStart, end: windowEnd })}
    >
      {elements}
    </svg>
  );
}
