import type { ReactNode } from 'react';
import type {
  Exercise,
  Notation,
  PlacedFrets,
  StringNumber,
} from '../../types/music';
import { createTriadSpelling } from '../../engine/chords';
import {
  STRING_SETS,
  getPcAt,
  getStringLegendLabel,
  indexToStringNumber,
} from '../../engine/fretboard';
import { getSimpleNoteName, localizeNoteName } from '../../engine/notes';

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
const INLAY_FRETS = [3, 5, 7, 9, 12];

interface BuilderFretboardProps {
  exercise: Exercise;
  placed: PlacedFrets;
  showSolution: boolean;
  notation: Notation;
  onTogglePlace: (stringNumber: StringNumber, fret: number) => void;
}

export function BuilderFretboard({
  exercise,
  placed,
  showSolution,
  notation,
  onTogglePlace,
}: BuilderFretboardProps) {
  const activeIndices = STRING_SETS[exercise.stringSet].indices;
  const activeStrings = STRING_SETS[exercise.stringSet].stringNumbers;
  const spelling = createTriadSpelling(exercise.rootPc, exercise.quality);
  const chordToneNames = new Map<number, string>(
    spelling.notes.map((note) => [note.pc, localizeNoteName(note.name, notation)]),
  );

  const nameForPc = (pc: number): string =>
    chordToneNames.get(pc) ?? getSimpleNoteName(pc, notation, exercise.preferFlat);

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

  // Fretboard Bed (Frets 1-12)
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

  // Nut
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

  // Frets 1..12 + Inlays
  for (let fret = 1; fret <= NUM_FRETS; fret += 1) {
    const x = NUT_X + fret * FRET_WIDTH;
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
      if (fret === 12) {
        elements.push(
          <circle
            key="inlay-12-a"
            cx={centerX}
            cy={TOP_PAD + 1.5 * STRING_GAP}
            r="4"
            fill="#C9DACD"
          />,
          <circle
            key="inlay-12-b"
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

      for (let fret = 1; fret <= NUM_FRETS; fret += 1) {
        const x = NUT_X + (fret - 1) * FRET_WIDTH;
        elements.push(makeHitZone(fret, x, FRET_WIDTH));
      }
    }
  }

  // User-placed markers
  for (const stringNumber of activeStrings) {
    const fret = placed[stringNumber];
    if (fret === undefined) continue;

    const stringIndex = 6 - stringNumber;
    const row = 5 - stringIndex;
    const y = TOP_PAD + row * STRING_GAP;
    const x =
      fret === 0
        ? LEFT_PAD + OPEN_COL_WIDTH / 2
        : NUT_X + (fret - 0.5) * FRET_WIDTH;
    const pc = getPcAt(stringNumber, fret);
    const noteText = nameForPc(pc);

    elements.push(
      <g key={`user-note-${stringNumber}`}>
        <circle
          cx={x}
          cy={y}
          r="12"
          fill="url(#userOrb)"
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
      const row = 5 - note.stringIndex;
      const y = TOP_PAD + row * STRING_GAP;
      const x =
        note.fret === 0
          ? LEFT_PAD + OPEN_COL_WIDTH / 2
          : NUT_X + (note.fret - 0.5) * FRET_WIDTH;

      let fill: string;
      if (note.isRoot) fill = 'url(#solRootOrb)';
      else if (note.degree === 2) fill = 'url(#solFifthOrb)';
      else fill = 'url(#solThirdOrb)';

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
      aria-label="Diapasón interactivo de 12 trastes para construir tríadas"
    >
      {elements}
    </svg>
  );
}
