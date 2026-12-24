import type { Alteration, Notation } from '../types/music';
import { safeGetItem, safeSetItem } from './storage';

export const NOTATION_STORAGE_KEY = 'triadlab_notation';
export const ALTERATION_STORAGE_KEY = 'triadlab_alteration';

export function loadNotation(): Notation {
  return safeGetItem(NOTATION_STORAGE_KEY) === 'latin' ? 'latin' : 'american';
}

export function saveNotation(notation: Notation): void {
  safeSetItem(NOTATION_STORAGE_KEY, notation === 'latin' ? 'latin' : 'american');
}

export function loadAlteration(): Alteration {
  return safeGetItem(ALTERATION_STORAGE_KEY) === 'flat' ? 'flat' : 'sharp';
}

export function saveAlteration(alteration: Alteration): void {
  safeSetItem(ALTERATION_STORAGE_KEY, alteration === 'flat' ? 'flat' : 'sharp');
}
