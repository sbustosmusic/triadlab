import { describe, expect, it } from 'vitest';
import {
  generateVoicings,
  hasCompactVoicing,
  hasValidVoicing,
  isVoicingValid,
  selectBestVoicing,
} from '../engine/voicings';
import { TRIAD_QUALITIES } from '../engine/intervals';
import { getTriadPitchClasses } from '../engine/chords';
import { detectInversionFromMidi } from '../engine/inversions';
import { STRING_SETS } from '../engine/fretboard';
import type { Inversion, StringSetId } from '../types/music';

const INVERSIONS: Inversion[] = [0, 1, 2];
const STRING_SET_LIST: StringSetId[] = [6, 5, 4, 3];

function sorted(values: number[]): number[] {
  return values.slice().sort((a, b) => a - b);
}

describe('voicing generation', () => {
  it('generates the reference G major first-inversion voicing on strings 4–3–2', () => {
    const voicing = selectBestVoicing(7, 'Mayor', 1, 4);

    expect(voicing.frets).toEqual([9, 7, 8]);
    expect(voicing.notes.map((note) => note.stringNumber)).toEqual([4, 3, 2]);
    expect(voicing.notes.map((note) => note.pc)).toEqual([11, 2, 7]); // B, D, G
    expect(voicing.notes.map((note) => note.degree)).toEqual([1, 2, 0]);
    expect(voicing.notes.map((note) => note.isRoot)).toEqual([false, false, true]);
    expect(voicing.notes.map((note) => note.intervalLabel)).toEqual(['3', '5', '1']);
    expect(voicing.bassNote).toBe(voicing.notes[0]);
    expect(voicing.bassNote.pc).toBe(11);
    expect(voicing.bassNote.midi).toBe(59); // B3
    expect(voicing.notes.filter((note) => note.isBass)).toHaveLength(1);
    expect(isVoicingValid(voicing)).toBe(true);
  });

  it('generates the reference G minor first-inversion voicing on strings 4–3–2', () => {
    const voicing = selectBestVoicing(7, 'Menor', 1, 4);
    expect(voicing.frets).toEqual([8, 7, 8]);
    expect(voicing.notes.map((note) => note.pc)).toEqual([10, 2, 7]); // Bb, D, G
    expect(isVoicingValid(voicing)).toBe(true);
  });

  it('finds compact voicings above fret 12 (F Sus4 root position, strings 6–5–4)', () => {
    const voicing = selectBestVoicing(5, 'Sus4', 0, 6);
    expect(voicing.frets).toEqual([13, 13, 10]);
    expect(voicing.notes.map((note) => note.pc)).toEqual([5, 10, 0]); // F, Bb, C
    expect(voicing.bassNote.pc).toBe(5); // F in the bass
    expect(voicing.bassNote.degree).toBe(0);
    expect(Math.max(...voicing.frets)).toBeGreaterThan(12);
    expect(isVoicingValid(voicing)).toBe(true);
  });

  it('calculates positions mathematically: each note is openStringMidi + fret', () => {
    const voicing = selectBestVoicing(0, 'Mayor', 0, 6);
    expect(voicing.notes.map((note) => note.stringNumber)).toEqual([6, 5, 4]);
    for (const note of voicing.notes) {
      const openMidi = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 }[note.stringNumber];
      expect(note.midi).toBe(openMidi + note.fret);
      expect(note.pc).toBe(note.midi % 12);
    }
  });

  it('returns candidates ordered best-first and all of them valid', () => {
    const candidates = generateVoicings(7, 'Mayor', 1, 4);
    expect(candidates.length).toBeGreaterThan(0);
    for (const candidate of candidates) {
      expect(isVoicingValid(candidate)).toBe(true);
      expect(candidate.inversion).toBe(1);
      expect(candidate.stringSet).toBe(4);
    }
  });

  it('covers every triad quality, inversion and string set in the 0–24 range', () => {
    let validCount = 0;
    let compactCount = 0;

    for (let root = 0; root < 12; root += 1) {
      for (const quality of TRIAD_QUALITIES) {
        for (const inversion of INVERSIONS) {
          for (const stringSet of STRING_SET_LIST) {
            expect(hasValidVoicing(root, quality, inversion, stringSet)).toBe(true);
            expect(hasCompactVoicing(root, quality, inversion, stringSet)).toBe(true);

            const voicing = selectBestVoicing(root, quality, inversion, stringSet, {
              allowWide: false,
            });
            compactCount += 1;
            validCount += 1;

            expect(isVoicingValid(voicing)).toBe(true);
            expect(voicing.rootPc).toBe(root);
            expect(voicing.quality).toBe(quality);
            expect(voicing.inversion).toBe(inversion);
            expect(voicing.stringSet).toBe(stringSet);
            const span = Math.max(...voicing.frets) - Math.min(...voicing.frets);
            expect(span).toBeLessThanOrEqual(4);

            // Notes are on the selected string group, ordered low string → high string.
            expect(voicing.notes.map((note) => note.stringNumber)).toEqual([
              ...STRING_SETS[stringSet].stringNumbers,
            ]);
            // All notes belong to the triad and are distinct chord tones.
            expect(sorted(voicing.notes.map((note) => note.pc))).toEqual(
              sorted(getTriadPitchClasses(root, quality)),
            );
            // Frets are inside the configured 0–24 range.
            for (const note of voicing.notes) {
              expect(note.fret).toBeGreaterThanOrEqual(0);
              expect(note.fret).toBeLessThanOrEqual(24);
            }
            // The bass is determined by actual MIDI pitch, not by string order.
            const lowest = voicing.notes.reduce((lowestNote, note) =>
              note.midi < lowestNote.midi ? note : lowestNote,
            );
            expect(voicing.bassNote).toBe(lowest);
            expect(voicing.bassNote.degree).toBe(inversion);
            expect(
              detectInversionFromMidi(
                voicing.notes.map((note) => note.midi),
                root,
                quality,
              ),
            ).toBe(inversion);

            // Every candidate returned by generateVoicings is valid as well.
            const allCandidates = generateVoicings(root, quality, inversion, stringSet);
            expect(allCandidates.length).toBeGreaterThan(0);
            for (const candidate of allCandidates) {
              expect(isVoicingValid(candidate)).toBe(true);
            }
          }
        }
      }
    }

    expect(validCount).toBe(1008);
    expect(compactCount).toBe(1008);
  });

  it('rejects invalid voicing objects', () => {
    const voicing = selectBestVoicing(7, 'Mayor', 1, 4);
    expect(isVoicingValid({ ...voicing, inversion: 0 })).toBe(false);
    expect(isVoicingValid({ ...voicing, stringSet: 5 })).toBe(false);
    expect(
      isVoicingValid({
        ...voicing,
        frets: [25, 7, 8],
        notes: [
          { ...voicing.notes[0], fret: 25, midi: voicing.notes[0].midi + 16 },
          voicing.notes[1],
          voicing.notes[2],
        ] as typeof voicing.notes,
      }),
    ).toBe(false);
  });
});
