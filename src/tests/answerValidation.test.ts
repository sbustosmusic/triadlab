import { describe, expect, it } from 'vitest';
import {
  getEquivalentAugmentedSolutions,
  getEquivalentSusSolutions,
  validateChordAnswer,
  validateConstructionAnswer,
  validateRecognitionAnswer,
  validateTriadNoteNames,
} from '../engine/answerValidation';
import type { PlacedFrets } from '../types/music';

describe('recognition answer validation', () => {
  const exercise = { rootPc: 7, quality: 'Mayor' as const, inversion: 1 as const };

  it('accepts a fully correct answer', () => {
    expect(
      validateRecognitionAnswer(exercise, { rootPc: 7, quality: 'Mayor', inversion: 1 }),
    ).toEqual({
      correct: true,
      rootCorrect: true,
      qualityCorrect: true,
      chordCorrect: true,
      inversionCorrect: true,
    });
  });

  it('distinguishes a correct chord with an incorrect inversion', () => {
    const result = validateRecognitionAnswer(exercise, {
      rootPc: 7,
      quality: 'Mayor',
      inversion: 0,
    });
    expect(result).toEqual({
      correct: false,
      rootCorrect: true,
      qualityCorrect: true,
      chordCorrect: true,
      inversionCorrect: false,
    });
  });

  it('rejects an incorrect chord (root, quality or both)', () => {
    expect(
      validateRecognitionAnswer(exercise, { rootPc: 0, quality: 'Mayor', inversion: 1 }),
    ).toMatchObject({ correct: false, rootCorrect: false, chordCorrect: false });
    expect(
      validateRecognitionAnswer(exercise, { rootPc: 7, quality: 'Menor', inversion: 1 }),
    ).toMatchObject({ correct: false, qualityCorrect: false, chordCorrect: false });
    expect(
      validateRecognitionAnswer(exercise, { rootPc: 0, quality: 'Sus4', inversion: 2 }),
    ).toMatchObject({ correct: false, chordCorrect: false, inversionCorrect: false });
  });

  it('treats enharmonic roots as equal pitch classes', () => {
    expect(
      validateRecognitionAnswer(
        { rootPc: 1, quality: 'Mayor', inversion: 0 },
        { rootPc: 13, quality: 'Mayor', inversion: 0 },
      ).correct,
    ).toBe(true);
    expect(
      validateRecognitionAnswer(
        { rootPc: 1, quality: 'Mayor', inversion: 0 },
        { rootPc: -11, quality: 'Mayor', inversion: 0 },
      ).correct,
    ).toBe(true);
  });

  it('accepts any of the three equivalent roots of an augmented triad', () => {
    // B augmented, second inversion (bass G) can be named from B, D# or G.
    const augmented = { rootPc: 11, quality: 'Aumentado' as const, inversion: 2 as const };

    expect(
      validateRecognitionAnswer(augmented, { rootPc: 11, quality: 'Aumentado', inversion: 2 }),
    ).toMatchObject({ rootCorrect: true, inversionCorrect: true, correct: true });
    expect(
      validateRecognitionAnswer(augmented, { rootPc: 3, quality: 'Aumentado', inversion: 1 }),
    ).toMatchObject({ rootCorrect: true, inversionCorrect: true, correct: true });
    expect(
      validateRecognitionAnswer(augmented, { rootPc: 7, quality: 'Aumentado', inversion: 0 }),
    ).toMatchObject({ rootCorrect: true, inversionCorrect: true, correct: true });
  });

  it('lists the three equivalent root/inversion readings of an augmented triad', () => {
    expect(
      getEquivalentAugmentedSolutions({ rootPc: 11, quality: 'Aumentado', inversion: 2 }),
    ).toEqual([
      { rootPc: 11, inversion: 2 },
      { rootPc: 3, inversion: 1 },
      { rootPc: 7, inversion: 0 },
    ]);
  });

  it('rejects an equivalent augmented root with the wrong inversion', () => {
    const augmented = { rootPc: 11, quality: 'Aumentado' as const, inversion: 2 as const };
    const result = validateRecognitionAnswer(augmented, {
      rootPc: 7,
      quality: 'Aumentado',
      inversion: 1,
    });
    expect(result).toEqual({
      correct: false,
      rootCorrect: true,
      qualityCorrect: true,
      chordCorrect: true,
      inversionCorrect: false,
    });
  });

  it('does not apply augmented-root equivalence to other qualities', () => {
    expect(
      validateRecognitionAnswer(
        { rootPc: 0, quality: 'Mayor', inversion: 0 },
        { rootPc: 4, quality: 'Mayor', inversion: 0 },
      ).rootCorrect,
    ).toBe(false);
  });

  it('lists Sus4, Sus2 and Cuartal equivalent readings for the feedback note', () => {
    const sus4 = { rootPc: 0, quality: 'Sus4' as const, inversion: 0 as const };
    expect(getEquivalentSusSolutions(sus4)).toEqual([
      { rootPc: 0, quality: 'Sus4', inversion: 0 },
      { rootPc: 5, quality: 'Sus2', inversion: 2 },
      { rootPc: 7, quality: 'Cuartal', inversion: 1 },
    ]);
  });

  it('validates Major b5 without applying equivalence rules', () => {
    const exercise = { rootPc: 0, quality: 'MayorB5' as const, inversion: 1 as const };
    expect(
      validateRecognitionAnswer(exercise, { rootPc: 0, quality: 'MayorB5', inversion: 1 }),
    ).toMatchObject({ correct: true, chordCorrect: true, inversionCorrect: true });
    expect(
      validateRecognitionAnswer(exercise, { rootPc: 0, quality: 'Aumentado', inversion: 1 }).correct,
    ).toBe(false);
    expect(getEquivalentSusSolutions(exercise)).toEqual([]);
  });

  it('accepts only one Sus-family answer when only one of them is selected', () => {
    const sus4 = { rootPc: 0, quality: 'Sus4' as const, inversion: 0 as const };
    expect(
      validateRecognitionAnswer(
        sus4,
        { rootPc: 5, quality: 'Sus2', inversion: 2 },
        { availableQualities: ['Sus4'] },
      ),
    ).toEqual({
      correct: false,
      rootCorrect: false,
      qualityCorrect: false,
      chordCorrect: false,
      inversionCorrect: false,
    });
    expect(
      validateRecognitionAnswer(
        sus4,
        { rootPc: 0, quality: 'Sus4', inversion: 0 },
        { availableQualities: ['Sus4'] },
      ).correct,
    ).toBe(true);
  });

  it('accepts multiple Sus-family answers only when those qualities are mixed', () => {
    const sus4 = { rootPc: 0, quality: 'Sus4' as const, inversion: 0 as const };

    // Sus4 + Sus2 selected: F Sus2 is accepted, but the excluded Cuartal is not.
    expect(
      validateRecognitionAnswer(
        sus4,
        { rootPc: 5, quality: 'Sus2', inversion: 2 },
        { availableQualities: ['Sus4', 'Sus2'] },
      ).correct,
    ).toBe(true);
    expect(
      validateRecognitionAnswer(
        sus4,
        { rootPc: 7, quality: 'Cuartal', inversion: 1 },
        { availableQualities: ['Sus4', 'Sus2'] },
      ).correct,
    ).toBe(false);

    // All three available: every equivalent reading is accepted.
    for (const answer of [
      { rootPc: 0, quality: 'Sus4' as const, inversion: 0 as const },
      { rootPc: 5, quality: 'Sus2' as const, inversion: 2 as const },
      { rootPc: 7, quality: 'Cuartal' as const, inversion: 1 as const },
    ]) {
      expect(validateRecognitionAnswer(sus4, answer).correct).toBe(true);
    }
  });
});

describe('construction answer validation', () => {
  const gMinorFirstInversion = {
    rootPc: 7,
    quality: 'Menor' as const,
    inversion: 1 as const,
    stringSet: 4 as const,
  };

  it('accepts the correct placement', () => {
    // Strings 4, 3, 2: frets 8 (Bb), 7 (D), 8 (G)
    const result = validateConstructionAnswer(gMinorFirstInversion, { 4: 8, 3: 7, 2: 8 });
    expect(result).toEqual({
      complete: true,
      correct: true,
      chordCorrect: true,
      inversionCorrect: true,
      detectedInversion: 1,
      expectedPcs: [10, 2, 7],
      actualPcs: [10, 2, 7],
    });
  });

  it('accepts a Major b5 placement (C–E–Gb)', () => {
    const exercise = {
      rootPc: 0,
      quality: 'MayorB5' as const,
      inversion: 0 as const,
      stringSet: 6 as const,
    };
    const result = validateConstructionAnswer(exercise, { 6: 8, 5: 7, 4: 4 });
    expect(result).toEqual({
      complete: true,
      correct: true,
      chordCorrect: true,
      inversionCorrect: true,
      detectedInversion: 0,
      expectedPcs: [0, 4, 6],
      actualPcs: [0, 4, 6],
    });
  });

  it('accepts placements above fret 12 (F Sus4 root position, strings 6–5–4)', () => {
    const exercise = {
      rootPc: 5,
      quality: 'Sus4' as const,
      inversion: 0 as const,
      stringSet: 6 as const,
    };
    const result = validateConstructionAnswer(exercise, { 6: 13, 5: 13, 4: 10 });
    expect(result).toEqual({
      complete: true,
      correct: true,
      chordCorrect: true,
      inversionCorrect: true,
      detectedInversion: 0,
      expectedPcs: [5, 10, 0],
      actualPcs: [5, 10, 0],
    });
  });

  it('accepts alternative valid octave placements (e.g. open vs fret 12)', () => {
    // C major first inversion on strings 4–3–2: E(2), G(open or fret 12), C(1)
    const exercise = {
      rootPc: 0,
      quality: 'Mayor' as const,
      inversion: 1 as const,
      stringSet: 4 as const,
    };
    const standard: PlacedFrets = { 4: 2, 3: 0, 2: 1 };
    const octaveUp: PlacedFrets = { 4: 2, 3: 12, 2: 1 };

    expect(validateConstructionAnswer(exercise, standard).correct).toBe(true);
    expect(validateConstructionAnswer(exercise, octaveUp).correct).toBe(true);
  });

  it('detects a correct chord with the wrong inversion using actual pitches', () => {
    // G minor root position (G, Bb, D) placed where first inversion was requested
    const result = validateConstructionAnswer(gMinorFirstInversion, { 4: 5, 3: 3, 2: 3 });
    expect(result.complete).toBe(true);
    expect(result.chordCorrect).toBe(true);
    expect(result.detectedInversion).toBe(0);
    expect(result.inversionCorrect).toBe(false);
    expect(result.correct).toBe(false);
  });

  it('rejects incorrect notes and incomplete placements', () => {
    const wrongNotes = validateConstructionAnswer(gMinorFirstInversion, { 4: 1, 3: 1, 2: 1 });
    expect(wrongNotes).toMatchObject({
      complete: true,
      correct: false,
      chordCorrect: false,
      inversionCorrect: false,
      detectedInversion: null,
    });

    const incomplete = validateConstructionAnswer(gMinorFirstInversion, { 4: 8 });
    expect(incomplete).toMatchObject({ complete: false, correct: false, actualPcs: [] });

    const outOfRange = validateConstructionAnswer(gMinorFirstInversion, { 4: 25, 3: 7, 2: 8 });
    expect(outOfRange.complete).toBe(false);

    const negativeFret = validateConstructionAnswer(gMinorFirstInversion, { 4: 8, 3: 7, 2: -1 });
    expect(negativeFret.complete).toBe(false);
  });

  it('rejects a duplicated note even when it belongs to the triad', () => {
    // Stra 4 fret 8 = Bb, string 3 fret 3 = Bb too, string 2 fret 8 = G → missing D
    const duplicated = validateConstructionAnswer(gMinorFirstInversion, { 4: 8, 3: 3, 2: 8 });
    expect(duplicated.complete).toBe(true);
    expect(duplicated.chordCorrect).toBe(false);
    expect(duplicated.correct).toBe(false);
  });
});

describe('note-name validation', () => {
  it('accepts the three chord notes in any order', () => {
    expect(validateTriadNoteNames(7, 'Mayor', ['D', 'G', 'B']).correct).toBe(true);
    expect(validateTriadNoteNames(7, 'Mayor', ['B', 'G', 'D']).correct).toBe(true);
    expect(validateTriadNoteNames(7, 'Mayor', ['G', 'B', 'D']).correct).toBe(true);
  });

  it('accepts enharmonic equivalents and Latin notation', () => {
    expect(validateTriadNoteNames(1, 'Mayor', ['Db', 'F', 'Ab']).correct).toBe(true);
    expect(validateTriadNoteNames(1, 'Mayor', ['C#', 'E#', 'G#']).correct).toBe(true);
    expect(validateTriadNoteNames(7, 'Menor', ['Sol', 'Sib', 'Re']).correct).toBe(true);
    expect(validateTriadNoteNames(7, 'Menor', ['Bb', 'D', 'G']).correct).toBe(true);
  });

  it('reports missing and extra notes', () => {
    const missing = validateTriadNoteNames(7, 'Mayor', ['G', 'B', 'C']);
    expect(missing.correct).toBe(false);
    expect(missing.missingPcs).toEqual([2]);
    expect(missing.extraPcs).toEqual([0]);

    const duplicates = validateTriadNoteNames(7, 'Mayor', ['G', 'G', 'B']);
    expect(duplicates.correct).toBe(false);
    expect(duplicates.missingPcs).toEqual([2]);

    const invalid = validateTriadNoteNames(7, 'Mayor', ['G', 'B', 'H']);
    expect(invalid.correct).toBe(false);
    expect(invalid.missingPcs).toEqual([2]);
  });

  it('validates a complete chord answer (root, quality, inversion and notes)', () => {
    const result = validateChordAnswer(
      { rootPc: 7, quality: 'Menor', inversion: 1 },
      { rootPc: 7, quality: 'Menor', inversion: 1, notes: ['D', 'G', 'Bb'] },
    );
    expect(result).toMatchObject({
      chordCorrect: true,
      inversionCorrect: true,
      notesCorrect: true,
      correct: true,
    });

    const wrongInversion = validateChordAnswer(
      { rootPc: 7, quality: 'Menor', inversion: 1 },
      { rootPc: 7, quality: 'Menor', inversion: 0, notes: ['G', 'Bb', 'D'] },
    );
    expect(wrongInversion).toMatchObject({
      chordCorrect: true,
      inversionCorrect: false,
      notesCorrect: true,
      correct: false,
    });
  });
});
