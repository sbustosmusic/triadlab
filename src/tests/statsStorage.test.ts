import { describe, expect, it } from 'vitest';
import {
  computeAccuracy,
  createEmptyStats,
  normalizeStats,
} from '../features/statistics/statsStorage';

describe('statistics normalization', () => {
  it('creates an empty statistics structure', () => {
    const stats = createEmptyStats();
    expect(stats.total).toEqual({ attempts: 0, correct: 0, incorrect: 0 });
    expect(stats.byMode.reconocimiento).toEqual({ attempts: 0, correct: 0, incorrect: 0 });
    expect(stats.byMode.construccion).toEqual({ attempts: 0, correct: 0, incorrect: 0 });
    expect(stats.lastMode).toBeNull();
    expect(stats.updatedAt).toBeNull();
  });

  it('normalizes corrupted or missing values safely', () => {
    expect(normalizeStats(null)).toEqual(createEmptyStats());
    expect(normalizeStats({ total: 'nope' }).total).toEqual({
      attempts: 0,
      correct: 0,
      incorrect: 0,
    });

    const normalized = normalizeStats({
      total: { attempts: 5, correct: 9, incorrect: 99 },
      byMode: {
        reconocimiento: { attempts: 4, correct: 2, incorrect: 0 },
        construccion: { attempts: -2, correct: 1 },
      },
      lastMode: 'otro',
      updatedAt: 123,
    });

    expect(normalized.total).toEqual({ attempts: 5, correct: 5, incorrect: 0 });
    expect(normalized.byMode.reconocimiento).toEqual({ attempts: 4, correct: 2, incorrect: 2 });
    expect(normalized.byMode.construccion).toEqual({ attempts: 0, correct: 0, incorrect: 0 });
    expect(normalized.lastMode).toBeNull();
    expect(normalized.updatedAt).toBeNull();
  });

  it('computes accuracy percentages', () => {
    expect(computeAccuracy({ attempts: 0, correct: 0, incorrect: 0 })).toBeNull();
    expect(computeAccuracy({ attempts: 3, correct: 1, incorrect: 2 })).toBe(33);
    expect(computeAccuracy({ attempts: 4, correct: 3, incorrect: 1 })).toBe(75);
    expect(computeAccuracy({ attempts: 5, correct: 5, incorrect: 0 })).toBe(100);
  });
});
