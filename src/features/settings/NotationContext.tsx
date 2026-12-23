import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Notation } from '../../types/music';
import { loadNotation, saveNotation } from '../../services/notationStorage';

interface NotationContextValue {
  notation: Notation;
  setNotation: (notation: Notation) => void;
}

const NotationContext = createContext<NotationContextValue | null>(null);

export function NotationProvider({ children }: { children: ReactNode }) {
  const [notation, setNotationState] = useState<Notation>(() => loadNotation());

  const setNotation = useCallback((next: Notation) => {
    const normalized: Notation = next === 'latin' ? 'latin' : 'american';
    setNotationState(normalized);
    saveNotation(normalized);
  }, []);

  const value = useMemo(
    () => ({ notation, setNotation }),
    [notation, setNotation],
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
