import { describe, expect, it } from 'vitest';
import { buildTriadMidis } from '../audio/audioEngine';
import {
  detectPitch,
  detectPitchInRange,
  frequencyToCents,
  midiToFrequency,
} from '../audio/pitchDetection';

function sineWave(
  frequency: number,
  sampleRate: number,
  length: number,
  amplitude = 0.5,
): Float32Array {
  const buffer = new Float32Array(length);
  for (let index = 0; index < length; index += 1) {
    buffer[index] = amplitude * Math.sin((2 * Math.PI * frequency * index) / sampleRate);
  }
  return buffer;
}

describe('audio helpers', () => {
  it('builds triad MIDI pitches respecting inversions', () => {
    expect(buildTriadMidis(0, 'Mayor', 0)).toEqual([48, 52, 55]);
    expect(buildTriadMidis(0, 'Mayor', 1)).toEqual([52, 55, 60]);
    expect(buildTriadMidis(0, 'Mayor', 2)).toEqual([55, 60, 64]);
    expect(buildTriadMidis(9, 'Menor', 0)).toEqual([57, 60, 64]);
  });

  it('converts between MIDI and frequency', () => {
    expect(midiToFrequency(69)).toBeCloseTo(440, 5);
    expect(midiToFrequency(60)).toBeCloseTo(261.6256, 2);
  });

  it('detects a monophonic sine wave frequency', () => {
    const sampleRate = 44100;
    const buffer = sineWave(440, sampleRate, 4096);
    const estimate = detectPitch(buffer, sampleRate);
    expect(estimate).not.toBeNull();
    expect(estimate?.frequency ?? 0).toBeGreaterThan(435);
    expect(estimate?.frequency ?? 0).toBeLessThan(445);
    expect(Math.abs(frequencyToCents(estimate?.frequency ?? 440, 440))).toBeLessThan(10);
  });

  it('rejects silence and limits detection to a frequency range', () => {
    const sampleRate = 44100;
    expect(detectPitch(new Float32Array(4096), sampleRate)).toBeNull();

    const lowE = sineWave(82.41, sampleRate, 4096);
    expect(detectPitchInRange(lowE, sampleRate, 75, 95)).not.toBeNull();
    expect(detectPitchInRange(lowE, sampleRate, 400, 500)).toBeNull();
  });
});
