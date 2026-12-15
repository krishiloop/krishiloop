import { describe, expect, it } from 'vitest';
import { tallyWalk } from './walk';

describe('field walk', () => {
  it('counts sure answers by name, most frequent first, and everything else as unsure', () => {
    const t = tallyWalk([
      { label: 'Rice blast', outcome: 'diagnose' },
      { label: 'Rice healthy', outcome: 'diagnose' },
      { label: 'Rice blast', outcome: 'diagnose' },
      { label: 'Rice blast', outcome: 'shortlist' },
      { label: 'Rice brown spot', outcome: 'refer' },
    ]);
    expect(t).toEqual({ n: 5, counts: [{ label: 'Rice blast', n: 2 }, { label: 'Rice healthy', n: 1 }], unsure: 2 });
  });
  it('an empty walk is empty', () => {
    expect(tallyWalk([])).toEqual({ n: 0, counts: [], unsure: 0 });
  });
});
