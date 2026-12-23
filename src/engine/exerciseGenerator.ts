import type {
  Exercise,
  Inversion,
  StringSetId,
  TrainingFilter,
  TriadQuality,
} from '../types/music';
import { TRIAD_QUALITIES, isTriadQuality } from './intervals';
import { STRING_SET_IDS, isStringSetId } from './fretboard';
import { normalizePc, prefersFlatRoot } from './notes';
import { isInversion, normalizeInversion } from './inversions';
import { selectBestVoicing, type VoicingSearchOptions } from './voicings';

export type RandomSource = () => number;

export interface NormalizedTrainingFilter {
  qualities: TriadQuality[];
  rootPcs: number[];
  inversions: Inversion[];
  stringSets: StringSetId[];
}

export interface GenerateExerciseOptions {
  /** When supplied, generation is deterministic for the same seed and options. */
  seed?: number | string;
  /** Previously generated exercise, used to avoid repeating the same exercise. */
  previous?: Exercise | null;
  maxAttempts?: number;
}

const ALL_ROOTS = Array.from({ length: 12 }, (_, index) => index);
const ALL_INVERSIONS: Inversion[] = [0, 1, 2];

/** FNV-1a hash → uint32 seed. */
export function hashSeed(seed: number | string): number {
  if (typeof seed === 'number' && Number.isFinite(seed)) {
    return (Math.floor(seed) >>> 0) || 1;
  }
  const text = String(seed);
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Mulberry32 deterministic PRNG. */
export function createSeededRng(seed: number | string): RandomSource {
  let state = hashSeed(seed);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function normalizeTrainingFilter(
  filter?: Partial<TrainingFilter>,
): NormalizedTrainingFilter {
  const qualitiesSource = filter?.qualities;
  let qualities: TriadQuality[];
  if (Array.isArray(qualitiesSource)) {
    qualities = Array.from(
      new Set(qualitiesSource.filter((quality) => typeof quality === 'string' && isTriadQuality(quality))),
    );
  } else {
    qualities = [];
  }
  if (qualities.length === 0) qualities = [...TRIAD_QUALITIES];

  const rootsSource = filter?.rootPcs;
  let rootPcs: number[];
  if (Array.isArray(rootsSource)) {
    rootPcs = Array.from(
      new Set(
        rootsSource
          .filter((pc) => typeof pc === 'number' && Number.isFinite(pc))
          .map((pc) => normalizePc(pc)),
      ),
    );
  } else {
    rootPcs = [];
  }
  if (rootPcs.length === 0) rootPcs = ALL_ROOTS;

  const inversionsSource = filter?.inversions;
  let inversions: Inversion[];
  if (Array.isArray(inversionsSource)) {
    inversions = Array.from(
      new Set(
        inversionsSource
          .filter((inversion) => typeof inversion === 'number' && isInversion(inversion))
          .map((inversion) => normalizeInversion(inversion)),
      ),
    );
  } else {
    inversions = [];
  }
  if (inversions.length === 0) inversions = ALL_INVERSIONS;

  const stringSetsSource = filter?.stringSets;
  let stringSets: StringSetId[];
  if (Array.isArray(stringSetsSource)) {
    stringSets = Array.from(
      new Set(
        stringSetsSource.filter(
          (stringSet) => typeof stringSet === 'number' && isStringSetId(stringSet),
        ),
      ),
    );
  } else {
    stringSets = [];
  }
  if (stringSets.length === 0) stringSets = [...STRING_SET_IDS];

  return { qualities, rootPcs, inversions, stringSets };
}

function pick<T>(rng: RandomSource, items: readonly T[]): T {
  const index = Math.min(items.length - 1, Math.floor(rng() * items.length));
  return items[index];
}

export function exercisesMatch(a: Exercise, b: Exercise): boolean {
  return (
    normalizePc(a.rootPc) === normalizePc(b.rootPc) &&
    a.quality === b.quality &&
    a.inversion === b.inversion &&
    a.stringSet === b.stringSet
  );
}

export function getExerciseKey(exercise: Pick<Exercise, 'rootPc' | 'quality' | 'inversion' | 'stringSet'>): string {
  return `${normalizePc(exercise.rootPc)}:${exercise.quality}:${exercise.inversion}:${exercise.stringSet}`;
}

function buildExercise(
  rootPc: number,
  quality: TriadQuality,
  inversion: Inversion,
  stringSet: StringSetId,
  voicingOptions: VoicingSearchOptions = { allowWide: false },
): Exercise {
  const root = normalizePc(rootPc);
  const voicing = selectBestVoicing(root, quality, inversion, stringSet, voicingOptions);
  return {
    rootPc: root,
    quality,
    inversion,
    stringSet,
    preferFlat: prefersFlatRoot(root),
    voicing,
  };
}

function tryGenerateExercise(
  pools: NormalizedTrainingFilter,
  rng: RandomSource,
  options: GenerateExerciseOptions,
  maxAttempts: number,
): Exercise | null {
  let wideFallback: Exercise | null = null;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const rootPc = pick(rng, pools.rootPcs);
    const quality = pick(rng, pools.qualities);
    const inversion = pick(rng, pools.inversions);
    const stringSet = pick(rng, pools.stringSets);

    let exercise: Exercise;
    try {
      // Only compact, playable shapes are considered for random exercises.
      exercise = buildExercise(rootPc, quality, inversion, stringSet, { allowWide: false });
    } catch {
      // This combination has no compact voicing inside the fret range. Keep a
      // wide in-range placement only as a last resort for forced filters.
      if (!wideFallback) {
        try {
          wideFallback = buildExercise(rootPc, quality, inversion, stringSet, { allowWide: true });
        } catch {
          // impossible even in range
        }
      }
      continue;
    }

    if (options.previous && exercisesMatch(options.previous, exercise)) {
      continue;
    }
    return exercise;
  }

  // Exhaustive deterministic fallback: compact voicings first.
  let compactFallback: Exercise | null = null;
  for (const rootPc of pools.rootPcs) {
    for (const quality of pools.qualities) {
      for (const inversion of pools.inversions) {
        for (const stringSet of pools.stringSets) {
          try {
            const exercise = buildExercise(rootPc, quality, inversion, stringSet, {
              allowWide: false,
            });
            if (!options.previous || !exercisesMatch(options.previous, exercise)) {
              return exercise;
            }
            compactFallback = compactFallback ?? exercise;
          } catch {
            // no compact voicing for this combination
          }
        }
      }
    }
  }

  if (compactFallback) return compactFallback;
  if (wideFallback) return wideFallback;
  return null;
}

/**
 * Generates a random, always-playable exercise matching the filter.
 * Deterministic when a seed is supplied.
 *
 * If the exact filter only forces compositions that cannot be voiced as a
 * compact chord inside frets 0–12 (e.g. C diminished second inversion on
 * strings 3–2–1), the root pool is broadened while preserving quality,
 * inversion and string set; the full pool is the final safety net.
 */
export function generateExercise(
  filter?: Partial<TrainingFilter>,
  options: GenerateExerciseOptions = {},
): Exercise {
  const pools = normalizeTrainingFilter(filter);
  const rng: RandomSource =
    options.seed !== undefined ? createSeededRng(options.seed) : Math.random;
  const maxAttempts = options.maxAttempts ?? 40;

  const direct = tryGenerateExercise(pools, rng, options, maxAttempts);
  if (direct) return direct;

  // Relaxation 1: all roots, keep quality / inversion / string set.
  const relaxedRoots = normalizeTrainingFilter({
    qualities: pools.qualities,
    rootPcs: 'all',
    inversions: pools.inversions,
    stringSets: pools.stringSets,
  });
  const afterRootRelax = tryGenerateExercise(relaxedRoots, rng, options, maxAttempts);
  if (afterRootRelax) return afterRootRelax;

  // Relaxation 2: full training pool.
  const fullPool = normalizeTrainingFilter();
  const afterFullRelax = tryGenerateExercise(fullPool, rng, options, maxAttempts);
  if (afterFullRelax) return afterFullRelax;

  throw new Error('No playable exercise exists for the supplied filter.');
}
