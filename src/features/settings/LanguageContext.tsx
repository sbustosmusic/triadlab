import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Inversion, StringSetId, TriadQuality } from '../../types/music';
import { loadLanguage, saveLanguage } from '../../services/languageStorage';
import {
  inversionTranslationKey,
  qualityTranslationKey,
  stringSetDescriptionKey,
  stringSetLabelKey,
  translate,
  type Language,
  type TranslationKey,
  type TranslationParams,
} from '../../i18n/translations';

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey, params?: TranslationParams) => string;
  qualityLabel: (quality: TriadQuality) => string;
  inversionLabel: (inversion: Inversion) => string;
  stringSetLabel: (id: StringSetId) => string;
  stringSetDescription: (id: StringSetId) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => loadLanguage());

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    const normalized: Language = next === 'en' ? 'en' : 'es';
    setLanguageState(normalized);
    saveLanguage(normalized);
  }, []);

  const t = useCallback(
    (key: TranslationKey, params?: TranslationParams) => translate(language, key, params),
    [language],
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      t,
      qualityLabel: (quality) => t(qualityTranslationKey(quality)),
      inversionLabel: (inversion) => t(inversionTranslationKey(inversion)),
      stringSetLabel: (id) => t(stringSetLabelKey(id)),
      stringSetDescription: (id) => t(stringSetDescriptionKey(id)),
    }),
    [language, setLanguage, t],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used inside a LanguageProvider');
  }
  return context;
}
