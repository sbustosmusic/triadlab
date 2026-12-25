import { describe, expect, it } from 'vitest';
import {
  NOTE_NAMES,
  PITCH_CLASS_COUNT,
  getDualNoteName,
  getSimpleNoteName,
  localizeNoteName,
  midiToOctave,
  midiToPc,
  normalizePc,
  parseNoteNameToPc,
  pcToMidi,
  resolveRootSpelling,
  semitonesBetween,
  transposePc,
} from '../engine/notes';

describe('pitch classes', () => {
  it('supports all 12 chromatic pitch classes in every naming table', () => {
    expect(PITCH_CLASS_COUNT).toBe(12);
    expect(NOTE_NAMES.american.sharp).toHaveLength(12);
    expect(NOTE_NAMES.american.flat).toHaveLength(12);
    expect(NOTE_NAMES.american.dual).toHaveLength(12);
    expect(NOTE_NAMES.latin.sharp).toHaveLength(12);
    expect(NOTE_NAMES.latin.flat).toHaveLength(12);
    expect(NOTE_NAMES.latin.dual).toHaveLength(12);

    for (let pc = 0; pc < 12; pc += 1) {
      expect(normalizePc(pc)).toBe(pc);
      expect(NOTE_NAMES.american.sharp[pc]).toBeTruthy();
      expect(NOTE_NAMES.latin.sharp[pc]).toBeTruthy();
    }
  });

  it('normalizes out-of-range pitch classes', () => {
    expect(normalizePc(-1)).toBe(11);
    expect(normalizePc(-12)).toBe(0);
    expect(normalizePc(12)).toBe(0);
    expect(normalizePc(25)).toBe(1);
    expect(normalizePc(13.9)).toBe(1);
  });

  it('converts between MIDI pitches and pitch classes', () => {
    expect(midiToPc(60)).toBe(0);
    expect(midiToPc(61)).toBe(1);
    expect(midiToPc(71)).toBe(11);
    expect(midiToPc(72)).toBe(0);
  });

  it('calculates octaves with scientific pitch notation (C4 = 60)', () => {
    expect(midiToOctave(60)).toBe(4);
    expect(midiToOctave(59)).toBe(3);
    expect(midiToOctave(40)).toBe(2);
    expect(midiToOctave(64)).toBe(4);
    expect(midiToOctave(76)).toBe(5);
    expect(pcToMidi(0, 4)).toBe(60);
    expect(pcToMidi(4, 2)).toBe(40);
    expect(pcToMidi(11, 3)).toBe(59);
    expect(pcToMidi(4, 4)).toBe(64);
  });

  it('calculates semitone distances and transpositions', () => {
    expect(semitonesBetween(0, 7)).toBe(7);
    expect(semitonesBetween(11, 1)).toBe(2);
    expect(semitonesBetween(5, 5)).toBe(0);
    expect(transposePc(10, 4)).toBe(2);
    expect(transposePc(1, -2)).toBe(11);
  });

  it('formats note names in American and Latin notation', () => {
    expect(getSimpleNoteName(10, 'american', false)).toBe('A#');
    expect(getSimpleNoteName(10, 'american', true)).toBe('Bb');
    expect(getSimpleNoteName(10, 'latin', true)).toBe('Sib');
    expect(getDualNoteName(1, 'american')).toBe('C#/Db');
    expect(getDualNoteName(1, 'latin')).toBe('Do#/Reb');
    expect(localizeNoteName('Bb', 'latin')).toBe('Sib');
    expect(localizeNoteName('F#', 'latin')).toBe('Fa#');
    expect(localizeNoteName('G', 'latin')).toBe('Sol');
    expect(localizeNoteName('C', 'american')).toBe('C');
  });

  it('resolves root spelling preference and alternates when both are requested', () => {
    expect(resolveRootSpelling('sharp', 1)).toBe('sharp');
    expect(resolveRootSpelling('flat', 1)).toBe('flat');
    expect(resolveRootSpelling('both', 1)).toBe('sharp');
    expect(resolveRootSpelling('both', 2)).toBe('flat');
    expect(resolveRootSpelling('both', 3)).toBe('sharp');
  });

  it('parses enharmonic note spellings in both notations', () => {
    expect(parseNoteNameToPc('C#')).toBe(1);
    expect(parseNoteNameToPc('Db')).toBe(1);
    expect(parseNoteNameToPc('Do#')).toBe(1);
    expect(parseNoteNameToPc('Reb')).toBe(1);
    expect(parseNoteNameToPc('Cb')).toBe(11);
    expect(parseNoteNameToPc('B#')).toBe(0);
    expect(parseNoteNameToPc('E#')).toBe(5);
    expect(parseNoteNameToPc('Fb')).toBe(4);
    expect(parseNoteNameToPc('Si♭')).toBe(10);
    expect(parseNoteNameToPc('sol#')).toBe(8);
    expect(parseNoteNameToPc('H')).toBeNull();
    expect(parseNoteNameToPc('')).toBeNull();
  });
});
