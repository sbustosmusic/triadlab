import type {
  ChordDegree,
  Notation,
  RootSpelling,
  SpelledNote,
  TriadQuality,
  TriadSpelling,
} from '../types/music';
import {
  LETTER_PCS,
  LETTERS,
  accidentalToString,
  getSimpleNoteName,
  localizeNoteName,
  normalizePc,
  prefersFlatRoot,
} from './notes';
import { QUALITY_DEFINITIONS, TRIAD_QUALITIES } from './intervals';

interface RootLetterCandidate {
  letter: string;
  accidental: number;
  name: string;
}

/**
 * Candidate root spellings per pitch class, ordered by preference.
 * Evaluation picks the spelling that produces the simplest, most readable
 * chord spelling (no double accidentals when an alternative exists).
 */
export const ROOT_SPELLING_CANDIDATES: Record<number, readonly RootLetterCandidate[]> = {
  0: [{ letter: 'C', accidental: 0, name: 'C' }],
  1: [
    { letter: 'D', accidental: -1, name: 'Db' },
    { letter: 'C', accidental: 1, name: 'C#' },
  ],
  2: [{ letter: 'D', accidental: 0, name: 'D' }],
  3: [
    { letter: 'E', accidental: -1, name: 'Eb' },
    { letter: 'D', accidental: 1, name: 'D#' },
  ],
  4: [{ letter: 'E', accidental: 0, name: 'E' }],
  5: [{ letter: 'F', accidental: 0, name: 'F' }],
  6: [
    { letter: 'F', accidental: 1, name: 'F#' },
    { letter: 'G', accidental: -1, name: 'Gb' },
  ],
  7: [{ letter: 'G', accidental: 0, name: 'G' }],
  8: [
    { letter: 'A', accidental: -1, name: 'Ab' },
    { letter: 'G', accidental: 1, name: 'G#' },
  ],
  9: [{ letter: 'A', accidental: 0, name: 'A' }],
  10: [
    { letter: 'B', accidental: -1, name: 'Bb' },
    { letter: 'A', accidental: 1, name: 'A#' },
  ],
  11: [{ letter: 'B', accidental: 0, name: 'B' }],
};

interface SpelledDegree {
  letter: string;
  accidental: number;
  name: string;
  pc: number;
}

function spellDegree(
  rootLetter: string,
  letterSteps: number,
  targetPc: number,
): SpelledDegree {
  const rootIndex = LETTERS.indexOf(rootLetter as (typeof LETTERS)[number]);
  const letterIndex = (rootIndex + letterSteps) % 7;
  const letter = LETTERS[letterIndex];
  const basePc = LETTER_PCS[letterIndex];

  const forward = ((targetPc - basePc) % 12 + 12) % 12;
  const accidental = forward > 6 ? forward - 12 : forward;

  return {
    letter,
    accidental,
    name: `${letter}${accidentalToString(accidental)}`,
    pc: normalizePc(targetPc),
  };
}

interface CandidateEvaluation {
  root: RootLetterCandidate;
  degrees: [SpelledDegree, SpelledDegree, SpelledDegree];
  score: number;
}

/**
 * Generates the canonical spelling for a triad.
 * Example: G minor → G, Bb, D. Db major → Db, F, Ab. C diminished → C, Eb, Gb.
 */
export function createTriadSpelling(
  rootPc: number,
  quality: TriadQuality,
  rootSpelling?: RootSpelling,
): TriadSpelling {
  const root = normalizePc(rootPc);
  const def = QUALITY_DEFINITIONS[quality];
  const pcs = getTriadPitchClasses(root, quality);
  const allCandidates = ROOT_SPELLING_CANDIDATES[root];
  const preferredCandidate = rootSpelling
    ? allCandidates.find((candidate) =>
        rootSpelling === 'sharp' ? candidate.accidental >= 0 : candidate.accidental <= 0,
      )
    : undefined;
  const candidates = preferredCandidate ? [preferredCandidate] : allCandidates;

  let best: CandidateEvaluation | null = null;

  for (let candidateIndex = 0; candidateIndex < candidates.length; candidateIndex += 1) {
    const candidate = candidates[candidateIndex];
    const rootDegree: SpelledDegree = {
      letter: candidate.letter,
      accidental: candidate.accidental,
      name: candidate.name,
      pc: root,
    };
    const third = spellDegree(candidate.letter, def.letterSteps[1], pcs[1]);
    const fifth = spellDegree(candidate.letter, def.letterSteps[2], pcs[2]);
    const degrees: [SpelledDegree, SpelledDegree, SpelledDegree] = [rootDegree, third, fifth];

    let doublePenalty = 0;
    let accidentalCount = 0;
    for (const degree of degrees) {
      const abs = Math.abs(degree.accidental);
      if (abs > 1) doublePenalty += 100 * (abs - 1);
      accidentalCount += abs;
    }

    const score = doublePenalty + accidentalCount * 2 + candidateIndex * 0.1;
    if (!best || score < best.score) {
      best = { root: candidate, degrees, score };
    }
  }

  // Every pitch class has at least one candidate.
  if (!best) {
    throw new Error(`No spelling candidates for pitch class ${root}`);
  }
  const evaluation: CandidateEvaluation = best;
  const preferFlat = rootSpelling
    ? evaluation.root.accidental < 0
    : prefersFlatRoot(root);

  const names: [string, string, string] = [evaluation.degrees[0].name, evaluation.degrees[1].name, evaluation.degrees[2].name];

  // In automatic spelling, double accidentals are avoided: respell that note
  // enharmonically with a single accidental. When the user explicitly chooses a
  // root spelling, preserve the theoretically correct chord spelling.
  if (!rootSpelling) {
    for (let i = 1; i < 3; i += 1) {
      if (Math.abs(evaluation.degrees[i].accidental) > 1) {
        names[i] = getSimpleNoteName(pcs[i], 'american', preferFlat);
      }
    }
  }

  const notes: [SpelledNote, SpelledNote, SpelledNote] = [
    { pc: pcs[0], name: names[0], degree: 0, intervalLabel: def.degreeLabels[0] },
    { pc: pcs[1], name: names[1], degree: 1, intervalLabel: def.degreeLabels[1] },
    { pc: pcs[2], name: names[2], degree: 2, intervalLabel: def.degreeLabels[2] },
  ];

  return {
    rootPc: root,
    rootName: names[0],
    quality,
    notes,
    preferFlat,
  };
}

export function getTriadPitchClasses(
  rootPc: number,
  quality: TriadQuality,
): [number, number, number] {
  const root = normalizePc(rootPc);
  const intervals = QUALITY_DEFINITIONS[quality].intervals;
  return [
    normalizePc(root + intervals[0]),
    normalizePc(root + intervals[1]),
    normalizePc(root + intervals[2]),
  ];
}

export function getTriadRootDisplayName(
  rootPc: number,
  quality: TriadQuality,
  notation: Notation = 'american',
): string {
  return localizeNoteName(createTriadSpelling(rootPc, quality).rootName, notation);
}

export function getTriadNoteNames(
  rootPc: number,
  quality: TriadQuality,
  notation: Notation = 'american',
): [string, string, string] {
  const spelling = createTriadSpelling(rootPc, quality);
  return [
    localizeNoteName(spelling.notes[0].name, notation),
    localizeNoteName(spelling.notes[1].name, notation),
    localizeNoteName(spelling.notes[2].name, notation),
  ];
}

/** Map from pitch class to localised note spelling for the chord tones. */
export function getChordToneNameMap(
  rootPc: number,
  quality: TriadQuality,
  notation: Notation = 'american',
): Map<number, string> {
  const spelling = createTriadSpelling(rootPc, quality);
  const map = new Map<number, string>();
  for (const note of spelling.notes) {
    map.set(note.pc, localizeNoteName(note.name, notation));
  }
  return map;
}

export function getChordDegreeMeta(
  rootPc: number,
  quality: TriadQuality,
): Array<{ pc: number; degree: ChordDegree; intervalLabel: string }> {
  const pcs = getTriadPitchClasses(rootPc, quality);
  const labels = QUALITY_DEFINITIONS[quality].degreeLabels;
  return pcs.map((pc, index) => ({
    pc,
    degree: index as ChordDegree,
    intervalLabel: labels[index],
  }));
}

export interface TriadIdentification {
  rootPc: number;
  quality: TriadQuality;
}

/**
 * Identifies every triad (root + quality) whose pitch-class set matches the input.
 * Augmented triads are symmetrical, so more than one match can be returned.
 */
export function identifyTriadsFromPcs(pcs: ReadonlyArray<number>): TriadIdentification[] {
  const input = Array.from(new Set(pcs.map(normalizePc))).sort((a, b) => a - b);
  if (input.length !== 3) return [];

  const matches: TriadIdentification[] = [];
  for (let root = 0; root < 12; root += 1) {
    for (const quality of TRIAD_QUALITIES) {
      const candidate = getTriadPitchClasses(root, quality)
        .slice()
        .sort((a, b) => a - b);
      if (candidate.every((pc, index) => pc === input[index])) {
        matches.push({ rootPc: root, quality });
      }
    }
  }
  return matches;
}

/** Returns the first matching triad, optionally preferring a supplied root. */
export function identifyTriadFromPcs(
  pcs: ReadonlyArray<number>,
  preferredRootPc?: number,
): TriadIdentification | null {
  const matches = identifyTriadsFromPcs(pcs);
  if (matches.length === 0) return null;
  if (preferredRootPc !== undefined) {
    const preferred = normalizePc(preferredRootPc);
    const match = matches.find((item) => item.rootPc === preferred);
    if (match) return match;
  }
  return matches[0];
}
