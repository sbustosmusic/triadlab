export type TriadPoint = readonly [number, number];
export type StringNumber = 1 | 2 | 3 | 4 | 5 | 6;

export interface TriadShape {
  p1: TriadPoint;
  p3: TriadPoint;
  p5: TriadPoint;
  labels: readonly [string, string, string];
}

export interface TriadGeometry {
  stringY: Record<StringNumber, number>;
  fretX: readonly number[];
  maxFretIndex: number;
}

export const DESKTOP_TRIAD_GEOMETRY: TriadGeometry = {
  stringY: { 1: 28, 2: 48, 3: 68, 4: 88, 5: 108, 6: 128 },
  fretX: [25, 59, 122, 185, 246, 305, 362, 417, 470, 521, 570, 618],
  maxFretIndex: 11,
};

export const MOBILE_TRIAD_GEOMETRY: TriadGeometry = {
  stringY: { 1: 24, 2: 41, 3: 58, 4: 75, 5: 92, 6: 109 },
  fretX: [20, 50, 107, 164, 219, 272, 323, 372, 419, 464, 507, 532],
  maxFretIndex: 10,
};

export const TRIAD_HOLD_MS = 950;
export const TRIAD_MORPH_MS = 850;
export const TRIAD_CYCLE_MS = TRIAD_HOLD_MS + TRIAD_MORPH_MS;

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function easeInOutSine(t: number): number {
  return 0.5 - 0.5 * Math.cos(Math.PI * t);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

const ROOT_D = 2;
const STRING_PC: Record<StringNumber, number> = { 1: 4, 2: 11, 3: 7, 4: 2, 5: 9, 6: 4 };

interface QualityDefinition {
  intervals: readonly [number, number, number];
  labels: readonly [string, string, string];
}

const QUALITIES: readonly QualityDefinition[] = [
  { intervals: [0, 4, 7], labels: ['1', '3', '5'] }, // Mayor
  { intervals: [0, 3, 7], labels: ['1', 'b3', '5'] }, // Menor
  { intervals: [0, 5, 7], labels: ['1', '4', '5'] }, // Sus4
  { intervals: [0, 2, 7], labels: ['1', '2', '5'] }, // Sus2
  { intervals: [0, 5, 10], labels: ['1', '4', 'b7'] }, // Cuartal
  { intervals: [0, 3, 6], labels: ['1', 'b3', 'b5'] }, // Disminuido
  { intervals: [0, 4, 8], labels: ['1', '3', '#5'] }, // Aumentado
];

type TriadStringSet = readonly [StringNumber, StringNumber, StringNumber];

const STRING_SETS: readonly TriadStringSet[] = [
  [6, 5, 4],
  [5, 4, 3],
  [4, 3, 2],
  [3, 2, 1],
];

function fretOptionsForPcOnString(stringNumber: StringNumber, targetPc: number): number[] {
  const base = (targetPc - STRING_PC[stringNumber] + 12) % 12;
  return base === 0 ? [0, 12] : [base];
}

function buildShape(
  quality: QualityDefinition,
  inversion: number,
  stringSet: TriadStringSet,
  geometry: TriadGeometry,
): TriadShape | null {
  const [sLow, sMid, sHigh] = stringSet;
  const pcs = quality.intervals.map((semi) => (ROOT_D + semi) % 12);
  const roleToStr: Record<0 | 1 | 2, StringNumber> =
    inversion === 0
      ? { 0: sLow, 1: sMid, 2: sHigh }
      : inversion === 1
        ? { 1: sLow, 2: sMid, 0: sHigh }
        : { 2: sLow, 0: sMid, 1: sHigh };

  const c0 = fretOptionsForPcOnString(roleToStr[0], pcs[0]);
  const c1 = fretOptionsForPcOnString(roleToStr[1], pcs[1]);
  const c2 = fretOptionsForPcOnString(roleToStr[2], pcs[2]);

  let best: { f0: number; f1: number; f2: number } | null = null;
  let bestScore = Infinity;

  for (const f0 of c0) {
    for (const f1 of c1) {
      for (const f2 of c2) {
        const maxF = Math.max(f0, f1, f2);
        const minF = Math.min(f0, f1, f2);
        if (maxF > geometry.maxFretIndex) continue;
        const span = maxF - minF;
        if (span > 6) continue;
        const openPenalty = f0 === 0 || f1 === 0 || f2 === 0 ? 2 : 0;
        const score = span * 10 + openPenalty;
        if (score < bestScore) {
          bestScore = score;
          best = { f0, f1, f2 };
        }
      }
    }
  }

  if (!best) return null;

  return {
    p1: [geometry.fretX[best.f0], geometry.stringY[roleToStr[0]]],
    p3: [geometry.fretX[best.f1], geometry.stringY[roleToStr[1]]],
    p5: [geometry.fretX[best.f2], geometry.stringY[roleToStr[2]]],
    labels: quality.labels,
  };
}

export function buildTriadShapes(geometry: TriadGeometry): TriadShape[] {
  const shapes: TriadShape[] = [];
  let invCursor = 0;

  for (const quality of QUALITIES) {
    for (const stringSet of STRING_SETS) {
      let shape: TriadShape | null = null;
      for (let attempt = 0; attempt < 3; attempt += 1) {
        const candidateInv = (invCursor + attempt) % 3;
        shape = buildShape(quality, candidateInv, stringSet, geometry);
        if (shape) {
          invCursor = (candidateInv + 1) % 3;
          break;
        }
      }
      if (shape) shapes.push(shape);
    }
  }

  return shapes;
}
