import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AppBackdrop } from '../../components/layout/AppBackdrop';
import { TrainingHeader } from '../../components/layout/TrainingHeader';
import { scrollToTopInstant } from '../../components/navigation/ScrollToTop';
import { PianoKeyboard } from '../../components/ui/PianoKeyboard';
import { RecognitionFretboard } from '../../components/fretboard/RecognitionFretboard';
import { FeedbackBanner } from '../../components/feedback/FeedbackBanner';
import { SessionModal } from '../../components/feedback/SessionModal';
import { useLanguage } from '../settings/LanguageContext';
import { useNotation } from '../settings/NotationContext';
import { useSound } from '../settings/SoundContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { loadTrainingFilter } from '../../services/trainingConfig';
import { recordAnswer } from '../statistics/statsStorage';
import { generateExercise } from '../../engine/exerciseGenerator';
import {
  getEquivalentRecognitionSolutions,
  getEquivalentSusSolutions,
  validateRecognitionAnswer,
} from '../../engine/answerValidation';
import { createTriadSpelling } from '../../engine/chords';
import { TRIAD_QUALITIES } from '../../engine/intervals';
import { localizeNoteName, normalizePc, resolveRootSpelling } from '../../engine/notes';
import { STRING_SETS } from '../../engine/fretboard';
import type { Exercise, Inversion, TriadQuality } from '../../types/music';

type FeedbackState = {
  tone: 'correct' | 'incorrect';
  message: string;
  notes: string;
};

export function RecognitionPage() {
  const { t, qualityLabel, inversionLabel } = useLanguage();
  useDocumentTitle(t('title.recognition'));
  const location = useLocation();
  const { notation, rootSpelling } = useNotation();
  const { playTriad, playVoicing, soundEnabled, stopSound } = useSound();

  const filterInfo = useMemo(() => loadTrainingFilter(location.search), [location.search]);
  const seedParam = useMemo(
    () => new URLSearchParams(location.search).get('seed'),
    [location.search],
  );
  const availableRoots =
    filterInfo.filter.rootPcs === 'all' ? null : filterInfo.filter.rootPcs;
  const availableQualities =
    filterInfo.filter.qualities === 'all' ? null : filterInfo.filter.qualities;
  const availableInversions =
    filterInfo.filter.inversions === 'all' ? null : filterInfo.filter.inversions;
  const singleRootPc =
    availableRoots && availableRoots.length === 1 ? availableRoots[0] : null;
  const singleQuality =
    availableQualities && availableQualities.length === 1 ? availableQualities[0] : null;
  const singleInversion =
    availableInversions && availableInversions.length === 1 ? availableInversions[0] : null;
  const defaultRootPc = availableRoots
    ? availableRoots.includes(0)
      ? 0
      : availableRoots[0]
    : 0;
  const defaultQuality: TriadQuality = availableQualities
    ? availableQualities.includes('Mayor')
      ? 'Mayor'
      : availableQualities[0]
    : 'Mayor';
  const defaultInversion: Inversion = availableInversions
    ? availableInversions.includes(0)
      ? 0
      : availableInversions[0]
    : 0;

  const [exercise, setExercise] = useState<Exercise>(() =>
    generateExercise(filterInfo.filter, seedParam ? { seed: seedParam } : undefined),
  );
  const [exerciseNumber, setExerciseNumber] = useState(1);
  const [score, setScore] = useState(0);
  const [attempted, setAttempted] = useState(0);
  const [answeredCurrent, setAnsweredCurrent] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [selectedRootPc, setSelectedRootPc] = useState<number>(() => defaultRootPc);
  const [selectedQuality, setSelectedQuality] = useState<TriadQuality>(
    () => defaultQuality,
  );
  const [selectedInversion, setSelectedInversion] = useState<Inversion>(
    () => defaultInversion,
  );
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const resolvedRootSpelling = resolveRootSpelling(rootSpelling, exerciseNumber);
  const spelling = useMemo(
    () => createTriadSpelling(exercise.rootPc, exercise.quality, resolvedRootSpelling),
    [exercise.rootPc, exercise.quality, resolvedRootSpelling],
  );
  const rootDisplay = localizeNoteName(spelling.rootName, notation);
  const chordNotes = spelling.notes
    .map((note) => localizeNoteName(note.name, notation))
    .join(' · ');
  const readingSolutions = (
    exercise.quality === 'Aumentado'
      ? getEquivalentRecognitionSolutions(exercise)
      : getEquivalentSusSolutions(exercise)
  ).map((solution) => ({
    ...solution,
    rootName: localizeNoteName(
      createTriadSpelling(solution.rootPc, solution.quality, resolvedRootSpelling).rootName,
      notation,
    ),
  }));

  const selectedRootName = localizeNoteName(
    createTriadSpelling(selectedRootPc, selectedQuality, resolvedRootSpelling).rootName,
    notation,
  );
  const selectedSummary = `${selectedRootName} · ${qualityLabel(selectedQuality)} · ${inversionLabel(selectedInversion)}`;
  const alternativeReadingsText = readingSolutions
    .filter(
      (solution) =>
        !(
          solution.rootPc === normalizePc(selectedRootPc) &&
          solution.quality === selectedQuality &&
          solution.inversion === selectedInversion
        ),
    )
    .map(
      (solution) =>
        `• ${solution.rootName} ${qualityLabel(solution.quality)} (${inversionLabel(solution.inversion)})`,
    )
    .join('\n');

  const stringSetMeta = t('stringset.meta', {
    id: exercise.stringSet,
    range: STRING_SETS[exercise.stringSet].range,
  });
  const fretsMeta = t('recognition.context.frets', {
    frets: exercise.voicing.frets.join(' - '),
  });
  const revealHint = revealed
    ? t('recognition.reveal.visible', {
        root: rootDisplay,
        quality: qualityLabel(exercise.quality),
        inversion: inversionLabel(exercise.inversion),
      })
    : t('recognition.reveal.hidden');

  const handleCheck = () => {
    if (answeredCurrent) return;

    const result = validateRecognitionAnswer(
      exercise,
      {
        rootPc: selectedRootPc,
        quality: selectedQuality,
        inversion: selectedInversion,
      },
      { availableQualities: filterInfo.filter.qualities },
    );

    if (!result.correct) {
      playTriad(selectedRootPc, selectedQuality, selectedInversion);
    }

    setRevealed(true);
    setAttempted((value) => value + 1);
    if (result.correct) setScore((value) => value + 1);
    setAnsweredCurrent(true);
    recordAnswer('reconocimiento', result.correct);

    if (result.correct) {
      const baseMessage = t('recognition.feedback.correct', {
        root: selectedRootName,
        quality: qualityLabel(selectedQuality),
        inversion: inversionLabel(selectedInversion),
      });
      const message = alternativeReadingsText
        ? `${baseMessage}\n${t('equivalence.note', { solutions: alternativeReadingsText })}`
        : baseMessage;
      setFeedback({
        tone: 'correct',
        message,
        notes: chordNotes,
      });
    } else if (result.chordCorrect && !result.inversionCorrect) {
      const matchedReading = readingSolutions.find(
        (solution) =>
          solution.rootPc === normalizePc(selectedRootPc) &&
          solution.quality === selectedQuality,
      );
      setFeedback({
        tone: 'incorrect',
        message: t('recognition.feedback.wrongInversion', {
          inversion: inversionLabel(matchedReading?.inversion ?? exercise.inversion),
        }),
        notes: chordNotes,
      });
    } else {
      setFeedback({
        tone: 'incorrect',
        message: t('recognition.feedback.wrongChord', {
          root: rootDisplay,
          quality: qualityLabel(exercise.quality),
          inversion: inversionLabel(exercise.inversion),
        }),
        notes: chordNotes,
      });
    }
  };

  const handleReveal = () => {
    if (!answeredCurrent) {
      setAttempted((value) => value + 1);
      setAnsweredCurrent(true);
      recordAnswer('reconocimiento', false);
    }
    setRevealed(true);
    setFeedback({
      tone: 'correct',
      message: t('recognition.feedback.solution', {
        root: rootDisplay,
        quality: qualityLabel(exercise.quality),
        inversion: inversionLabel(exercise.inversion),
      }),
      notes: chordNotes,
    });
  };

  const handleNext = () => {
    const nextNumber = exerciseNumber + 1;
    const nextExercise = generateExercise(filterInfo.filter, {
      seed: seedParam ? `${seedParam}:${nextNumber}` : undefined,
      previous: exercise,
    });
    setExerciseNumber(nextNumber);
    setExercise(nextExercise);
    setAnsweredCurrent(false);
    setRevealed(false);
    setFeedback(null);
    stopSound();
    if (singleRootPc !== null) setSelectedRootPc(singleRootPc);
    if (singleQuality !== null) setSelectedQuality(singleQuality);
    if (singleInversion !== null) setSelectedInversion(singleInversion);
    scrollToTopInstant();
  };

  return (
    <AppBackdrop>
      <TrainingHeader mode="reconocimiento" exerciseNumber={exerciseNumber} score={score} />

      {/* Main Workspace */}
      <main className="flex-1 max-w-[1240px] w-full mx-auto px-6 md:px-8 py-8 flex flex-col gap-6 relative z-10">
        {/* Mystery Triad Fretboard Diagram Card */}
        <section
          aria-labelledby="recog-heading"
          className="aero-glass backdrop-blur-md border border-white/90 rounded-md p-6 flex flex-col gap-5"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-light-outline-variant/80 pb-4">
            <div className="flex flex-col gap-1.5 max-w-2xl">
              <span className="font-mono text-label-sm text-light-primary uppercase">
                {t('recognition.kicker')}
              </span>
              <h1
                id="recog-heading"
                className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance"
              >
                {t('recognition.heading')}
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {t('recognition.description')}
              </p>
            </div>

            <div className="hidden sm:flex aero-pill-idle border border-light-outline-variant rounded p-3.5 flex-col gap-1 shrink-0 min-w-[200px]">
              <span className="font-mono text-label-sm text-light-on-surface-variant uppercase">
                {t('recognition.context')}
              </span>
              <span
                id="diagram-stringset-meta"
                className="font-title text-title-md text-light-on-surface"
              >
                {stringSetMeta}
              </span>
              <span
                id="diagram-frets-meta"
                className="font-mono text-label-sm text-light-primary tabular-nums"
              >
                {fretsMeta}
              </span>
            </div>
          </div>

          {/* 6-String SVG Fretboard */}
          <div className="-mx-4 sm:mx-0 bg-light-surface-bright/95 border border-light-outline-variant rounded p-1.5 sm:p-4 shadow-inner">
            <RecognitionFretboard
              voicing={exercise.voicing}
              stringSet={exercise.stringSet}
              revealed={revealed}
              notation={notation}
              rootSpelling={resolvedRootSpelling}
              rootPc={exercise.rootPc}
              quality={exercise.quality}
            />
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center justify-between gap-4 text-light-on-surface-variant">
            <div className="flex flex-wrap items-center gap-5">
              <div className="flex items-center gap-2">
                <span
                  className="w-3.5 h-3.5 rounded-full bg-tangerine inline-block shrink-0"
                  aria-hidden="true"
                />
                <span className="font-mono text-label-sm">{t('common.legend1')}</span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className="w-3.5 h-3.5 rounded-full bg-blueberry inline-block shrink-0"
                  aria-hidden="true"
                />
                <span className="font-mono text-label-sm">{t('common.legend3')}</span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className="w-3.5 h-3.5 rounded-full bg-accent inline-block shrink-0"
                  aria-hidden="true"
                />
                <span className="font-mono text-label-sm">{t('common.legend5')}</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span
                id="reveal-status-hint"
                className="font-mono text-label-sm text-light-on-surface-variant"
              >
                {revealHint}
              </span>
              <button
                id="btn-listen-triad"
                type="button"
                disabled={!soundEnabled}
                onClick={() =>
                  playVoicing(exercise.voicing.notes.map((note) => note.midi))
                }
                className={`aero-pill-idle inline-flex items-center gap-2 px-4 py-2 rounded-full border border-light-outline-variant font-body text-label-lg transition-colors duration-state-change ${
                  soundEnabled
                    ? 'text-light-primary hover:border-light-primary'
                    : 'text-light-on-surface-variant opacity-50 cursor-not-allowed'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  volume_up
                </span>
                <span>{t('audio.listenTriad')}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Answer Selection Controls */}
        <section
          aria-labelledby="answer-heading"
          className="aero-glass backdrop-blur-md border border-light-outline-variant rounded-md p-6 flex flex-col gap-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-3">
            <h2
              id="answer-heading"
              className="font-headline text-headline-md text-light-on-surface"
            >
              {t('recognition.answer')}
            </h2>
            <span
              id="selected-summary"
              className="font-mono text-mono-md text-light-secondary tabular-nums"
            >
              {selectedSummary}
            </span>
          </div>

          {/* Root Note Grid */}
          <div className="flex flex-col gap-2.5">
            <span className="font-mono text-label-sm text-tangerine uppercase">
              {t('recognition.step.root')}
            </span>
            <div
              id="root-group"
              className="bg-light-surface-container-highest/55 border border-light-outline-variant rounded-md p-2.5 sm:p-3"
              role="group"
              aria-label={t('recognition.rootAria')}
            >
              <PianoKeyboard
                notation={notation}
                selectedPcs={[selectedRootPc]}
                onSelect={(pc) => setSelectedRootPc(pc)}
                enabledPcs={availableRoots ?? undefined}
              />
            </div>
          </div>

          {/* Quality & Inversion Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 flex flex-col gap-2.5">
              <span className="font-mono text-label-sm text-light-on-surface-variant uppercase">
                {t('recognition.step.quality')}
              </span>
              <div
                id="quality-group"
                className="flex flex-wrap gap-2"
                role="group"
                aria-label={t('recognition.qualityAria')}
              >
                {TRIAD_QUALITIES.map((quality) => {
                  const selected = selectedQuality === quality;
                  const enabled = !availableQualities || availableQualities.includes(quality);
                  return (
                    <button
                      key={quality}
                      type="button"
                      data-quality={quality}
                      disabled={!enabled}
                      aria-disabled={!enabled}
                      aria-pressed={selected}
                      onClick={() => setSelectedQuality(quality)}
                      className={`qual-chip px-4 py-2 rounded-full border font-body text-label-lg transition-all duration-state-change ${
                        !enabled
                          ? 'border-light-outline-variant bg-light-surface-container-high/60 text-light-on-surface-variant opacity-40 saturate-50 cursor-not-allowed'
                          : selected
                            ? 'aero-pill-amber border-light-outline text-light-on-surface'
                            : 'aero-pill-idle border-light-outline-variant text-light-on-surface-variant hover:border-light-outline'
                      }`}
                    >
                      {qualityLabel(quality)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-2.5">
              <span className="font-mono text-label-sm text-blueberry uppercase">
                {t('recognition.step.inversion')}
              </span>
              <div
                id="inversion-group"
                className="flex flex-wrap gap-2"
                role="group"
                aria-label={t('recognition.inversionAria')}
              >
                {([0, 1, 2] as const).map((inversion) => {
                  const selected = selectedInversion === inversion;
                  const enabled =
                    !availableInversions || availableInversions.includes(inversion);
                  return (
                    <button
                      key={inversion}
                      type="button"
                      data-inversion={inversion}
                      disabled={!enabled}
                      aria-disabled={!enabled}
                      aria-pressed={selected}
                      onClick={() => setSelectedInversion(inversion)}
                      className={`inv-chip px-4 py-2 rounded-full border font-body text-label-lg transition-all duration-state-change ${
                        !enabled
                          ? 'border-light-outline-variant bg-light-surface-container-high/60 text-light-on-surface-variant opacity-40 saturate-50 cursor-not-allowed'
                          : selected
                            ? 'aero-pill-olive border-light-outline text-light-on-surface'
                            : 'aero-pill-idle border-light-outline-variant text-light-on-surface-variant hover:border-light-outline'
                      }`}
                    >
                      {inversionLabel(inversion)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <FeedbackBanner
            variant="recognition"
            visible={feedback !== null}
            tone={feedback?.tone ?? 'correct'}
            message={feedback?.message ?? ''}
            notes={feedback?.notes ?? ''}
          />

          {/* Action Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-4 pt-3 border-t border-light-outline-variant/80">
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
              <button
                id="btn-check"
                type="button"
                onClick={handleCheck}
                disabled={answeredCurrent}
                aria-disabled={answeredCurrent}
                className={`aero-gel-primary w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full border border-light-primary text-light-on-primary font-body text-label-lg transition-all duration-state-change ${
                  answeredCurrent ? 'opacity-50 cursor-not-allowed' : 'hover:brightness-105'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  check_circle
                </span>
                <span>{t('common.checkAnswer')}</span>
              </button>
              <button
                id="btn-reveal"
                type="button"
                onClick={handleReveal}
                className="aero-pill-idle w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-light-outline-variant text-light-on-surface font-body text-label-lg hover:border-light-primary transition-all duration-state-change"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  visibility
                </span>
                <span>{t('common.showSolution')}</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
              <button
                id="btn-finish-session"
                type="button"
                onClick={() => setModalOpen(true)}
                className="aero-pill-idle w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-tangerine/50 text-tangerine font-body text-label-lg hover:border-tangerine transition-all duration-state-change"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  flag
                </span>
                <span>{t('common.finishExercise')}</span>
              </button>
              <button
                id="btn-next"
                type="button"
                onClick={handleNext}
                className="aero-pill-idle w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-light-outline-variant text-light-on-surface font-body text-label-lg hover:border-light-primary transition-all duration-state-change"
              >
                <span>{t('common.nextExercise')}</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>
        </section>

        <SessionModal
          open={modalOpen}
          mode="reconocimiento"
          attempts={attempted}
          score={score}
          onClose={() => setModalOpen(false)}
        />
      </main>
    </AppBackdrop>
  );
}
