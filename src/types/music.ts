export type Notation = 'american' | 'latin';

export type RootSpelling = 'sharp' | 'flat';

export type RootSpellingPreference = RootSpelling | 'both';

export type TriadQuality =
  | 'Mayor'
  | 'Menor'
  | 'Sus4'
  | 'Sus2'
  | 'Cuartal'
  | 'Disminuido'
  | 'Aumentado'
  | 'MayorB5';

/** 0 = root position (root in bass), 1 = first inversion, 2 = second inversion. */
export type Inversion = 0 | 1 | 2;

/** 0 = root, 1 = third/fourth (depending on quality), 2 = fifth. */
export type ChordDegree = 0 | 1 | 2;

export type StringNumber = 6 | 5 | 4 | 3 | 2 | 1;

/** String set identified by its lowest-numbered string. */
export type StringSetId = 6 | 5 | 4 | 3;

export type TrainingMode = 'reconocimiento' | 'construccion';

export interface SpelledNote {
  pc: number;
  /** Canonical American note name (e.g. "Bb", "F#"). */
  name: string;
  degree: ChordDegree;
  intervalLabel: string;
}

export interface TriadSpelling {
  rootPc: number;
  /** Canonical American root name, e.g. "Db", "F#". */
  rootName: string;
  quality: TriadQuality;
  /** Notes ordered by degree: root, third/fourth, fifth. */
  notes: [SpelledNote, SpelledNote, SpelledNote];
  preferFlat: boolean;
}

export interface FretNote {
  stringNumber: StringNumber;
  /** 0 = string 6 … 5 = string 1. */
  stringIndex: number;
  fret: number;
  midi: number;
  pc: number;
  octave: number;
}

export interface VoicingNote extends FretNote {
  degree: ChordDegree;
  intervalLabel: string;
  isRoot: boolean;
  isBass: boolean;
}

export interface Voicing {
  rootPc: number;
  quality: TriadQuality;
  inversion: Inversion;
  stringSet: StringSetId;
  /** Notes ordered by active string, from the lowest-pitched string to the highest. */
  notes: [VoicingNote, VoicingNote, VoicingNote];
  /** Frets ordered by active string, from the lowest-pitched string to the highest. */
  frets: [number, number, number];
  /** The actual lowest sounding note (computed from MIDI pitch). */
  bassNote: VoicingNote;
}

export interface Exercise {
  rootPc: number;
  quality: TriadQuality;
  inversion: Inversion;
  stringSet: StringSetId;
  preferFlat: boolean;
  voicing: Voicing;
}

export type QualityFilter = TriadQuality[] | 'all';

export interface TrainingFilter {
  qualities: QualityFilter;
  rootPcs: number[] | 'all';
  inversions: Inversion[] | 'all';
  stringSets: StringSetId[] | 'all';
}

export interface RecognitionAnswer {
  rootPc: number;
  quality: TriadQuality;
  inversion: Inversion;
}

export interface RecognitionValidationResult {
  correct: boolean;
  rootCorrect: boolean;
  qualityCorrect: boolean;
  chordCorrect: boolean;
  inversionCorrect: boolean;
}

export type PlacedFrets = Partial<Record<StringNumber, number>>;

export interface ConstructionValidationResult {
  complete: boolean;
  correct: boolean;
  chordCorrect: boolean;
  inversionCorrect: boolean;
  detectedInversion: Inversion | null;
  expectedPcs: number[];
  actualPcs: number[];
}

export interface NoteSetValidationResult {
  correct: boolean;
  matchedPcs: number[];
  missingPcs: number[];
  extraPcs: number[];
}
