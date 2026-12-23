import { describe, expect, it } from 'vitest';
import {
  buildTrainingPath,
  buildTrainingSearchParams,
  cloneDefaultConfig,
  parseInversionList,
  parseQualityList,
  parseRootList,
  parseStringSetList,
  type StoredTrainingConfig,
} from '../services/trainingConfig';

describe('training configuration parsing', () => {
  it('parses quality lists and rejects unknown values', () => {
    expect(parseQualityList('Mayor,Menor')).toEqual(['Mayor', 'Menor']);
    expect(parseQualityList('Mayor,Invalida,Mayor')).toEqual(['Mayor']);
    expect(parseQualityList(['Sus4', 'Disminuido'])).toEqual(['Sus4', 'Disminuido']);
    expect(parseQualityList('all')).toBe('all');
    expect(parseQualityList('')).toBe('all');
    expect(parseQualityList(undefined)).toBe('all');
  });

  it('parses and normalizes root pitch classes', () => {
    expect(parseRootList('7,0,12')).toEqual([7, 0]);
    expect(parseRootList([0, 11, -1])).toEqual([0, 11]);
    expect(parseRootList('all')).toBe('all');
    expect(parseRootList('basura')).toBe('all');
  });

  it('parses inversion lists with clamping', () => {
    expect(parseInversionList('0,1,2')).toEqual([0, 1, 2]);
    expect(parseInversionList('0,9')).toEqual([0, 2]);
    expect(parseInversionList([1, 1, 0])).toEqual([1, 0]);
    expect(parseInversionList('all')).toBe('all');
  });

  it('parses string set lists and rejects invalid ids', () => {
    expect(parseStringSetList('6,5,4,3')).toEqual([6, 5, 4, 3]);
    expect(parseStringSetList('6,4,2,9')).toEqual([6, 4]);
    expect(parseStringSetList([3, 4])).toEqual([3, 4]);
    expect(parseStringSetList('all')).toBe('all');
  });

  it('defaults every configuration parameter to Todos (all)', () => {
    const defaults = cloneDefaultConfig();
    expect(defaults.mode).toBe('reconocimiento');
    expect(defaults.qualities).toBe('all');
    expect(defaults.rootPcs).toBe('all');
    expect(defaults.inversions).toBe('all');
    expect(defaults.stringSets).toBe('all');
  });

  it('builds query params and training paths', () => {
    const config: StoredTrainingConfig = {
      mode: 'reconocimiento',
      qualities: ['Mayor'],
      rootPcs: [7],
      inversions: [1],
      stringSets: [4],
    };
    const params = buildTrainingSearchParams(config);
    expect(params.get('quality')).toBe('Mayor');
    expect(params.get('root')).toBe('7');
    expect(params.get('inversion')).toBe('1');
    expect(params.get('stringset')).toBe('4');
    expect(buildTrainingPath('reconocimiento', config)).toBe(
      '/reconocimiento?quality=Mayor&root=7&inversion=1&stringset=4',
    );

    const allConfig: StoredTrainingConfig = {
      mode: 'construccion',
      qualities: 'all',
      rootPcs: 'all',
      inversions: 'all',
      stringSets: 'all',
    };
    expect(buildTrainingPath('construccion', allConfig)).toBe(
      '/construccion?quality=all&root=all&inversion=all&stringset=all',
    );
  });
});
