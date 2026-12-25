export interface AudioSettings {
  soundEnabled: boolean;
  placeNoteSoundEnabled: boolean;
  microphoneEnabled: boolean;
  a4: number;
  /** Index 0 = string 6 … index 5 = string 1. */
  stringOffsetsCents: number[];
  calibratedAt: number | null;
}

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  soundEnabled: true,
  placeNoteSoundEnabled: false,
  microphoneEnabled: false,
  a4: 440,
  stringOffsetsCents: [0, 0, 0, 0, 0, 0],
  calibratedAt: null,
};
