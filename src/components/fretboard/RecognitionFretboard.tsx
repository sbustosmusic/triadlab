import type { ReactNode } from 'react';
import type { Notation, StringSetId, TriadQuality, Voicing } from '../../types/music';
import { createTriadSpelling } from '../../engine/chords';
import { getStringLegendLabel, indexToStringNumber, STRING_SETS } from '../../engine/fretboard';
import { getSimpleNoteName, localizeNoteName } from '../../engine/notes';

const WIDTH = 740;
const HEIGHT = 220;
const LEFT_PAD = 60;
const RIGHT_PAD = 24;
const TOP_PAD = 24;
const BOTTOM_PAD = 34;
const DEFAULT_NUM_FRETS = 7;
const STRING_GAP = (HEIGHT - TOP_PAD - BOTTOM_PAD) / 5;
const INLAY_FRETS = [3, 5, 7, 9, 12, 15, 17, 19, 21, 24];

interface RecognitionFretboardProps {
  voicing: Voicing;
  stringSet: StringSetId;
  revealed: boolean;
  notation: Notation;
  rootPc: number;
  quality: TriadQuality;
}

export function RecognitionFretboard({
  voicing,
  stringSet,
  revealed,
  notation,
  rootPc,
  quality,
}: RecognitionFretboardProps) {
  const frets = voicing.frets;
  const minFret = Math.min(...frets);
  const maxFret = Math.max(...frets);

  let startFret = Math.max(1, minFret - 1);
  let numFrets = DEFAULT_NUM_FRETS;

  if (maxFret - minFret > 6) {
    // Edge case: a forced wide voicing does not fit the default 7-fret window.
    // Extend the window inside the same frame so every note remains visible.
    startFret = Math.max(1, minFret);
    numFrets = Math.min(12, Math.max(DEFAULT_NUM_FRETS, maxFret - startFret + 1));
  } else {
    if (maxFret - startFret > 6) startFret = maxFret - 6;
    if (minFret === 0) startFret = 1;
  }

  const fretWidth = (WIDTH - LEFT_PAD - RIGHT_PAD) / numFrets;

  const spelling = createTriadSpelling(rootPc, quality);
  const chordToneNames = new Map<number, string>(
    spelling.notes.map((note) => [note.pc, localizeNoteName(note.name, notation)]),
  );
  const activeIndices = STRING_SETS[stringSet].indices;

  const elements: ReactNode[] = [];

  elements.push(
    <defs key="defs">
      <radialGradient id="recogRootBead" cx="35%" cy="28%" r="68%">
        <stop offset="0%" stopColor="#E89A72" />
        <stop offset="38%" stopColor="#C45D31" />
        <stop offset="100%" stopColor="#9A3F1A" />
      </radialGradient>
      <radialGradient id="recogThirdBead" cx="35%" cy="28%" r="68%">
        <stop offset="0%" stopColor="#83B9C7" />
        <stop offset="42%" stopColor="#2B6878" />
        <stop offset="100%" stopColor="#1A4754" />
      </radialGradient>
      <radialGradient id="recogFifthBead" cx="35%" cy="28%" r="68%">
        <stop offset="0%" stopColor="#78A66A" />
        <stop offset="38%" stopColor="#315E46" />
        <stop offset="100%" stopColor="#1E3D2D" />
      </radialGradient>
      <radialGradient id="recogMysteryBead" cx="35%" cy="28%" r="68%">
        <stop offset="0%" stopColor="#E5B65D" />
        <stop offset="42%" stopColor="#9A6818" />
        <stop offset="100%" stopColor="#6E480D" />
      </radialGradient>
    </defs>,
  );

  elements.push(
    <rect
      key="bed"
      x={LEFT_PAD}
      y={TOP_PAD - 8}
      width={WIDTH - LEFT_PAD - RIGHT_PAD}
      height={HEIGHT - TOP_PAD - BOTTOM_PAD + 16}
      rx="7"
      fill="#FFFFFF"
      stroke="#7A9484"
      strokeWidth="1.4"
    />,
  );

  if (startFret === 1) {
    elements.push(
      <line
        key="nut"
        x1={LEFT_PAD}
        y1={TOP_PAD - 8}
        x2={LEFT_PAD}
        y2={HEIGHT - BOTTOM_PAD + 8}
        stroke="#192720"
        strokeWidth="3.5"
      />,
    );
  }

  for (let index = 0; index <= numFrets; index += 1) {
    const x = LEFT_PAD + index * fretWidth;

    if (index > 0 || startFret > 1) {
      elements.push(
        <line
          key={`fret-line-${index}`}
          x1={x}
          y1={TOP_PAD - 8}
          x2={x}
          y2={HEIGHT - BOTTOM_PAD + 8}
          stroke="#DCE6DA"
          strokeWidth="1.8"
        />,
      );
    }

    if (index < numFrets) {
      const fretNumber = startFret + index;
      const centerX = x + fretWidth / 2;
      if (INLAY_FRETS.includes(fretNumber)) {
        if (fretNumber === 12 || fretNumber === 24) {
          elements.push(
            <circle
              key={`inlay-${fretNumber}-a-${index}`}
              cx={centerX}
              cy={TOP_PAD + 1.5 * STRING_GAP}
              r="3.8"
              fill="#C9DACD"
            />,
            <circle
              key={`inlay-${fretNumber}-b-${index}`}
              cx={centerX}
              cy={TOP_PAD + 3.5 * STRING_GAP}
              r="3.8"
              fill="#C9DACD"
            />,
          );
        } else {
          elements.push(
            <circle
              key={`inlay-${fretNumber}`}
              cx={centerX}
              cy={TOP_PAD + 2.5 * STRING_GAP}
              r="3.8"
              fill="#C9DACD"
            />,
          );
        }
      }
      elements.push(
        <text
          key={`fret-number-${fretNumber}`}
          x={centerX}
          y={HEIGHT - 10}
          textAnchor="middle"
          fill="#43574B"
          fontFamily="Spline Sans Mono, monospace"
          fontSize="11"
          fontWeight="500"
        >
          {fretNumber}
        </text>,
      );
    }
  }

  for (let stringIndex = 0; stringIndex < 6; stringIndex += 1) {
    const row = 5 - stringIndex;
    const y = TOP_PAD + row * STRING_GAP;
    const isActiveSet = activeIndices.includes(stringIndex);
    const strokeWidth = 1.0 + (5 - stringIndex) * 0.25;
    const strokeColor = isActiveSet ? '#2B6878' : '#C9DACD';
    const stringNumber = indexToStringNumber(stringIndex);

    elements.push(
      <line
        key={`string-${stringIndex}`}
        x1={LEFT_PAD}
        y1={y}
        x2={WIDTH - RIGHT_PAD}
        y2={y}
        stroke={strokeColor}
        strokeWidth={strokeWidth.toFixed(2)}
      />,
      <text
        key={`string-label-${stringIndex}`}
        x={LEFT_PAD - 14}
        y={y + 4}
        textAnchor="end"
        fill={isActiveSet ? '#192720' : '#43574B'}
        fontFamily="Spline Sans Mono, monospace"
        fontSize="11"
        fontWeight="500"
      >
        {getStringLegendLabel(stringNumber, notation)}
      </text>,
    );
  }

  for (const note of voicing.notes) {
    const row = 5 - note.stringIndex;
    const y = TOP_PAD + row * STRING_GAP;
    const x =
      note.fret === 0
        ? LEFT_PAD - 2
        : LEFT_PAD + (note.fret - startFret + 0.5) * fretWidth;

    let fill: string;
    if (revealed) {
      if (note.isRoot) fill = 'url(#recogRootBead)';
      else if (note.degree === 2) fill = 'url(#recogFifthBead)';
      else fill = 'url(#recogThirdBead)';
    } else {
      fill = note.isBass ? 'url(#recogThirdBead)' : 'url(#recogMysteryBead)';
    }

    const label = revealed
      ? chordToneNames.get(note.pc) ?? getSimpleNoteName(note.pc, notation, false)
      : '?';

    elements.push(
      <g key={`note-${note.stringNumber}-${note.fret}`}>
        <circle cx={x} cy={y} r="14" fill={fill} stroke="#FFFFFF" strokeWidth="1.8" />
        <text
          x={x}
          y={y + 4}
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="Spline Sans Mono, monospace"
          fontSize="11"
          fontWeight="600"
        >
          {label}
        </text>
      </g>,
    );
  }

  return (
    <svg
      id="recog-fretboard-svg"
      viewBox="0 0 740 220"
      className="w-full h-auto"
      role="img"
      aria-label="Diagrama de tríada para reconocer en el diapasón"
    >
      {elements}
    </svg>
  );
}
