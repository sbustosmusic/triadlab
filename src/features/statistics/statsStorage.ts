import type { TrainingMode } from '../../types/music';
import { safeGetJson, safeSetJson } from '../../services/storage';

export const STATS_STORAGE_KEY = 'triadlab_stats';

export interface AnswerCounters {
  attempts: number;
  correct: number;
  incorrect: number;
}

export interface TrainingStats {
  total: AnswerCounters;
  byMode: Record<TrainingMode, AnswerCounters>;
  lastMode: TrainingMode | null;
  updatedAt: string | null;
}

function emptyCounters(): AnswerCounters {
  return { attempts: 0, correct: 0, incorrect: 0 };
}

export function createEmptyStats(): TrainingStats {
  return {
    total: emptyCounters(),
    byMode: {
      reconocimiento: emptyCounters(),
      construccion: emptyCounters(),
    },
    lastMode: null,
    updatedAt: null,
  };
}

function toCounter(value: unknown): AnswerCounters {
  if (!value || typeof value !== 'object') return emptyCounters();
  const source = value as Record<string, unknown>;
  const attempts = Math.max(0, Math.floor(Number(source.attempts) || 0));
  const correct = Math.min(attempts, Math.max(0, Math.floor(Number(source.correct) || 0)));
  return {
    attempts,
    correct,
    incorrect: Math.max(0, attempts - correct),
  };
}

export function normalizeStats(raw: unknown): TrainingStats {
  const empty = createEmptyStats();
  if (!raw || typeof raw !== 'object') return empty;
  const source = raw as Record<string, unknown>;
  const byModeRaw = source.byMode;
  const byModeSource =
    byModeRaw && typeof byModeRaw === 'object'
      ? (byModeRaw as Record<string, unknown>)
      : {};

  return {
    total: toCounter(source.total),
    byMode: {
      reconocimiento: toCounter(byModeSource.reconocimiento),
      construccion: toCounter(byModeSource.construccion),
    },
    lastMode:
      source.lastMode === 'reconocimiento' || source.lastMode === 'construccion'
        ? source.lastMode
        : null,
    updatedAt: typeof source.updatedAt === 'string' ? source.updatedAt : null,
  };
}

export function loadStats(): TrainingStats {
  return normalizeStats(safeGetJson<unknown>(STATS_STORAGE_KEY));
}

export function saveStats(stats: TrainingStats): void {
  safeSetJson(STATS_STORAGE_KEY, stats);
}

export function recordAnswer(mode: TrainingMode, correct: boolean): TrainingStats {
  const stats = loadStats();
  const target = stats.byMode[mode];

  stats.total.attempts += 1;
  target.attempts += 1;

  if (correct) {
    stats.total.correct += 1;
    target.correct += 1;
  }

  stats.total.incorrect = stats.total.attempts - stats.total.correct;
  target.incorrect = target.attempts - target.correct;
  stats.lastMode = mode;
  stats.updatedAt = new Date().toISOString();

  saveStats(stats);
  return stats;
}

export function computeAccuracy(counters: AnswerCounters): number | null {
  if (counters.attempts === 0) return null;
  return Math.round((counters.correct / counters.attempts) * 100);
}
