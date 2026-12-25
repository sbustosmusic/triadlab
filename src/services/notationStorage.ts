import type { Notation, RootSpellingPreference } from '../types/music';
import { safeGetItem, safeSetItem } from './storage';

export const NOTATION_STORAGE_KEY = 'triadlab_notation';
export const ROOT_SPELLING_STORAGE_KEY = 'triadlab_root_spelling';
export const LEGACY_ALTERATION_STORAGE_KEY = 'triadlab_alteration';

export function loadNotation(): Notation {
  return safeGetItem(NOTATION_STORAGE_KEY) === 'latin' ? 'latin' : 'american';
}

export function saveNotation(notation: Notation): void {
  safeSetItem(NOTATION_STORAGE_KEY, notation === 'latin' ? 'latin' : 'american');
}

function normalizeRootSpelling(value: string | null): RootSpellingPreference | null {
  if (value === 'sharp' || value === 'flat' || value === 'both') return value;
  return null;
}

export function loadRootSpelling(): RootSpellingPreference {
  return (
    normalizeRootSpelling(safeGetItem(ROOT_SPELLING_STORAGE_KEY)) ??
    normalizeRootSpelling(safeGetItem(LEGACY_ALTERATION_STORAGE_KEY)) ??
    'both'
  );
}

export function saveRootSpelling(preference: RootSpellingPreference): void {
  safeSetItem(ROOT_SPELLING_STORAGE_KEY, preference);
}
