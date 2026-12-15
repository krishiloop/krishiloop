import { createStore } from '../../../lib/store';
import { readJSON, writeJSON } from '../../../lib/storage';
import type { Outcome } from '../../../lib/agritriage/gate';

/**
 * Leaf diary: every leaf check, kept on this phone (never sent), so a farmer can see whether a sick plant is getting
 * better or worse over the days. One entry is a small picture, what the photo AI answered, and the share of the leaf
 * covered by spots. That share is the colour estimate (lib/agritriage/xai.ts `lesion`, worked out by the leaf screen,
 * which has that code loaded already), NOT the model, and two photos
 * are never framed the same way: the diary calls it a hint and sends a worsening leaf to the officer, nothing more.
 */
export interface DiaryEntry {
  at: number;
  fieldId: string | null;
  /** the photo AI's first answer, in the model's own English class name */
  label: string;
  outcome: Outcome;
  /** spots as a share of the leaf, 0..100; null when no leaf was found in the photo */
  spotPct: number | null;
  /** 96 px JPEG data URL */
  thumb: string;
}

const KEY = 'kl.leaf.diary';
export const DIARY_MAX = 40;
/** A change smaller than this many points is "about the same": the estimate is not finer than that. */
export const TREND_POINTS = 3;

export const diary = createStore<DiaryEntry[]>(readJSON<DiaryEntry[]>(KEY) ?? []);
export const useDiary = () => diary.use();

export interface Trend {
  dir: 'worse' | 'better' | 'same';
  from: DiaryEntry;
  to: DiaryEntry;
}

/**
 * Pure (tested). The newest check of this field against the newest one from an EARLIER DAY: two photos minutes apart
 * say nothing about the plant. `entries` is newest first. null until there are two days to compare.
 */
export function trend(entries: DiaryEntry[], fieldId: string | null): Trend | null {
  const own = entries.filter((e) => e.fieldId === fieldId && e.spotPct != null);
  const to = own[0];
  if (!to) return null;
  const day = new Date(to.at).toDateString();
  const from = own.find((e) => new Date(e.at).toDateString() !== day);
  if (!from) return null;
  const diff = to.spotPct! - from.spotPct!;
  return { dir: diff >= TREND_POINTS ? 'worse' : diff <= -TREND_POINTS ? 'better' : 'same', from, to };
}

function thumb(rgb: Uint8Array, size: number): string {
  const full = document.createElement('canvas');
  full.width = full.height = size;
  const ctx = full.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    img.data[4 * i] = rgb[3 * i]!;
    img.data[4 * i + 1] = rgb[3 * i + 1]!;
    img.data[4 * i + 2] = rgb[3 * i + 2]!;
    img.data[4 * i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const small = document.createElement('canvas');
  small.width = small.height = 96;
  small.getContext('2d')!.drawImage(full, 0, 0, 96, 96);
  return small.toDataURL('image/jpeg', 0.6);
}

/** Add one leaf check (called by the leaf screen when the phone has read a photo). Never throws: the diary is a bonus. */
export function logLeaf(rgb: Uint8Array, size: number, label: string, outcome: Outcome, fieldId: string | null, spotPct: number | null) {
  try {
    const entry: DiaryEntry = { at: Date.now(), fieldId, label, outcome, spotPct, thumb: thumb(rgb, size) };
    const next = [entry, ...diary.get()].slice(0, DIARY_MAX);
    diary.set(next);
    writeJSON(KEY, next);
  } catch {
    /* no canvas, or the phone's storage is full: the leaf check itself is not affected */
  }
}

export function forgetDiary() {
  diary.set([]);
  writeJSON(KEY, []);
}
