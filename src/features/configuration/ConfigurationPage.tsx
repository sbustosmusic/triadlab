import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppBackdrop } from '../../components/layout/AppBackdrop';
import { DashboardHeader } from '../../components/layout/DashboardHeader';
import { NotationMenu } from '../../components/navigation/NotationMenu';
import { TunerModal } from '../../components/audio/TunerModal';
import { HeaderTriadConstellation } from '../../components/ui/HeaderTriadConstellation';
import { HeroFretboard } from '../../components/ui/HeroFretboard';
import { PianoKeyboard } from '../../components/ui/PianoKeyboard';
import { useLanguage } from '../settings/LanguageContext';
import { useNotation } from '../settings/NotationContext';
import { useSound } from '../settings/SoundContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import type {
  Inversion,
  RootSpellingPreference,
  StringSetId,
  TriadQuality,
} from '../../types/music';
import { QUALITY_DEFINITIONS, TRIAD_QUALITIES } from '../../engine/intervals';
import { INVERSION_BASS_LABELS, formatInversionCipher } from '../../engine/inversions';
import { getDualNoteName } from '../../engine/notes';
import { STRING_SET_IDS } from '../../engine/fretboard';
import {
  buildTrainingPath,
  cloneDefaultConfig,
  loadStoredConfig,
  saveStoredConfig,
  type StoredTrainingConfig,
} from '../../services/trainingConfig';

function toggleGroupValue<T>(
  current: readonly T[] | 'all',
  clicked: T | 'all',
  allValues: readonly T[],
): T[] | 'all' {
  if (clicked === 'all') return 'all';
  if (current === 'all') return [clicked];
  if (current.includes(clicked)) {
    return current.length === 1 ? [...current] : current.filter((item) => item !== clicked);
  }
  const next = [...current, clicked];
  return next.length >= allValues.length ? 'all' : next;
}

const ROOT_PC_OPTIONS = Array.from({ length: 12 }, (_, index) => index);

function isSelectedValue<T>(selection: readonly T[] | 'all', value: T | 'all'): boolean {
  if (selection === 'all') return value === 'all';
  return value !== 'all' && selection.includes(value);
}

const QUALITY_OPTIONS = [...TRIAD_QUALITIES, 'Todos'] as const;

const ROOT_SPELLING_OPTIONS: ReadonlyArray<{
  value: RootSpellingPreference;
  labelKey: 'rootSpelling.sharp' | 'rootSpelling.flat' | 'rootSpelling.both';
  example: string;
}> = [
  { value: 'sharp', labelKey: 'rootSpelling.sharp', example: 'C# · E# · G#' },
  { value: 'flat', labelKey: 'rootSpelling.flat', example: 'Db · F · Ab' },
  { value: 'both', labelKey: 'rootSpelling.both', example: 'C#/Db' },
];

const CONFIG_ANIMATION_MS = 700;

function AudioToggle({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={checked}
      onClick={onToggle}
      className={`w-full rounded-md border px-3 py-2.5 flex items-center justify-between gap-2 font-body text-label-lg transition-all duration-state-change ${
        checked
          ? 'aero-pill-olive text-light-on-surface border-light-outline'
          : 'aero-pill-idle text-light-on-surface-variant border-light-outline-variant hover:border-light-outline hover:text-light-on-surface'
      }`}
    >
      <span>{label}</span>
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-accent' : 'bg-light-outline-variant'
        }`}
        aria-hidden="true"
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform ${
            checked ? 'translate-x-[18px]' : 'translate-x-0.5'
          }`}
        />
      </span>
    </button>
  );
}

function BackToTopButton() {
  const { t } = useLanguage();
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="font-body text-label-lg text-light-primary hover:underline underline-offset-4 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
    >
      {t('common.backToTop')}
    </button>
  );
}

function MobileTriadSeparator({ paused = false }: { paused?: boolean }) {
  return (
    <div aria-hidden="true" className="sm:hidden -my-2 flex justify-center">
      <HeaderTriadConstellation className="w-10 h-[26px]" paused={paused} />
    </div>
  );
}


function ToolDivider({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex w-full items-center gap-3 ${className}`.trim()}
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-light-outline-variant to-light-outline-variant/70" />
      <span className="aero-pill-idle inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-light-outline-variant text-light-on-surface-variant shadow-[0_2px_8px_rgba(25,39,32,0.10)]">
        <span className="material-symbols-outlined text-[15px]">handyman</span>
      </span>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-light-outline-variant to-light-outline-variant/70" />
    </div>
  );
}

const INVERSION_DEFINITIONS: ReadonlyArray<{ value: Inversion | 'all' }> = [
  { value: 0 },
  { value: 1 },
  { value: 2 },
  { value: 'all' },
];

export function ConfigurationPage() {
  const { t, qualityLabel, inversionLabel, stringSetLabel, stringSetDescription } =
    useLanguage();
  useDocumentTitle(t('title.home'));
  const { notation, setNotation, rootSpelling, setRootSpelling } = useNotation();
  const {
    soundEnabled,
    placeNoteSoundEnabled,
    microphoneEnabled,
    calibrated,
    setSoundEnabled,
    setPlaceNoteSoundEnabled,
    setMicrophoneEnabled,
  } = useSound();
  const [config, setConfig] = useState<StoredTrainingConfig>(() => loadStoredConfig());
  const [configOpen, setConfigOpen] = useState(false);
  const [configAnimating, setConfigAnimating] = useState(false);
  const [tunerOpen, setTunerOpen] = useState(false);
  const [launchStatus, setLaunchStatus] = useState<string | null>(null);
  const configAnimationTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveStoredConfig(config);
  }, [config]);

  useEffect(
    () => () => {
      if (configAnimationTimerRef.current !== null) {
        window.clearTimeout(configAnimationTimerRef.current);
      }
    },
    [],
  );

  const handleToggleConfig = () => {
    setConfigOpen((current) => !current);
    setConfigAnimating(true);
    if (configAnimationTimerRef.current !== null) {
      window.clearTimeout(configAnimationTimerRef.current);
    }
    configAnimationTimerRef.current = window.setTimeout(() => {
      setConfigAnimating(false);
      configAnimationTimerRef.current = null;
    }, CONFIG_ANIMATION_MS);
  };

  const mode = config.mode;
  const activeModeBadge =
    mode === 'reconocimiento' ? t('home.mode.activeRecognition') : t('home.mode.activeConstruction');
  const startPath = buildTrainingPath(mode, config);

  const selectedRootPcs = config.rootPcs === 'all' ? [] : config.rootPcs;
  const selectedQuality =
    config.qualities !== 'all' && config.qualities.length === 1 ? config.qualities[0] : null;
  const inversionDegreeLabels = selectedQuality
    ? QUALITY_DEFINITIONS[selectedQuality].degreeLabels
    : INVERSION_BASS_LABELS;
  const inversionOptions = INVERSION_DEFINITIONS.map((option) => ({
    ...option,
    label: option.value === 'all' ? t('common.all') : inversionLabel(option.value),
    bass:
      option.value === 'all'
        ? t('common.anyInversion')
        : formatInversionCipher(inversionDegreeLabels, option.value),
  }));

  const qualitiesSummary =
    config.qualities === 'all'
      ? t('quality.all')
      : config.qualities.length === 1
        ? qualityLabel(config.qualities[0])
        : t('quality.countShort', { count: config.qualities.length });
  const rootsSummary =
    config.rootPcs === 'all'
      ? t('root.count', { count: 12 })
      : config.rootPcs.length === 1
        ? getDualNoteName(config.rootPcs[0], notation)
        : t('root.count', { count: config.rootPcs.length });
  const inversionsSummary =
    config.inversions === 'all'
      ? t('common.anyInversion')
      : config.inversions.length === 1
        ? inversionLabel(config.inversions[0])
        : t('config.summary.inversions', { count: config.inversions.length });
  const stringSetsSummary =
    config.stringSets === 'all'
      ? t('common.anyGroup')
      : config.stringSets.length === 1
        ? stringSetLabel(config.stringSets[0])
        : t('config.summary.stringSets', { count: config.stringSets.length });
  const rootSpellingSummary =
    rootSpelling === 'sharp'
      ? t('rootSpelling.sharp')
      : rootSpelling === 'flat'
        ? t('rootSpelling.flat')
        : t('rootSpelling.both');
  const notationSummary = t(notation === 'american' ? 'notation.american' : 'notation.latin');
  const configSummaryItems = [
    { label: t('home.config.quality'), value: qualitiesSummary },
    { label: t('home.config.root'), value: rootsSummary },
    { label: t('home.config.inversion'), value: inversionsSummary },
    { label: t('home.config.stringSet'), value: stringSetsSummary },
    { label: t('home.config.rootSpelling'), value: rootSpellingSummary },
    { label: t('home.config.notation'), value: notationSummary },
  ];

  const selectMode = (nextMode: StoredTrainingConfig['mode']) => {
    setConfig((previous) => ({ ...previous, mode: nextMode }));
  };

  const toggleQuality = (clicked: TriadQuality | 'all') => {
    setConfig((previous) => ({
      ...previous,
      qualities: toggleGroupValue<TriadQuality>(previous.qualities, clicked, TRIAD_QUALITIES),
    }));
  };

  const toggleRootPc = (pc: number) => {
    setConfig((previous) => ({
      ...previous,
      rootPcs: toggleGroupValue<number>(previous.rootPcs, pc, ROOT_PC_OPTIONS),
    }));
  };

  const toggleInversion = (clicked: Inversion | 'all') => {
    setConfig((previous) => ({
      ...previous,
      inversions: toggleGroupValue<Inversion>(previous.inversions, clicked, [0, 1, 2]),
    }));
  };

  const toggleStringSet = (clicked: StringSetId | 'all') => {
    setConfig((previous) => ({
      ...previous,
      stringSets: toggleGroupValue<StringSetId>(previous.stringSets, clicked, STRING_SET_IDS),
    }));
  };

  const handleReset = () => {
    setConfig((previous) => ({ ...cloneDefaultConfig(), mode: previous.mode }));
    setNotation('american');
    setRootSpelling('both');
    setLaunchStatus(null);
  };

  const handleStartClick = () => {
    saveStoredConfig(config);
    const rootSummary =
      config.rootPcs === 'all'
        ? t('common.allFeminine')
        : config.rootPcs.length === 1
          ? getDualNoteName(config.rootPcs[0], notation)
          : t('root.count', { count: config.rootPcs.length });
    const qualitySummary =
      config.qualities === 'all'
        ? t('common.allFeminine')
        : config.qualities.length === 1
          ? qualityLabel(config.qualities[0])
          : t('quality.countShort', { count: config.qualities.length });
    const modeLabel =
      mode === 'reconocimiento'
        ? t('header.modeRecognitionTitle')
        : t('header.modeConstructionTitle');
    setLaunchStatus(t('home.launch.status', { mode: modeLabel, roots: rootSummary, qualities: qualitySummary }));
  };

  const modePanels: Array<{
    id: StoredTrainingConfig['mode'];
    title: string;
    compactTitle: string;
    description: string;
  }> = [
    {
      id: 'reconocimiento',
      title: t('home.mode.recognitionTitle'),
      compactTitle: t('mode.compactRecognition'),
      description: t('home.mode.recognitionDescription'),
    },
    {
      id: 'construccion',
      title: t('home.mode.constructionTitle'),
      compactTitle: t('mode.compactConstruction'),
      description: t('home.mode.constructionDescription'),
    },
  ];

  return (
    <AppBackdrop variant="dashboard">
      <DashboardHeader />

      {/* Main Workspace */}
      <main className="flex-1 max-w-[1240px] w-full mx-auto px-4 sm:px-6 md:px-8 py-5 sm:py-8 flex flex-col gap-6 sm:gap-8 relative z-10">
        {/* Main Introduction + Triad Inversion Fretboard */}
        <section className="grid grid-cols-1 lg:grid-cols-2 lg:items-center gap-4 sm:gap-6 border-b border-light-outline-variant pb-5 sm:pb-6">
          <div className="flex flex-col gap-1.5 sm:gap-2 max-w-xl">
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
              {t('home.hero.title')}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              {t('home.hero.subtitle')}
            </p>
          </div>
          <div className="sm:hidden -mr-4 pl-6 select-none" aria-hidden="true">
            <HeroFretboard variant="mobile" />
          </div>
          <div className="hidden sm:block w-full lg:w-[50vw] select-none" aria-hidden="true">
            <HeroFretboard variant="desktop" />
          </div>
        </section>

        {/* Training Mode Selection */}
        <section aria-labelledby="mode-heading" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2
              id="mode-heading"
              className="font-mono text-label-sm text-light-on-surface-variant uppercase"
            >
              {t('home.mode.heading')}
            </h2>
            <span
              id="active-mode-badge"
              className="font-mono text-label-sm text-light-secondary uppercase"
            >
              {activeModeBadge}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            {modePanels.map((panel) => {
              const selected = mode === panel.id;
              return (
                <div
                  key={panel.id}
                  id={`mode-panel-${panel.id}`}
                  role="button"
                  tabIndex={0}
                  aria-pressed={selected}
                  data-mode={panel.id}
                  onClick={() => selectMode(panel.id)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      selectMode(panel.id);
                    }
                  }}
                  className={`h-full rounded-md backdrop-blur-md p-4 sm:p-5 flex flex-col justify-between gap-2 sm:gap-3 cursor-pointer transition-all duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary ${
                    selected
                      ? 'aero-mode-active border-2 border-light-secondary'
                      : 'aero-glass border-2 border-light-outline-variant hover:border-light-secondary'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <span
                      className={`mode-title font-mono text-label-sm uppercase ${
                        selected ? 'text-light-secondary' : 'text-light-on-surface-variant'
                      }`}
                    >
                      {panel.title}
                    </span>
                    <span
                      className={`mode-dot w-3.5 h-3.5 rounded-full shrink-0 ${
                        selected ? 'bg-tangerine shadow-sm' : 'border border-light-outline'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <p
                    className={`mode-desc font-body text-body-md text-pretty ${
                      selected ? 'text-light-on-surface' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {panel.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Primary CTA inside Modo de entrenamiento */}
          <div className="flex flex-col items-center justify-center gap-2.5 sm:gap-3 pt-2 sm:pt-3 pb-1">
            <div className="aero-glass p-1.5 rounded-full border border-white/95 shadow-[0_14px_34px_-6px_rgba(49,94,70,0.28)] backdrop-blur-md w-full sm:w-auto inline-flex justify-center">
              <Link
                id="btn-start-training"
                to={startPath}
                onClick={handleStartClick}
                className="aero-gel-hero w-full sm:w-auto min-w-[280px] sm:min-w-[380px] inline-flex items-center justify-center gap-2.5 sm:gap-3 text-light-on-primary border border-light-primary px-5 sm:px-12 py-3.5 sm:py-4 rounded-full font-body text-title-md font-bold transition-all duration-state-change ease-state-change hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <span className="material-symbols-outlined text-[22px] sm:text-[24px] shrink-0" aria-hidden="true">
                  play_arrow
                </span>
                <span className="whitespace-nowrap">{t('common.startTraining')}</span>
              </Link>
            </div>

            <div
              id="launch-status"
              hidden={launchStatus === null}
              className="bg-light-secondary-container/85 border border-light-outline rounded px-4 py-2.5 flex items-center justify-between gap-3"
            >
              <span
                id="launch-status-text"
                className="font-mono text-mono-md text-light-on-secondary-container"
              >
                {launchStatus ?? t('home.launch.starting')}
              </span>
              <span className="font-mono text-label-sm text-light-on-secondary-container uppercase">
                {t('common.ready')}
              </span>
            </div>
          </div>
        </section>

        <ToolDivider className="-my-1 sm:-my-2" />

        {/* Exercise Configuration */}
        <section aria-labelledby="config-heading" className="flex flex-col gap-4 sm:gap-5">
          <div className="aero-glass backdrop-blur-md border border-light-outline-variant rounded-md p-4 sm:p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2
                id="config-heading"
                className="font-mono text-label-sm text-light-on-surface-variant uppercase"
              >
                {t('home.config.heading')}
              </h2>
              <button
                id="btn-reset-config"
                type="button"
                onClick={handleReset}
                className="aero-pill-idle inline-flex shrink-0 items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-light-outline-variant text-light-on-surface-variant font-body text-body-sm hover:border-light-secondary hover:text-light-on-surface transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  restart_alt
                </span>
                <span className="whitespace-nowrap">{t('common.resetSelection')}</span>
              </button>
            </div>
            <dl
              className="grid grid-cols-2 md:grid-cols-3 gap-2 sm:gap-3"
              aria-label={t('config.summary.aria')}
            >
              {configSummaryItems.map((item) => (
                <div
                  key={item.label}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-highest/45 px-3 py-2 flex flex-col gap-0.5"
                >
                  <dt className="font-mono text-label-sm text-light-on-surface-variant uppercase">
                    {item.label}
                  </dt>
                  <dd className="font-body text-label-lg font-semibold text-light-on-surface">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex justify-center">
            <button
              id="btn-toggle-config"
              type="button"
              aria-expanded={configOpen}
              aria-controls="config-panels"
              onClick={handleToggleConfig}
              className="aero-pill-idle inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full border border-light-outline-variant text-light-primary font-body text-label-lg hover:border-light-primary transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {configOpen ? 'expand_less' : 'tune'}
              </span>
              <span>{configOpen ? t('config.hide') : t('config.configure')}</span>
            </button>
          </div>

          <div
            id="config-panels"
            aria-hidden={!configOpen}
            className={`grid -mt-4 sm:-mt-5 will-change-[grid-template-rows,opacity] transition-[grid-template-rows,opacity] duration-700 ease-in-out ${
              configOpen
                ? 'grid-rows-[1fr] opacity-100'
                : 'grid-rows-[0fr] opacity-0 pointer-events-none'
            } ${configAnimating ? 'config-animating' : ''}`}
          >
            <div
              className={`min-h-0 overflow-hidden will-change-transform transition-transform duration-700 ease-in-out ${
                configOpen ? 'translate-y-0' : '-translate-y-2'
              }`}
            >
              <div className="flex flex-col gap-4 sm:gap-5 pt-4 sm:pt-5 pb-3">
            {/* Parameter 1: Chord Qualities (Especie) */}
            <article className="aero-glass backdrop-blur-md border border-light-outline-variant rounded-md p-4 sm:p-5 flex flex-col gap-3">
              <header>
                <h3 className="w-full text-center font-title text-title-md text-light-on-surface sm:text-left">
                  {t('home.config.quality')}
                </h3>
              </header>
              <div
                id="quality-group"
                className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-9 gap-2"
                role="group"
                aria-label={t('home.config.qualityAria')}
              >
                {QUALITY_OPTIONS.map((option) => {
                  const value: TriadQuality | 'all' = option === 'Todos' ? 'all' : option;
                  const selected = isSelectedValue(config.qualities, value);
                  const formula =
                    option === 'Todos' ? null : QUALITY_DEFINITIONS[option].formula;
                  return (
                    <button
                      key={option}
                      type="button"
                      data-quality={option}
                      aria-pressed={selected}
                      onClick={() => toggleQuality(value)}
                      className={`param-chip px-3 py-2 rounded-full border font-body text-label-lg transition-all duration-state-change ease-state-change flex flex-col items-center justify-center gap-0.5 ${
                        option === 'Todos' ? 'col-span-2 sm:col-span-1' : ''
                      } ${
                        selected
                          ? 'aero-pill-amber text-light-on-surface border-light-outline'
                          : 'aero-pill-idle text-light-on-surface-variant border-light-outline-variant hover:border-light-outline hover:text-light-on-surface'
                      }`}
                    >
                      <span>
                        {option === 'Todos' ? t('common.all') : qualityLabel(option)}
                      </span>
                      {formula && (
                        <span className="font-mono text-label-sm whitespace-nowrap opacity-80">
                          {formula}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </article>

            <MobileTriadSeparator paused={!configOpen || configAnimating} />

            {/* Parameter 2: Root Notes (12 Chromatic Notes + Enharmonics) */}
            <article className="aero-glass backdrop-blur-md border border-light-outline-variant rounded-md p-4 sm:p-5 flex flex-col gap-3">
              <header className="flex items-center justify-between gap-2">
                <h3 className="w-full text-center font-title text-title-md text-light-on-surface sm:w-auto sm:text-left">
                  {t('home.config.root')}
                </h3>
              </header>

              <div
                id="root-group"
                className="flex flex-col gap-2.5 sm:gap-3"
                role="group"
                aria-label={t('home.config.rootAria')}
              >
                <div className="bg-light-surface-container-highest/55 border border-light-outline-variant rounded-md p-2 sm:p-3">
                  <PianoKeyboard
                    notation={notation}
                    selectedPcs={selectedRootPcs}
                    onSelect={toggleRootPc}
                  />
                </div>

                <button
                  type="button"
                  data-pc="all"
                  aria-pressed={config.rootPcs === 'all'}
                  onClick={() =>
                    setConfig((previous) => ({
                      ...previous,
                      rootPcs: toggleGroupValue<number>(previous.rootPcs, 'all', ROOT_PC_OPTIONS),
                    }))
                  }
                  className={`root-chip w-full h-10 rounded-full border font-body text-label-lg flex items-center justify-center transition-all duration-state-change ${
                    config.rootPcs === 'all'
                      ? 'aero-pill-tangerine text-light-on-tertiary border-tangerine'
                      : 'aero-pill-idle text-light-on-surface-variant border-light-outline-variant hover:border-tangerine hover:text-light-on-surface'
                  }`}
                >
                  <span>{t('home.config.allRoots')}</span>
                </button>
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-mono text-label-sm text-light-on-surface-variant uppercase">
                  {t('home.config.rootSpelling')}
                </span>
                <div
                  id="root-spelling-group"
                  className="grid grid-cols-1 sm:grid-cols-3 gap-2"
                  role="group"
                  aria-label={t('home.config.rootSpellingAria')}
                >
                  {ROOT_SPELLING_OPTIONS.map((option) => {
                    const selected = rootSpelling === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        data-root-spelling={option.value}
                        aria-pressed={selected}
                        onClick={() => setRootSpelling(option.value)}
                        className={`px-3 py-2 rounded-full border font-body text-label-lg flex items-center justify-between gap-2 transition-all duration-state-change ${
                          selected
                            ? 'aero-pill-tangerine-dark text-light-on-tertiary border-tangerine-dark'
                            : 'aero-pill-idle text-light-on-surface-variant border-light-outline-variant hover:border-tangerine-dark hover:text-light-on-surface'
                        }`}
                      >
                        <span>{t(option.labelKey)}</span>
                        <span className="font-mono text-label-sm">{option.example}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-mono text-label-sm text-light-on-surface-variant uppercase">
                  {t('home.config.notation')}
                </span>
                <NotationMenu />
              </div>
            </article>

            <MobileTriadSeparator paused={!configOpen || configAnimating} />

            {/* Audio settings */}
            <article className="aero-glass backdrop-blur-md border border-light-outline-variant rounded-md p-4 sm:p-5 flex flex-col gap-3">
              <header>
                <h3 className="w-full text-center font-title text-title-md text-light-on-surface sm:text-left">
                  {t('audio.settings.heading')}
                </h3>
              </header>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <AudioToggle
                  label={t('audio.settings.sound')}
                  checked={soundEnabled}
                  onToggle={() => setSoundEnabled(!soundEnabled)}
                />
                <AudioToggle
                  label={t('audio.settings.placeSound')}
                  checked={placeNoteSoundEnabled}
                  onToggle={() => setPlaceNoteSoundEnabled(!placeNoteSoundEnabled)}
                />
                <AudioToggle
                  label={t('audio.settings.microphone')}
                  checked={microphoneEnabled}
                  onToggle={() => setMicrophoneEnabled(!microphoneEnabled)}
                />
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-md border border-light-outline-variant bg-light-surface-container-highest/45 px-3 py-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-label-sm uppercase text-light-on-surface-variant">
                    {t('audio.settings.tuning')}
                  </span>
                  <span
                    className={`font-mono text-label-sm ${
                      calibrated ? 'text-light-primary' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {calibrated ? t('audio.tuner.calibrated') : t('audio.tuner.notCalibrated')}
                  </span>
                </div>
                <button
                  id="btn-open-tuner"
                  type="button"
                  onClick={() => setTunerOpen(true)}
                  className="aero-pill-idle inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full border border-light-outline-variant text-light-primary font-body text-label-lg hover:border-light-primary transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    graphic_eq
                  </span>
                  <span>{t('audio.settings.tuner')}</span>
                </button>
              </div>
            </article>

            <MobileTriadSeparator paused={!configOpen || configAnimating} />

            {/* Parameter 3 & 4: Inversions + String Sets */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Inversions */}
              <article className="aero-glass backdrop-blur-md border border-light-outline-variant rounded-md p-4 sm:p-5 flex flex-col gap-3">
                <header className="flex items-center justify-between">
                  <h3 className="w-full text-center font-title text-title-md text-light-on-surface sm:w-auto sm:text-left">
                    {t('home.config.inversion')}
                  </h3>
                </header>
                <div
                  id="inversion-group"
                  className="flex flex-col gap-2"
                  role="group"
                  aria-label={t('home.config.inversionsAria')}
                >
                  {inversionOptions.map((option) => {
                    const selected = isSelectedValue(config.inversions, option.value);
                    return (
                      <button
                        key={String(option.value)}
                        type="button"
                        data-inversion={option.value}
                        aria-pressed={selected}
                        onClick={() => toggleInversion(option.value)}
                        className={`inv-chip w-full px-4 py-2 rounded-full border font-body text-label-lg flex items-center justify-between transition-all duration-state-change ${
                          selected
                            ? 'aero-pill-blueberry text-light-on-primary border-blueberry'
                            : 'aero-pill-idle text-light-on-surface-variant border-light-outline-variant hover:border-blueberry hover:text-light-on-surface'
                        }`}
                      >
                        <span>{option.label}</span>
                        <span className="font-mono text-label-sm">{option.bass}</span>
                      </button>
                    );
                  })}
                </div>
              </article>

              <MobileTriadSeparator paused={!configOpen || configAnimating} />

              {/* String Sets */}
              <article className="aero-glass backdrop-blur-md border border-light-outline-variant rounded-md p-4 sm:p-5 flex flex-col gap-3">
                <header className="flex items-center justify-between">
                  <h3 className="w-full text-center font-title text-title-md text-light-on-surface sm:w-auto sm:text-left">
                    {t('home.config.stringSet')}
                  </h3>
                </header>
                <div
                  id="stringset-group"
                  className="grid grid-cols-2 gap-2"
                  role="group"
                  aria-label={t('home.config.stringSetsAria')}
                >
                  {STRING_SET_IDS.map((stringSet) => {
                    const selected = isSelectedValue(config.stringSets, stringSet);
                    return (
                      <button
                        key={stringSet}
                        type="button"
                        data-stringset={stringSet}
                        aria-pressed={selected}
                        onClick={() => toggleStringSet(stringSet)}
                        className={`str-chip px-3 py-2.5 rounded border font-body text-label-lg flex flex-col items-start gap-0.5 transition-all duration-state-change ${
                          selected
                            ? 'aero-pill-olive text-light-on-surface border-light-outline'
                            : 'aero-pill-idle text-light-on-surface-variant border-light-outline-variant hover:border-light-outline hover:text-light-on-surface'
                        }`}
                      >
                        <span>{stringSetLabel(stringSet)}</span>
                        <span className="font-mono text-label-sm">
                          {stringSetDescription(stringSet)}
                        </span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    data-stringset="all"
                    aria-pressed={config.stringSets === 'all'}
                    onClick={() => toggleStringSet('all')}
                    className={`str-chip col-span-2 px-3 py-2 rounded border font-body text-label-lg flex items-center justify-between transition-all duration-state-change ${
                      config.stringSets === 'all'
                        ? 'aero-pill-olive text-light-on-surface border-light-outline'
                        : 'aero-pill-idle text-light-on-surface-variant border-light-outline-variant hover:border-light-outline hover:text-light-on-surface'
                    }`}
                  >
                    <span>{t('common.all')}</span>
                    <span className="font-mono text-label-sm">{t('common.anyGroup')}</span>
                  </button>
                </div>
              </article>
            </div>

            <ToolDivider />

              </div>
            </div>
          </div>
        </section>

        {configOpen && (
          <div className="hidden sm:flex justify-center pb-2">
            <BackToTopButton />
          </div>
        )}

        {/* Mobile-only primary CTA at the end of configuration */}
        {configOpen && (
          <div className="sm:hidden flex flex-col items-center justify-center gap-3 pb-2">
            <div
              className="w-full grid grid-cols-2 gap-2"
              role="group"
              aria-label={t('home.mode.heading')}
            >
              {modePanels.map((panel) => {
                const selected = mode === panel.id;
                return (
                  <button
                    key={panel.id}
                    type="button"
                    data-mode={panel.id}
                    aria-pressed={selected}
                    onClick={() => selectMode(panel.id)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-md border-2 px-1.5 py-2 font-mono text-[10px] uppercase leading-tight tracking-tight transition-all duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary ${
                      selected
                        ? 'aero-mode-active border-light-secondary text-light-secondary'
                        : 'aero-glass border-light-outline-variant text-light-on-surface-variant hover:border-light-secondary hover:text-light-on-surface'
                    }`}
                  >
                    <span className="text-center">{panel.compactTitle}</span>
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                        selected ? 'bg-tangerine shadow-sm' : 'border border-light-outline'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
            <div className="aero-glass p-1.5 rounded-full border border-white/95 shadow-[0_14px_34px_-6px_rgba(49,94,70,0.28)] backdrop-blur-md w-full inline-flex justify-center">
              <Link
                id="btn-start-training-bottom"
                to={startPath}
                onClick={handleStartClick}
                className="aero-gel-hero w-full min-w-0 inline-flex items-center justify-center gap-2.5 text-light-on-primary border border-light-primary px-5 py-3.5 rounded-full font-body text-title-md font-bold transition-all duration-state-change ease-state-change hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <span className="material-symbols-outlined text-[22px] shrink-0" aria-hidden="true">
                  play_arrow
                </span>
                <span className="whitespace-nowrap">{t('common.startTraining')}</span>
              </Link>
            </div>
            <BackToTopButton />
          </div>
        )}
      </main>
      {tunerOpen && <TunerModal onClose={() => setTunerOpen(false)} />}
    </AppBackdrop>
  );
}
