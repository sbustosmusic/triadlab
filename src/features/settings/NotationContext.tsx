import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Notation, RootSpellingPreference } from '../../types/music';
import {
  loadNotation,
  loadRootSpelling,
  saveNotation,
  saveRootSpelling,
} from '../../services/notationStorage';

interface NotationContextValue {
  notation: Notation;
  setNotation: (notation: Notation) => void;
  rootSpelling: RootSpellingPreference;
  setRootSpelling: (preference: RootSpellingPreference) => void;
}

const NotationContext = createContext<NotationContextValue | null>(null);

export function NotationProvider({ children }: { children: ReactNode }) {
  const [notation, setNotationState] = useState<Notation>(() => loadNotation());
  const [rootSpelling, setRootSpellingState] = useState<RootSpellingPreference>(
    () => loadRootSpelling(),
  );

  const setNotation = useCallback((next: Notation) => {
    const normalized: Notation = next === 'latin' ? 'latin' : 'american';
    setNotationState(normalized);
    saveNotation(normalized);
  }, []);

  const setRootSpelling = useCallback((next: RootSpellingPreference) => {
    const normalized: RootSpellingPreference =
      next === 'flat' || next === 'both' ? next : 'sharp';
    setRootSpellingState(normalized);
    saveRootSpelling(normalized);
  }, []);

  const value = useMemo(
    () => ({ notation, setNotation, rootSpelling, setRootSpelling }),
    [notation, setNotation, rootSpelling, setRootSpelling],
  );

  return <NotationContext.Provider value={value}>{children}</NotationContext.Provider>;
}

export function useNotation(): NotationContextValue {
  const context = useContext(NotationContext);
  if (!context) {
    throw new Error('useNotation must be used inside a NotationProvider');
  }
  return context;
}
