import { createStore } from '../../lib/store';
import { readJSON, writeJSON } from '../../lib/storage';
import type { Outcome } from '../../lib/agritriage/gate';

/**
 * Field walk: one photo of one leaf can mislead (a bad angle, one odd plant). The walk reads several leaves from
 * different places in the field and COUNTS the answers. It is a count of what the photo AI saw on those leaves, not a
 * diagnosis of the field and not advice: the screen says so and sends the count to the officer.
 */
export const WALK_LEAVES = 5;
/** Fewer leaves than this is not a walk: the count would say nothing more than one photo. */
export const WALK_MIN = 3;

export interface WalkLeaf {
  /** the photo AI's first answer, in the model's own class name */
  label: string;
  outcome: Outcome;
  thumb: string;
}
export interface WalkTally {
  n: number;
  /** answers the photo AI was sure of, most frequent first */
  counts: { label: string; n: number }[];
  /** leaves it could not name (a shortlist, or sent to the officer) */
  unsure: number;
}

/** Pure (tested). Only a sure answer ("diagnose") is counted under its name; everything else is "unsure". */
export function tallyWalk(leaves: Pick<WalkLeaf, 'label' | 'outcome'>[]): WalkTally {
  const by = new Map<string, number>();
  let unsure = 0;
  for (const l of leaves) {
    if (l.outcome === 'diagnose') by.set(l.label, (by.get(l.label) ?? 0) + 1);
    else unsure++;
  }
  const counts = [...by].map(([label, n]) => ({ label, n })).sort((a, b) => b.n - a.n || a.label.localeCompare(b.label));
  return { n: leaves.length, counts, unsure };
}

export interface Walk extends WalkTally {
  at: number;
  fieldId: string | null;
}
const KEY = 'kl.leaf.walks';
export const walks = createStore<Walk[]>(readJSON<Walk[]>(KEY) ?? []);
export const useWalks = () => walks.use();

export function saveWalk(leaves: WalkLeaf[], fieldId: string | null): Walk {
  const walk: Walk = { ...tallyWalk(leaves), at: Date.now(), fieldId };
  const next = [walk, ...walks.get()].slice(0, 20);
  walks.set(next);
  writeJSON(KEY, next);
  return walk;
}
