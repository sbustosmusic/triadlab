import { describe, expect, it } from 'vitest';
import {
  INVERSION_NAMES,
  detectInversionFromMidi,
  detectInversionFromPitchedNotes,
  formatInversionCipher,
  getBassDegree,
  getInversionBassLabel,
  getInversionCipher,
  getInversionName,
  getInversionOrder,
  normalizeInversion,
} from '../engine/inversions';

describe('inversion definitions', () => {
  it('places the correct chord degree in the bass and on each string', () => {
    expect(getInversionOrder(0)).toEqual([0, 1, 2]);
    expect(getInversionOrder(1)).toEqual([1, 2, 0]);
    expect(getInversionOrder(2)).toEqual([2, 0, 1]);
    expect(getBassDegree(0)).toBe(0);
    expect(getBassDegree(1)).toBe(1);
    expect(getBassDegree(2)).toBe(2);
  });

  it('names the three inversions in Spanish', () => {
    expect(INVERSION_NAMES).toEqual([
      'Estado fundamental',
      'Primera inversión',
      'Segunda inversión',
    ]);
    expect(getInversionName(0)).toBe('Estado fundamental');
    expect(getInversionName(1)).toBe('Primera inversión');
    expect(getInversionName(2)).toBe('Segunda inversión');
    expect(normalizeInversion(9)).toBe(2);
    expect(normalizeInversion(-3)).toBe(0);
  });

  it('uses numeric bass degrees, including 4 for Sus4', () => {
    expect(getInversionBassLabel('Mayor', 1)).toBe('3');
    expect(getInversionBassLabel('Menor', 1)).toBe('b3');
    expect(getInversionBassLabel('Sus4', 1)).toBe('4');
    expect(getInversionBassLabel('Sus4', 0)).toBe('1');
    expect(getInversionBassLabel('Sus2', 1)).toBe('2');
    expect(getInversionBassLabel('Cuartal', 2)).toBe('b7');
    expect(getInversionBassLabel('Aumentado', 2)).toBe('#5');
    expect(getInversionBassLabel('MayorB5', 2)).toBe('b5');
  });

  it('formats numeric inversion ciphers as rotated degrees (1 · 3 · 5 format)', () => {
    expect(getInversionCipher('Mayor', 0)).toBe('1 · 3 · 5');
    expect(getInversionCipher('Mayor', 1)).toBe('3 · 5 · 1');
    expect(getInversionCipher('Mayor', 2)).toBe('5 · 1 · 3');
    expect(getInversionCipher('Menor', 0)).toBe('1 · b3 · 5');
    expect(getInversionCipher('Menor', 1)).toBe('b3 · 5 · 1');
    expect(getInversionCipher('Menor', 2)).toBe('5 · 1 · b3');
    expect(getInversionCipher('Sus4', 0)).toBe('1 · 4 · 5');
    expect(getInversionCipher('Sus4', 1)).toBe('4 · 5 · 1');
    expect(getInversionCipher('Sus4', 2)).toBe('5 · 1 · 4');
    expect(getInversionCipher('Disminuido', 2)).toBe('b5 · 1 · b3');
    expect(getInversionCipher('Aumentado', 1)).toBe('3 · #5 · 1');
    expect(getInversionCipher('MayorB5', 1)).toBe('3 · b5 · 1');
    expect(formatInversionCipher(['1', '3', '5'], 1)).toBe('3 · 5 · 1');
  });
});

describe('inversion detection from actual pitch values', () => {
  it('detects root position, first inversion and second inversion (G major)', () => {
    // G2, B3, D4
    expect(detectInversionFromMidi([43, 59, 62], 7, 'Mayor')).toBe(0);
    // B2, D4, G4
    expect(detectInversionFromMidi([47, 62, 67], 7, 'Mayor')).toBe(1);
    // D3, G3, B3
    expect(detectInversionFromMidi([50, 55, 59], 7, 'Mayor')).toBe(2);
  });

  it('uses the lowest MIDI pitch regardless of note ordering', () => {
    // Same set as B2, D4, G4 but shuffled in the array
    expect(detectInversionFromMidi([67, 47, 62], 7, 'Mayor')).toBe(1);
    expect(detectInversionFromMidi([62, 67, 47], 7, 'Mayor')).toBe(1);
  });

  it('handles notes distributed across different octaves', () => {
    // G4 (67), B2 (47), D3 (50): the lowest is B2 → first inversion
    const notes = [
      { midi: 67 },
      { midi: 47 },
      { midi: 50 },
    ];
    expect(detectInversionFromPitchedNotes(notes, 7, 'Mayor')).toBe(1);
    // D3 (50) in the bass, with G4 and B4 above → second inversion
    expect(detectInversionFromMidi([50, 67, 71], 7, 'Mayor')).toBe(2);
  });

  it('supports Sus4, minor, diminished and augmented triads', () => {
    // C minor: Eb3 (51) in the bass
    expect(detectInversionFromMidi([51, 60, 67], 0, 'Menor')).toBe(1);
    // C sus4: F3 (53) in the bass
    expect(detectInversionFromMidi([53, 60, 67], 0, 'Sus4')).toBe(1);
    // C diminished: Gb3 (54) in the bass
    expect(detectInversionFromMidi([54, 60, 63], 0, 'Disminuido')).toBe(2);
    // C augmented: G#3 (56) in the bass
    expect(detectInversionFromMidi([56, 60, 64], 0, 'Aumentado')).toBe(2);
  });

  it('returns null when the lowest note is not a chord tone or there are no notes', () => {
    expect(detectInversionFromMidi([], 0, 'Mayor')).toBeNull();
    // F#2 is not part of C major
    expect(detectInversionFromMidi([42, 60, 64], 0, 'Mayor')).toBeNull();
  });
});
