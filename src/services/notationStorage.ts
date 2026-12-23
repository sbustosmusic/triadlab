import type { Notation } from '../types/music';
import { safeGetItem, safeSetItem } from './storage';

export const NOTATION_STORAGE_KEY = 'triadlab_notation';

export function loadNotation(): Notation {
  return safeGetItem(NOTATION_STORAGE_KEY) === 'latin' ? 'latin' : 'american';
}

export function saveNotation(notation: Notation): void {
  safeSetItem(NOTATION_STORAGE_KEY, notation === 'latin' ? 'latin' : 'american');
}
