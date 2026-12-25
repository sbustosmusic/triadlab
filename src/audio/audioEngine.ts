import { getInversionOrder, normalizeInversion } from '../engine/inversions';
import { QUALITY_DEFINITIONS } from '../engine/intervals';
import { normalizePc } from '../engine/notes';
import type { Inversion, TriadQuality } from '../types/music';

interface PlayNotesOptions {
  duration?: number;
  strumMs?: number;
  volume?: number;
  stopPrevious?: boolean;
}

interface ActiveVoice {
  oscillators: OscillatorNode[];
  gain: GainNode;
}

let context: AudioContext | null = null;
let masterGain: GainNode | null = null;
const activeVoices = new Set<ActiveVoice>();

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (context) return context;
  const ContextCtor =
    window.AudioContext ??
    (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!ContextCtor) return null;
  context = new ContextCtor();
  masterGain = context.createGain();
  masterGain.gain.value = 0.85;
  masterGain.connect(context.destination);
  return context;
}

async function ensureRunningContext(): Promise<AudioContext | null> {
  const ctx = getAudioContext();
  if (!ctx) return null;
  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      // Ignore; playback will simply stay silent until a user gesture resumes it.
    }
  }
  return ctx;
}

export function stopAllAudio(): void {
  const ctx = context;
  if (!ctx) return;
  const now = ctx.currentTime;
  for (const voice of activeVoices) {
    try {
      voice.gain.gain.cancelScheduledValues(now);
      voice.gain.gain.setTargetAtTime(0, now, 0.015);
      for (const oscillator of voice.oscillators) {
        oscillator.stop(now + 0.06);
      }
    } catch {
      // Already stopped.
    }
  }
  activeVoices.clear();
}

export function playMidiNotes(midis: readonly number[], options: PlayNotesOptions = {}): void {
  if (midis.length === 0) return;
  const {
    duration = 1.4,
    strumMs = 35,
    volume = 0.2,
    stopPrevious = true,
  } = options;

  if (stopPrevious) stopAllAudio();

  void (async () => {
    const ctx = await ensureRunningContext();
    if (!ctx || !masterGain) return;
    const destination = masterGain;
    const start = ctx.currentTime + 0.025;

    midis.forEach((midi, index) => {
      const noteStart = start + (index * strumMs) / 1000;
      const frequency = 440 * 2 ** ((midi - 69) / 12);
      const end = noteStart + duration;

      const oscillator = ctx.createOscillator();
      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(frequency, noteStart);

      const harmonic = ctx.createOscillator();
      harmonic.type = 'sine';
      harmonic.frequency.setValueAtTime(frequency * 2, noteStart);
      const harmonicGain = ctx.createGain();
      harmonicGain.gain.setValueAtTime(0, noteStart);
      harmonicGain.gain.linearRampToValueAtTime(volume * 0.16, noteStart + 0.012);
      harmonicGain.gain.exponentialRampToValueAtTime(0.0001, noteStart + duration * 0.65);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(6000, frequency * 7), noteStart);
      filter.Q.value = 0.7;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, noteStart);
      gain.gain.linearRampToValueAtTime(volume, noteStart + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);

      oscillator.connect(filter);
      harmonic.connect(harmonicGain);
      harmonicGain.connect(filter);
      filter.connect(gain);
      gain.connect(destination);

      oscillator.start(noteStart);
      harmonic.start(noteStart);
      oscillator.stop(end + 0.05);
      harmonic.stop(end + 0.05);

      const voice: ActiveVoice = {
        oscillators: [oscillator, harmonic],
        gain,
      };
      activeVoices.add(voice);

      oscillator.onended = () => {
        activeVoices.delete(voice);
        try {
          oscillator.disconnect();
          harmonic.disconnect();
          harmonicGain.disconnect();
          filter.disconnect();
          gain.disconnect();
        } catch {
          // Ignore cleanup errors.
        }
      };
    });
  })();
}

export function playMidiNote(
  midi: number,
  options: Omit<PlayNotesOptions, 'stopPrevious'> = {},
): void {
  playMidiNotes([midi], {
    duration: options.duration ?? 0.85,
    strumMs: 0,
    volume: options.volume ?? 0.16,
    stopPrevious: false,
  });
}

export function buildTriadMidis(
  rootPc: number,
  quality: TriadQuality,
  inversion: Inversion,
): number[] {
  const normalizedRoot = normalizePc(rootPc);
  const normalizedInversion = normalizeInversion(inversion);
  const intervals = QUALITY_DEFINITIONS[quality].intervals;
  const base = [48 + normalizedRoot, 48 + normalizedRoot + intervals[1], 48 + normalizedRoot + intervals[2]];
  const order = getInversionOrder(normalizedInversion);
  return order.map(
    (degree) => base[degree] + (degree < normalizedInversion ? 12 : 0),
  );
}

export function playTriad(
  rootPc: number,
  quality: TriadQuality,
  inversion: Inversion,
  options: PlayNotesOptions = {},
): void {
  playMidiNotes(buildTriadMidis(rootPc, quality, inversion), options);
}
