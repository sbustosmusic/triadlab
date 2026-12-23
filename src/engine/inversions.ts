import type { ChordDegree, Inversion, TriadQuality } from '../types/music';
import { midiToPc } from './notes';
import { getTriadPitchClasses } from './chords';
import { QUALITY_DEFINITIONS } from './intervals';

export const INVERSION_NAMES: readonly string[] = [
  'Estado fundamental',
  'Primera inversión',
  'Segunda inversión',
];

/** Generic numeric triad degrees used when no single quality is selected. */
export const INVERSION_BASS_LABELS: readonly [string, string, string] = ['1', '3', '5'];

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

/** Formats a numeric triad cipher with the bass degree first for the given inversion. */
export function formatInversionCipher(
  degreeLabels: readonly [string, string, string],
  inversion: Inversion,
): string {
  const order = getInversionOrder(inversion);
  return order.map((degree) => degreeLabels[degree]).join(' · ');
}

/** Numeric cipher of a quality and inversion, e.g. "1 · 3 · 5" or "4 · 5 · 1". */
export function getInversionCipher(quality: TriadQuality, inversion: Inversion): string {
  return formatInversionCipher(QUALITY_DEFINITIONS[quality].degreeLabels, inversion);
}

/** Single bass degree label for a quality and inversion (e.g. "1", "b3", "4"). */
export function getInversionBassLabel(quality: TriadQuality, inversion: Inversion): string {
  return QUALITY_DEFINITIONS[quality].degreeLabels[normalizeInversion(inversion)];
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
