import type {
  ConstructionValidationResult,
  Exercise,
  Inversion,
  NoteSetValidationResult,
  PlacedFrets,
  RecognitionAnswer,
  RecognitionValidationResult,
  TriadQuality,
} from '../types/music';
import { getTriadPitchClasses } from './chords';
import { detectInversionFromPitchedNotes, getInversionOrder, normalizeInversion } from './inversions';
import {
  DEFAULT_MAX_FRET,
  DEFAULT_MIN_FRET,
  STRING_SETS,
  getFretNoteAt,
  isValidFret,
} from './fretboard';
import { normalizePc, parseNoteNameToPc } from './notes';

export interface EquivalentAugmentedSolution {
  rootPc: number;
  inversion: Inversion;
}

/**
 * Returns the three equivalent root/inversion readings of an augmented triad.
 * For other qualities it returns the single canonical solution.
 */
export function getEquivalentAugmentedSolutions(
  exercise: Pick<Exercise, 'rootPc' | 'quality' | 'inversion'>,
): EquivalentAugmentedSolution[] {
  const rootPc = normalizePc(exercise.rootPc);
  const inversion = normalizeInversion(exercise.inversion);
  if (exercise.quality !== 'Aumentado') return [{ rootPc, inversion }];

  return [0, 1, 2].map((rotation) => ({
    rootPc: normalizePc(rootPc + rotation * 4),
    inversion: ((inversion - rotation + 3) % 3) as Inversion,
  }));
}

/**
 * Recognition mode: validates chord root, quality and inversion.
 */
export function validateRecognitionAnswer(
  exercise: Pick<Exercise, 'rootPc' | 'quality' | 'inversion'>,
  answer: RecognitionAnswer,
): RecognitionValidationResult {
  const expectedRoot = normalizePc(exercise.rootPc);
  const answerRoot = normalizePc(answer.rootPc);
  const answerInversion = normalizeInversion(answer.inversion);
  const qualityCorrect = answer.quality === exercise.quality;
  const expectedInversion = normalizeInversion(exercise.inversion);
  let rootCorrect = answerRoot === expectedRoot;
  let inversionCorrect = answerInversion === expectedInversion;

  // Augmented triads are symmetrical: each chord tone can be understood as the
  // root of an equivalent augmented triad. Accept those equivalent roots when
  // the inversion is adjusted accordingly for the chosen root.
  if (!rootCorrect && qualityCorrect && exercise.quality === 'Aumentado') {
    const equivalent = getEquivalentAugmentedSolutions(exercise).find(
      (solution) => solution.rootPc === answerRoot,
    );
    if (equivalent) {
      rootCorrect = true;
      inversionCorrect = answerInversion === equivalent.inversion;
    }
  }

  const chordCorrect = rootCorrect && qualityCorrect;

  return {
    correct: chordCorrect && inversionCorrect,
    rootCorrect,
    qualityCorrect,
    chordCorrect,
    inversionCorrect,
  };
}

/**
 * Construction mode: validates a fretboard placement on the active string set.
 * The answer is accepted when the three notes form the requested triad and
 * the actual lowest sounding note produces the requested inversion.
 */
export function validateConstructionAnswer(
  exercise: Pick<Exercise, 'rootPc' | 'quality' | 'inversion' | 'stringSet'>,
  placed: PlacedFrets,
  options: { minFret?: number; maxFret?: number } = {},
): ConstructionValidationResult {
  const minFret = options.minFret ?? DEFAULT_MIN_FRET;
  const maxFret = options.maxFret ?? DEFAULT_MAX_FRET;
  const stringNumbers = STRING_SETS[exercise.stringSet].stringNumbers;
  const triadPcs = getTriadPitchClasses(exercise.rootPc, exercise.quality);
  const expectedOrder = getInversionOrder(exercise.inversion);
  const expectedPcs = expectedOrder.map((degree) => triadPcs[degree]);

  const entries = stringNumbers.map((stringNumber) => ({
    stringNumber,
    fret: placed[stringNumber],
  }));

  const complete = entries.every(
    (entry) => typeof entry.fret === 'number' && isValidFret(entry.fret, minFret, maxFret),
  );

  if (!complete) {
    return {
      complete: false,
      correct: false,
      chordCorrect: false,
      inversionCorrect: false,
      detectedInversion: null,
      expectedPcs,
      actualPcs: [],
    };
  }

  const notes = entries.map((entry) => getFretNoteAt(entry.stringNumber, entry.fret as number));
  const actualPcs = notes.map((note) => note.pc);
  const uniqueActual = new Set(actualPcs);
  const uniqueTriad = new Set(triadPcs);

  const chordCorrect =
    uniqueActual.size === 3 &&
    actualPcs.every((pc) => uniqueTriad.has(pc)) &&
    triadPcs.every((pc) => uniqueActual.has(pc));

  const detectedInversion: Inversion | null = chordCorrect
    ? detectInversionFromPitchedNotes(notes, exercise.rootPc, exercise.quality)
    : null;
  const inversionCorrect = detectedInversion === exercise.inversion;

  return {
    complete: true,
    correct: chordCorrect && inversionCorrect,
    chordCorrect,
    inversionCorrect,
    detectedInversion,
    expectedPcs,
    actualPcs,
  };
}

/**
 * Validates an answer expressed as note names or pitch classes.
 * Order-insensitive and enharmonic-aware (C#/Db, Do#/Reb, B#/C, Cb/B, …).
 */
export function validateTriadNoteNames(
  rootPc: number,
  quality: TriadQuality,
  entered: ReadonlyArray<string | number>,
): NoteSetValidationResult {
  const triadPcs = getTriadPitchClasses(rootPc, quality);
  const parsed: number[] = [];

  for (const entry of entered) {
    if (typeof entry === 'number') {
      if (Number.isFinite(entry)) parsed.push(normalizePc(entry));
    } else {
      const pc = parseNoteNameToPc(entry);
      if (pc !== null) parsed.push(pc);
    }
  }

  const unique = Array.from(new Set(parsed));
  const matchedPcs = triadPcs.filter((pc) => unique.includes(pc));
  const missingPcs = triadPcs.filter((pc) => !unique.includes(pc));
  const extraPcs = unique.filter((pc) => !triadPcs.includes(pc));

  const correct =
    parsed.length === triadPcs.length &&
    missingPcs.length === 0 &&
    extraPcs.length === 0;

  return { correct, matchedPcs, missingPcs, extraPcs };
}

/**
 * Full construction-mode chord answer validation: root, quality and the three notes.
 * Useful for note-name entry or for checking text answers independently of the diagram.
 */
export function validateChordAnswer(
  expected: { rootPc: number; quality: TriadQuality; inversion: Inversion },
  answer: {
    rootPc: number;
    quality: TriadQuality;
    inversion: Inversion;
    notes: ReadonlyArray<string | number>;
  },
): {
  chordCorrect: boolean;
  inversionCorrect: boolean;
  notesCorrect: boolean;
  correct: boolean;
  notesResult: NoteSetValidationResult;
} {
  const rootCorrect = normalizePc(answer.rootPc) === normalizePc(expected.rootPc);
  const qualityCorrect = answer.quality === expected.quality;
  const chordCorrect = rootCorrect && qualityCorrect;
  const inversionCorrect = answer.inversion === expected.inversion;
  const notesResult = validateTriadNoteNames(expected.rootPc, expected.quality, answer.notes);

  return {
    chordCorrect,
    inversionCorrect,
    notesCorrect: notesResult.correct,
    correct: chordCorrect && inversionCorrect && notesResult.correct,
    notesResult,
  };
}
