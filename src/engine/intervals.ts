import type { TriadQuality } from '../types/music';

export const TRIAD_QUALITIES: readonly TriadQuality[] = [
  'Mayor',
  'Menor',
  'Sus4',
  'Disminuido',
  'Aumentado',
];

export interface TriadQualityDefinition {
  quality: TriadQuality;
  /** Semitones from the root for [root, third/fourth, fifth]. */
  intervals: readonly [number, number, number];
  /** Interval labels shown in the interface. */
  degreeLabels: readonly [string, string, string];
  formula: string;
  /** Letter-name distance from the root for each degree (used for correct chord spelling). */
  letterSteps: readonly [number, number, number];
  /** Spanish bass label for first inversion (3rd, except Sus4 which uses the 4th). */
  firstInversionBassLabel: string;
}

export const QUALITY_DEFINITIONS: Record<TriadQuality, TriadQualityDefinition> = {
  Mayor: {
    quality: 'Mayor',
    intervals: [0, 4, 7],
    degreeLabels: ['1', '3', '5'],
    formula: '1 · 3 · 5',
    letterSteps: [0, 2, 4],
    firstInversionBassLabel: '3 en bajo',
  },
  Menor: {
    quality: 'Menor',
    intervals: [0, 3, 7],
    degreeLabels: ['1', 'b3', '5'],
    formula: '1 · b3 · 5',
    letterSteps: [0, 2, 4],
    firstInversionBassLabel: '3 en bajo',
  },
  Sus4: {
    quality: 'Sus4',
    intervals: [0, 5, 7],
    degreeLabels: ['1', '4', '5'],
    formula: '1 · 4 · 5',
    letterSteps: [0, 3, 4],
    firstInversionBassLabel: '4 en bajo',
  },
  Disminuido: {
    quality: 'Disminuido',
    intervals: [0, 3, 6],
    degreeLabels: ['1', 'b3', 'b5'],
    formula: '1 · b3 · b5',
    letterSteps: [0, 2, 4],
    firstInversionBassLabel: '3 en bajo',
  },
  Aumentado: {
    quality: 'Aumentado',
    intervals: [0, 4, 8],
    degreeLabels: ['1', '3', '#5'],
    formula: '1 · 3 · #5',
    letterSteps: [0, 2, 4],
    firstInversionBassLabel: '3 en bajo',
  },
};

export function isTriadQuality(value: string): value is TriadQuality {
  return Object.prototype.hasOwnProperty.call(QUALITY_DEFINITIONS, value);
}

export function getQualityDefinition(quality: TriadQuality): TriadQualityDefinition {
  return QUALITY_DEFINITIONS[quality];
}

export function getTriadIntervals(quality: TriadQuality): readonly [number, number, number] {
  return QUALITY_DEFINITIONS[quality].intervals;
}

export function getQualityFormula(quality: TriadQuality): string {
  return QUALITY_DEFINITIONS[quality].formula;
}
