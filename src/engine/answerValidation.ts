import type {
  ConstructionValidationResult,
  Exercise,
  Inversion,
  NoteSetValidationResult,
  PlacedFrets,
  QualityFilter,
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

export interface EquivalentRecognitionSolution {
  rootPc: number;
  quality: TriadQuality;
  inversion: Inversion;
}

const SUS_FAMILY_QUALITIES: ReadonlyArray<TriadQuality> = ['Sus4', 'Sus2', 'Cuartal'];

export function isSusFamilyQuality(quality: TriadQuality): boolean {
  return SUS_FAMILY_QUALITIES.includes(quality);
}

function isQualityAvailable(quality: TriadQuality, qualities: QualityFilter = 'all'): boolean {
  return qualities === 'all' || qualities.includes(quality);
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
 * Returns the same sounding Sus4/Sus2/Cuartal chord read from each of its
 * three chord tones as root, with the inversion that matches the same bass.
 */
export function getEquivalentSusSolutions(
  exercise: Pick<Exercise, 'rootPc' | 'quality' | 'inversion'>,
): EquivalentRecognitionSolution[] {
  if (!isSusFamilyQuality(exercise.quality)) return [];

  const basePcs = getTriadPitchClasses(exercise.rootPc, exercise.quality);
  const bassPc = basePcs[normalizeInversion(exercise.inversion)];
  const solutions: EquivalentRecognitionSolution[] = [];

  for (const candidateRoot of basePcs) {
    const relative = basePcs.map((pc) => normalizePc(pc - candidateRoot));
    const has = (interval: number) => relative.includes(interval);
    const candidateQuality: TriadQuality | null =
      has(2) && has(7)
        ? 'Sus2'
        : has(5) && has(7)
          ? 'Sus4'
          : has(5) && has(10)
            ? 'Cuartal'
            : null;

    if (!candidateQuality) continue;

    const candidatePcs = getTriadPitchClasses(candidateRoot, candidateQuality);
    const bassDegree = candidatePcs.indexOf(bassPc);
    if (bassDegree !== -1) {
      solutions.push({
        rootPc: candidateRoot,
        quality: candidateQuality,
        inversion: bassDegree as Inversion,
      });
    }
  }

  return solutions;
}

/**
 * All recognition readings accepted for a given exercise: the three symmetric
 * readings of augmented triads, or the single canonical solution otherwise.
 */
export function getEquivalentRecognitionSolutions(
  exercise: Pick<Exercise, 'rootPc' | 'quality' | 'inversion'>,
): EquivalentRecognitionSolution[] {
  if (exercise.quality === 'Aumentado') {
    return getEquivalentAugmentedSolutions(exercise).map((solution) => ({
      ...solution,
      quality: 'Aumentado' as const,
    }));
  }
  return [
    {
      rootPc: normalizePc(exercise.rootPc),
      quality: exercise.quality,
      inversion: normalizeInversion(exercise.inversion),
    },
  ];
}

export interface RecognitionValidationOptions {
  /** Qualities currently enabled in the training filter; defaults to all. */
  availableQualities?: QualityFilter;
}

/**
 * Recognition mode: validates chord root, quality and inversion.
 */
export function validateRecognitionAnswer(
  exercise: Pick<Exercise, 'rootPc' | 'quality' | 'inversion'>,
  answer: RecognitionAnswer,
  options: RecognitionValidationOptions = {},
): RecognitionValidationResult {
  const expectedRoot = normalizePc(exercise.rootPc);
  const answerRoot = normalizePc(answer.rootPc);
  const answerInversion = normalizeInversion(answer.inversion);
  const qualityCorrectExact = answer.quality === exercise.quality;
  const expectedInversion = normalizeInversion(exercise.inversion);
  let rootCorrect = answerRoot === expectedRoot;
  let qualityCorrect = qualityCorrectExact;
  let inversionCorrect = answerInversion === expectedInversion;

  // Augmented triads are symmetrical: each chord tone can be understood as the
  // root of an equivalent augmented triad. Accept those equivalent roots when
  // the inversion is adjusted accordingly for the chosen root.
  if (!rootCorrect && qualityCorrectExact && exercise.quality === 'Aumentado') {
    const equivalent = getEquivalentAugmentedSolutions(exercise).find(
      (solution) => solution.rootPc === answerRoot,
    );
    if (equivalent) {
      rootCorrect = true;
      inversionCorrect = answerInversion === equivalent.inversion;
    }
  }

  // Sus4/Sus2/Cuartal can be read as each other only when more than one of
  // these qualities is enabled in the current training filter.
  if (exercise.quality !== 'Aumentado') {
    const availableSusReadings = getEquivalentSusSolutions(exercise).filter((solution) =>
      isQualityAvailable(solution.quality, options.availableQualities),
    );
    if (availableSusReadings.length > 1) {
      const equivalent = availableSusReadings.find(
        (solution) =>
          solution.rootPc === answerRoot && solution.quality === answer.quality,
      );
      if (equivalent) {
        rootCorrect = true;
        qualityCorrect = true;
        inversionCorrect = answerInversion === equivalent.inversion;
      }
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
