import { describe, expect, it } from 'vitest';
import { trend, type DiaryEntry } from './diary';

const DAY = 86_400_000;
const T0 = new Date('2026-12-10T09:00:00').getTime();
const e = (at: number, spotPct: number | null, fieldId: string | null = 'f1'): DiaryEntry => ({ at, fieldId, label: 'Rice blast', outcome: 'diagnose', spotPct, thumb: '' });

describe('leaf diary trend', () => {
  it('needs two different days', () => {
    expect(trend([], 'f1')).toBeNull();
    expect(trend([e(T0, 10)], 'f1')).toBeNull();
    expect(trend([e(T0 + 60_000, 20), e(T0, 10)], 'f1')).toBeNull(); // minutes apart: the same day
  });

  it('compares the newest check with the newest one from an earlier day', () => {
    const r = trend([e(T0 + 2 * DAY, 18), e(T0 + 2 * DAY - 60_000, 40), e(T0 + DAY, 9), e(T0, 2)], 'f1');
    expect(r?.dir).toBe('worse');
    expect(r?.from.spotPct).toBe(9);
    expect(r?.to.spotPct).toBe(18);
  });

  it('says better, or the same within 3 points', () => {
    expect(trend([e(T0 + DAY, 5), e(T0, 12)], 'f1')?.dir).toBe('better');
    expect(trend([e(T0 + DAY, 12), e(T0, 10)], 'f1')?.dir).toBe('same');
  });

  it('keeps fields apart and skips photos with no leaf', () => {
    expect(trend([e(T0 + DAY, 30, 'f2'), e(T0, 5, 'f1')], 'f1')).toBeNull();
    expect(trend([e(T0 + DAY, null), e(T0 + DAY - 5, 11), e(T0, 5)], 'f1')?.to.spotPct).toBe(11);
  });
});
