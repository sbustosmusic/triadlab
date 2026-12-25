import { describe, expect, it } from 'vitest';
import {
  createTriadSpelling,
  getChordToneNameMap,
  getTriadNoteNames,
  getTriadPitchClasses,
  identifyTriadFromPcs,
  identifyTriadsFromPcs,
} from '../engine/chords';
import { QUALITY_DEFINITIONS, TRIAD_QUALITIES } from '../engine/intervals';
import { normalizePc } from '../engine/notes';

const EXPECTED_INTERVALS: Record<string, [number, number, number]> = {
  Mayor: [0, 4, 7],
  Menor: [0, 3, 7],
  Sus4: [0, 5, 7],
  Sus2: [0, 2, 7],
  Cuartal: [0, 5, 10],
  Disminuido: [0, 3, 6],
  Aumentado: [0, 4, 8],
  MayorB5: [0, 4, 6],
};

describe('triad generation', () => {
  it('defines the eight triad qualities with the correct interval structures', () => {
    expect([...TRIAD_QUALITIES]).toEqual([
      'Mayor',
      'Menor',
      'Sus4',
      'Sus2',
      'Cuartal',
      'Disminuido',
      'Aumentado',
      'MayorB5',
    ]);
    for (const quality of TRIAD_QUALITIES) {
      expect(QUALITY_DEFINITIONS[quality].intervals).toEqual(EXPECTED_INTERVALS[quality]);
      expect(QUALITY_DEFINITIONS[quality].degreeLabels).toHaveLength(3);
      expect(QUALITY_DEFINITIONS[quality].formula).toBeTruthy();
    }
  });

  it('generates the correct pitch classes for every root and quality', () => {
    for (let root = 0; root < 12; root += 1) {
      for (const quality of TRIAD_QUALITIES) {
        const pcs = getTriadPitchClasses(root, quality);
        const offsets = pcs.map((pc) => normalizePc(pc - root));
        expect(offsets).toEqual(EXPECTED_INTERVALS[quality]);
        expect(new Set(pcs).size).toBe(3);
      }
    }
  });

  it('uses the expected reference pitch classes', () => {
    expect(getTriadPitchClasses(0, 'Mayor')).toEqual([0, 4, 7]);
    expect(getTriadPitchClasses(0, 'Menor')).toEqual([0, 3, 7]);
    expect(getTriadPitchClasses(0, 'Sus4')).toEqual([0, 5, 7]);
    expect(getTriadPitchClasses(0, 'Sus2')).toEqual([0, 2, 7]);
    expect(getTriadPitchClasses(0, 'Cuartal')).toEqual([0, 5, 10]);
    expect(getTriadPitchClasses(0, 'Disminuido')).toEqual([0, 3, 6]);
    expect(getTriadPitchClasses(0, 'Aumentado')).toEqual([0, 4, 8]);
    expect(getTriadPitchClasses(0, 'MayorB5')).toEqual([0, 4, 6]);
    expect(getTriadPitchClasses(7, 'Menor')).toEqual([7, 10, 2]);
  });

  it('spells chord tones correctly (G minor is G Bb D, not G A# D)', () => {
    expect(createTriadSpelling(7, 'Menor').notes.map((note) => note.name)).toEqual([
      'G',
      'Bb',
      'D',
    ]);
    expect(createTriadSpelling(7, 'Mayor').notes.map((note) => note.name)).toEqual([
      'G',
      'B',
      'D',
    ]);
    expect(createTriadSpelling(1, 'Mayor').notes.map((note) => note.name)).toEqual([
      'Db',
      'F',
      'Ab',
    ]);
    expect(createTriadSpelling(0, 'Disminuido').notes.map((note) => note.name)).toEqual([
      'C',
      'Eb',
      'Gb',
    ]);
    expect(createTriadSpelling(0, 'Aumentado').notes.map((note) => note.name)).toEqual([
      'C',
      'E',
      'G#',
    ]);
    expect(createTriadSpelling(0, 'MayorB5').notes.map((note) => note.name)).toEqual([
      'C',
      'E',
      'Gb',
    ]);
    expect(createTriadSpelling(7, 'MayorB5').notes.map((note) => note.name)).toEqual([
      'G',
      'B',
      'Db',
    ]);
    expect(createTriadSpelling(0, 'Sus2').notes.map((note) => note.name)).toEqual([
      'C',
      'D',
      'G',
    ]);
    expect(createTriadSpelling(0, 'Cuartal').notes.map((note) => note.name)).toEqual([
      'C',
      'F',
      'Bb',
    ]);
    expect(createTriadSpelling(6, 'Mayor').notes.map((note) => note.name)).toEqual([
      'F#',
      'A#',
      'C#',
    ]);
    expect(createTriadSpelling(6, 'Aumentado').notes.map((note) => note.name)).toEqual([
      'Gb',
      'Bb',
      'D',
    ]);
    expect(createTriadSpelling(8, 'Disminuido').notes.map((note) => note.name)).toEqual([
      'G#',
      'B',
      'D',
    ]);
    expect(createTriadSpelling(11, 'Aumentado').notes.map((note) => note.name)).toEqual([
      'B',
      'D#',
      'G',
    ]);
  });

  it('spells chords correctly when a root spelling preference is selected', () => {
    // C root has no enharmonic alternative: preference must not respell Eb as D#.
    expect(createTriadSpelling(0, 'Menor', 'sharp').notes.map((note) => note.name)).toEqual([
      'C',
      'Eb',
      'G',
    ]);
    expect(createTriadSpelling(0, 'Menor', 'flat').notes.map((note) => note.name)).toEqual([
      'C',
      'Eb',
      'G',
    ]);

    expect(createTriadSpelling(1, 'Mayor', 'sharp').notes.map((note) => note.name)).toEqual([
      'C#',
      'E#',
      'G#',
    ]);
    expect(createTriadSpelling(1, 'Mayor', 'flat').notes.map((note) => note.name)).toEqual([
      'Db',
      'F',
      'Ab',
    ]);
    expect(createTriadSpelling(3, 'Menor', 'sharp').notes.map((note) => note.name)).toEqual([
      'D#',
      'F#',
      'A#',
    ]);
    expect(createTriadSpelling(3, 'Menor', 'flat').notes.map((note) => note.name)).toEqual([
      'Eb',
      'Gb',
      'Bb',
    ]);
    expect(createTriadSpelling(6, 'Mayor', 'sharp').notes.map((note) => note.name)).toEqual([
      'F#',
      'A#',
      'C#',
    ]);
    expect(createTriadSpelling(6, 'Mayor', 'flat').notes.map((note) => note.name)).toEqual([
      'Gb',
      'Bb',
      'Db',
    ]);
    // Explicit spelling preserves theoretically correct double accidentals.
    expect(createTriadSpelling(3, 'Mayor', 'sharp').notes.map((note) => note.name)).toEqual([
      'D#',
      'F##',
      'A#',
    ]);
  });

  it('keeps interval labels aligned with the quality formula', () => {
    const spelling = createTriadSpelling(0, 'Menor');
    expect(spelling.notes.map((note) => note.intervalLabel)).toEqual(['1', 'b3', '5']);
    expect(spelling.notes.map((note) => note.degree)).toEqual([0, 1, 2]);
    expect(spelling.rootName).toBe('C');
    expect(spelling.preferFlat).toBe(false);
  });

  it('localizes chord note names into Latin notation', () => {
    expect(getTriadNoteNames(7, 'Menor', 'latin')).toEqual(['Sol', 'Sib', 'Re']);
    expect(getTriadNoteNames(0, 'Mayor', 'american')).toEqual(['C', 'E', 'G']);
    const map = getChordToneNameMap(7, 'Menor', 'latin');
    expect(map.get(10)).toBe('Sib');
    expect(map.get(7)).toBe('Sol');
    expect(map.get(2)).toBe('Re');
  });
});

describe('chord identification from notes', () => {
  it('identifies a triad regardless of note order', () => {
    expect(identifyTriadsFromPcs([0, 4, 7])).toEqual([{ rootPc: 0, quality: 'Mayor' }]);
    expect(identifyTriadFromPcs([7, 11, 2])).toEqual({ rootPc: 7, quality: 'Mayor' });
    expect(identifyTriadFromPcs([10, 2, 7])).toEqual({ rootPc: 7, quality: 'Menor' });
    expect(identifyTriadFromPcs([8, 0, 5])).toEqual({ rootPc: 5, quality: 'Menor' });
    expect(identifyTriadFromPcs([0, 5, 7])).toEqual({ rootPc: 0, quality: 'Sus4' });
    expect(identifyTriadsFromPcs([0, 5, 7])).toEqual([
      { rootPc: 0, quality: 'Sus4' },
      { rootPc: 5, quality: 'Sus2' },
      { rootPc: 7, quality: 'Cuartal' },
    ]);
    expect(identifyTriadFromPcs([0, 3, 6])).toEqual({ rootPc: 0, quality: 'Disminuido' });
    expect(identifyTriadsFromPcs([0, 4, 6])).toEqual([{ rootPc: 0, quality: 'MayorB5' }]);
  });

  it('reports the enharmonic ambiguity of symmetrical augmented triads', () => {
    const matches = identifyTriadsFromPcs([0, 4, 8]);
    expect(matches).toHaveLength(3);
    expect(matches.map((match) => match.rootPc)).toEqual([0, 4, 8]);
    expect(matches.every((match) => match.quality === 'Aumentado')).toBe(true);
    expect(identifyTriadFromPcs([0, 4, 8], 4)).toEqual({ rootPc: 4, quality: 'Aumentado' });
  });

  it('returns null / empty for invalid pitch-class sets', () => {
    expect(identifyTriadsFromPcs([0, 1])).toEqual([]);
    expect(identifyTriadsFromPcs([0, 1, 2])).toEqual([]);
    expect(identifyTriadFromPcs([0, 1, 2])).toBeNull();
  });
});
