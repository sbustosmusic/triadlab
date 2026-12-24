import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Alteration, Notation } from '../../types/music';
import {
  loadAlteration,
  loadNotation,
  saveAlteration,
  saveNotation,
} from '../../services/notationStorage';

interface NotationContextValue {
  notation: Notation;
  setNotation: (notation: Notation) => void;
  alteration: Alteration;
  setAlteration: (alteration: Alteration) => void;
}

const NotationContext = createContext<NotationContextValue | null>(null);

export function NotationProvider({ children }: { children: ReactNode }) {
  const [notation, setNotationState] = useState<Notation>(() => loadNotation());
  const [alteration, setAlterationState] = useState<Alteration>(() => loadAlteration());

  const setNotation = useCallback((next: Notation) => {
    const normalized: Notation = next === 'latin' ? 'latin' : 'american';
    setNotationState(normalized);
    saveNotation(normalized);
  }, []);

  const setAlteration = useCallback((next: Alteration) => {
    const normalized: Alteration = next === 'flat' ? 'flat' : 'sharp';
    setAlterationState(normalized);
    saveAlteration(normalized);
  }, []);

  const value = useMemo(
    () => ({ notation, setNotation, alteration, setAlteration }),
    [notation, setNotation, alteration, setAlteration],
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
