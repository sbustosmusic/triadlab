import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AppBackdrop } from '../../components/layout/AppBackdrop';
import { TrainingHeader } from '../../components/layout/TrainingHeader';
import { scrollToTopInstant } from '../../components/navigation/ScrollToTop';
import { BuilderFretboard } from '../../components/fretboard/BuilderFretboard';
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
  validateConstructionAnswer,
} from '../../engine/answerValidation';
import { createTriadSpelling } from '../../engine/chords';
import { getInversionCipher } from '../../engine/inversions';
import { getQualityDefinition } from '../../engine/intervals';
import { getSimpleNoteName, localizeNoteName, resolveRootSpelling } from '../../engine/notes';
import {
  DEFAULT_MAX_FRET,
  STRING_SETS,
  getFretNoteAt,
  getPcAt,
} from '../../engine/fretboard';
import type { Exercise, PlacedFrets, StringNumber } from '../../types/music';

type FeedbackState = {
  tone: 'correct' | 'incorrect';
  message: string;
  notes: string;
};

const VISIBLE_FRETS = 12;
const MIN_WINDOW_START = 1;
const MAX_WINDOW_START = DEFAULT_MAX_FRET - VISIBLE_FRETS + 1;

export function ConstructionPage() {
  const { t, qualityLabel, inversionLabel, stringSetLabel } = useLanguage();
  useDocumentTitle(t('title.construction'));
  const location = useLocation();
  const { notation, rootSpelling } = useNotation();
  const {
    playMidiNotes,
    playVoicing,
    playPlacementNote,
    soundEnabled,
    stopSound,
  } = useSound();

  const filterInfo = useMemo(() => loadTrainingFilter(location.search), [location.search]);
  const seedParam = useMemo(
    () => new URLSearchParams(location.search).get('seed'),
    [location.search],
  );

  const [exercise, setExercise] = useState<Exercise>(() =>
    generateExercise(filterInfo.filter, seedParam ? { seed: seedParam } : undefined),
  );
  const [exerciseNumber, setExerciseNumber] = useState(1);
  const [score, setScore] = useState(0);
  const [attempted, setAttempted] = useState(0);
  const [answeredCurrent, setAnsweredCurrent] = useState(false);
  const [placed, setPlaced] = useState<PlacedFrets>({});
  const [windowStart, setWindowStart] = useState(MIN_WINDOW_START);
  const [showSolution, setShowSolution] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const definition = getQualityDefinition(exercise.quality);
  const stringSetDef = STRING_SETS[exercise.stringSet];
  const targetInversion = inversionLabel(exercise.inversion);
  const inversionCipher = getInversionCipher(exercise.quality, exercise.inversion);

  const resolvedRootSpelling = resolveRootSpelling(rootSpelling, exerciseNumber);
  const spelling = useMemo(
    () => createTriadSpelling(exercise.rootPc, exercise.quality, resolvedRootSpelling),
    [exercise.rootPc, exercise.quality, resolvedRootSpelling],
  );
  const noteNameMap = useMemo(
    () =>
      new Map(
        spelling.notes.map((note) => [note.pc, localizeNoteName(note.name, notation)]),
      ),
    [spelling, notation],
  );

  const rootDisplay = localizeNoteName(spelling.rootName, notation);
  const promptTitle = `${rootDisplay} ${qualityLabel(exercise.quality)}`;
  const alternativeReadingsText = (
    exercise.quality === 'Aumentado'
      ? getEquivalentRecognitionSolutions(exercise)
      : getEquivalentSusSolutions(exercise)
  )
    .map((solution) => ({
      ...solution,
      rootName: localizeNoteName(
        createTriadSpelling(solution.rootPc, solution.quality, resolvedRootSpelling).rootName,
        notation,
      ),
    }))
    .filter(
      (solution) =>
        !(
          solution.rootPc === exercise.rootPc &&
          solution.quality === exercise.quality &&
          solution.inversion === exercise.inversion
        ),
    )
    .map(
      (solution) =>
        `• ${solution.rootName} ${qualityLabel(solution.quality)} (${inversionLabel(solution.inversion)})`,
    )
    .join('\n');

  const nameForPc = (pc: number): string =>
    noteNameMap.get(pc) ?? getSimpleNoteName(pc, notation, resolvedRootSpelling === 'flat');

  const placedEntries = stringSetDef.stringNumbers
    .filter((stringNumber) => placed[stringNumber] !== undefined)
    .map((stringNumber) => {
      const fret = placed[stringNumber] as number;
      const noteName = nameForPc(getPcAt(stringNumber, fret));
      return t('construction.placedEntry', { string: stringNumber, fret, note: noteName });
    });

  const placedCount = placedEntries.length;

  const handleTogglePlace = (stringNumber: StringNumber, fret: number) => {
    const isRemoving = placed[stringNumber] === fret;
    setPlaced((previous) => {
      const next: PlacedFrets = { ...previous };
      if (next[stringNumber] === fret) {
        delete next[stringNumber];
      } else {
        next[stringNumber] = fret;
      }
      return next;
    });
    if (!isRemoving) {
      playPlacementNote(getFretNoteAt(stringNumber, fret).midi);
    }
    setShowSolution(false);
    setFeedback(null);
    if (answeredCurrent) setAnsweredCurrent(false);
  };

  const handleClear = () => {
    stopSound();
    setPlaced({});
    setShowSolution(false);
    setFeedback(null);
    setAnsweredCurrent(false);
  };

  const handleListenBuilt = () => {
    const midis = stringSetDef.stringNumbers
      .filter((stringNumber) => placed[stringNumber] !== undefined)
      .map((stringNumber) =>
        getFretNoteAt(stringNumber, placed[stringNumber] as number).midi,
      )
      .sort((a, b) => a - b);
    if (midis.length === 0) return;
    playMidiNotes(midis, { duration: 1.4, strumMs: 34 });
  };

  const handleListenCorrect = () => {
    playVoicing(exercise.voicing.notes.map((note) => note.midi));
  };

  const shiftWindow = (delta: number) => {
    setWindowStart((current) =>
      Math.min(MAX_WINDOW_START, Math.max(MIN_WINDOW_START, current + delta)),
    );
  };

  const showSolutionOnBoard = () => {
    const solution = exercise.voicing;
    const frettedSolution = solution.frets.filter((fret) => fret > 0);
    const currentWindowEnd = windowStart + VISIBLE_FRETS - 1;
    const solutionVisible = frettedSolution.every(
      (fret) => fret >= windowStart && fret <= currentWindowEnd,
    );

    if (frettedSolution.length > 0 && !solutionVisible) {
      const minFret = Math.min(...frettedSolution);
      const maxFret = Math.max(...frettedSolution);
      let nextStart = Math.min(
        MAX_WINDOW_START,
        Math.max(MIN_WINDOW_START, minFret - 1),
      );
      if (maxFret > nextStart + VISIBLE_FRETS - 1) {
        nextStart = Math.min(MAX_WINDOW_START, maxFret - VISIBLE_FRETS + 1);
      }
      setWindowStart(nextStart);
    }

    setShowSolution(true);
  };

  const handleCheck = () => {
    if (answeredCurrent) return;

    const result = validateConstructionAnswer(exercise, placed);

    if (!result.complete) {
      setFeedback({
        tone: 'incorrect',
        message: t('construction.feedback.incomplete'),
        notes: '',
      });
      return;
    }

    setAttempted((value) => value + 1);
    if (result.correct) setScore((value) => value + 1);
    setAnsweredCurrent(true);
    recordAnswer('construccion', result.correct);

    const expectedNames = result.expectedPcs.map((pc) => nameForPc(pc)).join(' – ');

    if (result.correct) {
      const baseMessage = t('construction.feedback.correct', {
        root: rootDisplay,
        quality: qualityLabel(exercise.quality),
        inversion: targetInversion,
      });
      setFeedback({
        tone: 'correct',
        message: alternativeReadingsText
          ? `${baseMessage}\n${t('equivalence.note', { solutions: alternativeReadingsText })}`
          : baseMessage,
        notes: expectedNames,
      });
    } else {
      showSolutionOnBoard();
      if (result.chordCorrect && !result.inversionCorrect) {
        setFeedback({
          tone: 'incorrect',
          message: t('construction.feedback.wrongInversion', { cipher: inversionCipher }),
          notes: t('construction.feedback.expected', { notes: expectedNames }),
        });
      } else {
        setFeedback({
          tone: 'incorrect',
          message: t('construction.feedback.wrongPosition', {
            root: rootDisplay,
            quality: qualityLabel(exercise.quality),
            cipher: inversionCipher,
          }),
          notes: t('construction.feedback.expected', { notes: expectedNames }),
        });
      }
    }
  };

  const handleReveal = () => {
    if (!answeredCurrent) {
      setAttempted((value) => value + 1);
      setAnsweredCurrent(true);
      recordAnswer('construccion', false);
    }

    const solution = exercise.voicing;
    showSolutionOnBoard();
    const noteNames = solution.notes.map((note) => nameForPc(note.pc)).join(' – ');
    const frets = solution.frets.join(' - ');

    setFeedback({
      tone: 'correct',
      message: t('construction.feedback.solution', { frets }),
      notes: noteNames,
    });
  };

  const handleNext = () => {
    stopSound();
    const nextNumber = exerciseNumber + 1;
    const nextExercise = generateExercise(filterInfo.filter, {
      seed: seedParam ? `${seedParam}:${nextNumber}` : undefined,
      previous: exercise,
    });

    setExerciseNumber(nextNumber);
    setExercise(nextExercise);
    setPlaced({});
    setWindowStart(MIN_WINDOW_START);
    setShowSolution(false);
    setAnsweredCurrent(false);
    setFeedback(null);
    scrollToTopInstant();
  };

  return (
    <AppBackdrop>
      <TrainingHeader mode="construccion" exerciseNumber={exerciseNumber} score={score} />

      {/* Main Workspace */}
      <main className="flex-1 max-w-[1240px] w-full mx-auto px-6 md:px-8 py-8 flex flex-col gap-6 relative z-10">
        {/* Target Triad Prompt Card */}
        <section
          aria-labelledby="prompt-heading"
          className="aero-glass backdrop-blur-md border border-white/90 rounded-md p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
        >
          <div className="flex flex-col gap-2">
            <span className="font-mono text-label-sm text-light-primary uppercase">
              {t('construction.kicker')}
            </span>
            <h1
              id="prompt-heading"
              className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface"
            >
              {promptTitle}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              {t('construction.description')}
            </p>
          </div>

          {/* Target Spec Pills */}
          <div className="grid grid-cols-3 gap-1.5 sm:gap-3 w-full sm:w-auto sm:shrink-0">
            <div className="aero-pill-idle border border-light-outline-variant rounded px-1.5 py-2 sm:p-3.5 flex flex-col gap-0.5 sm:gap-1 min-w-0">
              <span className="font-mono text-[10px] sm:text-label-sm font-bold text-tangerine uppercase leading-tight">
                {t('construction.param.quality')}
              </span>
              <span
                id="target-quality"
                className="flex-1 font-title text-[12px] sm:text-title-md font-bold text-light-on-surface leading-tight break-words"
              >
                {qualityLabel(exercise.quality)}
              </span>
              <span
                id="target-formula"
                className="font-mono text-[10px] sm:text-label-sm font-bold text-light-primary tabular-nums leading-tight"
              >
                {definition.formula}
              </span>
            </div>
            <div className="aero-pill-idle border border-light-outline-variant rounded px-1.5 py-2 sm:p-3.5 flex flex-col gap-0.5 sm:gap-1 min-w-0">
              <span className="font-mono text-[10px] sm:text-label-sm font-bold text-blueberry uppercase leading-tight">
                {t('construction.param.inversion')}
              </span>
              <span
                id="target-inversion"
                className="flex-1 font-title text-[12px] sm:text-title-md font-bold text-light-on-surface leading-tight break-words"
              >
                {targetInversion}
              </span>
              <span
                id="target-bass"
                className="font-mono text-[10px] sm:text-label-sm font-bold text-blueberry tabular-nums leading-tight break-words"
              >
                {inversionCipher}
              </span>
            </div>
            <div className="aero-pill-idle border border-light-outline-variant rounded px-1.5 py-2 sm:p-3.5 flex flex-col gap-0.5 sm:gap-1 min-w-0">
              <span className="font-mono text-[10px] sm:text-label-sm font-bold text-light-secondary uppercase leading-tight">
                {t('construction.param.strings')}
              </span>
              <span
                id="target-stringset"
                className="flex-1 font-title text-[12px] sm:text-title-md font-bold text-light-on-surface leading-tight break-words"
              >
                {stringSetLabel(exercise.stringSet)}
              </span>
              <span
                id="target-string-nums"
                className="font-mono text-[10px] sm:text-label-sm font-bold text-light-secondary tabular-nums leading-tight break-words"
              >
                {t('common.setRange', { range: stringSetDef.range })}
              </span>
            </div>
          </div>
        </section>

        {/* Interactive 12-Fret 6-String Construction Board */}
        <section
          aria-labelledby="board-heading"
          className="aero-glass backdrop-blur-md border border-light-outline-variant rounded-md p-4 sm:p-6 flex flex-col gap-4 sm:gap-5"
        >
          <div className="flex flex-col gap-3">
            <h2
              id="board-heading"
              className="font-headline text-headline-md text-light-on-surface text-balance"
            >
              {t('construction.board.heading')}
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="flex h-24 sm:h-28 min-w-0 flex-col justify-between gap-2">
                <div className="aero-pill-idle border border-light-outline-variant rounded-full p-1 sm:p-1.5 flex items-center justify-between gap-1 sm:gap-2">
                  <button
                    id="btn-fretboard-prev"
                    type="button"
                    onClick={() => shiftWindow(-1)}
                    disabled={windowStart <= MIN_WINDOW_START}
                    aria-label={t('construction.board.prevAria')}
                    className={`aero-pill-idle inline-flex items-center justify-center w-7 h-7 sm:w-9 sm:h-9 rounded-full border border-light-outline-variant text-light-on-surface transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                      windowStart <= MIN_WINDOW_START
                        ? 'opacity-50 cursor-not-allowed'
                        : 'hover:border-light-primary'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px] sm:text-[20px]" aria-hidden="true">
                      chevron_left
                    </span>
                  </button>
                  <span
                    id="fretboard-window-label"
                    className="flex-1 min-w-0 text-center font-mono text-[11px] sm:text-label-sm text-light-on-surface tabular-nums whitespace-nowrap"
                    aria-live="polite"
                  >
                    {`${windowStart} – ${windowStart + VISIBLE_FRETS - 1}`}
                  </span>
                  <button
                    id="btn-fretboard-next"
                    type="button"
                    onClick={() => shiftWindow(1)}
                    disabled={windowStart >= MAX_WINDOW_START}
                    aria-label={t('construction.board.nextAria')}
                    className={`aero-pill-idle inline-flex items-center justify-center w-7 h-7 sm:w-9 sm:h-9 rounded-full border border-light-outline-variant text-light-on-surface transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                      windowStart >= MAX_WINDOW_START
                        ? 'opacity-50 cursor-not-allowed'
                        : 'hover:border-light-primary'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px] sm:text-[20px]" aria-hidden="true">
                      chevron_right
                    </span>
                  </button>
                </div>
                <button
                  id="btn-clear-board"
                  type="button"
                  onClick={handleClear}
                  className="aero-pill-idle w-full inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full border border-light-outline-variant text-light-on-surface-variant font-body text-body-sm hover:border-light-secondary hover:text-light-on-surface transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-[15px] sm:text-[16px]" aria-hidden="true">
                    restart_alt
                  </span>
                  <span className="whitespace-nowrap">{t('common.clearNotes')}</span>
                </button>
              </div>

              <div className="h-24 sm:h-28 min-w-0 overflow-y-auto rounded-md border border-light-outline-variant bg-light-surface-container-highest/55 px-3 py-2 flex flex-col gap-1">
                <span className="font-mono text-[10px] sm:text-label-sm font-semibold uppercase leading-tight text-light-on-surface-variant">
                  {t('common.placedNotes')}
                </span>
                {placedCount === 0 ? (
                  <span
                    id="placed-readout"
                    className="font-mono text-mono-md text-light-on-surface-variant"
                  >
                    -
                  </span>
                ) : (
                  <ul
                    id="placed-readout"
                    className="flex flex-col gap-0.5 font-mono text-[11px] sm:text-label-sm leading-snug text-light-on-surface-variant tabular-nums"
                  >
                    {placedEntries.map((entry) => (
                      <li key={entry}>{entry}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          {/* 6-String Interactive SVG (movable 12-fret window) */}
          <div className="bg-light-surface-bright border border-light-outline-variant rounded p-3 sm:p-4 overflow-x-auto shadow-inner">
            <BuilderFretboard
              exercise={exercise}
              placed={placed}
              showSolution={showSolution}
              notation={notation}
              rootSpelling={resolvedRootSpelling}
              startFret={windowStart}
              onTogglePlace={handleTogglePlace}
            />
          </div>

          {/* Legend & Feedback Banner */}
          <div className="flex flex-wrap items-center gap-5 text-light-on-surface-variant">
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

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              id="btn-listen-built"
              type="button"
              disabled={placedCount === 0 || !soundEnabled}
              onClick={handleListenBuilt}
              className={`aero-pill-idle w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-light-outline-variant font-body text-label-lg transition-colors duration-state-change ${
                placedCount === 0 || !soundEnabled
                  ? 'text-light-on-surface-variant opacity-50 cursor-not-allowed'
                  : 'text-light-primary hover:border-light-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                volume_up
              </span>
              <span>{t('audio.listenBuilt')}</span>
            </button>
            <button
              id="btn-listen-correct"
              type="button"
              disabled={!soundEnabled}
              onClick={handleListenCorrect}
              className={`aero-pill-idle w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-light-outline-variant font-body text-label-lg transition-colors duration-state-change ${
                soundEnabled
                  ? 'text-light-primary hover:border-light-primary'
                  : 'text-light-on-surface-variant opacity-50 cursor-not-allowed'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                volume_up
              </span>
              <span>{t('audio.listenCorrect')}</span>
            </button>
          </div>

          <FeedbackBanner
            variant="construction"
            visible={feedback !== null}
            tone={feedback?.tone ?? 'correct'}
            message={feedback?.message ?? ''}
            notes={feedback?.notes ?? ''}
          />

          {/* Action Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-4 pt-3 border-t border-light-outline-variant/80">
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
              <button
                id="btn-check"
                type="button"
                onClick={handleCheck}
                disabled={answeredCurrent}
                aria-disabled={answeredCurrent}
                className={`aero-gel-primary w-full sm:w-auto inline-flex items-center justify-center gap-2 text-light-on-primary border border-light-primary px-6 py-3 rounded-full font-body text-label-lg transition-all duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                  answeredCurrent ? 'opacity-50 cursor-not-allowed' : 'hover:brightness-105'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  check_circle
                </span>
                <span>{t('common.checkTriad')}</span>
              </button>

              <button
                id="btn-reveal"
                type="button"
                onClick={handleReveal}
                className="aero-pill-idle w-full sm:w-auto inline-flex items-center justify-center gap-2 text-light-on-surface border border-light-outline-variant px-5 py-3 rounded-full font-body text-label-lg hover:border-light-primary transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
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
                className="aero-pill-idle w-full sm:w-auto inline-flex items-center justify-center gap-2 text-tangerine border border-tangerine/50 px-5 py-3 rounded-full font-body text-label-lg hover:border-tangerine transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tangerine"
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
                className="aero-pill-idle w-full sm:w-auto inline-flex items-center justify-center gap-2 text-light-primary border border-light-outline px-5 py-3 rounded-full font-body text-label-lg hover:border-light-primary transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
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
          mode="construccion"
          attempts={attempted}
          score={score}
          onClose={() => setModalOpen(false)}
        />
      </main>
    </AppBackdrop>
  );
}
