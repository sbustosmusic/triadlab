export interface PitchEstimate {
  frequency: number;
  clarity: number;
}

export function midiToFrequency(midi: number, a4 = 440): number {
  return a4 * 2 ** ((midi - 69) / 12);
}

export function frequencyToCents(frequency: number, targetFrequency: number): number {
  if (frequency <= 0 || targetFrequency <= 0) return 0;
  return 1200 * Math.log2(frequency / targetFrequency);
}

function normalizedCorrelation(
  buffer: Float32Array,
  lag: number,
  stride = 2,
): { score: number; energy: number } {
  let sum = 0;
  let energyA = 0;
  let energyB = 0;
  const length = buffer.length - lag;
  for (let index = 0; index < length; index += stride) {
    const a = buffer[index];
    const b = buffer[index + lag];
    sum += a * b;
    energyA += a * a;
    energyB += b * b;
  }
  if (energyA === 0 || energyB === 0) return { score: 0, energy: 0 };
  return { score: sum / Math.sqrt(energyA * energyB), energy: energyA };
}

/**
 * Autocorrelation pitch detector for a monophonic signal within a frequency range.
 * Returns null when the signal is too quiet or lacks a clear periodicity.
 */
export function detectPitchInRange(
  buffer: Float32Array,
  sampleRate: number,
  minFrequency: number,
  maxFrequency: number,
): PitchEstimate | null {
  let rms = 0;
  for (let index = 0; index < buffer.length; index += 1) {
    rms += buffer[index] * buffer[index];
  }
  rms = Math.sqrt(rms / buffer.length);
  if (rms < 0.008) return null;

  const minLag = Math.max(2, Math.floor(sampleRate / maxFrequency));
  const maxLag = Math.min(buffer.length - 2, Math.ceil(sampleRate / minFrequency));
  if (maxLag <= minLag) return null;

  const scores: number[] = [];
  let maxScore = 0;

  for (let lag = minLag; lag <= maxLag; lag += 1) {
    const { score } = normalizedCorrelation(buffer, lag);
    scores.push(score);
    if (score > maxScore) maxScore = score;
  }

  // Prefer the shortest strong periodicity peak (fundamental) instead of a
  // longer multiple that would report a subharmonic.
  const peakThreshold = Math.max(0.72, maxScore * 0.85);
  let bestLag = -1;
  let bestScore = 0;
  for (let index = 1; index < scores.length - 1; index += 1) {
    const score = scores[index];
    if (
      score >= peakThreshold &&
      score >= scores[index - 1] &&
      score >= scores[index + 1]
    ) {
      bestLag = minLag + index;
      bestScore = score;
      break;
    }
  }

  if (bestLag < 0) {
    for (let index = 0; index < scores.length; index += 1) {
      if (scores[index] > bestScore) {
        bestScore = scores[index];
        bestLag = minLag + index;
      }
    }
  }

  if (bestLag < 0 || bestScore < 0.72) return null;

  const before = normalizedCorrelation(buffer, bestLag - 1).score;
  const after = normalizedCorrelation(buffer, bestLag + 1).score;
  const denominator = before - 2 * bestScore + after;
  let correction = 0;
  if (Math.abs(denominator) > 1e-6) {
    correction = Math.max(-1, Math.min(1, (0.5 * (before - after)) / denominator));
  }

  const refinedLag = bestLag + correction;
  if (refinedLag <= 0) return null;

  return {
    frequency: sampleRate / refinedLag,
    clarity: bestScore,
  };
}

export function detectPitch(
  buffer: Float32Array,
  sampleRate: number,
): PitchEstimate | null {
  return detectPitchInRange(buffer, sampleRate, 70, 1000);
}
