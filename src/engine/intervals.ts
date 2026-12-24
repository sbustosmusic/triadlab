import type { TriadQuality } from '../types/music';

export const TRIAD_QUALITIES: readonly TriadQuality[] = [
  'Mayor',
  'Menor',
  'Sus4',
  'Sus2',
  'Cuartal',
  'Disminuido',
  'Aumentado',
  'MayorB5',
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
}

export const QUALITY_DEFINITIONS: Record<TriadQuality, TriadQualityDefinition> = {
  Mayor: {
    quality: 'Mayor',
    intervals: [0, 4, 7],
    degreeLabels: ['1', '3', '5'],
    formula: '1 · 3 · 5',
    letterSteps: [0, 2, 4],
  },
  Menor: {
    quality: 'Menor',
    intervals: [0, 3, 7],
    degreeLabels: ['1', 'b3', '5'],
    formula: '1 · b3 · 5',
    letterSteps: [0, 2, 4],
  },
  Sus4: {
    quality: 'Sus4',
    intervals: [0, 5, 7],
    degreeLabels: ['1', '4', '5'],
    formula: '1 · 4 · 5',
    letterSteps: [0, 3, 4],
  },
  Sus2: {
    quality: 'Sus2',
    intervals: [0, 2, 7],
    degreeLabels: ['1', '2', '5'],
    formula: '1 · 2 · 5',
    letterSteps: [0, 1, 4],
  },
  Cuartal: {
    quality: 'Cuartal',
    intervals: [0, 5, 10],
    degreeLabels: ['1', '4', 'b7'],
    formula: '1 · 4 · b7',
    letterSteps: [0, 3, 6],
  },
  Disminuido: {
    quality: 'Disminuido',
    intervals: [0, 3, 6],
    degreeLabels: ['1', 'b3', 'b5'],
    formula: '1 · b3 · b5',
    letterSteps: [0, 2, 4],
  },
  Aumentado: {
    quality: 'Aumentado',
    intervals: [0, 4, 8],
    degreeLabels: ['1', '3', '#5'],
    formula: '1 · 3 · #5',
    letterSteps: [0, 2, 4],
  },
  MayorB5: {
    quality: 'MayorB5',
    intervals: [0, 4, 6],
    degreeLabels: ['1', '3', 'b5'],
    formula: '1 · 3 · b5',
    letterSteps: [0, 2, 4],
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
