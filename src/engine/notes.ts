import type { Notation, RootSpelling, RootSpellingPreference } from '../types/music';

export const PITCH_CLASS_COUNT = 12;

export const NOTE_NAMES: Record<
  Notation,
  { sharp: readonly string[]; flat: readonly string[]; dual: readonly string[] }
> = {
  american: {
    sharp: ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'],
    flat: ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'],
    dual: ['C', 'C#/Db', 'D', 'D#/Eb', 'E', 'F', 'F#/Gb', 'G', 'G#/Ab', 'A', 'A#/Bb', 'B'],
  },
  latin: {
    sharp: ['Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si'],
    flat: ['Do', 'Reb', 'Re', 'Mib', 'Mi', 'Fa', 'Solb', 'Sol', 'Lab', 'La', 'Sib', 'Si'],
    dual: ['Do', 'Do#/Reb', 'Re', 'Re#/Mib', 'Mi', 'Fa', 'Fa#/Solb', 'Sol', 'Sol#/Lab', 'La', 'La#/Sib', 'Si'],
  },
};

/** Pitch classes whose canonical chord spelling uses flats. */
export const FLAT_ROOT_PCS: ReadonlySet<number> = new Set([1, 3, 5, 8, 10]);

export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;
export const LETTER_BASE_PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const LETTER_PCS = [0, 2, 4, 5, 7, 9, 11] as const;

const SOLFEGE_BY_LETTER: Record<string, string> = {
  C: 'Do',
  D: 'Re',
  E: 'Mi',
  F: 'Fa',
  G: 'Sol',
  A: 'La',
  B: 'Si',
};

const LETTER_BY_SOLFEGE: Record<string, string> = {
  DO: 'C',
  RE: 'D',
  MI: 'E',
  FA: 'F',
  SOL: 'G',
  LA: 'A',
  SI: 'B',
};

export function normalizePc(pc: number): number {
  if (!Number.isFinite(pc)) return 0;
  return ((Math.trunc(pc) % PITCH_CLASS_COUNT) + PITCH_CLASS_COUNT) % PITCH_CLASS_COUNT;
}

export function midiToPc(midi: number): number {
  return normalizePc(midi);
}

/** MIDI 60 = C4 → octave 4. MIDI 40 = E2 → octave 2. */
export function midiToOctave(midi: number): number {
  return Math.floor(midi / 12) - 1;
}

export function pcToMidi(pc: number, octave: number): number {
  return (octave + 1) * 12 + normalizePc(pc);
}

export function transposePc(pc: number, semitones: number): number {
  return normalizePc(pc + semitones);
}

export function semitonesBetween(fromPc: number, toPc: number): number {
  return normalizePc(toPc - fromPc);
}

export function prefersFlatRoot(pc: number): boolean {
  return FLAT_ROOT_PCS.has(normalizePc(pc));
}

export function getSimpleNoteName(pc: number, notation: Notation = 'american', preferFlat = false): string {
  const table = NOTE_NAMES[notation];
  return (preferFlat ? table.flat : table.sharp)[normalizePc(pc)];
}

export function getDualNoteName(pc: number, notation: Notation = 'american'): string {
  return NOTE_NAMES[notation].dual[normalizePc(pc)];
}

export function accidentalToString(accidental: number): string {
  if (accidental > 0) return '#'.repeat(accidental);
  if (accidental < 0) return 'b'.repeat(Math.abs(accidental));
  return '';
}

/** Converts a canonical American spelling (e.g. "Bb", "F#", "Cb") to Latin solfège. */
export function localizeNoteName(name: string, notation: Notation): string {
  if (notation === 'american') return name;
  const match = /^([A-G])([#b]{0,2})$/.exec(name);
  if (!match) return name;
  return `${SOLFEGE_BY_LETTER[match[1]]}${match[2]}`;
}

/**
 * Converts a note spelling to the selected notation and accidental preference.
 * "Bb" becomes "A#" in sharp mode and "F#" becomes "Gb" in flat mode.
 */
export function localizeAlteredNoteName(
  name: string,
  notation: Notation,
  spelling: RootSpelling,
): string {
  const pc = parseNoteNameToPc(name);
  if (pc === null) return localizeNoteName(name, notation);
  return getSimpleNoteName(pc, notation, spelling === 'flat');
}

/**
 * Resolves the spelling used for the current exercise. "both" alternates
 * between sharp and flat spellings on consecutive exercises.
 */
export function resolveRootSpelling(
  preference: RootSpellingPreference,
  exerciseNumber: number,
): RootSpelling {
  if (preference === 'sharp' || preference === 'flat') return preference;
  return exerciseNumber % 2 === 0 ? 'flat' : 'sharp';
}

/**
 * Parses an American or Latin note name into a pitch class.
 * Accepts enharmonic equivalents such as C#/Db, B#/C, Cb/B, Do#/Reb, etc.
 */
export function parseNoteNameToPc(input: string): number | null {
  if (typeof input !== 'string') return null;
  const cleaned = input.trim().replace(/\s+/g, '').replace(/♯/g, '#').replace(/♭/g, 'b');
  if (cleaned.length === 0) return null;

  const upper = cleaned.toUpperCase();
  let letter: string | null = null;
  let accidentalText = '';

  const latinMatch = /^(DO|RE|MI|FA|SOL|LA|SI)([#B]{0,2})$/.exec(upper);
  if (latinMatch) {
    letter = LETTER_BY_SOLFEGE[latinMatch[1]];
    accidentalText = latinMatch[2];
  } else {
    const americanMatch = /^([A-G])([#B]{0,2})$/.exec(upper);
    if (americanMatch) {
      letter = americanMatch[1];
      accidentalText = americanMatch[2];
    }
  }

  if (!letter) return null;

  let accidental = 0;
  for (const char of accidentalText) {
    accidental += char === '#' ? 1 : -1;
  }
  return normalizePc(LETTER_BASE_PC[letter] + accidental);
}
