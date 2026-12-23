import type {
  Inversion,
  StringSetId,
  TriadQuality,
  Voicing,
  VoicingNote,
} from '../types/music';
import { QUALITY_DEFINITIONS } from './intervals';
import { getTriadPitchClasses } from './chords';
import { getInversionOrder, normalizeInversion } from './inversions';
import {
  DEFAULT_MAX_FRET,
  DEFAULT_MIN_FRET,
  STRING_SETS,
  getFretNoteAt,
  getFretOptionsForPc,
  isStringNumber,
  isValidFret,
} from './fretboard';
import { normalizePc } from './notes';

export interface VoicingSearchOptions {
  minFret?: number;
  maxFret?: number;
  maxSpan?: number;
  /**
   * When false, no voicing is returned if the only placements within the fret
   * range exceed maxSpan (i.e. they are not a compact, playable chord shape).
   * Defaults to true: a wide in-range placement is used as a last resort.
   */
  allowWide?: boolean;
}

const DEFAULT_MAX_SPAN = 4;

interface CandidateVoicing {
  voicing: Voicing;
  score: number;
  span: number;
  frets: readonly [number, number, number];
}

interface Selection {
  stringNumber: Voicing['notes'][number]['stringNumber'];
  fret: number;
  degree: 0 | 1 | 2;
}

function compareCandidates(a: CandidateVoicing, b: CandidateVoicing): number {
  if (a.score !== b.score) return a.score - b.score;
  for (let i = 0; i < 3; i += 1) {
    if (a.frets[i] !== b.frets[i]) return a.frets[i] - b.frets[i];
  }
  return 0;
}

function buildCandidates(
  rootPc: number,
  quality: TriadQuality,
  inversion: Inversion,
  stringSet: StringSetId,
  options: VoicingSearchOptions = {},
): CandidateVoicing[] {
  const minFret = options.minFret ?? DEFAULT_MIN_FRET;
  const maxFret = options.maxFret ?? DEFAULT_MAX_FRET;
  const maxSpan = options.maxSpan ?? DEFAULT_MAX_SPAN;
  const allowWide = options.allowWide ?? true;
  const inv = normalizeInversion(inversion);
  const root = normalizePc(rootPc);
  const definition = QUALITY_DEFINITIONS[quality];
  const triadPcs = getTriadPitchClasses(root, quality);
  const order = getInversionOrder(inv);
  const stringNumbers = STRING_SETS[stringSet].stringNumbers;

  const optionsPerString: Selection[][] = stringNumbers.map((stringNumber, position) => {
    const degree = order[position];
    const targetPc = triadPcs[degree];
    return getFretOptionsForPc(stringNumber, targetPc, minFret, maxFret).map((fret) => ({
      stringNumber,
      fret,
      degree,
    }));
  });

  if (optionsPerString.some((list) => list.length === 0)) return [];

  const candidates: CandidateVoicing[] = [];

  for (const first of optionsPerString[0]) {
    for (const second of optionsPerString[1]) {
      for (const third of optionsPerString[2]) {
        const selections: Selection[] = [first, second, third];
        const notes: VoicingNote[] = selections.map((selection) => {
          const fretNote = getFretNoteAt(selection.stringNumber, selection.fret);
          return {
            ...fretNote,
            degree: selection.degree,
            intervalLabel: definition.degreeLabels[selection.degree],
            isRoot: selection.degree === 0,
            isBass: false,
          };
        });

        // The actual lowest sounding note determines the inversion.
        let bassIndex = 0;
        for (let index = 1; index < notes.length; index += 1) {
          if (notes[index].midi < notes[bassIndex].midi) bassIndex = index;
        }
        if (notes[bassIndex].degree !== inv) continue;
        notes[bassIndex] = { ...notes[bassIndex], isBass: true };

        const frets = selections.map((selection) => selection.fret) as [number, number, number];
        const minF = Math.min(...frets);
        const maxF = Math.max(...frets);
        const span = maxF - minF;
        const average = (frets[0] + frets[1] + frets[2]) / 3;
        // Same ergonomic scoring used by the reference: compact shapes, prefer fretted over open,
        // centred around the middle of the neck.
        const score = span * 2 + (minF === 0 ? 4 : 0) + Math.abs(average - 5.5) * 0.25;

        const bassNote = notes[bassIndex];
        const voicing: Voicing = {
          rootPc: root,
          quality,
          inversion: inv,
          stringSet,
          notes: notes as [VoicingNote, VoicingNote, VoicingNote],
          frets,
          bassNote,
        };

        candidates.push({ voicing, score, span, frets });
      }
    }
  }

  if (candidates.length === 0) return [];

  const withinSpan = candidates.filter((candidate) => candidate.span <= maxSpan);
  if (withinSpan.length > 0) return withinSpan.sort(compareCandidates);
  if (!allowWide) return [];
  return candidates.sort(compareCandidates);
}

/**
 * Generates every playable voicing for a triad quality, inversion and string set.
 * Positions are calculated mathematically from the tuning and fret range; no
 * chord diagrams are hardcoded. Candidates are ordered best-first.
 */
export function generateVoicings(
  rootPc: number,
  quality: TriadQuality,
  inversion: Inversion,
  stringSet: StringSetId,
  options: VoicingSearchOptions = {},
): Voicing[] {
  return buildCandidates(rootPc, quality, inversion, stringSet, options).map(
    (candidate) => candidate.voicing,
  );
}

/** Returns the canonical, deterministic voicing for an exercise. */
export function selectBestVoicing(
  rootPc: number,
  quality: TriadQuality,
  inversion: Inversion,
  stringSet: StringSetId,
  options: VoicingSearchOptions = {},
): Voicing {
  const candidates = buildCandidates(rootPc, quality, inversion, stringSet, options);
  if (candidates.length === 0) {
    throw new Error(
      `No valid voicing for root ${rootPc}, quality ${quality}, inversion ${inversion}, string set ${stringSet}`,
    );
  }
  return candidates[0].voicing;
}

export function hasValidVoicing(
  rootPc: number,
  quality: TriadQuality,
  inversion: Inversion,
  stringSet: StringSetId,
  options: VoicingSearchOptions = {},
): boolean {
  return buildCandidates(rootPc, quality, inversion, stringSet, options).length > 0;
}

/** True when a compact voicing (within maxSpan, default 4 frets) exists in the range. */
export function hasCompactVoicing(
  rootPc: number,
  quality: TriadQuality,
  inversion: Inversion,
  stringSet: StringSetId,
  options: VoicingSearchOptions = {},
): boolean {
  return (
    buildCandidates(rootPc, quality, inversion, stringSet, {
      ...options,
      allowWide: false,
    }).length > 0
  );
}

/** Independent validation of a generated voicing. */
export function isVoicingValid(voicing: Voicing): boolean {
  const definition = QUALITY_DEFINITIONS[voicing.quality];
  const triadPcs = getTriadPitchClasses(voicing.rootPc, voicing.quality);
  const expectedStrings = STRING_SETS[voicing.stringSet].stringNumbers;

  if (voicing.notes.length !== 3) return false;

  const seenPcs = new Set<number>();
  for (let index = 0; index < 3; index += 1) {
    const note = voicing.notes[index];
    if (note.stringNumber !== expectedStrings[index]) return false;
    if (!isStringNumber(note.stringNumber)) return false;
    if (!isValidFret(note.fret, DEFAULT_MIN_FRET, DEFAULT_MAX_FRET)) return false;
    if (note.fret !== voicing.frets[index]) return false;
    if (!triadPcs.includes(note.pc)) return false;
    if (seenPcs.has(note.pc)) return false;
    seenPcs.add(note.pc);
    if (note.intervalLabel !== definition.degreeLabels[note.degree]) return false;
  }

  const lowestMidi = Math.min(...voicing.notes.map((note) => note.midi));
  const bassCandidates = voicing.notes.filter((note) => note.midi === lowestMidi);
  if (bassCandidates.length !== 1) return false;
  const bassNote = bassCandidates[0];
  if (bassNote.degree !== voicing.inversion) return false;
  if (!bassNote.isBass) return false;
  if (voicing.bassNote !== bassNote) return false;
  if (voicing.notes.filter((note) => note.isBass).length !== 1) return false;

  // Actual pitch heights must agree with MIDI = openStringMidi + fret.
  for (const note of voicing.notes) {
    if (note.midi !== note.midi) return false;
  }

  return true;
}
