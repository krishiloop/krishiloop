import { describe, expect, it } from 'vitest';
import { ageDays, mergeSaved, season, shownVerdict, STALE_DAYS, type SavedReceipt } from './saved';
import type { HeldReceipt, StatusInfo } from '../farmer/receipts';
import type { Receipt } from '../../lib/api/types';

const r = (id: string, at: number): HeldReceipt => ({ id, receipt: { receipt_id: id } as unknown as Receipt, via: 'plan', fieldId: 'BD-SAMPLE-02', at, recorded: true });

describe('receipts saved on the phone', () => {
  it('adds new receipts, newest first, and keeps the old ones', () => {
    const saved: SavedReceipt[] = [r('a', 1)];
    const out = mergeSaved(saved, [r('c', 3), r('b', 2), r('a', 1)], {});
    expect(out.map((x) => x.id)).toEqual(['c', 'b', 'a']);
  });

  it('returns the same array when nothing changed (no needless writes)', () => {
    const saved: SavedReceipt[] = [r('a', 1)];
    expect(mergeSaved(saved, [r('a', 1)], {})).toBe(saved);
  });

  it('saves a real verdict with its time', () => {
    const st: Record<string, StatusInfo> = { a: { s: 'authentic', at: 50 } };
    const out = mergeSaved([r('a', 1)], [], st);
    expect(out[0]!.last).toEqual({ s: 'authentic', at: 50, rules: undefined });
  });

  it('a newer recall replaces an older authentic check', () => {
    const saved: SavedReceipt[] = [{ ...r('a', 1), last: { s: 'authentic', at: 50 } }];
    const out = mergeSaved(saved, [], { a: { s: 'recalled', at: 60, rules: ['R-BDR-002 v1'] } });
    expect(out[0]!.last).toEqual({ s: 'recalled', at: 60, rules: ['R-BDR-002 v1'] });
  });

  it('never lets "checking" or "unreachable" overwrite a real verdict', () => {
    const saved: SavedReceipt[] = [{ ...r('a', 1), last: { s: 'recalled', at: 50 } }, { ...r('b', 0), last: { s: 'authentic', at: 40 } }];
    const out = mergeSaved(saved, [], { a: { s: 'unreachable', at: 99 }, b: { s: 'checking', at: 99 } });
    expect(out).toBe(saved);
    expect(out[0]!.last?.s).toBe('recalled');
  });

  it('an older verdict never replaces a newer one', () => {
    const saved: SavedReceipt[] = [{ ...r('a', 1), last: { s: 'recalled', at: 80 } }];
    expect(mergeSaved(saved, [], { a: { s: 'authentic', at: 70 } })[0]!.last?.s).toBe('recalled');
  });

  it('keeps at most the cap', () => {
    const many = Array.from({ length: 8 }, (_, i) => r(`x${i}`, i));
    expect(mergeSaved([], many, {}, 5).map((x) => x.id)).toEqual(['x7', 'x6', 'x5', 'x4', 'x3']);
  });

  it('shows a fresh verdict first, then the saved one, never a made-up one', () => {
    const x: SavedReceipt = { ...r('a', 1), last: { s: 'authentic', at: 10 } };
    expect(shownVerdict(x, { s: 'recalled', at: 20 })).toMatchObject({ s: 'recalled', fresh: true });
    expect(shownVerdict(x, { s: 'unreachable', at: 20 })).toMatchObject({ s: 'authentic', fresh: false, at: 10 });
    expect(shownVerdict(x, undefined)).toMatchObject({ s: 'authentic', fresh: false });
    expect(shownVerdict(r('b', 1), undefined)).toEqual({ s: 'unknown', fresh: false });
    expect(shownVerdict(r('b', 1), { s: 'checking', at: 1 })).toEqual({ s: 'checking', fresh: false });
  });

  it('counts the season from the receipts: a withdrawn one counts only as withdrawn', () => {
    const adv = (id: string, decision: string): SavedReceipt => ({ ...r(id, 1), receipt: { advice: { decision } } as unknown as Receipt });
    // "I did this" is the farmer's own word: counted, but never for advice that was withdrawn
    const saved = [
      { ...adv('a', 'dont_spray'), done: 'yes' as const },
      { ...adv('b', 'dont_spray'), done: 'no' as const },
      adv('c', 'spray'),
      adv('d', 'recheck'),
      { ...adv('e', 'dont_spray'), done: 'yes' as const, last: { s: 'recalled' as const, at: 5 } },
    ];
    expect(season(saved, {})).toEqual({ total: 5, noSpray: 2, act: 1, withdrawn: 1, done: 1 });
    // a recall that arrives in this visit moves its receipt from "no spray" to "withdrawn"
    expect(season(saved, { a: { s: 'recalled', at: 9 } })).toEqual({ total: 5, noSpray: 1, act: 1, withdrawn: 2, done: 0 });
  });

  it('knows how old advice is, in whole days', () => {
    const now = 1_000 * 86_400_000;
    expect(ageDays(now - 86_400_000 + 1, now)).toBe(0);
    expect(ageDays(now - STALE_DAYS * 86_400_000, now)).toBe(STALE_DAYS);
    expect(ageDays(now + 5_000, now)).toBe(0); // a phone clock set back never gives a negative age
  });
});
