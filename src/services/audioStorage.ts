import { DEFAULT_AUDIO_SETTINGS, type AudioSettings } from '../types/audio';
import { safeGetJson, safeSetJson } from './storage';

export const AUDIO_SETTINGS_STORAGE_KEY = 'triadlab_audio_settings';

function normalizeOffsets(raw: unknown): number[] {
  if (!Array.isArray(raw)) return [...DEFAULT_AUDIO_SETTINGS.stringOffsetsCents];
  return Array.from({ length: 6 }, (_, index) => {
    const value = Number(raw[index]);
    if (!Number.isFinite(value)) return 0;
    return Math.max(-100, Math.min(100, Math.round(value)));
  });
}

export function loadAudioSettings(): AudioSettings {
  const raw = safeGetJson<Partial<AudioSettings>>(AUDIO_SETTINGS_STORAGE_KEY);
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_AUDIO_SETTINGS,
      stringOffsetsCents: [...DEFAULT_AUDIO_SETTINGS.stringOffsetsCents],
    };
  }

  const a4 = Number(raw.a4);
  return {
    soundEnabled:
      typeof raw.soundEnabled === 'boolean'
        ? raw.soundEnabled
        : DEFAULT_AUDIO_SETTINGS.soundEnabled,
    placeNoteSoundEnabled:
      typeof raw.placeNoteSoundEnabled === 'boolean'
        ? raw.placeNoteSoundEnabled
        : DEFAULT_AUDIO_SETTINGS.placeNoteSoundEnabled,
    microphoneEnabled:
      typeof raw.microphoneEnabled === 'boolean'
        ? raw.microphoneEnabled
        : DEFAULT_AUDIO_SETTINGS.microphoneEnabled,
    a4: Number.isFinite(a4) && a4 >= 400 && a4 <= 480 ? a4 : DEFAULT_AUDIO_SETTINGS.a4,
    stringOffsetsCents: normalizeOffsets(raw.stringOffsetsCents),
    calibratedAt:
      typeof raw.calibratedAt === 'number' && Number.isFinite(raw.calibratedAt)
        ? raw.calibratedAt
        : null,
  };
}

export function saveAudioSettings(settings: AudioSettings): void {
  safeSetJson(AUDIO_SETTINGS_STORAGE_KEY, settings);
}
