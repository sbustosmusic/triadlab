import { describe, expect, it } from 'vitest';
import {
  createSeededRng,
  exercisesMatch,
  generateExercise,
  getExerciseKey,
  normalizeTrainingFilter,
} from '../engine/exerciseGenerator';
import { TRIAD_QUALITIES } from '../engine/intervals';
import { hasCompactVoicing, isVoicingValid } from '../engine/voicings';
import { detectInversionFromMidi } from '../engine/inversions';
import type { Inversion, StringSetId, TrainingFilter } from '../types/music';

const ALL_FILTER: TrainingFilter = {
  qualities: 'all',
  rootPcs: 'all',
  inversions: 'all',
  stringSets: 'all',
};

const INVERSIONS: Inversion[] = [0, 1, 2];
const STRING_SET_LIST: StringSetId[] = [6, 5, 4, 3];

describe('training filter normalization', () => {
  it('filters invalid values and normalizes pitch classes', () => {
    const pools = normalizeTrainingFilter({
      qualities: ['Invalida', 'Menor', 'Menor'] as never,
      rootPcs: [12, -1, 0, 0, 24],
      inversions: [5, 1, 1] as never,
      stringSets: [2, 4, 4] as never,
    });
    expect(pools.qualities).toEqual(['Menor']);
    expect(pools.rootPcs).toEqual([0, 11]);
    expect(pools.inversions).toEqual([1]);
    expect(pools.stringSets).toEqual([4]);
  });

  it('falls back to the full pool when everything is invalid', () => {
    const pools = normalizeTrainingFilter({
      qualities: [] as never,
      rootPcs: [],
      inversions: [],
      stringSets: [],
    });
    expect(pools.qualities).toEqual([...TRIAD_QUALITIES]);
    expect(pools.rootPcs).toHaveLength(12);
    expect(pools.inversions).toEqual([0, 1, 2]);
    expect(pools.stringSets).toEqual([6, 5, 4, 3]);
  });
});

describe('deterministic seeded generation', () => {
  it('produces the same exercise for the same seed', () => {
    const first = generateExercise(ALL_FILTER, { seed: 'triad-seed-1' });
    const second = generateExercise(ALL_FILTER, { seed: 'triad-seed-1' });
    expect(getExerciseKey(first)).toBe(getExerciseKey(second));
    expect(first.voicing.frets).toEqual(second.voicing.frets);

    const numericFirst = generateExercise(ALL_FILTER, { seed: 12345 });
    const numericSecond = generateExercise(ALL_FILTER, { seed: 12345 });
    expect(getExerciseKey(numericFirst)).toBe(getExerciseKey(numericSecond));
  });

  it('creates deterministic sequences of different exercises', () => {
    const seeds = [1, 2, 3, 4, 5, 6, 7, 8];
    const keys = seeds.map((seed) => getExerciseKey(generateExercise(ALL_FILTER, { seed })));
    expect(new Set(keys).size).toBeGreaterThan(1);
  });

  it('seeded PRNG is stable', () => {
    const a = createSeededRng('abc');
    const b = createSeededRng('abc');
    for (let index = 0; index < 10; index += 1) {
      const value = a();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
      expect(value).toBe(b());
    }
  });
});

describe('filter respect and repetition avoidance', () => {
  it('respects the selected quality, root, inversion and string set', () => {
    const exercise = generateExercise(
      {
        qualities: ['Menor'],
        rootPcs: [7],
        inversions: [1],
        stringSets: [4],
      },
      { seed: 1 },
    );
    expect(exercise).toMatchObject({
      rootPc: 7,
      quality: 'Menor',
      inversion: 1,
      stringSet: 4,
      preferFlat: false,
    });
    expect(exercise.voicing.frets).toEqual([8, 7, 8]);
    expect(isVoicingValid(exercise.voicing)).toBe(true);
  });

  it('avoids repeating the previous exercise when alternatives exist', () => {
    const first = generateExercise(ALL_FILTER, { seed: 42 });
    const second = generateExercise(ALL_FILTER, { seed: 42, previous: first });
    const third = generateExercise(ALL_FILTER, { seed: 42, previous: first });
    expect(exercisesMatch(first, second)).toBe(false);
    expect(getExerciseKey(second)).toBe(getExerciseKey(third));
  });

  it('keeps returning the only allowed exercise when the filter has a single option', () => {
    const filter: TrainingFilter = {
      qualities: ['Mayor'],
      rootPcs: [0],
      inversions: [0],
      stringSets: [3],
    };
    const first = generateExercise(filter, { seed: 5 });
    const second = generateExercise(filter, { seed: 5, previous: first });
    expect(exercisesMatch(first, second)).toBe(true);
    expect(first).toMatchObject({ rootPc: 0, quality: 'Mayor', inversion: 0, stringSet: 3 });
  });
});

describe('generated exercises are always valid and playable', () => {
  it('never emits impossible or non-compact exercises for random full-pool drills', () => {
    for (let seed = 0; seed < 200; seed += 1) {
      const exercise = generateExercise(ALL_FILTER, { seed });

      expect(TRIAD_QUALITIES).toContain(exercise.quality);
      expect([0, 1, 2]).toContain(exercise.inversion);
      expect(STRING_SET_LIST).toContain(exercise.stringSet);
      expect(exercise.rootPc).toBeGreaterThanOrEqual(0);
      expect(exercise.rootPc).toBeLessThan(12);

      expect(isVoicingValid(exercise.voicing)).toBe(true);
      expect(
        hasCompactVoicing(
          exercise.rootPc,
          exercise.quality,
          exercise.inversion,
          exercise.stringSet,
        ),
      ).toBe(true);
      const span = Math.max(...exercise.voicing.frets) - Math.min(...exercise.voicing.frets);
      expect(span).toBeLessThanOrEqual(4);

      // Correct answer consistency across all displayed information.
      expect(exercise.voicing.rootPc).toBe(exercise.rootPc);
      expect(exercise.voicing.quality).toBe(exercise.quality);
      expect(exercise.voicing.inversion).toBe(exercise.inversion);
      expect(exercise.voicing.stringSet).toBe(exercise.stringSet);
      expect(
        detectInversionFromMidi(
          exercise.voicing.notes.map((note) => note.midi),
          exercise.rootPc,
          exercise.quality,
        ),
      ).toBe(exercise.inversion);
    }
  });

  it('supports every quality × inversion combination', () => {
    for (const quality of TRIAD_QUALITIES) {
      for (const inversion of INVERSIONS) {
        const exercise = generateExercise(
          {
            qualities: [quality],
            rootPcs: 'all',
            inversions: [inversion],
            stringSets: 'all',
          },
          { seed: `${quality}-${inversion}` },
        );
        expect(exercise.quality).toBe(quality);
        expect(exercise.inversion).toBe(inversion);
        expect(isVoicingValid(exercise.voicing)).toBe(true);
      }
    }
  });

  it('supports all four string groups', () => {
    for (const stringSet of STRING_SET_LIST) {
      const exercise = generateExercise(
        {
          qualities: 'all',
          rootPcs: 'all',
          inversions: 'all',
          stringSets: [stringSet],
        },
        { seed: `set-${stringSet}` },
      );
      expect(exercise.stringSet).toBe(stringSet);
      expect(isVoicingValid(exercise.voicing)).toBe(true);
    }
  });

  it('generates compact voicings above fret 12 when the position requires it', () => {
    // Eb major root position on strings 4–3–2 is compact at frets 13–12–11.
    const exercise = generateExercise(
      {
        qualities: ['Mayor'],
        rootPcs: [3],
        inversions: [0],
        stringSets: [4],
      },
      { seed: 1 },
    );
    expect(exercise).toMatchObject({
      rootPc: 3,
      quality: 'Mayor',
      inversion: 0,
      stringSet: 4,
    });
    expect(hasCompactVoicing(3, 'Mayor', 0, 4)).toBe(true);
    expect(isVoicingValid(exercise.voicing)).toBe(true);
    expect(exercise.voicing.frets).toEqual([13, 12, 11]);
    const span = Math.max(...exercise.voicing.frets) - Math.min(...exercise.voicing.frets);
    expect(span).toBeLessThanOrEqual(4);
    expect(Math.max(...exercise.voicing.frets)).toBeGreaterThan(12);
    for (const fret of exercise.voicing.frets) {
      expect(fret).toBeGreaterThanOrEqual(0);
      expect(fret).toBeLessThanOrEqual(24);
    }
  });

  it('supports combinations that require frets above 12 (C diminished 2nd inversion, strings 3–2–1)', () => {
    const filter: TrainingFilter = {
      qualities: ['Disminuido'],
      rootPcs: [0],
      inversions: [2],
      stringSets: [3],
    };
    const exercise = generateExercise(filter, { seed: 3 });
    expect(exercise.rootPc).toBe(0);
    expect(exercise.quality).toBe('Disminuido');
    expect(exercise.inversion).toBe(2);
    expect(exercise.stringSet).toBe(3);
    expect(isVoicingValid(exercise.voicing)).toBe(true);
    expect(exercise.voicing.frets).toEqual([11, 13, 11]);
    expect(hasCompactVoicing(exercise.rootPc, exercise.quality, exercise.inversion, exercise.stringSet)).toBe(true);
    expect(Math.max(...exercise.voicing.frets)).toBeGreaterThan(12);
  });

  it('supports the reported F Sus4 root-position case on strings 6–5–4', () => {
    const exercise = generateExercise(
      {
        qualities: ['Sus4'],
        rootPcs: [5],
        inversions: [0],
        stringSets: [6],
      },
      { seed: 11 },
    );
    expect(exercise).toMatchObject({
      rootPc: 5,
      quality: 'Sus4',
      inversion: 0,
      stringSet: 6,
    });
    expect(exercise.voicing.frets).toEqual([13, 13, 10]);
    expect(isVoicingValid(exercise.voicing)).toBe(true);
  });
});
