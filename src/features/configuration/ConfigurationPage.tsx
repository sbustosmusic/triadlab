import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppBackdrop } from '../../components/layout/AppBackdrop';
import { DashboardHeader } from '../../components/layout/DashboardHeader';
import { NotationMenu } from '../../components/navigation/NotationMenu';
import { PianoKeyboard } from '../../components/ui/PianoKeyboard';
import { useNotation } from '../settings/NotationContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import type { Inversion, StringSetId, TriadQuality } from '../../types/music';
import { QUALITY_DEFINITIONS, TRIAD_QUALITIES } from '../../engine/intervals';
import { INVERSION_BASS_LABELS, formatInversionCipher } from '../../engine/inversions';
import { getDualNoteName } from '../../engine/notes';
import { STRING_SETS, STRING_SET_IDS } from '../../engine/fretboard';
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
): T[] | 'all' {
  if (clicked === 'all') return 'all';
  if (current === 'all') return [clicked];
  if (current.includes(clicked)) {
    return current.length === 1 ? [...current] : current.filter((item) => item !== clicked);
  }
  return [...current, clicked];
}

function isSelectedValue<T>(selection: readonly T[] | 'all', value: T | 'all'): boolean {
  if (selection === 'all') return value === 'all';
  return value !== 'all' && selection.includes(value);
}

const QUALITY_OPTIONS = [...TRIAD_QUALITIES, 'Todos'] as const;

const INVERSION_DEFINITIONS: ReadonlyArray<{
  value: Inversion | 'all';
  label: string;
}> = [
  { value: 0, label: 'Estado fundamental' },
  { value: 1, label: 'Primera inversión' },
  { value: 2, label: 'Segunda inversión' },
  { value: 'all', label: 'Todos' },
];

export function ConfigurationPage() {
  useDocumentTitle('TRIAD LAB — Guitar Triad Trainer');
  const { notation } = useNotation();
  const [config, setConfig] = useState<StoredTrainingConfig>(() => loadStoredConfig());
  const [launchStatus, setLaunchStatus] = useState<string | null>(null);

  useEffect(() => {
    saveStoredConfig(config);
  }, [config]);

  const mode = config.mode;
  const activeModeBadge = mode === 'reconocimiento' ? 'Activo: Modo 01' : 'Activo: Modo 02';
  const startPath = buildTrainingPath(mode, config);

  const qualityFormulaBadge =
    config.qualities === 'all'
      ? 'Todas las especies'
      : config.qualities.length === 1
        ? QUALITY_DEFINITIONS[config.qualities[0]].formula
        : `${config.qualities.length} especies seleccionadas`;

  const selectedRootPcs = config.rootPcs === 'all' ? [] : config.rootPcs;
  const selectedQuality =
    config.qualities !== 'all' && config.qualities.length === 1 ? config.qualities[0] : null;
  const inversionDegreeLabels = selectedQuality
    ? QUALITY_DEFINITIONS[selectedQuality].degreeLabels
    : INVERSION_BASS_LABELS;
  const inversionOptions = INVERSION_DEFINITIONS.map((option) => ({
    ...option,
    bass:
      option.value === 'all'
        ? 'Cualquier inversión'
        : formatInversionCipher(inversionDegreeLabels, option.value),
  }));

  const selectMode = (nextMode: StoredTrainingConfig['mode']) => {
    setConfig((previous) => ({ ...previous, mode: nextMode }));
  };

  const toggleQuality = (clicked: TriadQuality | 'all') => {
    setConfig((previous) => ({
      ...previous,
      qualities: toggleGroupValue<TriadQuality>(previous.qualities, clicked),
    }));
  };

  const toggleRootPc = (pc: number) => {
    setConfig((previous) => ({
      ...previous,
      rootPcs: toggleGroupValue<number>(previous.rootPcs, pc),
    }));
  };

  const toggleInversion = (clicked: Inversion | 'all') => {
    setConfig((previous) => ({
      ...previous,
      inversions: toggleGroupValue<Inversion>(previous.inversions, clicked),
    }));
  };

  const toggleStringSet = (clicked: StringSetId | 'all') => {
    setConfig((previous) => ({
      ...previous,
      stringSets: toggleGroupValue<StringSetId>(previous.stringSets, clicked),
    }));
  };

  const handleReset = () => {
    setConfig((previous) => ({ ...cloneDefaultConfig(), mode: previous.mode }));
    setLaunchStatus(null);
  };

  const handleStartClick = () => {
    saveStoredConfig(config);
    const rootSummary =
      config.rootPcs === 'all'
        ? 'Todas'
        : config.rootPcs.length === 1
          ? getDualNoteName(config.rootPcs[0], notation)
          : `${config.rootPcs.length} fundamentales`;
    const qualitySummary =
      config.qualities === 'all'
        ? 'Todas'
        : config.qualities.length === 1
          ? config.qualities[0]
          : `${config.qualities.length} especies`;
    const modeLabel = mode === 'reconocimiento' ? 'Modo 01 — Reconocimiento' : 'Modo 02 — Construcción';
    setLaunchStatus(`${modeLabel}: ${rootSummary} · ${qualitySummary}`);
  };

  const modePanels: Array<{
    id: StoredTrainingConfig['mode'];
    title: string;
    description: string;
  }> = [
    {
      id: 'reconocimiento',
      title: 'MODO 01 — RECONOCIMIENTO',
      description: 'Identifica el acorde y su inversión a partir de un diagrama del diapasón.',
    },
    {
      id: 'construccion',
      title: 'MODO 02 — CONSTRUCCIÓN',
      description: 'Construye el acorde a partir de su especie, inversión y grupo de cuerdas.',
    },
  ];

  return (
    <AppBackdrop variant="dashboard">
      <DashboardHeader />

      {/* Main Workspace */}
      <main className="flex-1 max-w-[1240px] w-full mx-auto px-6 md:px-8 py-8 flex flex-col gap-8 relative z-10">
        {/* Main Introduction */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-light-outline-variant pb-6">
          <div className="flex flex-col gap-2 max-w-2xl">
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
              Domina las tríadas.
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Entrena el reconocimiento y la construcción de acordes en todo el diapasón.
            </p>
          </div>
        </section>

        {/* Training Mode Selection */}
        <section aria-labelledby="mode-heading" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2
              id="mode-heading"
              className="font-mono text-label-sm text-light-on-surface-variant uppercase"
            >
              Modo de entrenamiento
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
                  className={`h-full rounded-md backdrop-blur-md p-5 flex flex-col justify-between gap-3 cursor-pointer transition-all duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary ${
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
          <div className="flex flex-col items-center justify-center gap-3 pt-3 pb-1">
            <div className="aero-glass p-1.5 rounded-full border border-white/95 shadow-[0_14px_34px_-6px_rgba(49,94,70,0.28)] backdrop-blur-md w-full sm:w-auto inline-flex justify-center">
              <Link
                id="btn-start-training"
                to={startPath}
                onClick={handleStartClick}
                className="aero-gel-hero w-full sm:w-auto min-w-[280px] sm:min-w-[380px] inline-flex items-center justify-center gap-3 text-light-on-primary border border-light-primary px-6 sm:px-12 py-4 rounded-full font-body text-title-md font-bold transition-all duration-state-change ease-state-change hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <span className="material-symbols-outlined text-[24px] shrink-0" aria-hidden="true">
                  play_arrow
                </span>
                <span className="whitespace-nowrap">Comenzar entrenamiento</span>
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
                {launchStatus ?? 'Iniciando Modo 01 — Reconocimiento...'}
              </span>
              <span className="font-mono text-label-sm text-light-on-secondary-container uppercase">
                Listo
              </span>
            </div>
          </div>
        </section>

        {/* Exercise Configuration */}
        <section aria-labelledby="config-heading" className="flex flex-col gap-5">
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h2
                id="config-heading"
                className="font-mono text-label-sm text-light-on-surface-variant uppercase"
              >
                Configuración del ejercicio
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
                <span className="whitespace-nowrap">Restablecer selección</span>
              </button>
            </div>

            {/* Parameter 1: Chord Qualities (Especie) */}
            <article className="aero-glass backdrop-blur-md border border-white/90 rounded-md p-5 flex flex-col gap-3">
              <header className="flex items-center justify-between">
                <h3 className="font-title text-title-md text-light-on-surface">Especie</h3>
                <span
                  id="quality-formula-badge"
                  className="font-mono text-label-sm text-light-on-surface-variant tabular-nums"
                >
                  {qualityFormulaBadge}
                </span>
              </header>
              <div
                id="quality-group"
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2"
                role="group"
                aria-label="Especie de acorde"
              >
                {QUALITY_OPTIONS.map((option) => {
                  const value: TriadQuality | 'all' = option === 'Todos' ? 'all' : option;
                  const selected = isSelectedValue(config.qualities, value);
                  return (
                    <button
                      key={option}
                      type="button"
                      data-quality={option}
                      aria-pressed={selected}
                      onClick={() => toggleQuality(value)}
                      className={`param-chip px-3 py-2 rounded-full border font-body text-label-lg transition-all duration-state-change ease-state-change ${
                        selected
                          ? 'aero-pill-amber text-light-on-surface border-light-outline'
                          : 'aero-pill-idle text-light-on-surface-variant border-light-outline-variant hover:border-light-outline hover:text-light-on-surface'
                      }`}
                    >
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>
            </article>

            {/* Parameter 2: Root Notes (12 Chromatic Notes + Enharmonics) */}
            <article className="aero-glass backdrop-blur-md border border-light-outline-variant rounded-md p-5 flex flex-col gap-3">
              <header className="flex items-center justify-between gap-2">
                <h3 className="font-title text-title-md text-light-on-surface">Fundamental</h3>
                <span className="font-mono text-label-sm text-tangerine uppercase truncate">
                  12 notas · Enarmonía
                </span>
              </header>

              <div
                id="root-group"
                className="flex flex-col gap-3"
                role="group"
                aria-label="Notas fundamentales cromáticas en teclado de piano"
              >
                <div className="bg-light-surface-container-highest/55 border border-light-outline-variant rounded-md p-2.5 sm:p-3">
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
                      rootPcs: toggleGroupValue<number>(previous.rootPcs, 'all'),
                    }))
                  }
                  className={`root-chip w-full h-10 rounded-full border font-body text-label-lg flex items-center justify-center transition-all duration-state-change ${
                    config.rootPcs === 'all'
                      ? 'aero-pill-tangerine text-light-on-tertiary border-tangerine'
                      : 'aero-pill-idle text-light-on-surface-variant border-light-outline-variant hover:border-tangerine hover:text-light-on-surface'
                  }`}
                >
                  <span>Todos (12 notas cromáticas)</span>
                </button>
              </div>
            </article>

            {/* Parameter 3 & 4: Inversions + String Sets */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Inversions */}
              <article className="aero-glass backdrop-blur-md border border-light-outline-variant rounded-md p-5 flex flex-col gap-3">
                <header className="flex items-center justify-between">
                  <h3 className="font-title text-title-md text-light-on-surface">Inversión</h3>
                  <span className="font-mono text-label-sm text-light-on-surface-variant uppercase">
                    Bajo
                  </span>
                </header>
                <div
                  id="inversion-group"
                  className="flex flex-col gap-2"
                  role="group"
                  aria-label="Inversiones"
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
                            ? 'aero-pill-olive text-light-on-surface border-light-outline'
                            : 'aero-pill-idle text-light-on-surface-variant border-light-outline-variant hover:border-light-outline hover:text-light-on-surface'
                        }`}
                      >
                        <span>{option.label}</span>
                        <span className="font-mono text-label-sm">{option.bass}</span>
                      </button>
                    );
                  })}
                </div>
              </article>

              {/* String Sets */}
              <article className="aero-glass backdrop-blur-md border border-light-outline-variant rounded-md p-5 flex flex-col gap-3">
                <header className="flex items-center justify-between">
                  <h3 className="font-title text-title-md text-light-on-surface">Grupo de cuerdas</h3>
                  <span className="font-mono text-label-sm text-blueberry uppercase">
                    Set 3 notas
                  </span>
                </header>
                <div
                  id="stringset-group"
                  className="grid grid-cols-2 gap-2"
                  role="group"
                  aria-label="Grupos de cuerdas"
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
                            ? 'aero-pill-blueberry text-light-on-primary border-blueberry'
                            : 'aero-pill-idle text-light-on-surface-variant border-light-outline-variant hover:border-blueberry hover:text-light-on-surface'
                        }`}
                      >
                        <span>{STRING_SETS[stringSet].label}</span>
                        <span className="font-mono text-label-sm">{STRING_SETS[stringSet].description}</span>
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
                        ? 'aero-pill-blueberry text-light-on-primary border-blueberry'
                        : 'aero-pill-idle text-light-on-surface-variant border-light-outline-variant hover:border-blueberry hover:text-light-on-surface'
                    }`}
                  >
                    <span>Todos</span>
                    <span className="font-mono text-label-sm">Cualquier grupo</span>
                  </button>
                </div>
              </article>
            </div>

            {/* Mobile-only Notation */}
            <article className="sm:hidden relative z-20 aero-glass backdrop-blur-md border border-light-outline-variant rounded-md p-5 flex flex-col gap-3">
              <header className="flex items-center justify-between gap-2">
                <h3 className="font-title text-title-md text-light-on-surface">Sistema de notación</h3>
                <span className="font-mono text-label-sm text-light-primary uppercase">
                  Nombres de notas
                </span>
              </header>
              <div className="bg-light-surface-container-highest/55 border border-light-outline-variant rounded-md p-3">
                <NotationMenu variant="card" />
              </div>
            </article>
          </div>
        </section>

        {/* Mobile-only primary CTA at the end of configuration */}
        <div className="sm:hidden flex flex-col items-center justify-center gap-3 pb-2">
          <div className="aero-glass p-1.5 rounded-full border border-white/95 shadow-[0_14px_34px_-6px_rgba(49,94,70,0.28)] backdrop-blur-md w-full inline-flex justify-center">
            <Link
              id="btn-start-training-bottom"
              to={startPath}
              onClick={handleStartClick}
              className="aero-gel-hero w-full min-w-0 inline-flex items-center justify-center gap-3 text-light-on-primary border border-light-primary px-6 py-4 rounded-full font-body text-title-md font-bold transition-all duration-state-change ease-state-change hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <span className="material-symbols-outlined text-[24px] shrink-0" aria-hidden="true">
                play_arrow
              </span>
              <span className="whitespace-nowrap">Comenzar entrenamiento</span>
            </Link>
          </div>
        </div>
      </main>
    </AppBackdrop>
  );
}
