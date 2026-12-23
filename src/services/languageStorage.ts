import type { Language } from '../i18n/translations';
import { safeGetItem, safeSetItem } from './storage';

export const LANGUAGE_STORAGE_KEY = 'triadlab_language';

export function loadLanguage(): Language {
  return safeGetItem(LANGUAGE_STORAGE_KEY) === 'en' ? 'en' : 'es';
}

export function saveLanguage(language: Language): void {
  safeSetItem(LANGUAGE_STORAGE_KEY, language === 'en' ? 'en' : 'es');
}
