import type {
  Inversion,
  StringSetId,
  TrainingFilter,
  TrainingMode,
  TriadQuality,
} from '../types/music';
import { isTriadQuality } from '../engine/intervals';
import { normalizeInversion } from '../engine/inversions';
import { isStringSetId } from '../engine/fretboard';
import { normalizePc } from '../engine/notes';
import { safeGetJson, safeSetJson } from './storage';

export const TRAINING_CONFIG_STORAGE_KEY = 'triadlab_config';

export interface StoredTrainingConfig {
  mode: TrainingMode;
  qualities: TriadQuality[] | 'all';
  rootPcs: number[] | 'all';
  inversions: Inversion[] | 'all';
  stringSets: StringSetId[] | 'all';
}

export const DEFAULT_TRAINING_CONFIG: StoredTrainingConfig = {
  mode: 'reconocimiento',
  qualities: 'all',
  rootPcs: 'all',
  inversions: 'all',
  stringSets: 'all',
};

export function cloneDefaultConfig(): StoredTrainingConfig {
  return {
    mode: DEFAULT_TRAINING_CONFIG.mode,
    qualities: Array.isArray(DEFAULT_TRAINING_CONFIG.qualities)
      ? [...DEFAULT_TRAINING_CONFIG.qualities]
      : DEFAULT_TRAINING_CONFIG.qualities,
    rootPcs: Array.isArray(DEFAULT_TRAINING_CONFIG.rootPcs)
      ? [...DEFAULT_TRAINING_CONFIG.rootPcs]
      : DEFAULT_TRAINING_CONFIG.rootPcs,
    inversions: Array.isArray(DEFAULT_TRAINING_CONFIG.inversions)
      ? [...DEFAULT_TRAINING_CONFIG.inversions]
      : DEFAULT_TRAINING_CONFIG.inversions,
    stringSets: Array.isArray(DEFAULT_TRAINING_CONFIG.stringSets)
      ? [...DEFAULT_TRAINING_CONFIG.stringSets]
      : DEFAULT_TRAINING_CONFIG.stringSets,
  };
}

function rawToList(raw: unknown): unknown[] {
  return Array.isArray(raw) ? raw : String(raw).split(',');
}

export function parseQualityList(raw: unknown): TriadQuality[] | 'all' {
  if (raw === 'all' || raw === 'Todos' || raw === undefined || raw === null) return 'all';
  const parsed = rawToList(raw).filter(
    (value): value is TriadQuality => typeof value === 'string' && isTriadQuality(value.trim()),
  );
  const unique = Array.from(new Set(parsed.map((value) => value.trim() as TriadQuality)));
  return unique.length > 0 ? unique : 'all';
}

export function parseRootList(raw: unknown): number[] | 'all' {
  if (raw === 'all' || raw === 'Todos' || raw === undefined || raw === null) return 'all';
  const parsed = rawToList(raw)
    .map((value) => (typeof value === 'number' ? value : parseInt(String(value), 10)))
    .filter((value) => Number.isFinite(value))
    .map((value) => normalizePc(value));
  const unique = Array.from(new Set(parsed));
  return unique.length > 0 ? unique : 'all';
}

export function parseInversionList(raw: unknown): Inversion[] | 'all' {
  if (raw === 'all' || raw === 'Todos' || raw === undefined || raw === null) return 'all';
  const parsed = rawToList(raw)
    .map((value) => (typeof value === 'number' ? value : parseInt(String(value), 10)))
    .filter((value) => Number.isFinite(value))
    .map((value) => normalizeInversion(value));
  const unique = Array.from(new Set(parsed));
  return unique.length > 0 ? unique : 'all';
}

export function parseStringSetList(raw: unknown): StringSetId[] | 'all' {
  if (raw === 'all' || raw === 'Todos' || raw === undefined || raw === null) return 'all';
  const parsed = rawToList(raw)
    .map((value) => (typeof value === 'number' ? value : parseInt(String(value), 10)))
    .filter((value) => isStringSetId(value));
  const unique = Array.from(new Set(parsed as StringSetId[]));
  return unique.length > 0 ? unique : 'all';
}

export function loadStoredConfig(): StoredTrainingConfig {
  const raw = safeGetJson<Record<string, unknown>>(TRAINING_CONFIG_STORAGE_KEY);
  if (!raw || typeof raw !== 'object') return cloneDefaultConfig();

  const qualitiesRaw = raw.qualities !== undefined ? raw.qualities : raw.quality;
  const rootsRaw = raw.rootPcs !== undefined ? raw.rootPcs : raw.rootPc;
  const inversionsRaw = raw.inversions !== undefined ? raw.inversions : raw.inversion;
  const stringSetsRaw = raw.stringSets !== undefined ? raw.stringSets : raw.stringSet;

  return {
    mode: raw.mode === 'construccion' ? 'construccion' : 'reconocimiento',
    qualities:
      qualitiesRaw !== undefined
        ? parseQualityList(qualitiesRaw)
        : cloneDefaultConfig().qualities,
    rootPcs:
      rootsRaw !== undefined ? parseRootList(rootsRaw) : cloneDefaultConfig().rootPcs,
    inversions:
      inversionsRaw !== undefined
        ? parseInversionList(inversionsRaw)
        : cloneDefaultConfig().inversions,
    stringSets:
      stringSetsRaw !== undefined
        ? parseStringSetList(stringSetsRaw)
        : cloneDefaultConfig().stringSets,
  };
}

export function saveStoredConfig(config: StoredTrainingConfig): void {
  safeSetJson(TRAINING_CONFIG_STORAGE_KEY, config);
}

export function buildTrainingSearchParams(config: StoredTrainingConfig): URLSearchParams {
  const params = new URLSearchParams();
  params.set('quality', config.qualities === 'all' ? 'all' : config.qualities.join(','));
  params.set('root', config.rootPcs === 'all' ? 'all' : config.rootPcs.join(','));
  params.set('inversion', config.inversions === 'all' ? 'all' : config.inversions.join(','));
  params.set('stringset', config.stringSets === 'all' ? 'all' : config.stringSets.join(','));
  return params;
}

export function buildTrainingPath(mode: TrainingMode, config: StoredTrainingConfig): string {
  const base = mode === 'reconocimiento' ? '/reconocimiento' : '/construccion';
  return `${base}?${buildTrainingSearchParams(config).toString()}`;
}

export interface LoadedTrainingFilter {
  filter: TrainingFilter;
  hasConfig: boolean;
}

/**
 * Loads the exercise filter from localStorage, then lets URL query parameters
 * override individual fields (same precedence as the reference implementation).
 */
export function loadTrainingFilter(search: string): LoadedTrainingFilter {
  const filter: TrainingFilter = {
    qualities: 'all',
    rootPcs: 'all',
    inversions: 'all',
    stringSets: 'all',
  };
  let hasConfig = false;

  const saved = safeGetJson<Record<string, unknown>>(TRAINING_CONFIG_STORAGE_KEY);
  if (saved && typeof saved === 'object') {
    const qualitiesRaw = saved.qualities !== undefined ? saved.qualities : saved.quality;
    const rootsRaw = saved.rootPcs !== undefined ? saved.rootPcs : saved.rootPc;
    const inversionsRaw = saved.inversions !== undefined ? saved.inversions : saved.inversion;
    const stringSetsRaw = saved.stringSets !== undefined ? saved.stringSets : saved.stringSet;

    if (qualitiesRaw !== undefined) {
      filter.qualities = parseQualityList(qualitiesRaw);
      hasConfig = true;
    }
    if (rootsRaw !== undefined) {
      filter.rootPcs = parseRootList(rootsRaw);
      hasConfig = true;
    }
    if (inversionsRaw !== undefined) {
      filter.inversions = parseInversionList(inversionsRaw);
      hasConfig = true;
    }
    if (stringSetsRaw !== undefined) {
      filter.stringSets = parseStringSetList(stringSetsRaw);
      hasConfig = true;
    }
  }

  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);

  if (params.has('quality')) {
    filter.qualities = parseQualityList(params.get('quality'));
    hasConfig = true;
  }
  if (params.has('root')) {
    filter.rootPcs = parseRootList(params.get('root'));
    hasConfig = true;
  }
  if (params.has('inversion')) {
    filter.inversions = parseInversionList(params.get('inversion'));
    hasConfig = true;
  }
  if (params.has('stringset')) {
    filter.stringSets = parseStringSetList(params.get('stringset'));
    hasConfig = true;
  }

  return { filter, hasConfig };
}
