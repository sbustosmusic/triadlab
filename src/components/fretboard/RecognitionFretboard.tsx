import { useEffect, useState, type ReactNode } from 'react';
import type { Alteration, Notation, StringSetId, TriadQuality, Voicing } from '../../types/music';
import { createTriadSpelling } from '../../engine/chords';
import { getStringLegendLabel, indexToStringNumber, STRING_SETS } from '../../engine/fretboard';
import { getSimpleNoteName, localizeAlteredNoteName } from '../../engine/notes';
import { useLanguage } from '../../features/settings/LanguageContext';

interface FretboardLayout {
  width: number;
  height: number;
  leftPad: number;
  rightPad: number;
  topPad: number;
  bottomPad: number;
  numFrets: number;
  noteRadius: number;
  noteFontSize: number;
  labelFontSize: number;
}

const DESKTOP_LAYOUT: FretboardLayout = {
  width: 740,
  height: 220,
  leftPad: 60,
  rightPad: 24,
  topPad: 24,
  bottomPad: 34,
  numFrets: 7,
  noteRadius: 14,
  noteFontSize: 11,
  labelFontSize: 11,
};

const COMPACT_LAYOUT: FretboardLayout = {
  width: 470,
  height: 250,
  leftPad: 54,
  rightPad: 18,
  topPad: 22,
  bottomPad: 36,
  numFrets: 5,
  noteRadius: 15,
  noteFontSize: 12,
  labelFontSize: 12,
};

const INLAY_FRETS = [3, 5, 7, 9, 12, 15, 17, 19, 21, 24];

/** Below the Tailwind `sm` breakpoint the diagram uses a taller, more compact frame. */
function useCompactLayout(): boolean {
  const [compact, setCompact] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches,
  );

  useEffect(() => {
    const query = window.matchMedia('(max-width: 639px)');
    const handleChange = () => setCompact(query.matches);
    handleChange();
    query.addEventListener('change', handleChange);
    return () => query.removeEventListener('change', handleChange);
  }, []);

  return compact;
}

interface RecognitionFretboardProps {
  voicing: Voicing;
  stringSet: StringSetId;
  revealed: boolean;
  notation: Notation;
  alteration: Alteration;
  rootPc: number;
  quality: TriadQuality;
}

export function RecognitionFretboard({
  voicing,
  stringSet,
  revealed,
  notation,
  alteration,
  rootPc,
  quality,
}: RecognitionFretboardProps) {
  const { t } = useLanguage();
  const compact = useCompactLayout();
  const layout = compact ? COMPACT_LAYOUT : DESKTOP_LAYOUT;
  const {
    width,
    height,
    leftPad,
    rightPad,
    topPad,
    bottomPad,
    noteRadius,
    noteFontSize,
    labelFontSize,
  } = layout;
  const stringGap = (height - topPad - bottomPad) / 5;
  const frets = voicing.frets;
  const minFret = Math.min(...frets);
  const maxFret = Math.max(...frets);

  let startFret = Math.max(1, minFret - 1);
  let numFrets = layout.numFrets;

  if (maxFret - minFret > layout.numFrets - 1) {
    // Edge case: a forced wide voicing does not fit the default window.
    // Extend the window inside the same frame so every note remains visible.
    startFret = Math.max(1, minFret);
    numFrets = Math.min(12, Math.max(layout.numFrets, maxFret - startFret + 1));
  } else {
    if (maxFret - startFret > layout.numFrets - 1) {
      startFret = maxFret - (layout.numFrets - 1);
    }
    if (minFret === 0) startFret = 1;
  }

  const fretWidth = (width - leftPad - rightPad) / numFrets;

  const spelling = createTriadSpelling(rootPc, quality);
  const chordToneNames = new Map<number, string>(
    spelling.notes.map((note) => [
      note.pc,
      localizeAlteredNoteName(note.name, notation, alteration),
    ]),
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
      x={leftPad}
      y={topPad - 8}
      width={width - leftPad - rightPad}
      height={height - topPad - bottomPad + 16}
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
        x1={leftPad}
        y1={topPad - 8}
        x2={leftPad}
        y2={height - bottomPad + 8}
        stroke="#192720"
        strokeWidth="3.5"
      />,
    );
  }

  for (let index = 0; index <= numFrets; index += 1) {
    const x = leftPad + index * fretWidth;

    if (index > 0 || startFret > 1) {
      elements.push(
        <line
          key={`fret-line-${index}`}
          x1={x}
          y1={topPad - 8}
          x2={x}
          y2={height - bottomPad + 8}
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
              cy={topPad + 1.5 * stringGap}
              r="3.8"
              fill="#C9DACD"
            />,
            <circle
              key={`inlay-${fretNumber}-b-${index}`}
              cx={centerX}
              cy={topPad + 3.5 * stringGap}
              r="3.8"
              fill="#C9DACD"
            />,
          );
        } else {
          elements.push(
            <circle
              key={`inlay-${fretNumber}`}
              cx={centerX}
              cy={topPad + 2.5 * stringGap}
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
          y={height - 10}
          textAnchor="middle"
          fill="#43574B"
          fontFamily="Spline Sans Mono, monospace"
          fontSize={labelFontSize}
          fontWeight="500"
        >
          {fretNumber}
        </text>,
      );
    }
  }

  for (let stringIndex = 0; stringIndex < 6; stringIndex += 1) {
    const row = 5 - stringIndex;
    const y = topPad + row * stringGap;
    const isActiveSet = activeIndices.includes(stringIndex);
    const strokeWidth = 1.0 + (5 - stringIndex) * 0.25;
    const strokeColor = isActiveSet ? '#2B6878' : '#C9DACD';
    const stringNumber = indexToStringNumber(stringIndex);

    elements.push(
      <line
        key={`string-${stringIndex}`}
        x1={leftPad}
        y1={y}
        x2={width - rightPad}
        y2={y}
        stroke={strokeColor}
        strokeWidth={strokeWidth.toFixed(2)}
      />,
      <text
        key={`string-label-${stringIndex}`}
        x={leftPad - 14}
        y={y + 4}
        textAnchor="end"
        fill={isActiveSet ? '#192720' : '#43574B'}
        fontFamily="Spline Sans Mono, monospace"
        fontSize={labelFontSize}
        fontWeight="500"
      >
        {getStringLegendLabel(stringNumber, notation)}
      </text>,
    );
  }

  for (const note of voicing.notes) {
    const row = 5 - note.stringIndex;
    const y = topPad + row * stringGap;
    const x =
      note.fret === 0
        ? leftPad - 2
        : leftPad + (note.fret - startFret + 0.5) * fretWidth;

    let fill: string;
    if (revealed) {
      if (note.isRoot) fill = 'url(#recogRootBead)';
      else if (note.degree === 2) fill = 'url(#recogFifthBead)';
      else fill = 'url(#recogThirdBead)';
    } else {
      fill = 'url(#recogMysteryBead)';
    }

    const label = revealed
      ? chordToneNames.get(note.pc) ?? getSimpleNoteName(note.pc, notation, alteration === 'flat')
      : '?';

    elements.push(
      <g key={`note-${note.stringNumber}-${note.fret}`}>
        <circle cx={x} cy={y} r={noteRadius} fill={fill} stroke="#FFFFFF" strokeWidth="1.8" />
        <text
          x={x}
          y={y + 4}
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="Spline Sans Mono, monospace"
          fontSize={noteFontSize}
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
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-auto"
      role="img"
      aria-label={t('recognition.fretboardAria')}
    >
      {elements}
    </svg>
  );
}
