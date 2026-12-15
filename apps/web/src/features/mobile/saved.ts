import { createStore } from '../../lib/store';
import { readJSON, writeJSON } from '../../lib/storage';
import { fetchDid, verifyReceipt } from '../../lib/api/client';
import { held, type HeldReceipt, type StatusInfo } from '../farmer/receipts';

/**
 * Receipts saved ON THIS PHONE for the mobile app (/m). The farmer app keeps its receipts for one browser tab
 * (sessionStorage, like the demo sandbox that issued them); a phone app must still show them tomorrow and with no
 * internet. So every receipt the app receives is copied here (localStorage) with the last verdict the checker gave and
 * when. Offline the list shows that last verdict and says plainly that it is old: a receipt may have been withdrawn
 * since, and only a fresh check can say so. Nothing here is ever shown as checked when it was not.
 */
export type Verdict = 'authentic' | 'recalled' | 'invalid';
export interface LastCheck {
  s: Verdict;
  at: number;
  rules?: string[];
}
export interface SavedReceipt extends HeldReceipt {
  last?: LastCheck;
  /** the farmer's own word on whether they did what the advice said (the field book); never guessed */
  done?: 'yes' | 'no';
}

export const SAVED_KEY = 'kl.m.saved';
export const SAVED_MAX = 50;

const isVerdict = (s: string | undefined): s is Verdict => s === 'authentic' || s === 'recalled' || s === 'invalid';

/**
 * Pure merge (tested): new receipts first (newest first), a final verdict ("authentic", "recalled", "invalid") replaces
 * the saved one only when it is newer; "checking" and "unreachable" never overwrite a real verdict. At most SAVED_MAX.
 */
export function mergeSaved(saved: SavedReceipt[], items: HeldReceipt[], status: Record<string, StatusInfo>, max = SAVED_MAX): SavedReceipt[] {
  const byId = new Map(saved.map((x) => [x.id, x]));
  const fresh: SavedReceipt[] = [];
  for (const it of items) {
    if (!byId.has(it.id)) {
      const copy: SavedReceipt = { ...it };
      byId.set(it.id, copy);
      fresh.push(copy);
    }
  }
  const all = [...fresh, ...saved.map((x) => byId.get(x.id)!)];
  let changed = fresh.length > 0;
  const out = all.map((x) => {
    const st = status[x.id];
    if (!st || !isVerdict(st.s)) return x;
    if (x.last && x.last.at >= st.at && x.last.s === st.s) return x;
    if (x.last && x.last.at > st.at) return x;
    changed = true;
    return { ...x, last: { s: st.s, at: st.at, rules: st.rules } };
  });
  out.sort((a, b) => b.at - a.at);
  const capped = out.slice(0, max);
  return changed || capped.length !== saved.length ? capped : saved;
}

/** One saved receipt's verdict now: a fresh one from this visit if there is one, else the saved last check. */
export function shownVerdict(x: SavedReceipt, now: StatusInfo | undefined): { s: Verdict | 'checking' | 'unknown'; at?: number; fresh: boolean; rules?: string[] } {
  if (now && isVerdict(now.s)) return { s: now.s, at: now.at, fresh: true, rules: now.rules };
  if (now?.s === 'checking') return { s: 'checking', fresh: false };
  if (x.last) return { s: x.last.s, at: x.last.at, fresh: false, rules: x.last.rules };
  return { s: 'unknown', fresh: false };
}

/* ------------------------------------------------------------------ old advice */
/** Advice is for the week it was given. From this many days on, the phone says it is old, with or without internet. */
export const STALE_DAYS = 7;
export const ageDays = (at: number, now = Date.now()) => Math.max(0, Math.floor((now - at) / 86_400_000));

/* ------------------------------------------------------------------ season record */
export interface Season {
  total: number;
  /** receipts whose advice was "No spray needed" */
  noSpray: number;
  /** receipts whose advice was "Act now" */
  act: number;
  withdrawn: number;
  /** receipts the farmer marked "I did this" (their own word) */
  done: number;
}
/** Pure (tested): counted from the receipts on this phone. A withdrawn receipt counts as withdrawn and nothing else. */
export function season(saved: SavedReceipt[], status: Record<string, StatusInfo>): Season {
  const out: Season = { total: saved.length, noSpray: 0, act: 0, withdrawn: 0, done: 0 };
  for (const x of saved) {
    if (shownVerdict(x, status[x.id]).s === 'recalled') {
      out.withdrawn++;
      continue;
    }
    if (x.done === 'yes') out.done++;
    const d = x.receipt.advice?.decision;
    if (d === 'dont_spray') out.noSpray++;
    else if (d === 'spray') out.act++;
  }
  return out;
}

export const savedStore = createStore<SavedReceipt[]>(readJSON<SavedReceipt[]>(SAVED_KEY) ?? []);
export const useSaved = () => savedStore.use();

function sync() {
  const h = held.get();
  const next = mergeSaved(savedStore.get(), h.items, h.status);
  if (next !== savedStore.get()) {
    savedStore.set(next);
    writeJSON(SAVED_KEY, next);
  }
  void checkOnPhone();
}

/** The field book: the farmer's own word on one piece of advice. The same answer twice clears it. */
export function markDone(id: string, done: 'yes' | 'no') {
  const next = savedStore.get().map((x) => (x.id === id ? { ...x, done: x.done === done ? undefined : done } : x));
  savedStore.set(next);
  writeJSON(SAVED_KEY, next);
}

/* ------------------------------------------------------------------ the signature, checked on this phone */
/**
 * Every saved receipt's signature is checked ON THE PHONE (lib/vc/verify: JCS, SHA-256, Ed25519), with no server and no
 * internet. It proves the receipt was signed by the issuer's key and not changed since. It cannot know about a
 * withdrawal: only the live checker can, and the list keeps saying so. The result is worked out again each time the
 * app opens, never read back from storage.
 */
export interface PhoneCheck {
  ok: boolean;
  at: number;
}
export const phoneChecks = createStore<Record<string, PhoneCheck>>({});
export const usePhoneChecks = () => phoneChecks.use();

const PROOFS_KEY = 'kl.m.proofs';
interface Kept {
  credential: unknown;
  did: unknown;
}
/** The signed receipt and the issuer's key. A live one is kept on the phone the first time it is seen, so later checks need no internet. */
async function proofFor(id: string): Promise<Kept | null> {
  const kept = readJSON<Record<string, Kept>>(PROOFS_KEY) ?? {};
  if (kept[id]) return kept[id];
  const r = await verifyReceipt(id).catch(() => null);
  if (!r || r.status === 'unreachable' || !r.credential) return null;
  if (r.source === 'sample') return { credential: r.credential, did: (await import('../../data/recorded/did.json')).default };
  const did = await fetchDid();
  if (!did) return null;
  const mine = new Set(savedStore.get().map((x) => x.id));
  const next = Object.fromEntries(Object.entries(kept).filter(([k]) => mine.has(k)));
  next[id] = { credential: r.credential, did };
  writeJSON(PROOFS_KEY, next);
  return next[id];
}

let proving: Promise<void> | null = null;
/** Check the signature of every saved receipt that has no result yet. A phone that cannot run the maths says nothing. */
export function checkOnPhone(): Promise<void> {
  proving ??= (async () => {
    const todo = savedStore.get().filter((x) => !phoneChecks.get()[x.id]);
    if (!todo.length) return;
    const { checkProof } = await import('../../lib/vc/verify');
    for (const x of todo) {
      const p = await proofFor(x.id);
      if (!p) continue;
      const r = await checkProof(p.credential, p.did).catch(() => null);
      if (!r || (!r.ok && r.reason === 'unsupported')) continue;
      phoneChecks.set((s) => ({ ...s, [x.id]: { ok: r.ok, at: Date.now() } }));
    }
  })().finally(() => {
    proving = null;
  });
  return proving;
}

let started = false;
/** Start copying every receipt the app receives (from Home, Ask or the leaf check) to this phone. Idempotent. */
export function startSaving(): void {
  if (started) return;
  started = true;
  sync();
  held.subscribe(sync);
}

/** Set a verdict for a saved receipt that is not part of this visit (checked from the list). */
function setLast(id: string, last: LastCheck) {
  const next = savedStore.get().map((x) => (x.id === id ? { ...x, last } : x));
  savedStore.set(next);
  writeJSON(SAVED_KEY, next);
}

let checking: Promise<void> | null = null;
/**
 * Check again the saved receipts that this visit does not hold (receipts from an earlier day). The visit's own receipts
 * are checked by the farmer app (refreshStatuses). An unreachable checker changes nothing.
 */
export function checkOlder(): Promise<void> {
  checking ??= (async () => {
    const mine = new Set(held.get().items.map((x) => x.id));
    for (const x of savedStore.get().filter((s) => !mine.has(s.id))) {
      try {
        const r = await verifyReceipt(x.id);
        if (r.status !== 'unreachable' && isVerdict(r.status)) setLast(x.id, { s: r.status, at: Date.now(), rules: r.rules });
      } catch {
        /* a real error answer is shown when the receipt is opened; the list keeps its last check */
      }
    }
  })().finally(() => {
    checking = null;
  });
  return checking;
}

/** Remove every receipt saved on this phone (Help: "Start again"). */
export function forgetSaved() {
  savedStore.set([]);
  writeJSON(SAVED_KEY, []);
}
