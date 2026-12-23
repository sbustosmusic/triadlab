import type {
  FretNote,
  Notation,
  StringNumber,
  StringSetId,
} from '../types/music';
import { getSimpleNoteName, midiToOctave, midiToPc } from './notes';

export interface StringTuning {
  stringNumber: StringNumber;
  openNote: string;
  openPc: number;
  midi: number;
  octave: number;
}

/** Standard guitar tuning: string 6 → E2 (40), 5 → A2 (45), 4 → D3 (50), 3 → G3 (55), 2 → B3 (59), 1 → E4 (64). */
export const STANDARD_TUNING: readonly StringTuning[] = [
  { stringNumber: 6, openNote: 'E', openPc: 4, midi: 40, octave: 2 },
  { stringNumber: 5, openNote: 'A', openPc: 9, midi: 45, octave: 2 },
  { stringNumber: 4, openNote: 'D', openPc: 2, midi: 50, octave: 3 },
  { stringNumber: 3, openNote: 'G', openPc: 7, midi: 55, octave: 3 },
  { stringNumber: 2, openNote: 'B', openPc: 11, midi: 59, octave: 3 },
  { stringNumber: 1, openNote: 'E', openPc: 4, midi: 64, octave: 4 },
];

export const STRING_NUMBERS: readonly StringNumber[] = [6, 5, 4, 3, 2, 1];

export const DEFAULT_MIN_FRET = 0;
export const DEFAULT_MAX_FRET = 12;
export const FRETBOARD_FRET_COUNT = 12;

export interface StringSetDefinition {
  id: StringSetId;
  stringNumbers: readonly [StringNumber, StringNumber, StringNumber];
  /** Indices 0..5 (0 = string 6 … 5 = string 1). */
  indices: readonly [number, number, number];
  /** Short label, e.g. "6.ª cuerda". */
  label: string;
  /** Long label, e.g. "Cuerdas 6–5–4". */
  description: string;
  /** Numeric range used in compact metadata, e.g. "6–5–4". */
  range: string;
}

export const STRING_SETS: Record<StringSetId, StringSetDefinition> = {
  6: {
    id: 6,
    stringNumbers: [6, 5, 4],
    indices: [0, 1, 2],
    label: '6.ª cuerda',
    description: 'Cuerdas 6–5–4',
    range: '6–5–4',
  },
  5: {
    id: 5,
    stringNumbers: [5, 4, 3],
    indices: [1, 2, 3],
    label: '5.ª cuerda',
    description: 'Cuerdas 5–4–3',
    range: '5–4–3',
  },
  4: {
    id: 4,
    stringNumbers: [4, 3, 2],
    indices: [2, 3, 4],
    label: '4.ª cuerda',
    description: 'Cuerdas 4–3–2',
    range: '4–3–2',
  },
  3: {
    id: 3,
    stringNumbers: [3, 2, 1],
    indices: [3, 4, 5],
    label: '3.ª cuerda',
    description: 'Cuerdas 3–2–1',
    range: '3–2–1',
  },
};

export const STRING_SET_IDS: readonly StringSetId[] = [6, 5, 4, 3];

export function isStringNumber(value: number): value is StringNumber {
  return Number.isInteger(value) && value >= 1 && value <= 6;
}

export function isStringSetId(value: number): value is StringSetId {
  return value === 3 || value === 4 || value === 5 || value === 6;
}

/** 0 for string 6, 5 for string 1. */
export function stringNumberToIndex(stringNumber: StringNumber): number {
  return 6 - stringNumber;
}

/** Converts an array index (0 = string 6) to a string number (6..1). */
export function indexToStringNumber(index: number): StringNumber {
  return (6 - index) as StringNumber;
}

export function getStringTuning(stringNumber: StringNumber): StringTuning {
  return STANDARD_TUNING[stringNumberToIndex(stringNumber)];
}

export function getStringOpenMidi(stringNumber: StringNumber): number {
  return getStringTuning(stringNumber).midi;
}

export function getStringOpenPc(stringNumber: StringNumber): number {
  return getStringTuning(stringNumber).openPc;
}

export function isValidFret(
  fret: number,
  minFret: number = DEFAULT_MIN_FRET,
  maxFret: number = DEFAULT_MAX_FRET,
): boolean {
  return Number.isInteger(fret) && fret >= minFret && fret <= maxFret;
}

export function getMidiAt(stringNumber: StringNumber, fret: number): number {
  return getStringOpenMidi(stringNumber) + fret;
}

export function getPcAt(stringNumber: StringNumber, fret: number): number {
  return midiToPc(getMidiAt(stringNumber, fret));
}

export function getOctaveAt(stringNumber: StringNumber, fret: number): number {
  return midiToOctave(getMidiAt(stringNumber, fret));
}

export function getFretNoteAt(stringNumber: StringNumber, fret: number): FretNote {
  const midi = getMidiAt(stringNumber, fret);
  return {
    stringNumber,
    stringIndex: stringNumberToIndex(stringNumber),
    fret,
    midi,
    pc: midiToPc(midi),
    octave: midiToOctave(midi),
  };
}

/** All frets in [minFret, maxFret] where the string sounds the given pitch class. */
export function getFretOptionsForPc(
  stringNumber: StringNumber,
  pc: number,
  minFret: number = DEFAULT_MIN_FRET,
  maxFret: number = DEFAULT_MAX_FRET,
): number[] {
  const options: number[] = [];
  const openPc = getStringOpenPc(stringNumber);
  for (let fret = minFret; fret <= maxFret; fret += 1) {
    if ((openPc + fret) % 12 === ((pc % 12) + 12) % 12) {
      options.push(fret);
    }
  }
  return options;
}

/** String legend label, e.g. "6 E" or "6 Mi". */
export function getStringLegendLabel(stringNumber: StringNumber, notation: Notation): string {
  const tuning = getStringTuning(stringNumber);
  return `${stringNumber} ${getSimpleNoteName(tuning.openPc, notation, false)}`;
}

export function getStringSetDefinition(stringSet: StringSetId): StringSetDefinition {
  return STRING_SETS[stringSet];
}

export function getStringSetStringNumbers(
  stringSet: StringSetId,
): readonly [StringNumber, StringNumber, StringNumber] {
  return STRING_SETS[stringSet].stringNumbers;
}

export function isStringInSet(stringNumber: StringNumber, stringSet: StringSetId): boolean {
  return STRING_SETS[stringSet].stringNumbers.includes(stringNumber);
}

/** Returns every note of the fretboard for the given strings and fret range. */
export function getFretboardNotes(
  stringNumbers: ReadonlyArray<StringNumber> = STRING_NUMBERS,
  minFret: number = DEFAULT_MIN_FRET,
  maxFret: number = DEFAULT_MAX_FRET,
): FretNote[] {
  const notes: FretNote[] = [];
  for (const stringNumber of stringNumbers) {
    for (let fret = minFret; fret <= maxFret; fret += 1) {
      notes.push(getFretNoteAt(stringNumber, fret));
    }
  }
  return notes;
}
