import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Inversion, StringNumber, TriadQuality } from '../../types/music';
import type { AudioSettings } from '../../types/audio';
import { loadAudioSettings, saveAudioSettings } from '../../services/audioStorage';
import {
  playMidiNote as playEngineNote,
  playMidiNotes as playEngineNotes,
  playTriad as playEngineTriad,
  stopAllAudio,
} from '../../audio/audioEngine';
import { stringNumberToIndex } from '../../engine/fretboard';

interface SoundContextValue {
  settings: AudioSettings;
  soundEnabled: boolean;
  placeNoteSoundEnabled: boolean;
  microphoneEnabled: boolean;
  calibrated: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  setPlaceNoteSoundEnabled: (enabled: boolean) => void;
  setMicrophoneEnabled: (enabled: boolean) => void;
  setStringOffsetCents: (stringNumber: StringNumber, cents: number) => void;
  resetCalibration: () => void;
  playMidiNote: (midi: number) => void;
  playMidiNotes: (midis: readonly number[], options?: { duration?: number; strumMs?: number }) => void;
  playTriad: (rootPc: number, quality: TriadQuality, inversion: Inversion) => void;
  playVoicing: (midis: readonly number[]) => void;
  playPlacementNote: (midi: number) => void;
  stopSound: () => void;
}

const SoundContext = createContext<SoundContextValue | null>(null);

export function SoundProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AudioSettings>(() => loadAudioSettings());

  useEffect(() => {
    saveAudioSettings(settings);
  }, [settings]);

  const setSoundEnabled = useCallback((enabled: boolean) => {
    setSettings((current) => ({ ...current, soundEnabled: enabled }));
  }, []);

  const setPlaceNoteSoundEnabled = useCallback((enabled: boolean) => {
    setSettings((current) => ({ ...current, placeNoteSoundEnabled: enabled }));
  }, []);

  const setMicrophoneEnabled = useCallback((enabled: boolean) => {
    setSettings((current) => ({ ...current, microphoneEnabled: enabled }));
  }, []);

  const setStringOffsetCents = useCallback(
    (stringNumber: StringNumber, cents: number) => {
      setSettings((current) => {
        const index = stringNumberToIndex(stringNumber);
        const nextOffsets = [...current.stringOffsetsCents];
        nextOffsets[index] = Math.max(-100, Math.min(100, Math.round(cents)));
        return {
          ...current,
          stringOffsetsCents: nextOffsets,
          calibratedAt: Date.now(),
        };
      });
    },
    [],
  );

  const resetCalibration = useCallback(() => {
    setSettings((current) => ({
      ...current,
      stringOffsetsCents: [0, 0, 0, 0, 0, 0],
      calibratedAt: null,
    }));
  }, []);

  const playMidiNote = useCallback(
    (midi: number) => {
      if (!settings.soundEnabled) return;
      playEngineNote(midi);
    },
    [settings.soundEnabled],
  );

  const playMidiNotes = useCallback(
    (midis: readonly number[], options?: { duration?: number; strumMs?: number }) => {
      if (!settings.soundEnabled) return;
      playEngineNotes(midis, options);
    },
    [settings.soundEnabled],
  );

  const playTriad = useCallback(
    (rootPc: number, quality: TriadQuality, inversion: Inversion) => {
      if (!settings.soundEnabled) return;
      playEngineTriad(rootPc, quality, inversion);
    },
    [settings.soundEnabled],
  );

  const playVoicing = useCallback(
    (midis: readonly number[]) => {
      if (!settings.soundEnabled) return;
      playEngineNotes([...midis].sort((a, b) => a - b), {
        duration: 1.5,
        strumMs: 38,
      });
    },
    [settings.soundEnabled],
  );

  const playPlacementNote = useCallback(
    (midi: number) => {
      if (!settings.soundEnabled || !settings.placeNoteSoundEnabled) return;
      playEngineNote(midi, { duration: 0.8, volume: 0.16 });
    },
    [settings.soundEnabled, settings.placeNoteSoundEnabled],
  );

  const stopSound = useCallback(() => {
    stopAllAudio();
  }, []);

  const value = useMemo<SoundContextValue>(
    () => ({
      settings,
      soundEnabled: settings.soundEnabled,
      placeNoteSoundEnabled: settings.placeNoteSoundEnabled,
      microphoneEnabled: settings.microphoneEnabled,
      calibrated: settings.calibratedAt !== null,
      setSoundEnabled,
      setPlaceNoteSoundEnabled,
      setMicrophoneEnabled,
      setStringOffsetCents,
      resetCalibration,
      playMidiNote,
      playMidiNotes,
      playTriad,
      playVoicing,
      playPlacementNote,
      stopSound,
    }),
    [
      settings,
      setSoundEnabled,
      setPlaceNoteSoundEnabled,
      setMicrophoneEnabled,
      setStringOffsetCents,
      resetCalibration,
      playMidiNote,
      playMidiNotes,
      playTriad,
      playVoicing,
      playPlacementNote,
      stopSound,
    ],
  );

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSound(): SoundContextValue {
  const context = useContext(SoundContext);
  if (!context) {
    throw new Error('useSound must be used inside a SoundProvider');
  }
  return context;
}
