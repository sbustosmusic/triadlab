import { useCallback, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../features/settings/LanguageContext';
import { useSound } from '../../features/settings/SoundContext';
import {
  STANDARD_TUNING,
  stringNumberToIndex,
} from '../../engine/fretboard';
import {
  detectPitchInRange,
  frequencyToCents,
  midiToFrequency,
} from '../../audio/pitchDetection';
import type { StringNumber } from '../../types/music';

interface TunerModalProps {
  onClose: () => void;
}

interface DetectedPitch {
  frequency: number;
  cents: number;
  clarity: number;
}

export function TunerModal({ onClose }: TunerModalProps) {
  const { t } = useLanguage();
  const { settings, setStringOffsetCents, resetCalibration } = useSound();
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedString, setSelectedString] = useState<StringNumber>(6);
  const [pitch, setPitch] = useState<DetectedPitch | null>(null);
  const [capturedNotice, setCapturedNotice] = useState(false);

  const selectedStringRef = useRef<StringNumber>(selectedString);
  const a4Ref = useRef(settings.a4);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const muteGainRef = useRef<GainNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastDetectRef = useRef(0);
  const bufferRef = useRef<Float32Array<ArrayBuffer> | null>(null);

  useEffect(() => {
    selectedStringRef.current = selectedString;
    setPitch(null);
  }, [selectedString]);

  useEffect(() => {
    a4Ref.current = settings.a4;
  }, [settings.a4]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const stopMicrophone = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    sourceRef.current?.disconnect();
    analyserRef.current?.disconnect();
    muteGainRef.current?.disconnect();
    void audioContextRef.current?.close();
    streamRef.current = null;
    sourceRef.current = null;
    analyserRef.current = null;
    muteGainRef.current = null;
    audioContextRef.current = null;
    bufferRef.current = null;
    setListening(false);
    setPitch(null);
  }, []);

  useEffect(() => () => stopMicrophone(), [stopMicrophone]);

  const startMicrophone = async () => {
    if (listening) return;
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setError(t('audio.tuner.error'));
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      const ContextCtor =
        window.AudioContext ??
        (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!ContextCtor) {
        stream.getTracks().forEach((track) => track.stop());
        setError(t('audio.tuner.error'));
        return;
      }

      const ctx = new ContextCtor();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 4096;
      analyser.smoothingTimeConstant = 0;
      const muteGain = ctx.createGain();
      muteGain.gain.value = 0;
      source.connect(analyser);
      analyser.connect(muteGain);
      muteGain.connect(ctx.destination);

      streamRef.current = stream;
      audioContextRef.current = ctx;
      sourceRef.current = source;
      analyserRef.current = analyser;
      muteGainRef.current = muteGain;
      bufferRef.current = new Float32Array(
        new ArrayBuffer(analyser.fftSize * Float32Array.BYTES_PER_ELEMENT),
      );
      lastDetectRef.current = 0;
      setListening(true);

      const update = (now: number) => {
        const currentAnalyser = analyserRef.current;
        const buffer = bufferRef.current;
        if (!currentAnalyser || !buffer) return;
        if (now - lastDetectRef.current >= 90) {
          lastDetectRef.current = now;
          currentAnalyser.getFloatTimeDomainData(buffer);
          const currentString = selectedStringRef.current;
          const tuning = STANDARD_TUNING[stringNumberToIndex(currentString)];
          const targetFrequency = midiToFrequency(tuning.midi, a4Ref.current);
          const estimate = detectPitchInRange(
            buffer,
            ctx.sampleRate,
            targetFrequency * 2 ** (-2 / 12),
            targetFrequency * 2 ** (2 / 12),
          );
          if (estimate) {
            setPitch({
              frequency: estimate.frequency,
              cents: frequencyToCents(estimate.frequency, targetFrequency),
              clarity: estimate.clarity,
            });
          } else {
            setPitch(null);
          }
        }
        rafRef.current = window.requestAnimationFrame(update);
      };
      rafRef.current = window.requestAnimationFrame(update);
    } catch {
      setError(t('audio.tuner.error'));
      stopMicrophone();
    }
  };

  const selectedTuning = STANDARD_TUNING[stringNumberToIndex(selectedString)];
  const selectedCents = pitch ? Math.round(pitch.cents) : null;

  const handleCapture = () => {
    if (!pitch) return;
    setStringOffsetCents(selectedString, pitch.cents);
    setCapturedNotice(true);
    window.setTimeout(() => setCapturedNotice(false), 1500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/30 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tuner-heading"
      onClick={onClose}
    >
      <div
        className="aero-glass border border-light-outline-variant rounded-md p-4 sm:p-5 w-full max-w-xl max-h-[90vh] overflow-y-auto flex flex-col gap-4 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2 id="tuner-heading" className="font-headline text-headline-md text-light-on-surface">
              {t('audio.tuner.heading')}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {t('audio.tuner.description')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('audio.tuner.close')}
            className="aero-pill-idle inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-on-surface transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {STANDARD_TUNING.map((stringTuning) => {
            const selected = selectedString === stringTuning.stringNumber;
            const offset = settings.stringOffsetsCents[stringNumberToIndex(stringTuning.stringNumber)];
            return (
              <button
                key={stringTuning.stringNumber}
                type="button"
                data-string={stringTuning.stringNumber}
                aria-pressed={selected}
                onClick={() => setSelectedString(stringTuning.stringNumber)}
                className={`rounded-md border px-3 py-2 flex items-center justify-between gap-2 transition-all duration-state-change ${
                  selected
                    ? 'aero-pill-blueberry text-light-on-primary border-blueberry'
                    : 'aero-pill-idle text-light-on-surface-variant border-light-outline-variant hover:border-blueberry hover:text-light-on-surface'
                }`}
              >
                <span className="font-mono text-label-sm">{stringTuning.stringNumber}.ª</span>
                <span className="font-title text-title-md font-bold">
                  {stringTuning.openNote}
                  {stringTuning.octave}
                </span>
                <span className="font-mono text-label-sm tabular-nums">
                  {offset === 0 ? '0¢' : `${offset > 0 ? '+' : ''}${offset}¢`}
                </span>
              </button>
            );
          })}
        </div>

        <div className="rounded-md border border-light-outline-variant bg-light-surface-container-highest/45 p-4 flex flex-col items-center gap-3 text-center">
          <span className="font-mono text-label-sm uppercase text-light-on-surface-variant">
            {t('audio.tuner.selected')}: {selectedTuning.stringNumber}.ª · {selectedTuning.openNote}
            {selectedTuning.octave}
          </span>
          {listening && pitch ? (
            <>
              <span className="font-headline text-display-lg-mobile text-light-on-surface tabular-nums">
                {selectedCents !== null && selectedCents > 0 ? '+' : ''}
                {selectedCents}¢
              </span>
              <span className="font-mono text-label-sm text-light-on-surface-variant">
                {Math.round(pitch.frequency)} Hz
              </span>
              <div className="relative h-2 w-full max-w-sm rounded-full bg-light-surface-container-high">
                <span
                  className="absolute left-1/2 top-1/2 h-4 w-px -translate-x-1/2 -translate-y-1/2 bg-light-outline"
                  aria-hidden="true"
                />
                <span
                  className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-tangerine transition-[left] duration-150"
                  style={{
                    left: `${50 + Math.max(-50, Math.min(50, pitch.cents))}%`,
                  }}
                  aria-hidden="true"
                />
              </div>
            </>
          ) : (
            <span className="font-body text-body-md text-light-on-surface-variant">
              {listening ? t('audio.tuner.waiting') : t('audio.tuner.description')}
            </span>
          )}
          {error && (
            <span className="font-body text-body-sm text-light-error" role="alert">
              {error}
            </span>
          )}
          {capturedNotice && (
            <span className="font-mono text-label-sm text-light-primary" role="status">
              {t('audio.tuner.captured')}
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2">
          <button
            id="btn-tuner-mic"
            type="button"
            onClick={listening ? stopMicrophone : startMicrophone}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border font-body text-label-lg transition-colors duration-state-change ${
              listening
                ? 'aero-pill-tangerine-dark text-light-on-tertiary border-tangerine-dark'
                : 'aero-pill-idle text-light-primary border-light-outline-variant hover:border-light-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {listening ? 'mic_off' : 'mic'}
            </span>
            <span>{listening ? t('audio.tuner.stop') : t('audio.tuner.start')}</span>
          </button>

          <button
            id="btn-tuner-capture"
            type="button"
            onClick={handleCapture}
            disabled={!pitch}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border font-body text-label-lg transition-colors duration-state-change ${
              !pitch
                ? 'aero-pill-idle border-light-outline-variant text-light-on-surface-variant opacity-50 cursor-not-allowed'
                : 'aero-pill-idle border-light-outline-variant text-light-primary hover:border-light-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              my_location
            </span>
            <span>{t('audio.tuner.capture')}</span>
          </button>

          <button
            id="btn-tuner-reset"
            type="button"
            onClick={resetCalibration}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-light-outline-variant font-body text-label-lg text-light-on-surface-variant hover:border-light-primary hover:text-light-on-surface transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              restart_alt
            </span>
            <span>{t('audio.tuner.reset')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
