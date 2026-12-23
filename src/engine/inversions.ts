import type { ChordDegree, Inversion, TriadQuality } from '../types/music';
import { midiToPc } from './notes';
import { getTriadPitchClasses } from './chords';
import { QUALITY_DEFINITIONS } from './intervals';

export const INVERSION_NAMES: readonly string[] = [
  'Estado fundamental',
  'Primera inversión',
  'Segunda inversión',
];

/** Static bass labels used in the configuration matrix (per Stitch design). */
export const INVERSION_BASS_LABELS: readonly string[] = ['1 en bajo', '3 en bajo', '5 en bajo'];

export function normalizeInversion(value: number): Inversion {
  if (value <= 0) return 0;
  if (value >= 2) return 2;
  return Math.trunc(value) as Inversion;
}

export function isInversion(value: number): value is Inversion {
  return value === 0 || value === 1 || value === 2;
}

/** Degree placed on the bass string for an inversion. */
export function getBassDegree(inversion: Inversion): ChordDegree {
  return normalizeInversion(inversion) as ChordDegree;
}

/**
 * Order of chord degrees from the lowest string to the highest string.
 * inv 0 → [root, third, fifth]
 * inv 1 → [third, fifth, root]
 * inv 2 → [fifth, root, third]
 */
export function getInversionOrder(
  inversion: Inversion,
): [ChordDegree, ChordDegree, ChordDegree] {
  const inv = normalizeInversion(inversion);
  return [inv as ChordDegree, ((inv + 1) % 3) as ChordDegree, ((inv + 2) % 3) as ChordDegree];
}

export function getInversionName(inversion: Inversion): string {
  return INVERSION_NAMES[normalizeInversion(inversion)];
}

/** Bass label for a specific quality (Sus4 uses "4 en bajo" in first inversion). */
export function getInversionBassLabel(quality: TriadQuality, inversion: Inversion): string {
  const inv = normalizeInversion(inversion);
  if (inv === 0) return INVERSION_BASS_LABELS[0];
  if (inv === 1) return QUALITY_DEFINITIONS[quality].firstInversionBassLabel;
  return INVERSION_BASS_LABELS[2];
}

export interface PitchedNote {
  midi: number;
  pc?: number;
}

/**
 * Determines the inversion from the actual lowest sounding note (MIDI pitch),
 * independently of note ordering, visual ordering or octave distribution.
 * Returns null when the lowest note is not a member of the triad.
 */
export function detectInversionFromPitchedNotes(
  notes: ReadonlyArray<PitchedNote>,
  rootPc: number,
  quality: TriadQuality,
): Inversion | null {
  if (notes.length === 0) return null;

  let lowest = notes[0];
  for (const note of notes) {
    if (note.midi < lowest.midi) lowest = note;
  }

  const bassPc = midiToPc(lowest.midi);
  const triadPcs = getTriadPitchClasses(rootPc, quality);
  const degreeIndex = triadPcs.indexOf(bassPc);
  if (degreeIndex === -1) return null;
  return degreeIndex as Inversion;
}

/** Convenience wrapper when only MIDI values are available. */
export function detectInversionFromMidi(
  midiNotes: ReadonlyArray<number>,
  rootPc: number,
  quality: TriadQuality,
): Inversion | null {
  return detectInversionFromPitchedNotes(
    midiNotes.map((midi) => ({ midi })),
    rootPc,
    quality,
  );
}
