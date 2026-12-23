import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MAX_FRET,
  DEFAULT_MIN_FRET,
  STANDARD_TUNING,
  STRING_NUMBERS,
  STRING_SETS,
  STRING_SET_IDS,
  getFretNoteAt,
  getFretOptionsForPc,
  getMidiAt,
  getOctaveAt,
  getPcAt,
  getStringLegendLabel,
  getStringOpenMidi,
  getStringSetStringNumbers,
  isStringInSet,
  isValidFret,
  stringNumberToIndex,
} from '../engine/fretboard';

describe('standard guitar tuning', () => {
  it('matches the required string order and MIDI pitches', () => {
    expect(STRING_NUMBERS).toEqual([6, 5, 4, 3, 2, 1]);
    expect(STANDARD_TUNING.map((tuning) => tuning.stringNumber)).toEqual([6, 5, 4, 3, 2, 1]);
    expect(STANDARD_TUNING.map((tuning) => tuning.midi)).toEqual([40, 45, 50, 55, 59, 64]);
    expect(STANDARD_TUNING.map((tuning) => tuning.openPc)).toEqual([4, 9, 2, 7, 11, 4]);
    expect(getStringOpenMidi(6)).toBe(40);
    expect(getStringOpenMidi(5)).toBe(45);
    expect(getStringOpenMidi(4)).toBe(50);
    expect(getStringOpenMidi(3)).toBe(55);
    expect(getStringOpenMidi(2)).toBe(59);
    expect(getStringOpenMidi(1)).toBe(64);
  });

  it('maps string numbers to array indices', () => {
    expect(stringNumberToIndex(6)).toBe(0);
    expect(stringNumberToIndex(1)).toBe(5);
  });
});

describe('fretboard note calculations', () => {
  it('identifies open strings with correct pitch classes and octaves', () => {
    expect(getFretNoteAt(6, 0)).toMatchObject({ midi: 40, pc: 4, octave: 2, stringNumber: 6, stringIndex: 0 });
    expect(getFretNoteAt(5, 0)).toMatchObject({ midi: 45, pc: 9, octave: 2 });
    expect(getFretNoteAt(4, 0)).toMatchObject({ midi: 50, pc: 2, octave: 3 });
    expect(getFretNoteAt(3, 0)).toMatchObject({ midi: 55, pc: 7, octave: 3 });
    expect(getFretNoteAt(2, 0)).toMatchObject({ midi: 59, pc: 11, octave: 3 });
    expect(getFretNoteAt(1, 0)).toMatchObject({ midi: 64, pc: 4, octave: 4 });
  });

  it('calculates MIDI = openStringMidi + fret', () => {
    expect(getMidiAt(6, 5)).toBe(45); // A2
    expect(getFretNoteAt(6, 5)).toMatchObject({ midi: 45, pc: 9, octave: 2 });
    expect(getFretNoteAt(2, 1)).toMatchObject({ midi: 60, pc: 0, octave: 4 }); // C4
    expect(getFretNoteAt(1, 12)).toMatchObject({ midi: 76, pc: 4, octave: 5 });
    expect(getPcAt(5, 3)).toBe(0); // C
    expect(getOctaveAt(2, 12)).toBe(4); // B4
  });

  it('finds fret options for a pitch class within a range', () => {
    expect(getFretOptionsForPc(6, 4, 0, 12)).toEqual([0, 12]); // open E and E an octave up
    expect(getFretOptionsForPc(4, 10, 0, 12)).toEqual([8]); // Bb on D string
    expect(getFretOptionsForPc(3, 7, 0, 12)).toEqual([0, 12]); // open G
    expect(getFretOptionsForPc(6, 4, 0, 11)).toEqual([0]);
    expect(getFretOptionsForPc(6, 5, 0, 12)).toEqual([1]); // F on the low E string
    expect(getFretOptionsForPc(6, 4)).toEqual([0, 12, 24]); // default range 0–24
  });

  it('validates frets and ranges', () => {
    expect(isValidFret(DEFAULT_MIN_FRET)).toBe(true);
    expect(isValidFret(DEFAULT_MAX_FRET)).toBe(true);
    expect(isValidFret(6)).toBe(true);
    expect(isValidFret(-1)).toBe(false);
    expect(isValidFret(13)).toBe(true);
    expect(isValidFret(24)).toBe(true);
    expect(isValidFret(25)).toBe(false);
    expect(isValidFret(2.5)).toBe(false);
  });
});

describe('string groups', () => {
  it('defines the four adjacent three-string groups', () => {
    expect(STRING_SET_IDS).toEqual([6, 5, 4, 3]);
    expect(STRING_SETS[6].stringNumbers).toEqual([6, 5, 4]);
    expect(STRING_SETS[5].stringNumbers).toEqual([5, 4, 3]);
    expect(STRING_SETS[4].stringNumbers).toEqual([4, 3, 2]);
    expect(STRING_SETS[3].stringNumbers).toEqual([3, 2, 1]);
    expect(getStringSetStringNumbers(4)).toEqual([4, 3, 2]);
    expect(STRING_SETS[6].indices).toEqual([0, 1, 2]);
    expect(STRING_SETS[3].indices).toEqual([3, 4, 5]);
    expect(STRING_SETS[4].label).toBe('4.ª cuerda');
    expect(STRING_SETS[4].description).toBe('Cuerdas 4–3–2');
  });

  it('checks membership in a string set', () => {
    expect(isStringInSet(6, 6)).toBe(true);
    expect(isStringInSet(4, 6)).toBe(true);
    expect(isStringInSet(3, 6)).toBe(false);
    expect(isStringInSet(1, 3)).toBe(true);
    expect(isStringInSet(2, 3)).toBe(true);
  });

  it('formats string legend labels in both notations', () => {
    expect(getStringLegendLabel(6, 'american')).toBe('6 E');
    expect(getStringLegendLabel(1, 'american')).toBe('1 E');
    expect(getStringLegendLabel(6, 'latin')).toBe('6 Mi');
    expect(getStringLegendLabel(2, 'latin')).toBe('2 Si');
  });
});
